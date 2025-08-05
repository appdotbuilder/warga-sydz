
import { db } from '../db';
import { reportsTable } from '../db/schema';
import { type CreateReportInput, type Report } from '../schema';
import { nanoid } from 'nanoid';

export const createReport = async (input: CreateReportInput): Promise<Report> => {
  try {
    const reportId = nanoid();
    
    // Insert report record
    const result = await db.insert(reportsTable)
      .values({
        id: reportId,
        user_id: input.user_id,
        title: input.title,
        description: input.description,
        category: input.category,
        photo_urls: input.photo_urls
      })
      .returning()
      .execute();

    // Cast photo_urls from unknown to proper type
    const report = result[0];
    return {
      ...report,
      photo_urls: report.photo_urls as string[] | null
    };
  } catch (error) {
    console.error('Report creation failed:', error);
    throw error;
  }
};
