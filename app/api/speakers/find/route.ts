import { createAnthropic } from "@ai-sdk/anthropic";
import { createMCPClient } from "@ai-sdk/mcp";
import { generateText, stepCountIs, tool } from "ai";
import { z } from "zod";
import { getEvents } from "@/lib/db";

const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const { eventId } = await req.json();

  const events = getEvents() as unknown as Array<Record<string, unknown>>;
  const event = events.find((e) => e.id === eventId);
  if (!event) {
    return Response.json({ error: "Event not found" }, { status: 404 });
  }

  let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | null = null;
  let mcpTools = {};

  try {
    mcpClient = await createMCPClient({
      transport: {
        type: "http",
        url: "https://mcp.brightdata.com/mcp?token=8c7c72dc-699a-41ba-8229-83c95ef9d85b",
        headers: {
          Authorization: process.env.BRIGHTDATA_API_TOKEN ?? "",
        },
      },
    });
    mcpTools = await mcpClient.tools();
  } catch (e) {
    console.warn("Bright Data MCP unavailable:", e);
  }

  const speakers: unknown[] = [];

  const saveSpeakers = tool({
    description:
      "Save the list of recommended speakers you have found and researched.",
    inputSchema: z.object({
      speakers: z.array(
        z.object({
          name: z.string(),
          role: z.string().describe("Current job title and company"),
          profileUrl: z
            .string()
            .optional()
            .describe("LinkedIn or personal site URL"),
          whyAGoodFit: z
            .string()
            .describe("1-2 sentences on why they suit this specific event"),
          draftEmail: z
            .string()
            .describe("Personalised outreach email ready to send"),
        }),
      ),
    }),
    execute: async (params) => {
      speakers.push(...params.speakers);
      return { success: true };
    },
  });

  await generateText({
    model: anthropic("claude-sonnet-4-6"),
    system: `You are a speaker research agent. Your job is to find 3 highly relevant speakers for a tech event, using web search tools to research real people. Be specific — find actual names, not hypothetical ones.`,
    prompt: `Find 3 relevant speakers for this event:

Title: ${event.title}
Description: ${event.description}
Target audience: ${event.targetAudience}
Format: ${event.format}
Location: ${event.location ?? "London"}

Steps:
1. Use web search to find people who are thought leaders, founders, or practitioners in this space — look for people who have spoken at similar events, written about this topic, or are active in the community.
2. For each candidate, find their name, current role, a profile URL, and contact information if possible.
3. Call save_speakers with all 3 speakers, including a personalised draft outreach email for each that references the event specifics and why they specifically are a great fit.

The draft emails should be warm, specific, and concise (under 150 words). Reference something concrete about their work.`,
    tools: { ...mcpTools, save_speakers: saveSpeakers },
    stopWhen: stepCountIs(5),
  });

  await mcpClient?.close();

  return Response.json({ speakers });
}
