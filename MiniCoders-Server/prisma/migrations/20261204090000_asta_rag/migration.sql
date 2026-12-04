-- Enable pgvector for semantic retrieval
CREATE EXTENSION IF NOT EXISTS vector;

-- CreateEnum
CREATE TYPE "AstaSourceType" AS ENUM ('LESSON', 'PROBLEM', 'GAME_LEVEL');

-- CreateEnum
CREATE TYPE "AstaMessageRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');

-- CreateTable
CREATE TABLE "asta_knowledge_documents" (
    "id" TEXT NOT NULL,
    "sourceType" "AstaSourceType" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT,
    "url" TEXT,
    "contentHash" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "asta_knowledge_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asta_knowledge_chunks" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "tokenCount" INTEGER,
    "embedding" vector(1536),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asta_knowledge_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asta_conversations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'New chat',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "asta_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asta_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" "AstaMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asta_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "asta_knowledge_documents_contentHash_key" ON "asta_knowledge_documents"("contentHash");

-- CreateIndex
CREATE UNIQUE INDEX "asta_knowledge_documents_sourceType_sourceId_key" ON "asta_knowledge_documents"("sourceType", "sourceId");

-- CreateIndex
CREATE INDEX "asta_knowledge_documents_sourceType_idx" ON "asta_knowledge_documents"("sourceType");

-- CreateIndex
CREATE UNIQUE INDEX "asta_knowledge_chunks_documentId_chunkIndex_key" ON "asta_knowledge_chunks"("documentId", "chunkIndex");

-- CreateIndex
CREATE INDEX "asta_knowledge_chunks_documentId_idx" ON "asta_knowledge_chunks"("documentId");

-- CreateIndex
CREATE INDEX "asta_knowledge_chunks_embedding_hnsw_idx" ON "asta_knowledge_chunks" USING hnsw ("embedding" vector_cosine_ops);

-- CreateIndex
CREATE INDEX "asta_conversations_userId_updatedAt_idx" ON "asta_conversations"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "asta_messages_conversationId_createdAt_idx" ON "asta_messages"("conversationId", "createdAt");

-- AddForeignKey
ALTER TABLE "asta_knowledge_chunks" ADD CONSTRAINT "asta_knowledge_chunks_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "asta_knowledge_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asta_conversations" ADD CONSTRAINT "asta_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asta_messages" ADD CONSTRAINT "asta_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "asta_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
