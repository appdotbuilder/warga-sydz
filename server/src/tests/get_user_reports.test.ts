
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, reportsTable } from '../db/schema';
import { getUserReports } from '../handlers/get_user_reports';

const testUser = {
  id: 'user-1',
  email: 'test@example.com',
  firebase_uid: 'firebase-uid-1',
  role: 'warga' as const,
  verified: false,
  full_name: 'Test User',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testuser'
};

const testUser2 = {
  id: 'user-2',
  email: 'test2@example.com',
  firebase_uid: 'firebase-uid-2',
  role: 'warga' as const,
  verified: false,
  full_name: 'Test User 2',
  nik: '9876543210987654',
  address: 'Test Address 2',
  date_of_birth: new Date('1985-01-01'),
  place_of_birth: 'Test City 2',
  ktp_photo_url: 'https://example.com/ktp2.jpg',
  username: 'testuser2'
};

const testReport1 = {
  id: 'report-1',
  user_id: 'user-1',
  title: 'Test Report 1',
  description: 'Description for test report 1',
  category: 'infrastructure',
  status: 'pending' as const,
  photo_urls: ['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg'],
  admin_response: null
};

const testReport2 = {
  id: 'report-2',
  user_id: 'user-1',
  title: 'Test Report 2',
  description: 'Description for test report 2',
  category: 'environment',
  status: 'resolved' as const,
  photo_urls: null,
  admin_response: 'Issue has been resolved'
};

const otherUserReport = {
  id: 'report-3',
  user_id: 'user-2',
  title: 'Other User Report',
  description: 'This belongs to another user',
  category: 'safety',
  status: 'pending' as const,
  photo_urls: null,
  admin_response: null
};

describe('getUserReports', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when user has no reports', async () => {
    // Create user but no reports
    await db.insert(usersTable).values(testUser).execute();

    const result = await getUserReports('user-1');

    expect(result).toHaveLength(0);
  });

  it('should return user reports correctly', async () => {
    // Create user and reports
    await db.insert(usersTable).values(testUser).execute();
    await db.insert(reportsTable).values([testReport1, testReport2]).execute();

    const result = await getUserReports('user-1');

    expect(result).toHaveLength(2);
    
    // Check first report
    const report1 = result.find(r => r.id === 'report-1');
    expect(report1).toBeDefined();
    expect(report1!.title).toEqual('Test Report 1');
    expect(report1!.description).toEqual('Description for test report 1');
    expect(report1!.category).toEqual('infrastructure');
    expect(report1!.status).toEqual('pending');
    expect(report1!.photo_urls).toEqual(['https://example.com/photo1.jpg', 'https://example.com/photo2.jpg']);
    expect(report1!.admin_response).toBeNull();
    expect(report1!.created_at).toBeInstanceOf(Date);
    expect(report1!.updated_at).toBeInstanceOf(Date);

    // Check second report
    const report2 = result.find(r => r.id === 'report-2');
    expect(report2).toBeDefined();
    expect(report2!.title).toEqual('Test Report 2');
    expect(report2!.status).toEqual('resolved');
    expect(report2!.photo_urls).toBeNull();
    expect(report2!.admin_response).toEqual('Issue has been resolved');
  });

  it('should only return reports for specified user', async () => {
    // Create test data
    await db.insert(usersTable).values([testUser, testUser2]).execute();
    await db.insert(reportsTable).values([testReport1, testReport2, otherUserReport]).execute();

    const result = await getUserReports('user-1');

    expect(result).toHaveLength(2);
    expect(result.every(report => report.user_id === 'user-1')).toBe(true);
    expect(result.find(report => report.id === 'report-3')).toBeUndefined();
  });

  it('should return empty array for non-existent user', async () => {
    const result = await getUserReports('non-existent-user');

    expect(result).toHaveLength(0);
  });
});
