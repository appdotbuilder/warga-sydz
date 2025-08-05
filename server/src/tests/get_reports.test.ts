
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, reportsTable } from '../db/schema';
import { getReports } from '../handlers/get_reports';

const testUser = {
  id: 'test-user-1',
  email: 'testuser@example.com',
  firebase_uid: 'firebase_test_uid',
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

const testReports = [
  {
    id: 'report-1',
    user_id: testUser.id,
    title: 'Road Damage Report',
    description: 'There is a pothole on the main road',
    category: 'infrastructure',
    status: 'pending' as const,
    photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg'],
    admin_response: null
  },
  {
    id: 'report-2',
    user_id: testUser.id,
    title: 'Noise Complaint',
    description: 'Loud music at night from neighbor',
    category: 'social',
    status: 'resolved' as const,
    photo_urls: null,
    admin_response: 'Issue has been resolved with neighbor cooperation'
  },
  {
    id: 'report-3',
    user_id: testUser.id,
    title: 'Water Supply Issue',
    description: 'No water supply for 2 days',
    category: 'utilities',
    status: 'in_progress' as const,
    photo_urls: ['https://example.com/water.jpg'],
    admin_response: 'We are working on fixing the water pump'
  }
];

describe('getReports', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no reports exist', async () => {
    const result = await getReports();
    expect(result).toEqual([]);
  });

  it('should return all reports', async () => {
    // Create test user first
    await db.insert(usersTable).values(testUser).execute();

    // Create test reports
    await db.insert(reportsTable).values(testReports).execute();

    const result = await getReports();

    expect(result).toHaveLength(3);
    
    // Check first report
    const roadReport = result.find(r => r.title === 'Road Damage Report');
    expect(roadReport).toBeDefined();
    expect(roadReport!.user_id).toEqual(testUser.id);
    expect(roadReport!.description).toEqual('There is a pothole on the main road');
    expect(roadReport!.category).toEqual('infrastructure');
    expect(roadReport!.status).toEqual('pending');
    expect(roadReport!.photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(roadReport!.admin_response).toBeNull();
    expect(roadReport!.created_at).toBeInstanceOf(Date);
    expect(roadReport!.updated_at).toBeInstanceOf(Date);

    // Check resolved report
    const noiseReport = result.find(r => r.title === 'Noise Complaint');
    expect(noiseReport).toBeDefined();
    expect(noiseReport!.status).toEqual('resolved');
    expect(noiseReport!.photo_urls).toBeNull();
    expect(noiseReport!.admin_response).toEqual('Issue has been resolved with neighbor cooperation');

    // Check in_progress report
    const waterReport = result.find(r => r.title === 'Water Supply Issue');
    expect(waterReport).toBeDefined();
    expect(waterReport!.status).toEqual('in_progress');
    expect(waterReport!.photo_urls).toEqual(['https://example.com/water.jpg']);
    expect(waterReport!.admin_response).toEqual('We are working on fixing the water pump');
  });

  it('should handle reports with different statuses', async () => {
    // Create test user first
    await db.insert(usersTable).values(testUser).execute();

    // Create reports with all possible statuses
    const statusReports = [
      { ...testReports[0], status: 'pending' as const },
      { ...testReports[1], id: 'report-4', status: 'in_progress' as const },
      { ...testReports[2], id: 'report-5', status: 'resolved' as const },
      { 
        ...testReports[0], 
        id: 'report-6', 
        title: 'Rejected Report',
        status: 'rejected' as const,
        admin_response: 'Not a valid complaint'
      }
    ];

    await db.insert(reportsTable).values(statusReports).execute();

    const result = await getReports();

    expect(result).toHaveLength(4);
    expect(result.some(r => r.status === 'pending')).toBe(true);
    expect(result.some(r => r.status === 'in_progress')).toBe(true);
    expect(result.some(r => r.status === 'resolved')).toBe(true);
    expect(result.some(r => r.status === 'rejected')).toBe(true);
  });

  it('should properly handle jsonb photo_urls field', async () => {
    // Create test user first
    await db.insert(usersTable).values(testUser).execute();

    const photoTestReports = [
      {
        ...testReports[0],
        photo_urls: ['https://example.com/single.jpg']
      },
      {
        ...testReports[1],
        id: 'report-7',
        photo_urls: []
      },
      {
        ...testReports[2],
        id: 'report-8',
        photo_urls: null
      }
    ];

    await db.insert(reportsTable).values(photoTestReports).execute();

    const result = await getReports();

    expect(result).toHaveLength(3);
    
    const singlePhotoReport = result.find(r => r.photo_urls && r.photo_urls.length === 1);
    expect(singlePhotoReport).toBeDefined();
    expect(singlePhotoReport!.photo_urls).toEqual(['https://example.com/single.jpg']);

    const emptyPhotoReport = result.find(r => r.photo_urls && r.photo_urls.length === 0);
    expect(emptyPhotoReport).toBeDefined();
    expect(emptyPhotoReport!.photo_urls).toEqual([]);

    const nullPhotoReport = result.find(r => r.photo_urls === null);
    expect(nullPhotoReport).toBeDefined();
    expect(nullPhotoReport!.photo_urls).toBeNull();
  });
});
