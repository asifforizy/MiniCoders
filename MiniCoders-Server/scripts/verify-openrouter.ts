import config from "../src/config/index";
import { openrouter } from "../src/lib/openrouter";

const cosine = (a: number[], b: number[]) => {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const main = async () => {
  if (!config.openrouter_api_key) {
    throw new Error("OPENROUTER_API_KEY is missing from the server .env");
  }

  console.log(`Chat model: ${config.openrouter_chat_model}`);
  console.log(`Embedding model: ${config.openrouter_embedding_model}`);

  const vectors = await openrouter.embedTexts([
    "A Python list stores an ordered collection of items you can change.",
    "Python lists are ordered and mutable sequences.",
    "The capital of France is Paris.",
  ]);
  const lesson = vectors[0]!;
  const related = vectors[1]!;
  const unrelated = vectors[2]!;

  console.log(`Embedding dimensions: ${lesson.length}`);
  console.log(`Related similarity: ${cosine(lesson, related).toFixed(4)}`);
  console.log(`Unrelated similarity: ${cosine(lesson, unrelated).toFixed(4)}`);

  const reply = await openrouter.chat(
    [
      {
        role: "system",
        content:
          "You are ASTA, a friendly coding tutor for children. Reply in one short sentence.",
      },
      { role: "user", content: "What is a variable in programming?" },
    ],
    { maxTokens: 60, temperature: 0.2 }
  );

  console.log(`Chat reply: ${reply.trim() || "(empty response)"}`);
  console.log("OpenRouter verification passed.");
};

main().catch((error) => {
  console.error("OpenRouter verification failed:", error);
  process.exit(1);
});
