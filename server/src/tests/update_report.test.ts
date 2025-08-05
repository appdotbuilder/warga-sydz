
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { reportsTable, usersTable } from '../db/schema';
import { type UpdateReportInput } from '../schema';
import { updateReport } from '../handlers/update_report';
import { eq } from 'drizzle-orm';

describe('updateReport', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update report status', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'test-user-id',
      email: 'test@example.com',
      firebase_uid: 'firebase-uid-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: '123 Test Street',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Create a test report
    await db.insert(reportsTable).values({
      id: 'test-report-id',
      user_id: 'test-user-id',
      title: 'Test Report',
      description: 'Test Description',
      category: 'infrastructure',
      status: 'pending'
    }).execute();

    const input: UpdateReportInput = {
      id: 'test-report-id',
      status: 'in_progress'
    };

    const result = await updateReport(input);

    expect(result.id).toEqual('test-report-id');
    expect(result.status).toEqual('in_progress');
    expect(result.admin_response).toBeNull();
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update admin response', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'test-user-id',
      email: 'test@example.com',
      firebase_uid: 'firebase-uid-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: '123 Test Street',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Create a test report
    await db.insert(reportsTable).values({
      id: 'test-report-id',
      user_id: 'test-user-id',
      title: 'Test Report',
      description: 'Test Description',
      category: 'infrastructure',
      status: 'pending'
    }).execute();

    const input: UpdateReportInput = {
      id: 'test-report-id',
      admin_response: 'We are investigating this issue'
    };

    const result = await updateReport(input);

    expect(result.id).toEqual('test-report-id');
    expect(result.status).toEqual('pending'); // Should remain unchanged
    expect(result.admin_response).toEqual('We are investigating this issue');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update both status and admin response', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'test-user-id',
      email: 'test@example.com',
      firebase_uid: 'firebase-uid-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: '123 Test Street',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Create a test report
    await db.insert(reportsTable).values({
      id: 'test-report-id',
      user_id: 'test-user-id',
      title: 'Test Report',
      description: 'Test Description',
      category: 'infrastructure',
      status: 'pending'
    }).execute();

    const input: UpdateReportInput = {
      id: 'test-report-id',
      status: 'resolved',
      admin_response: 'Issue has been fixed'
    };

    const result = await updateReport(input);

    expect(result.id).toEqual('test-report-id');
    expect(result.status).toEqual('resolved');
    expect(result.admin_response).toEqual('Issue has been fixed');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save changes to database', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'test-user-id',
      email: 'test@example.com',
      firebase_uid: 'firebase-uid-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: '123 Test Street',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Create a test report
    await db.insert(reportsTable).values({
      id: 'test-report-id',
      user_id: 'test-user-id',
      title: 'Test Report',
      description: 'Test Description',
      category: 'infrastructure',
      status: 'pending'
    }).execute();

    const input: UpdateReportInput = {
      id: 'test-report-id',
      status: 'in_progress',
      admin_response: 'Under review'
    };

    await updateReport(input);

    // Verify changes were saved to database
    const reports = await db.select()
      .from(reportsTable)
      .where(eq(reportsTable.id, 'test-report-id'))
      .execute();

    expect(reports).toHaveLength(1);
    expect(reports[0].status).toEqual('in_progress');
    expect(reports[0].admin_response).toEqual('Under review');
    expect(reports[0].updated_at).toBeInstanceOf(Date);
  });

  it('should throw error for non-existent report', async () => {
    const input: UpdateReportInput = {
      id: 'non-existent-id',
      status: 'resolved'
    };

    await expect(updateReport(input)).rejects.toThrow(/not found/i);
  });

  it('should handle null admin response', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'test-user-id',
      email: 'test@example.com',
      firebase_uid: 'firebase-uid-123',
      full_name: 'Test User',
      nik: '1234567890123456',
      address: '123 Test Street',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Create a test report with existing admin response
    await db.insert(reportsTable).values({
      id: 'test-report-id',
      user_id: 'test-user-id',
      title: 'Test Report',
      description: 'Test Description',
      category: 'infrastructure',
      status: 'pending',
      admin_response: 'Previous response'
    }).execute();

    const input: UpdateReportInput = {
      id: 'test-report-id',
      admin_response: null
    };

    const result = await updateReport(input);

    expect(result.admin_response).toBeNull();
  });
});
