
import { db } from '../db';
import { lettersTable } from '../db/schema';
import { type CreateLetterInput, type Letter } from '../schema';

export const createLetter = async (input: CreateLetterInput): Promise<Letter> => {
  try {
    // Generate a unique ID for the letter
    const letterId = `letter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Insert letter record
    const result = await db.insert(lettersTable)
      .values({
        id: letterId,
        user_id: input.user_id,
        type: input.type,
        purpose: input.purpose,
        status: 'pending', // Default status
        admin_notes: null,
        pdf_url: null
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Letter creation failed:', error);
    throw error;
  }
};
