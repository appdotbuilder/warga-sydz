
import { db } from '../db';
import { messagesTable } from '../db/schema';
import { type Message } from '../schema';
import { eq } from 'drizzle-orm';

export const markMessageRead = async (messageId: string): Promise<Message> => {
  try {
    // Update the message to mark it as read
    const result = await db.update(messagesTable)
      .set({ 
        is_read: true 
      })
      .where(eq(messagesTable.id, messageId))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Message with id ${messageId} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Mark message read failed:', error);
    throw error;
  }
};
