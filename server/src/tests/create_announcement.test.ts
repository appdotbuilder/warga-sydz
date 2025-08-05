
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { announcementsTable, usersTable } from '../db/schema';
import { type CreateAnnouncementInput } from '../schema';
import { createAnnouncement } from '../handlers/create_announcement';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Test admin user
const testAdminId = nanoid();

// Simple test input
const testInput: CreateAnnouncementInput = {
  title: 'Important Community Update',
  content: 'This is an important announcement for all residents.',
  priority: 'high',
  photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg'],
  created_by: testAdminId
};

describe('createAnnouncement', () => {
  beforeEach(async () => {
    await createDB();
    
    // Create test admin user
    await db.insert(usersTable).values({
      id: testAdminId,
      email: 'admin@test.com',
      firebase_uid: 'firebase-admin-uid',
      role: 'admin',
      verified: true,
      full_name: 'Test Admin',
      nik: '1234567890123456',
      address: 'Admin Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/admin-ktp.jpg',
      username: 'admin'
    }).execute();
  });

  afterEach(resetDB);

  it('should create an announcement', async () => {
    const result = await createAnnouncement(testInput);

    // Basic field validation
    expect(result.title).toEqual('Important Community Update');
    expect(result.content).toEqual(testInput.content);
    expect(result.priority).toEqual('high');
    expect(result.photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(result.created_by).toEqual(testAdminId);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save announcement to database', async () => {
    const result = await createAnnouncement(testInput);

    // Query database to verify
    const announcements = await db.select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, result.id))
      .execute();

    expect(announcements).toHaveLength(1);
    expect(announcements[0].title).toEqual('Important Community Update');
    expect(announcements[0].content).toEqual(testInput.content);
    expect(announcements[0].priority).toEqual('high');
    expect(announcements[0].photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(announcements[0].created_by).toEqual(testAdminId);
    expect(announcements[0].created_at).toBeInstanceOf(Date);
    expect(announcements[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create announcement with null photo_urls', async () => {
    const inputWithoutPhotos: CreateAnnouncementInput = {
      title: 'Text Only Announcement',
      content: 'This announcement has no photos.',
      priority: 'medium',
      photo_urls: null,
      created_by: testAdminId
    };

    const result = await createAnnouncement(inputWithoutPhotos);

    expect(result.photo_urls).toBeNull();
    expect(result.title).toEqual('Text Only Announcement');
    expect(result.priority).toEqual('medium');

    // Verify in database
    const announcements = await db.select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, result.id))
      .execute();

    expect(announcements[0].photo_urls).toBeNull();
  });

  it('should create announcement with different priorities', async () => {
    const lowPriorityInput: CreateAnnouncementInput = {
      title: 'Low Priority Notice',
      content: 'This is a low priority announcement.',
      priority: 'low',
      photo_urls: null,
      created_by: testAdminId
    };

    const result = await createAnnouncement(lowPriorityInput);
    expect(result.priority).toEqual('low');

    // Verify in database
    const announcements = await db.select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, result.id))
      .execute();

    expect(announcements[0].priority).toEqual('low');
  });
});
