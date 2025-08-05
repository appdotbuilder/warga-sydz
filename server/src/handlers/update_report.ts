
import { db } from '../db';
import { reportsTable } from '../db/schema';
import { type UpdateReportInput, type Report } from '../schema';
import { eq } from 'drizzle-orm';

export const updateReport = async (input: UpdateReportInput): Promise<Report> => {
  try {
    // Build update data object, only including fields that are provided
    const updateData: any = {
      updated_at: new Date()
    };

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    if (input.admin_response !== undefined) {
      updateData.admin_response = input.admin_response;
    }

    // Update the report
    const result = await db.update(reportsTable)
      .set(updateData)
      .where(eq(reportsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Report with id ${input.id} not found`);
    }

    const report = result[0];
    return {
      ...report,
      photo_urls: report.photo_urls as string[] | null
    };
  } catch (error) {
    console.error('Report update failed:', error);
    throw error;
  }
};
