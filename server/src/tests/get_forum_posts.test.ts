
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { forumPostsTable, usersTable } from '../db/schema';
import { getForumPosts } from '../handlers/get_forum_posts';

describe('getForumPosts', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no forum posts exist', async () => {
    const result = await getForumPosts();
    expect(result).toEqual([]);
  });

  it('should return all forum posts', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user-1',
      email: 'test@example.com',
      firebase_uid: 'firebase-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Insert first post
    await db.insert(forumPostsTable).values({
      id: 'post-1',
      user_id: 'user-1',
      title: 'First Post',
      content: 'This is the first post content',
      photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']
    }).execute();

    // Add a small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    // Insert second post (should be newer)
    await db.insert(forumPostsTable).values({
      id: 'post-2',
      user_id: 'user-1',
      title: 'Second Post',
      content: 'This is the second post content',
      photo_urls: null
    }).execute();

    const result = await getForumPosts();

    expect(result).toHaveLength(2);
    
    // Check that posts are ordered by created_at desc (newest first)
    expect(result[0].title).toBe('Second Post');
    expect(result[1].title).toBe('First Post');

    // Verify first post (newest)
    expect(result[0].id).toBe('post-2');
    expect(result[0].user_id).toBe('user-1');
    expect(result[0].content).toBe('This is the second post content');
    expect(result[0].photo_urls).toBeNull();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);

    // Verify second post (older)
    expect(result[1].id).toBe('post-1');
    expect(result[1].user_id).toBe('user-1');
    expect(result[1].content).toBe('This is the first post content');
    expect(result[1].photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(result[1].created_at).toBeInstanceOf(Date);
    expect(result[1].updated_at).toBeInstanceOf(Date);
  });

  it('should handle multiple posts from different users', async () => {
    // Create test users
    const users = [
      {
        id: 'user-1',
        email: 'user1@example.com',
        firebase_uid: 'firebase-123',
        full_name: 'User One',
        nik: '1234567890123456',
        address: 'Address 1',
        date_of_birth: new Date('1990-01-01'),
        place_of_birth: 'City 1',
        ktp_photo_url: 'https://example.com/ktp1.jpg'
      },
      {
        id: 'user-2',
        email: 'user2@example.com',
        firebase_uid: 'firebase-456',
        full_name: 'User Two',
        nik: '6543210987654321',
        address: 'Address 2',
        date_of_birth: new Date('1985-06-15'),
        place_of_birth: 'City 2',
        ktp_photo_url: 'https://example.com/ktp2.jpg'
      }
    ];

    await db.insert(usersTable).values(users).execute();

    // Create posts from different users
    const posts = [
      {
        id: 'post-1',
        user_id: 'user-1',
        title: 'Post by User 1',
        content: 'Content from user 1',
        photo_urls: null
      },
      {
        id: 'post-2',
        user_id: 'user-2',
        title: 'Post by User 2',
        content: 'Content from user 2',
        photo_urls: ['https://example.com/photo.jpg']
      }
    ];

    await db.insert(forumPostsTable).values(posts).execute();

    const result = await getForumPosts();

    expect(result).toHaveLength(2);
    
    // Verify posts from different users are included
    const userIds = result.map(post => post.user_id);
    expect(userIds).toContain('user-1');
    expect(userIds).toContain('user-2');
  });
});
