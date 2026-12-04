import { prisma } from "../src/lib/prisma";
import { ingestKnowledgeBase } from "../src/modules/asta/asta.ingest";

const main = async () => {
  const result = await ingestKnowledgeBase({ log: console.log });
  console.log(JSON.stringify(result, null, 2));

  if (result.failures.length > 0) {
    process.exitCode = 1;
  }
};

main()
  .catch((error) => {
    console.error("ASTA ingestion failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
