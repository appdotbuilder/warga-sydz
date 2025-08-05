
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { forumPostsTable, usersTable } from '../db/schema';
import { type CreateForumPostInput } from '../schema';
import { createForumPost } from '../handlers/create_forum_post';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

// Test user data
const testUser = {
  id: randomUUID(),
  email: 'testuser@example.com',
  firebase_uid: 'firebase-123',
  role: 'warga' as const,
  verified: true,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

// Simple test input
const testInput: CreateForumPostInput = {
  user_id: testUser.id,
  title: 'Test Forum Post',
  content: 'This is a test forum post content',
  photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']
};

describe('createForumPost', () => {
  beforeEach(async () => {
    await createDB();
    // Create prerequisite user
    await db.insert(usersTable).values(testUser).execute();
  });
  
  afterEach(resetDB);

  it('should create a forum post', async () => {
    const result = await createForumPost(testInput);

    // Basic field validation
    expect(result.user_id).toEqual(testUser.id);
    expect(result.title).toEqual('Test Forum Post');
    expect(result.content).toEqual(testInput.content);
    expect(result.photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('string');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save forum post to database', async () => {
    const result = await createForumPost(testInput);

    // Query using proper drizzle syntax
    const forumPosts = await db.select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.id, result.id))
      .execute();

    expect(forumPosts).toHaveLength(1);
    expect(forumPosts[0].user_id).toEqual(testUser.id);
    expect(forumPosts[0].title).toEqual('Test Forum Post');
    expect(forumPosts[0].content).toEqual(testInput.content);
    expect(forumPosts[0].photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(forumPosts[0].created_at).toBeInstanceOf(Date);
    expect(forumPosts[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create forum post with null photo_urls', async () => {
    const inputWithoutPhotos: CreateForumPostInput = {
      ...testInput,
      photo_urls: null
    };

    const result = await createForumPost(inputWithoutPhotos);

    expect(result.photo_urls).toBeNull();
    expect(result.title).toEqual('Test Forum Post');
    expect(result.content).toEqual(testInput.content);

    // Verify in database
    const forumPosts = await db.select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.id, result.id))
      .execute();

    expect(forumPosts[0].photo_urls).toBeNull();
  });

  it('should create forum post with empty photo_urls array', async () => {
    const inputWithEmptyPhotos: CreateForumPostInput = {
      ...testInput,
      photo_urls: []
    };

    const result = await createForumPost(inputWithEmptyPhotos);

    expect(result.photo_urls).toEqual([]);
    expect(result.title).toEqual('Test Forum Post');

    // Verify in database
    const forumPosts = await db.select()
      .from(forumPostsTable)
      .where(eq(forumPostsTable.id, result.id))
      .execute();

    expect(forumPosts[0].photo_urls).toEqual([]);
  });
});
