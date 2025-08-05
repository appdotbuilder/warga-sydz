
import { db } from '../db';
import { activityEventsTable } from '../db/schema';
import { type ActivityEvent } from '../schema';
import { desc } from 'drizzle-orm';

export const getActivityEvents = async (): Promise<ActivityEvent[]> => {
  try {
    const results = await db.select()
      .from(activityEventsTable)
      .orderBy(desc(activityEventsTable.created_at))
      .execute();

    return results.map(event => ({
      ...event,
      photo_urls: event.photo_urls as string[] | null // Cast jsonb to correct type
    }));
  } catch (error) {
    console.error('Failed to fetch activity events:', error);
    throw error;
  }
};
