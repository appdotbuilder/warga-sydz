
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fundTransactionsTable, usersTable } from '../db/schema';
import { type CreateFundTransactionInput } from '../schema';
import { getFundBalance } from '../handlers/get_fund_balance';

describe('getFundBalance', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return zero balance with no transactions', async () => {
    const result = await getFundBalance();

    expect(result.balance).toEqual(0);
    expect(result.income).toEqual(0);
    expect(result.expense).toEqual(0);
  });

  it('should calculate balance correctly with income only', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user1',
      email: 'test@example.com',
      firebase_uid: 'firebase123',
      role: 'admin',
      verified: true,
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Add income transactions
    await db.insert(fundTransactionsTable).values([
      {
        id: 'trans1',
        type: 'income',
        amount: '1000.00',
        description: 'Donation 1',
        category: 'donation',
        created_by: 'user1'
      },
      {
        id: 'trans2',
        type: 'income',
        amount: '500.50',
        description: 'Donation 2',
        category: 'donation',
        created_by: 'user1'
      }
    ]).execute();

    const result = await getFundBalance();

    expect(result.income).toEqual(1500.50);
    expect(result.expense).toEqual(0);
    expect(result.balance).toEqual(1500.50);
  });

  it('should calculate balance correctly with expenses only', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user1',
      email: 'test@example.com',
      firebase_uid: 'firebase123',
      role: 'admin',
      verified: true,
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Add expense transactions
    await db.insert(fundTransactionsTable).values([
      {
        id: 'trans1',
        type: 'expense',
        amount: '200.00',
        description: 'Office supplies',
        category: 'supplies',
        created_by: 'user1'
      },
      {
        id: 'trans2',
        type: 'expense',
        amount: '150.75',
        description: 'Maintenance',
        category: 'maintenance',
        created_by: 'user1'
      }
    ]).execute();

    const result = await getFundBalance();

    expect(result.income).toEqual(0);
    expect(result.expense).toEqual(350.75);
    expect(result.balance).toEqual(-350.75);
  });

  it('should calculate balance correctly with mixed transactions', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user1',
      email: 'test@example.com',
      firebase_uid: 'firebase123',
      role: 'admin',
      verified: true,
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Add mixed transactions
    await db.insert(fundTransactionsTable).values([
      {
        id: 'trans1',
        type: 'income',
        amount: '2000.00',
        description: 'Monthly collection',
        category: 'collection',
        created_by: 'user1'
      },
      {
        id: 'trans2',
        type: 'expense',
        amount: '750.25',
        description: 'Community event',
        category: 'event',
        created_by: 'user1'
      },
      {
        id: 'trans3',
        type: 'income',
        amount: '300.50',
        description: 'Donation',
        category: 'donation',
        created_by: 'user1'
      },
      {
        id: 'trans4',
        type: 'expense',
        amount: '100.00',
        description: 'Utilities',
        category: 'utilities',
        created_by: 'user1'
      }
    ]).execute();

    const result = await getFundBalance();

    expect(result.income).toEqual(2300.50);
    expect(result.expense).toEqual(850.25);
    expect(result.balance).toEqual(1450.25);
  });

  it('should handle decimal amounts correctly', async () => {
    // Create a test user first
    await db.insert(usersTable).values({
      id: 'user1',
      email: 'test@example.com',
      firebase_uid: 'firebase123',
      role: 'admin',
      verified: true,
      full_name: 'Test User',
      nik: '1234567890123456',
      address: 'Test Address',
      date_of_birth: new Date('1990-01-01'),
      place_of_birth: 'Test City',
      ktp_photo_url: 'https://example.com/ktp.jpg'
    }).execute();

    // Add transactions with precise decimal amounts
    await db.insert(fundTransactionsTable).values([
      {
        id: 'trans1',
        type: 'income',
        amount: '123.45',
        description: 'Income with decimals',
        category: 'misc',
        created_by: 'user1'
      },
      {
        id: 'trans2',
        type: 'expense',
        amount: '67.89',
        description: 'Expense with decimals',
        category: 'misc',
        created_by: 'user1'
      }
    ]).execute();

    const result = await getFundBalance();

    expect(result.income).toEqual(123.45);
    expect(result.expense).toEqual(67.89);
    expect(result.balance).toEqual(55.56);
  });
});
