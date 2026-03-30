This is a *sprint* hackathon (~90min) project for https://luma.com/etljlw2n?tk=8GwUh4
We need to build an agent which hits at least 1 of these tracks:
1) Web MCP: Build an agent with real-time eyes on the internet.
2) Workflow agents: Build an agent that automates multi-step tasks across tools and APIs.
3) Conversational agents: Build an agent people can actually talk to. A customer support bot that pulls real answers from your docs. An onboarding assistant that walks new hires through setup.

My idea is a tech event planning/management app, with the audience being startups without dedicated ops/community team
who want to build their community. There are are many challenges in event management:
- getting a unique event
- operational (booking event space; catering)
- marketing the event
- getting speakers (if relevant) and ensuring they are prepared + have everything they need
- merch and other physical tools required
- managing attendees: pre-event questions; post-event feedback; tracking signups before the event to ensure everyone is coming.
This is a 90minute hack - we can't do everything!

## Tech stack
- Vercel AI agents (latest version)
- JS/TS for a frontend dashboard
- Anthropic models/API
- Bright data MCP if we need to fetch specific webpage data
- will we need a small DB for this or should we work off of something like JSON or MD files as our "database".

## integrations
Revolve the event management around luma (luma.com). However their api is expensive so will not buy for this hack.
Instead, luma actions + data will be mocked and our app will create the canonical event record.
Other integrations/MCPs/tools may be used as is relevant to our agent.

## Capabilities
### Workshop event ideas with the user
Chat interface. Fetch existing events from luma (actual website if possible, rather than api) to find what's popular, where gaps are, what might attract attention for their use case. This should work with the user's existing community and event experience so they don't jump off the deep end (through chat, or can we source this from somewhere).
Output: propose and create a "luma" event with catchy description.

### Tracking event tasks
1) Setting goals for attendees w/ date checkins and escalation actions if not on track.
2) If there are speakers/demos, subtasks for each speaker + check-in dates + asks for them

### Marketing + guest list
1) Work with the user to get their event popular: marketing plan (what to post, and stretch would be to integrate with some socials to post the first one!). n.b. I don't have twitter, nor a linkedin premium, so not sure how we would post this agentically (ideas welcome).
2) emails to attendees in the leadup to the event with relevant info + to keep them engaged
3) Connect with the user's existing network (somehow) to do some more direct outbound: find relevant people, craft messages to get them interested in the event.
4) if speakers are required, identifying and messaging potential speakers

### Fielding user questions
Knowledge base of FAQs / event info WHICH THE AGENT POPULATES OVER TIME.
User questions will be automatically answered by this. Ideally integrate with a chat app of some kind (whatsapp? email?), but mock the chat interface on the app we make if not.

### STRETCH/OTHER IDEAS
1) Catering
2) event finding
3) sponsors
