
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { reportsTable, usersTable } from '../db/schema';
import { type CreateReportInput } from '../schema';
import { createReport } from '../handlers/create_report';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Create test user data
const createTestUser = async () => {
  const userId = nanoid();
  await db.insert(usersTable)
    .values({
      id: userId,
      email: 'test@example.com',
      firebase_uid: nanoid(),
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    })
    .execute();
  return userId;
};

describe('createReport', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a report without photos', async () => {
    const userId = await createTestUser();
    
    const testInput: CreateReportInput = {
      user_id: userId,
      title: 'Street Light Issue',
      description: 'The street light on Jalan Raya has been broken for a week',
      category: 'infrastructure',
      photo_urls: null
    };

    const result = await createReport(testInput);

    // Basic field validation
    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(userId);
    expect(result.title).toEqual('Street Light Issue');
    expect(result.description).toEqual(testInput.description);
    expect(result.category).toEqual('infrastructure');
    expect(result.status).toEqual('pending');
    expect(result.photo_urls).toBeNull();
    expect(result.admin_response).toBeNull();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a report with photos', async () => {
    const userId = await createTestUser();
    
    const testInput: CreateReportInput = {
      user_id: userId,
      title: 'Garbage Collection Problem',
      description: 'Garbage has not been collected for 3 days',
      category: 'sanitation',
      photo_urls: [
        'https://example.com/photo1.jpg',
        'https://example.com/photo2.jpg'
      ]
    };

    const result = await createReport(testInput);

    expect(result.title).toEqual('Garbage Collection Problem');
    expect(result.category).toEqual('sanitation');
    expect(result.photo_urls).toEqual([
      'https://example.com/photo1.jpg',
      'https://example.com/photo2.jpg'
    ]);
    expect(Array.isArray(result.photo_urls)).toBe(true);
    expect(result.photo_urls?.length).toBe(2);
  });

  it('should save report to database', async () => {
    const userId = await createTestUser();
    
    const testInput: CreateReportInput = {
      user_id: userId,
      title: 'Water Supply Issue',
      description: 'No water supply since yesterday morning',
      category: 'utilities',
      photo_urls: ['https://example.com/water-issue.jpg']
    };

    const result = await createReport(testInput);

    // Query database to verify report was saved
    const reports = await db.select()
      .from(reportsTable)
      .where(eq(reportsTable.id, result.id))
      .execute();

    expect(reports).toHaveLength(1);
    const savedReport = reports[0];
    expect(savedReport.user_id).toEqual(userId);
    expect(savedReport.title).toEqual('Water Supply Issue');
    expect(savedReport.description).toEqual(testInput.description);
    expect(savedReport.category).toEqual('utilities');
    expect(savedReport.status).toEqual('pending');
    expect(savedReport.photo_urls).toEqual(['https://example.com/water-issue.jpg']);
    expect(savedReport.created_at).toBeInstanceOf(Date);
    expect(savedReport.updated_at).toBeInstanceOf(Date);
  });

  it('should create multiple reports for same user', async () => {
    const userId = await createTestUser();
    
    const firstReport: CreateReportInput = {
      user_id: userId,
      title: 'First Report',
      description: 'First issue description',
      category: 'infrastructure',
      photo_urls: null
    };

    const secondReport: CreateReportInput = {
      user_id: userId,
      title: 'Second Report', 
      description: 'Second issue description',
      category: 'security',
      photo_urls: ['https://example.com/security.jpg']
    };

    const result1 = await createReport(firstReport);
    const result2 = await createReport(secondReport);

    // Verify both reports were created with different IDs
    expect(result1.id).not.toEqual(result2.id);
    expect(result1.user_id).toEqual(userId);
    expect(result2.user_id).toEqual(userId);
    expect(result1.title).toEqual('First Report');
    expect(result2.title).toEqual('Second Report');

    // Verify both reports exist in database
    const allReports = await db.select()
      .from(reportsTable)
      .execute();

    expect(allReports).toHaveLength(2);
  });

  it('should handle empty photo array', async () => {
    const userId = await createTestUser();
    
    const testInput: CreateReportInput = {
      user_id: userId,
      title: 'Report with Empty Photos',
      description: 'Testing empty photo array',
      category: 'other',
      photo_urls: []
    };

    const result = await createReport(testInput);

    expect(result.photo_urls).toEqual([]);
    expect(Array.isArray(result.photo_urls)).toBe(true);
    expect(result.photo_urls?.length).toBe(0);
  });

  it('should create report with various categories', async () => {
    const userId = await createTestUser();
    
    const categories = ['infrastructure', 'sanitation', 'security', 'utilities', 'environment'];
    
    for (const category of categories) {
      const testInput: CreateReportInput = {
        user_id: userId,
        title: `${category} Report`,
        description: `Report about ${category} issue`,
        category: category,
        photo_urls: null
      };

      const result = await createReport(testInput);
      expect(result.category).toEqual(category);
      expect(result.title).toEqual(`${category} Report`);
    }

    // Verify all reports were created
    const allReports = await db.select()
      .from(reportsTable)
      .execute();

    expect(allReports).toHaveLength(categories.length);
  });
});
