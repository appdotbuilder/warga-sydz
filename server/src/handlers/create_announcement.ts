
import { db } from '../db';
import { announcementsTable } from '../db/schema';
import { type CreateAnnouncementInput, type Announcement } from '../schema';
import { nanoid } from 'nanoid';

export const createAnnouncement = async (input: CreateAnnouncementInput): Promise<Announcement> => {
  try {
    // Insert announcement record
    const result = await db.insert(announcementsTable)
      .values({
        id: nanoid(),
        title: input.title,
        content: input.content,
        priority: input.priority,
        photo_urls: input.photo_urls,
        created_by: input.created_by
      })
      .returning()
      .execute();

    const announcement = result[0];
    return {
      ...announcement,
      photo_urls: announcement.photo_urls as string[] | null
    };
  } catch (error) {
    console.error('Announcement creation failed:', error);
    throw error;
  }
};
