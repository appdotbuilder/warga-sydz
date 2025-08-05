
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fundTransactionsTable, usersTable } from '../db/schema';
import { type CreateFundTransactionInput } from '../schema';
import { createFundTransaction } from '../handlers/create_fund_transaction';
import { eq } from 'drizzle-orm';

// Test user for created_by field
const testUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  firebase_uid: 'firebase-uid-123',
  role: 'admin' as const,
  verified: true,
  full_name: 'Test Admin',
  nik: '1234567890123456',
  address: 'Test Address',
  date_of_birth: new Date('1990-01-01'),
  place_of_birth: 'Test City',
  ktp_photo_url: 'https://example.com/ktp.jpg',
  username: 'testadmin'
};

// Test inputs
const incomeInput: CreateFundTransactionInput = {
  type: 'income',
  amount: 500000.50,
  description: 'Monthly community fee collection',
  category: 'monthly_fees',
  receipt_url: 'https://example.com/receipt.pdf',
  created_by: 'test-user-id'
};

const expenseInput: CreateFundTransactionInput = {
  type: 'expense',
  amount: 150000.25,
  description: 'Community garden maintenance',
  category: 'maintenance',
  receipt_url: null,
  created_by: 'test-user-id'
};

describe('createFundTransaction', () => {
  beforeEach(async () => {
    await createDB();
    // Create test user for foreign key reference
    await db.insert(usersTable).values(testUser).execute();
  });

  afterEach(resetDB);

  it('should create an income transaction', async () => {
    const result = await createFundTransaction(incomeInput);

    // Basic field validation
    expect(result.type).toEqual('income');
    expect(result.amount).toEqual(500000.50);
    expect(typeof result.amount).toBe('number');
    expect(result.description).toEqual('Monthly community fee collection');
    expect(result.category).toEqual('monthly_fees');
    expect(result.receipt_url).toEqual('https://example.com/receipt.pdf');
    expect(result.created_by).toEqual('test-user-id');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create an expense transaction', async () => {
    const result = await createFundTransaction(expenseInput);

    // Basic field validation
    expect(result.type).toEqual('expense');
    expect(result.amount).toEqual(150000.25);
    expect(typeof result.amount).toBe('number');
    expect(result.description).toEqual('Community garden maintenance');
    expect(result.category).toEqual('maintenance');
    expect(result.receipt_url).toBeNull();
    expect(result.created_by).toEqual('test-user-id');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save transaction to database', async () => {
    const result = await createFundTransaction(incomeInput);

    // Query using proper drizzle syntax
    const transactions = await db.select()
      .from(fundTransactionsTable)
      .where(eq(fundTransactionsTable.id, result.id))
      .execute();

    expect(transactions).toHaveLength(1);
    expect(transactions[0].type).toEqual('income');
    expect(parseFloat(transactions[0].amount)).toEqual(500000.50);
    expect(transactions[0].description).toEqual('Monthly community fee collection');
    expect(transactions[0].category).toEqual('monthly_fees');
    expect(transactions[0].receipt_url).toEqual('https://example.com/receipt.pdf');
    expect(transactions[0].created_by).toEqual('test-user-id');
    expect(transactions[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle large amounts correctly', async () => {
    const largeAmountInput: CreateFundTransactionInput = {
      type: 'income',
      amount: 9999999.99,
      description: 'Large donation',
      category: 'donations',
      receipt_url: null,
      created_by: 'test-user-id'
    };

    const result = await createFundTransaction(largeAmountInput);

    expect(result.amount).toEqual(9999999.99);
    expect(typeof result.amount).toBe('number');

    // Verify in database
    const transactions = await db.select()
      .from(fundTransactionsTable)
      .where(eq(fundTransactionsTable.id, result.id))
      .execute();

    expect(parseFloat(transactions[0].amount)).toEqual(9999999.99);
  });

  it('should handle small decimal amounts correctly', async () => {
    const smallAmountInput: CreateFundTransactionInput = {
      type: 'expense',
      amount: 0.01,
      description: 'Small purchase',
      category: 'misc',
      receipt_url: null,
      created_by: 'test-user-id'
    };

    const result = await createFundTransaction(smallAmountInput);

    expect(result.amount).toEqual(0.01);
    expect(typeof result.amount).toBe('number');

    // Verify in database
    const transactions = await db.select()
      .from(fundTransactionsTable)
      .where(eq(fundTransactionsTable.id, result.id))
      .execute();

    expect(parseFloat(transactions[0].amount)).toEqual(0.01);
  });
});
