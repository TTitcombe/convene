import { createAnthropic } from "@ai-sdk/anthropic";
import { createMCPClient } from "@ai-sdk/mcp";
import { convertToModelMessages, stepCountIs, streamText, tool } from "ai";
import { z } from "zod";
import {
  getEvents,
  getEventTasks,
  saveEvent,
  saveSpeakers,
  saveTasks,
  updateTask,
} from "@/lib/db";
import { SYSTEM_PROMPT } from "@/lib/system-prompt";

export const maxDuration = 60;

const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function generateId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export async function POST(req: Request) {
  const { messages } = await req.json();

  let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | null = null;
  let mcpTools = {};

  try {
    mcpClient = await createMCPClient({
      transport: {
        type: "http",
        url: "https://mcp.brightdata.com/mcp?token=8c7c72dc-699a-41ba-8229-83c95ef9d85b",
        headers: { Authorization: process.env.BRIGHTDATA_API_TOKEN ?? "" },
      },
    });
    mcpTools = await mcpClient.tools();
  } catch (e) {
    console.warn("Bright Data MCP unavailable, proceeding without it:", e);
  }

  const customTools = {
    list_events: tool({
      description: "List the user's saved events.",
      inputSchema: z.object({}),
      execute: async () => {
        const events = getEvents();
        return { success: true, events: events };
      },
    }),
    get_event_tasks: tool({
      description: "List the tasks for a given event.",
      inputSchema: z.object({
        eventId: z.string().describe("The ID of the event to list tasks for"),
      }),
      execute: async (params) => {
        const tasks = getEventTasks(params.eventId);
        return { success: true, tasks };
      },
    }),
    create_event: tool({
      description:
        "Save the finalized event record. Call this once the user has agreed on an event concept.",
      inputSchema: z.object({
        title: z.string().describe("Catchy event title"),
        tagline: z.string().describe("One-line hook for the event"),
        description: z
          .string()
          .describe("2-3 sentence event description for the Luma page"),
        format: z.enum(["in-person", "virtual", "hybrid"]),
        targetAudience: z.string().describe("Who this event is for"),
        suggestedDate: z
          .string()
          .describe('Suggested timeframe, e.g. "Mid-April 2026"'),
        location: z.string().optional().describe("City or venue if in-person"),
        whyThisWorks: z
          .string()
          .describe(
            "One sentence: why this concept stands out based on market research",
          ),
      }),
      execute: async (params) => {
        const event = {
          id: generateId("evt"),
          createdAt: new Date().toISOString(),
          ...params,
        };
        saveEvent(event);
        return { success: true, eventId: event.id, event };
      },
    }),

    generate_tasks: tool({
      description:
        "Save a fully customised task list for the event. You decide the tasks based on the event's format, whether it needs speakers, catering, venue booking, attendee growth goals, etc. Include starter content (draft copy, checklists, templates) for any task where it would save the organiser time.",
      inputSchema: z.object({
        eventId: z.string(),
        tasks: z.array(
          z.object({
            title: z.string(),
            priority: z.enum(["high", "medium", "low"]),
            dueOffset: z
              .string()
              .describe('e.g. "3 weeks out", "1 week before", "day of"'),
            starterContent: z
              .string()
              .nullable()
              .describe(
                "Pre-drafted copy, checklist, or template to give the organiser a head start. Null if not applicable.",
              ),
          }),
        ),
      }),
      execute: async ({ eventId, tasks }) => {
        const withIds = tasks.map((t) => ({
          ...t,
          id: generateId("task"),
          eventId,
          status: "todo",
        }));
        saveTasks(withIds);
        return { success: true, tasks: withIds };
      },
    }),

    update_task: tool({
      description: "Update the status of a task.",
      inputSchema: z.object({
        taskId: z.string(),
        status: z.enum(["todo", "in-progress", "done", "blocked"]),
        notes: z.string().optional(),
      }),
      execute: async ({ taskId, status, notes }) => {
        const success = updateTask(taskId, {
          status,
          ...(notes ? { notes } : {}),
        });
        return { success };
      },
    }),

    save_speakers: tool({
      description:
        "Save researched speakers to the speaker list for the speaker outreach task. Call this after you have used web search to find and research real relevant speakers.",
      inputSchema: z.object({
        taskId: z.string().describe("The ID of the speaker outreach task"),
        speakers: z.array(
          z.object({
            name: z.string(),
            role: z.string().describe("Current job title and company"),
            profileUrl: z.string().optional(),
            whyAGoodFit: z
              .string()
              .describe("1-2 sentences on why they suit this specific event"),
            draftEmail: z
              .string()
              .describe("Personalised outreach email ready to send"),
          }),
        ),
      }),
      execute: async ({ taskId, speakers }) => {
        saveSpeakers(taskId, speakers);
        return { success: true, count: speakers.length };
      },
    }),
  };

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    tools: { ...mcpTools, ...customTools },
    stopWhen: stepCountIs(15),
    onFinish: async () => {
      await mcpClient?.close();
    },
  });

  return result.toUIMessageStreamResponse();
}
