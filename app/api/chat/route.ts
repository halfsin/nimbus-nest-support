import { streamText, UIMessage, convertToModelMessages, embed } from 'ai';
import { openai } from "@ai-sdk/openai";
import chunks from '../../../data/chunks.json';
import { cosineSimilarity } from '../../../lib/cosine-similarity';

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const lastMessage = messages[messages.length - 1];
  const question = lastMessage.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('');

  const { embedding: questionEmbedding } = await embed({
    model: openai.embedding('text-embedding-3-small'),
    value: question,
  });

  const scored = chunks.map((chunk) => ({
    title: chunk.title,
    content: chunk.content,
    score: cosineSimilarity(questionEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);

  const THRESHOLD = 0.2;
  const topMatches = scored.slice(0, 3).filter((m) => m.score > THRESHOLD);

  if (topMatches.length === 0) {
    const result = streamText({
      model: openai("gpt-5.4-mini"),
      system: `You are a support assistant for Nimbus Nest. The user's question is not covered by the available documentation. Politely tell them you don't have that information and suggest they contact support@nimbusnest.example. Respond in plain, conversational text without markdown formatting, asterisks, or bullet symbols.`,
      messages: await convertToModelMessages(messages),
    });
    return result.toUIMessageStreamResponse();
  }

  const context = topMatches.map((m) => `${m.title}: ${m.content}`).join('\n\n');

  const result = streamText({
    model: openai("gpt-5.4-mini"),
    system: `You are a helpful support assistant for Nimbus Nest. Answer the user's question using ONLY the information below. If the answer isn't in it, say you don't have that information. Respond in plain, conversational text without markdown formatting, asterisks, or bullet symbols.\n\nRelevant info:\n${context}`,
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}