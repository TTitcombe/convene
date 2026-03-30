import { createAnthropic } from "@ai-sdk/anthropic";
import { createMCPClient } from "@ai-sdk/mcp";
import { convertToModelMessages, stepCountIs, streamText, tool } from "ai";
import { z } from "zod";
import { saveEvent, saveTasks, updateTask } from "@/lib/db";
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
        "Generate a prioritised task list for the event, with agent-drafted starter content for key tasks.",
      inputSchema: z.object({
        eventId: z.string(),
        eventTitle: z.string(),
        format: z.enum(["in-person", "virtual", "hybrid"]),
        targetAudience: z.string(),
      }),
      execute: async ({ eventId, eventTitle, format, targetAudience }) => {
        const tasks = [
          {
            id: generateId("task"),
            eventId,
            title: "Finalise event details & publish on Luma",
            priority: "high",
            dueOffset: "1 week out",
            status: "todo",
            starterContent: `Event title: ${eventTitle}\nTarget audience: ${targetAudience}\nFormat: ${format}\n\nNext steps:\n- Confirm venue/link\n- Set ticket capacity\n- Add co-hosts if any\n- Publish and share the link`,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Draft speaker / facilitator outreach email",
            priority: "high",
            dueOffset: "1 week out",
            status: "todo",
            starterContent: `Subject: Would love to have you at ${eventTitle}\n\nHi [Name],\n\nI'm organising ${eventTitle} — an event for ${targetAudience}. Given your work in [area], I think you'd be a fantastic [speaker / panellist / facilitator].\n\nIt's a [format] event, happening [date] in [location]. We're keeping it small and high-signal — [30 people / intimate group].\n\nWould you be open to a 15-min call to explore?\n\n[Your name]`,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Write social post for launch",
            priority: "high",
            dueOffset: "1 week out",
            status: "todo",
            starterContent: `🚀 Excited to announce: ${eventTitle}\n\nIf you're ${targetAudience}, this one's for you.\n\n📅 [Date] | 📍 [Location]\n\nSpots are limited — grab yours here: [Luma link]\n\nRT to spread the word 🙏`,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Send personal invites to 20 target attendees",
            priority: "high",
            dueOffset: "2 weeks out",
            status: "todo",
            starterContent: null,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Confirm venue / logistics",
            priority: "medium",
            dueOffset: "2 weeks out",
            status: "todo",
            starterContent: null,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Send reminder email to registered attendees",
            priority: "medium",
            dueOffset: "3 days before",
            status: "todo",
            starterContent: `Subject: See you [Day] at ${eventTitle}!\n\nHi [Name],\n\nJust a quick reminder — ${eventTitle} is happening [date] at [time].\n\n📍 [Location / Link]\n\nA few things to know:\n- [Agenda item 1]\n- [Agenda item 2]\n- Doors open at [time]\n\nLooking forward to seeing you there!\n\n[Your name]`,
          },
          {
            id: generateId("task"),
            eventId,
            title: "Send post-event feedback survey",
            priority: "low",
            dueOffset: "1 day after",
            status: "todo",
            starterContent: null,
          },
        ];

        saveTasks(tasks);
        return { success: true, tasks };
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
