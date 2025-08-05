
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { activityEventsTable, usersTable } from '../db/schema';
import { type CreateActivityEventInput } from '../schema';
import { createActivityEvent } from '../handlers/create_activity_event';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('createActivityEvent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: string;

  beforeEach(async () => {
    // Create test user first (required for created_by foreign key)
    testUserId = randomUUID();
    await db.insert(usersTable)
      .values({
        id: testUserId,
        email: 'test@example.com',
        firebase_uid: 'test-firebase-uid',
        role: 'admin',
        verified: true,
        full_name: 'Test Admin',
        nik: '1234567890123456',
        address: 'Test Address',
        date_of_birth: new Date('1990-01-01'),
        place_of_birth: 'Test City',
        ktp_photo_url: 'https://example.com/ktp.jpg',
        username: 'testadmin'
      })
      .execute();
  });

  const testInput: CreateActivityEventInput = {
    title: 'Community Clean Up',
    description: 'Monthly community clean up event in the neighborhood park',
    event_date: new Date('2023-12-15T09:00:00Z'),
    location: 'Neighborhood Park',
    photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg'],
    created_by: '' // Will be set in tests
  };

  it('should create an activity event with all fields', async () => {
    const input = { ...testInput, created_by: testUserId };
    const result = await createActivityEvent(input);

    // Basic field validation
    expect(result.title).toEqual('Community Clean Up');
    expect(result.description).toEqual(testInput.description);
    expect(result.event_date).toEqual(testInput.event_date);
    expect(result.location).toEqual('Neighborhood Park');
    expect(result.photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(result.created_by).toEqual(testUserId);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create an activity event with null optional fields', async () => {
    const input: CreateActivityEventInput = {
      title: 'Simple Event',
      description: 'A simple event without location or photos',
      event_date: new Date('2023-12-20T14:00:00Z'),
      location: null,
      photo_urls: null,
      created_by: testUserId
    };

    const result = await createActivityEvent(input);

    expect(result.title).toEqual('Simple Event');
    expect(result.location).toBeNull();
    expect(result.photo_urls).toBeNull();
    expect(result.created_by).toEqual(testUserId);
  });

  it('should save activity event to database', async () => {
    const input = { ...testInput, created_by: testUserId };
    const result = await createActivityEvent(input);

    // Query using proper drizzle syntax
    const events = await db.select()
      .from(activityEventsTable)
      .where(eq(activityEventsTable.id, result.id))
      .execute();

    expect(events).toHaveLength(1);
    expect(events[0].title).toEqual('Community Clean Up');
    expect(events[0].description).toEqual(testInput.description);
    expect(events[0].event_date).toEqual(testInput.event_date);
    expect(events[0].location).toEqual('Neighborhood Park');
    expect(events[0].photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(events[0].created_by).toEqual(testUserId);
    expect(events[0].created_at).toBeInstanceOf(Date);
    expect(events[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle empty photo_urls array', async () => {
    const input: CreateActivityEventInput = {
      title: 'Event with Empty Photos',
      description: 'Event with empty photo array',
      event_date: new Date('2023-12-25T10:00:00Z'),
      location: 'Test Location',
      photo_urls: [],
      created_by: testUserId
    };

    const result = await createActivityEvent(input);

    expect(result.photo_urls).toEqual([]);
    expect(result.title).toEqual('Event with Empty Photos');
  });
});
