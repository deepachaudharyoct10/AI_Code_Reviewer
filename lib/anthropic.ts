import Anthropic from "@anthropic-ai/sdk";

// Create one shared Claude client for the whole app.
// It reads your API key from .env.local automatically.
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default anthropic;
