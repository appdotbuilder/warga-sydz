
import { db } from '../db';
import { lettersTable } from '../db/schema';
import { type Letter } from '../schema';

export const getLetters = async (): Promise<Letter[]> => {
  try {
    const results = await db.select()
      .from(lettersTable)
      .execute();

    return results.map(letter => ({
      ...letter,
      // Convert timestamp fields to Date objects for consistency with schema
      created_at: new Date(letter.created_at),
      updated_at: new Date(letter.updated_at)
    }));
  } catch (error) {
    console.error('Failed to fetch letters:', error);
    throw error;
  }
};
