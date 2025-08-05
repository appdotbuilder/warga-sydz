
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type User } from '../schema';
import { eq } from 'drizzle-orm';

export const verifyUser = async (userId: string): Promise<User> => {
  try {
    // Update user verification status
    const result = await db.update(usersTable)
      .set({ 
        verified: true,
        updated_at: new Date()
      })
      .where(eq(usersTable.id, userId))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`User with id ${userId} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('User verification failed:', error);
    throw error;
  }
};
