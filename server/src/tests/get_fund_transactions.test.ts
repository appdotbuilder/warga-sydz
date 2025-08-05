
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fundTransactionsTable } from '../db/schema';
import { getFundTransactions } from '../handlers/get_fund_transactions';

describe('getFundTransactions', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no transactions exist', async () => {
    const result = await getFundTransactions();
    expect(result).toEqual([]);
  });

  it('should return all fund transactions', async () => {
    // Insert test transactions with explicit timestamps to ensure ordering
    const now = new Date();
    const earlier = new Date(now.getTime() - 1000); // 1 second earlier

    await db.insert(fundTransactionsTable)
      .values([
        {
          id: 'txn1',
          type: 'income',
          amount: '1000.50',
          description: 'Monthly fee collection',
          category: 'fees',
          receipt_url: 'http://example.com/receipt1.pdf',
          created_by: 'admin1',
          created_at: earlier
        },
        {
          id: 'txn2',
          type: 'expense',
          amount: '500.00',
          description: 'Office supplies',
          category: 'supplies',
          receipt_url: null,
          created_by: 'admin1',
          created_at: now
        }
      ])
      .execute();

    const result = await getFundTransactions();

    expect(result).toHaveLength(2);
    
    // Check first transaction (should be newest due to ordering)
    const firstTransaction = result[0];
    expect(firstTransaction.id).toBeDefined();
    expect(firstTransaction.type).toEqual('expense');
    expect(firstTransaction.amount).toEqual(500.00);
    expect(typeof firstTransaction.amount).toBe('number');
    expect(firstTransaction.description).toEqual('Office supplies');
    expect(firstTransaction.category).toEqual('supplies');
    expect(firstTransaction.receipt_url).toBeNull();
    expect(firstTransaction.created_by).toEqual('admin1');
    expect(firstTransaction.created_at).toBeInstanceOf(Date);

    // Check second transaction
    const secondTransaction = result[1];
    expect(secondTransaction.id).toBeDefined();
    expect(secondTransaction.type).toEqual('income');
    expect(secondTransaction.amount).toEqual(1000.50);
    expect(typeof secondTransaction.amount).toBe('number');
    expect(secondTransaction.description).toEqual('Monthly fee collection');
    expect(secondTransaction.category).toEqual('fees');
    expect(secondTransaction.receipt_url).toEqual('http://example.com/receipt1.pdf');
    expect(secondTransaction.created_by).toEqual('admin1');
    expect(secondTransaction.created_at).toBeInstanceOf(Date);
  });

  it('should return transactions ordered by created_at descending', async () => {
    // Insert transactions with different timestamps
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    await db.insert(fundTransactionsTable)
      .values([
        {
          id: 'old-txn',
          type: 'income',
          amount: '100.00',
          description: 'Old transaction',
          category: 'old',
          receipt_url: null,
          created_by: 'admin1',
          created_at: yesterday
        },
        {
          id: 'future-txn',
          type: 'expense',
          amount: '300.00',
          description: 'Future transaction',
          category: 'future',
          receipt_url: null,
          created_by: 'admin1',
          created_at: tomorrow
        },
        {
          id: 'current-txn',
          type: 'income',
          amount: '200.00',
          description: 'Current transaction',
          category: 'current',
          receipt_url: null,
          created_by: 'admin1',
          created_at: now
        }
      ])
      .execute();

    const result = await getFundTransactions();

    expect(result).toHaveLength(3);
    
    // Should be ordered by created_at descending (newest first)
    expect(result[0].description).toEqual('Future transaction');
    expect(result[1].description).toEqual('Current transaction');
    expect(result[2].description).toEqual('Old transaction');
    
    // Verify timestamps are in descending order
    expect(result[0].created_at >= result[1].created_at).toBe(true);
    expect(result[1].created_at >= result[2].created_at).toBe(true);
  });

  it('should handle transactions with null receipt_url', async () => {
    await db.insert(fundTransactionsTable)
      .values({
        id: 'no-receipt-txn',
        type: 'expense',
        amount: '75.25',
        description: 'Transaction without receipt',
        category: 'misc',
        receipt_url: null,
        created_by: 'admin1'
      })
      .execute();

    const result = await getFundTransactions();

    expect(result).toHaveLength(1);
    expect(result[0].receipt_url).toBeNull();
    expect(result[0].amount).toEqual(75.25);
    expect(typeof result[0].amount).toBe('number');
  });
});
