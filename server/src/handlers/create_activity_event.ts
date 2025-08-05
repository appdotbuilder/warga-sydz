
import { db } from '../db';
import { activityEventsTable } from '../db/schema';
import { type CreateActivityEventInput, type ActivityEvent } from '../schema';
import { randomUUID } from 'crypto';

export const createActivityEvent = async (input: CreateActivityEventInput): Promise<ActivityEvent> => {
  try {
    // Insert activity event record
    const result = await db.insert(activityEventsTable)
      .values({
        id: randomUUID(),
        title: input.title,
        description: input.description,
        event_date: input.event_date,
        location: input.location,
        photo_urls: input.photo_urls,
        created_by: input.created_by
      })
      .returning()
      .execute();

    const activityEvent = result[0];
    return {
      ...activityEvent,
      photo_urls: activityEvent.photo_urls as string[] | null // Type assertion for jsonb field
    };
  } catch (error) {
    console.error('Activity event creation failed:', error);
    throw error;
  }
};
