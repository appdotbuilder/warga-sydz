
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { announcementsTable, usersTable } from '../db/schema';
import { getAnnouncements } from '../handlers/get_announcements';

describe('getAnnouncements', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no announcements exist', async () => {
    const result = await getAnnouncements();
    expect(result).toEqual([]);
  });

  it('should return all announcements', async () => {
    // Create a test user first (for created_by foreign key)
    await db.insert(usersTable).values({
      id: 'user-1',
      email: 'admin@test.com',
      firebase_uid: 'firebase-uid-1',
      role: 'admin',
      verified: true,
      full_name: 'Admin User',
      nik: '1234567890123456',
      address: 'Admin Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Admin City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    });

    // Create test announcements with explicit timestamps
    const now = new Date();
    const earlier = new Date(now.getTime() - 60000); // 1 minute earlier

    await db.insert(announcementsTable).values([
      {
        id: 'announcement-1',
        title: 'First Announcement',
        content: 'This is the first announcement',
        priority: 'high',
        photo_urls: ['https://example.com/photo1.jpg'],
        created_by: 'user-1',
        created_at: earlier // Earlier timestamp
      },
      {
        id: 'announcement-2',
        title: 'Second Announcement',
        content: 'This is the second announcement',
        priority: 'medium',
        photo_urls: null,
        created_by: 'user-1',
        created_at: now // Later timestamp
      }
    ]);

    const result = await getAnnouncements();

    expect(result).toHaveLength(2);
    
    // Verify first announcement (should be announcement-2 due to descending order)
    expect(result[0].id).toBe('announcement-2');
    expect(result[0].title).toBe('Second Announcement');
    expect(result[0].content).toBe('This is the second announcement');
    expect(result[0].priority).toBe('medium');
    expect(result[0].photo_urls).toBeNull();
    expect(result[0].created_by).toBe('user-1');
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);

    // Verify second announcement (should be announcement-1 due to descending order)
    expect(result[1].id).toBe('announcement-1');
    expect(result[1].title).toBe('First Announcement');
    expect(result[1].content).toBe('This is the first announcement');
    expect(result[1].priority).toBe('high');
    expect(result[1].photo_urls).toEqual(['https://example.com/photo1.jpg']);
    expect(result[1].created_by).toBe('user-1');
    expect(result[1].created_at).toBeInstanceOf(Date);
    expect(result[1].updated_at).toBeInstanceOf(Date);
  });

  it('should return announcements in descending order by creation date', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user-1',
      email: 'admin@test.com',
      firebase_uid: 'firebase-uid-1',
      role: 'admin',
      verified: true,
      full_name: 'Admin User',
      nik: '1234567890123456',
      address: 'Admin Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Admin City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    });

    // Create announcements with specific dates
    const now = new Date();
    const earlier = new Date(now.getTime() - 60000); // 1 minute earlier

    // Insert older announcement first
    await db.insert(announcementsTable).values({
      id: 'old-announcement',
      title: 'Old Announcement',
      content: 'This is older',
      priority: 'low',
      photo_urls: null,
      created_by: 'user-1',
      created_at: earlier
    });

    // Insert newer announcement
    await db.insert(announcementsTable).values({
      id: 'new-announcement',
      title: 'New Announcement',
      content: 'This is newer',
      priority: 'high',
      photo_urls: null,
      created_by: 'user-1',
      created_at: now
    });

    const result = await getAnnouncements();

    expect(result).toHaveLength(2);
    // Newer announcement should come first
    expect(result[0].id).toBe('new-announcement');
    expect(result[0].created_at.getTime()).toBeGreaterThan(result[1].created_at.getTime());
    expect(result[1].id).toBe('old-announcement');
  });
});
