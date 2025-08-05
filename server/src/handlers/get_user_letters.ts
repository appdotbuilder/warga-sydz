
import { db } from '../db';
import { lettersTable } from '../db/schema';
import { type Letter } from '../schema';
import { eq, desc } from 'drizzle-orm';

export async function getUserLetters(userId: string): Promise<Letter[]> {
  try {
    const results = await db.select()
      .from(lettersTable)
      .where(eq(lettersTable.user_id, userId))
      .orderBy(desc(lettersTable.created_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch user letters:', error);
    throw error;
  }
}
