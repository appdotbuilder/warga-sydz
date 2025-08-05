
import { db } from '../db';
import { messagesTable } from '../db/schema';
import { type Message } from '../schema';
import { eq, or, isNull, desc } from 'drizzle-orm';

export async function getUserMessages(userId: string): Promise<Message[]> {
  try {
    // Fetch messages where user is recipient OR message is broadcast (recipient_id is null)
    // Order by created_at descending to show newest first
    const results = await db.select()
      .from(messagesTable)
      .where(
        or(
          eq(messagesTable.recipient_id, userId),
          isNull(messagesTable.recipient_id)
        )
      )
      .orderBy(desc(messagesTable.created_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch user messages:', error);
    throw error;
  }
}
