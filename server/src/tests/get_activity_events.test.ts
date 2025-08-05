
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { activityEventsTable, usersTable } from '../db/schema';
import { getActivityEvents } from '../handlers/get_activity_events';

describe('getActivityEvents', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no events exist', async () => {
    const result = await getActivityEvents();
    expect(result).toEqual([]);
  });

  it('should return all activity events', async () => {
    // Create a test user first (required for created_by foreign key)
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
    }).execute();

    // Create first event
    const testEvent1 = {
      id: 'event-1',
      title: 'Community Meeting',
      description: 'Monthly community meeting',
      event_date: new Date('2024-01-15'),
      location: 'Community Hall',
      photo_urls: ['https://example.com/photo1.jpg'],
      created_by: 'user-1'
    };

    await db.insert(activityEventsTable).values(testEvent1).execute();

    // Wait a bit to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    // Create second event
    const testEvent2 = {
      id: 'event-2',
      title: 'Neighborhood Watch',
      description: 'Security patrol meeting',
      event_date: new Date('2024-01-20'),
      location: null,
      photo_urls: null,
      created_by: 'user-1'
    };

    await db.insert(activityEventsTable).values(testEvent2).execute();

    const result = await getActivityEvents();

    expect(result).toHaveLength(2);
    
    // Should be ordered by created_at desc (most recent first)
    // The second event inserted should be first in results
    expect(result[0].title).toEqual('Neighborhood Watch');
    expect(result[1].title).toEqual('Community Meeting');

    // Verify first event fields (Neighborhood Watch)
    const firstEvent = result[0];
    expect(firstEvent.id).toEqual('event-2');
    expect(firstEvent.description).toEqual('Security patrol meeting');
    expect(firstEvent.event_date).toBeInstanceOf(Date);
    expect(firstEvent.location).toBeNull();
    expect(firstEvent.photo_urls).toBeNull();
    expect(firstEvent.created_by).toEqual('user-1');
    expect(firstEvent.created_at).toBeInstanceOf(Date);
    expect(firstEvent.updated_at).toBeInstanceOf(Date);

    // Verify second event fields (Community Meeting)
    const secondEvent = result[1];
    expect(secondEvent.id).toEqual('event-1');
    expect(secondEvent.title).toEqual('Community Meeting');
    expect(secondEvent.location).toEqual('Community Hall');
    expect(secondEvent.photo_urls).toEqual(['https://example.com/photo1.jpg']);
  });

  it('should handle events with various photo_urls configurations', async () => {
    // Create test user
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
    }).execute();

    // Create events with different photo_urls scenarios
    await db.insert(activityEventsTable).values([
      {
        id: 'event-1',
        title: 'Event with Multiple Photos',
        description: 'Event description',
        event_date: new Date('2024-01-15'),
        location: 'Location 1',
        photo_urls: ['photo1.jpg', 'photo2.jpg', 'photo3.jpg'],
        created_by: 'user-1'
      },
      {
        id: 'event-2',
        title: 'Event with No Photos',
        description: 'Event description',
        event_date: new Date('2024-01-16'),
        location: 'Location 2',
        photo_urls: null,
        created_by: 'user-1'
      },
      {
        id: 'event-3',
        title: 'Event with Empty Photo Array',
        description: 'Event description',
        event_date: new Date('2024-01-17'),
        location: 'Location 3',
        photo_urls: [],
        created_by: 'user-1'
      }
    ]).execute();

    const result = await getActivityEvents();

    expect(result).toHaveLength(3);
    
    // Find events by title for easier assertion
    const multiPhotoEvent = result.find(e => e.title === 'Event with Multiple Photos');
    const noPhotoEvent = result.find(e => e.title === 'Event with No Photos');
    const emptyPhotoEvent = result.find(e => e.title === 'Event with Empty Photo Array');

    expect(multiPhotoEvent?.photo_urls).toEqual(['photo1.jpg', 'photo2.jpg', 'photo3.jpg']);
    expect(noPhotoEvent?.photo_urls).toBeNull();
    expect(emptyPhotoEvent?.photo_urls).toEqual([]);
  });
});
