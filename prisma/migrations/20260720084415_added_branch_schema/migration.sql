/*
  Warnings:

  - You are about to drop the column `parentId` on the `Message` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_parentId_fkey";

-- DropIndex
DROP INDEX "Conversation_userId_isPinned_lastMessageAt_idx";

-- DropIndex
DROP INDEX "Message_parentId_idx";

-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "forkedFromMessageId" TEXT,
ADD COLUMN     "parentConversationId" TEXT;

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "parentId";

-- CreateIndex
CREATE INDEX "Conversation_parentConversationId_idx" ON "Conversation"("parentConversationId");

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_parentConversationId_fkey" FOREIGN KEY ("parentConversationId") REFERENCES "Conversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
