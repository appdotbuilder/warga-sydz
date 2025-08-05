
import { db } from '../db';
import { lettersTable } from '../db/schema';
import { type UpdateLetterInput, type Letter } from '../schema';
import { eq } from 'drizzle-orm';

export const updateLetter = async (input: UpdateLetterInput): Promise<Letter> => {
  try {
    // Build update object with only provided fields
    const updateData: any = {
      updated_at: new Date()
    };

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    if (input.admin_notes !== undefined) {
      updateData.admin_notes = input.admin_notes;
    }

    if (input.pdf_url !== undefined) {
      updateData.pdf_url = input.pdf_url;
    }

    // Update letter record
    const result = await db.update(lettersTable)
      .set(updateData)
      .where(eq(lettersTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Letter with id ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Letter update failed:', error);
    throw error;
  }
};
