
import { db } from '../db';
import { reportsTable } from '../db/schema';
import { type Report } from '../schema';

export const getReports = async (): Promise<Report[]> => {
  try {
    const results = await db.select()
      .from(reportsTable)
      .execute();

    return results.map(report => ({
      ...report,
      photo_urls: report.photo_urls as string[] | null,
      created_at: report.created_at!,
      updated_at: report.updated_at!
    }));
  } catch (error) {
    console.error('Get reports failed:', error);
    throw error;
  }
};
