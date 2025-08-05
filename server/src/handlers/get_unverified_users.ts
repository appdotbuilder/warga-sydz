
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type User } from '../schema';
import { eq } from 'drizzle-orm';

export const getUnverifiedUsers = async (): Promise<User[]> => {
  try {
    const results = await db.select()
      .from(usersTable)
      .where(eq(usersTable.verified, false))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch unverified users:', error);
    throw error;
  }
};
