
import { db } from '../db';
import { announcementsTable } from '../db/schema';
import { type Announcement } from '../schema';
import { desc } from 'drizzle-orm';

export const getAnnouncements = async (): Promise<Announcement[]> => {
  try {
    // Fetch all announcements ordered by creation date (newest first)
    const results = await db.select()
      .from(announcementsTable)
      .orderBy(desc(announcementsTable.created_at))
      .execute();

    // Return announcements with proper type conversion
    return results.map(announcement => ({
      ...announcement,
      photo_urls: announcement.photo_urls as string[] | null // Cast jsonb to proper type
    }));
  } catch (error) {
    console.error('Failed to fetch announcements:', error);
    throw error;
  }
};
