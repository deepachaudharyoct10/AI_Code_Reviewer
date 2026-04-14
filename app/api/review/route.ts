import { NextRequest, NextResponse } from "next/server";
import anthropic from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    // 1. Get code and language from the frontend request
    const { code, language } = await req.json();

    // 2. Basic validation — don't send empty requests to Claude
    if (!code || !language) {
      return NextResponse.json(
        { error: "Code and language are required" },
        { status: 400 }
      );
    }

    // 3. The prompt we send to Claude
    // We ask it to return ONLY JSON so we can parse it easily
    const prompt = `You are an expert senior software engineer conducting a thorough code review.

Analyze the following ${language} code and return ONLY a JSON object with this exact structure (no extra text, no markdown, just the JSON):

{
  "summary": "2-3 sentence overall assessment",
  "score": <number 0-100>,
  "issues": [
    {
      "type": "bug" | "security" | "performance" | "readability" | "best_practice",
      "severity": "critical" | "warning" | "suggestion",
      "line": <line number or null>,
      "title": "short issue title",
      "description": "detailed explanation of the problem",
      "fix": "exactly how to fix this"
    }
  ],
  "positives": ["thing done well", "another thing done well"],
  "improved_code": "full rewritten version of the code with all fixes applied"
}

Code to review:
${code}`;

    // 4. Send to Claude and wait for response
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // 5. Extract the text from Claude's response
    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // 6. Parse the JSON Claude returned
    const review = JSON.parse(responseText);

    // 7. Send the review back to the frontend
    return NextResponse.json(review);
  } catch (error) {
    console.error("Review API error:", error);
    return NextResponse.json(
      { error: "Failed to generate review. Please try again." },
      { status: 500 }
    );
  }
}
