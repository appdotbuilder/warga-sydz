
import { db } from '../db';
import { reportsTable } from '../db/schema';
import { type Report } from '../schema';
import { eq } from 'drizzle-orm';

export const getUserReports = async (userId: string): Promise<Report[]> => {
  try {
    const results = await db.select()
      .from(reportsTable)
      .where(eq(reportsTable.user_id, userId))
      .execute();

    return results.map(report => ({
      ...report,
      photo_urls: report.photo_urls as string[] | null
    }));
  } catch (error) {
    console.error('Failed to fetch user reports:', error);
    throw error;
  }
};
