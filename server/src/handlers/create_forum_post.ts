
import { db } from '../db';
import { forumPostsTable } from '../db/schema';
import { type CreateForumPostInput, type ForumPost } from '../schema';
import { randomUUID } from 'crypto';

export const createForumPost = async (input: CreateForumPostInput): Promise<ForumPost> => {
  try {
    // Insert forum post record
    const result = await db.insert(forumPostsTable)
      .values({
        id: randomUUID(),
        user_id: input.user_id,
        title: input.title,
        content: input.content,
        photo_urls: input.photo_urls
      })
      .returning()
      .execute();

    const forumPost = result[0];
    return {
      ...forumPost,
      photo_urls: forumPost.photo_urls as string[] | null
    };
  } catch (error) {
    console.error('Forum post creation failed:', error);
    throw error;
  }
};
