# Convene - an event building agent

convene was made during a 90minute Hackathon with Unicorn Mafia/TechBible/Cherry ventures/Bright Data.\
It's scrappy and has a lot of functionality left to be implemented before it could actually run your event for you.

It's intended as an event management and community building agent.\
Events are an increasingly important aspect of growing a startup,
but it's a hard thing to do when you're getting started (and have 100 other things to do).\
For this hack,
I focused on:
1. Understanding the community you're trying to build and finding a niche in the event space
2. Creating a public event(^1)
3. Breaking your pre-event work down into tasks
4. Searching for relevant speakers for the event(^2), if applicable, and drafting messages to them

^1: The agent searches Luma for events. Ideally we'd post the event to Luma but their API is expensive. Instead, this creates a mock event entry in the app itself.
^2: Searches LinkedIn and other sources using [Bright Data][brightdata] (hack sponsor).

### Where this could go
There is a lot to when running events: follow-ups, marketing, booking event space, catering, merch...
Almost all of these actions can be automated.

![App screenshot](./content/app_screenshot.png)

## Getting started

If you really want to run it...

1. Create an Anthropic API key
1. Sign up for [Bright data][brightdata] and get an API key
1. Create a `.env` file in the root (copy from `.example.env`)
1. Add your `ANTHROPIC_API_KEY` and `BRIGHTDATA_API_TOKEN` values
1. `bun run dev` to run it

## How to use

Describe your community in the chat and it will create an event and next steps for you,
and begin to find suitable speakers.

**Things to note**
* The web search for speakers is not optimised. It may take a while and if you're on a low tier Anthropic account it will likely get rate limited.
* Event data is simply stored in JSON files in `data/`
* After finding speakers, that's the complete flow of the app for now. I didn't manage to do any more in the hack (we only had 90 minutes, after all)

## License

MIT (see [LICENSE](./license))

[brightdata]: https://brightdata.com/
