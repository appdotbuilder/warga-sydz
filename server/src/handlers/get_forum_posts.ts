
import { db } from '../db';
import { forumPostsTable } from '../db/schema';
import { type ForumPost } from '../schema';
import { desc } from 'drizzle-orm';

export const getForumPosts = async (): Promise<ForumPost[]> => {
  try {
    const results = await db.select()
      .from(forumPostsTable)
      .orderBy(desc(forumPostsTable.created_at))
      .execute();

    return results.map(post => ({
      ...post,
      photo_urls: post.photo_urls as string[] | null
    }));
  } catch (error) {
    console.error('Failed to get forum posts:', error);
    throw error;
  }
};
