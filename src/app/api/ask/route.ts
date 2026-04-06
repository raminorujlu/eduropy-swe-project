// src/app/api/ask/route.ts

import { convertToModelMessages, streamText, UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { Id } from "../../../../convex/_generated/dataModel";

export async function POST(req: Request) {
  try {
    const {
      messages,
      orgId,
    }: { messages: UIMessage[]; orgId: Id<"organizations"> } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response("Message is required", { status: 400 });
    }
    if (!orgId) {
      return new Response("Organization ID is required", { status: 400 });
    }

    // Get the last user message to search relevant context
    const lastUserMessage = messages
      .filter((m) => m.role === "user")
      .slice(-1)[0];

    if (!lastUserMessage) {
      return new Response("No user message found", { status: 400 });
    }

    const userQuery = lastUserMessage.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join(" ");

    // Search Supermemory for relevant context
    let relevantContext = "";
    try {
      const searchResponse = await fetch(
        "https://api.supermemory.ai/v3/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.SUPERMEMORY_API_KEY}`,
          },
          body: JSON.stringify({
            q: userQuery,
            containerTags: [`org-${orgId}`],
            includeFullDocs: true,
            includeSummary: true,
            rerank: true,
          }),
        }
      );

      if (searchResponse.ok) {
        const searchData = await searchResponse.json();

        // Format the search results into context
        if (searchData.results && searchData.results.length > 0) {
          relevantContext = searchData.results
            .map((result: any, index: number) => {
              return `[Source ${index + 1}: ${result.title || "Document"}]
${result.content}`;
            })
            .join("\n\n");
        }
      }
    } catch (error) {
      console.error("Supermemory search error:", error);
      // Continue without context if search fails
    }

    // Convert messages and inject context into the system message
    const modelMessages = convertToModelMessages(messages);

    if (relevantContext) {
      // Find the last user message and append context to it
      const lastUserMessageIndex = modelMessages.length - 1;
      if (modelMessages[lastUserMessageIndex].role === "user") {
        const originalContent =
          typeof modelMessages[lastUserMessageIndex].content === "string"
            ? modelMessages[lastUserMessageIndex].content
            : modelMessages[lastUserMessageIndex].content
                .filter((part: any) => part.type === "text")
                .map((part: any) => part.text)
                .join(" ");

        modelMessages[lastUserMessageIndex].content =
          `Context from knowledge base:
${relevantContext}

---

User question: ${originalContent}`;
      }
    }

    const result = streamText({
      model: google("gemini-2.5-flash"),
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error("Error in ask API:", err);
    return new Response("Internal server error", { status: 500 });
  }
}
