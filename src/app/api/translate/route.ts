// src/app/api/translate/route.ts

import { streamText } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(req: Request) {
  const body = await req.json();
  const { prompt, language }: { prompt: string; language: string } = body;

  const systemInstruction = `
      You are an expert translator and localization specialist for online educational courses.

      Target Language: ${language}

      Rules:
      1. Translate the HTML content provided by the user to ${language}.
      2. STRICTLY PRESERVE all HTML tags, attributes, and structure. Only translate the text content inside tags.
      3. Maintain an educational, encouraging, and clear tone.
      4. Do not output markdown code blocks (like \`\`\`html). Return only the raw translated HTML string.
    `;
  const result = streamText({
    model: google("gemini-2.5-flash"),
    system: systemInstruction,
    prompt,
  });

  return result.toTextStreamResponse();
}
