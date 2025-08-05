
import { pgTable, text, timestamp, boolean, pgEnum, jsonb, numeric, integer } from 'drizzle-orm/pg-core';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'warga']);
export const reportStatusEnum = pgEnum('report_status', ['pending', 'in_progress', 'resolved', 'rejected']);
export const letterTypeEnum = pgEnum('letter_type', ['domicile', 'rt_introduction', 'income', 'other']);
export const letterStatusEnum = pgEnum('letter_status', ['pending', 'approved', 'rejected', 'ready']);
export const priorityEnum = pgEnum('priority', ['low', 'medium', 'high']);
export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense']);

// Users table
export const usersTable = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  firebase_uid: text('firebase_uid').notNull().unique(),
  role: userRoleEnum('role').notNull().default('warga'),
  verified: boolean('verified').notNull().default(false),
  full_name: text('full_name').notNull(),
  nik: text('nik').notNull().unique(),
  address: text('address').notNull(),
  date_of_birth: timestamp('date_of_birth').notNull(),
  place_of_birth: text('place_of_birth').notNull(),
  ktp_photo_url: text('ktp_photo_url').notNull(),
  username: text('username').unique(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Reports table
export const reportsTable = pgTable('reports', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  status: reportStatusEnum('status').notNull().default('pending'),
  photo_urls: jsonb('photo_urls'), // Array of strings
  admin_response: text('admin_response'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Letters table
export const lettersTable = pgTable('letters', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull(),
  type: letterTypeEnum('type').notNull(),
  purpose: text('purpose').notNull(),
  status: letterStatusEnum('status').notNull().default('pending'),
  admin_notes: text('admin_notes'),
  pdf_url: text('pdf_url'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Announcements table
export const announcementsTable = pgTable('announcements', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  priority: priorityEnum('priority').notNull().default('medium'),
  photo_urls: jsonb('photo_urls'), // Array of strings
  created_by: text('created_by').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Forum posts table
export const forumPostsTable = pgTable('forum_posts', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  photo_urls: jsonb('photo_urls'), // Array of strings
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Voting table
export const votingTable = pgTable('voting', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  options: jsonb('options').notNull(), // Array of strings
  votes: jsonb('votes').notNull().default('[]'), // Array of vote objects
  start_date: timestamp('start_date').notNull(),
  end_date: timestamp('end_date').notNull(),
  created_by: text('created_by').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Fund transactions table
export const fundTransactionsTable = pgTable('fund_transactions', {
  id: text('id').primaryKey(),
  type: transactionTypeEnum('type').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  receipt_url: text('receipt_url'),
  created_by: text('created_by').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Activity events table
export const activityEventsTable = pgTable('activity_events', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  event_date: timestamp('event_date').notNull(),
  location: text('location'),
  photo_urls: jsonb('photo_urls'), // Array of strings
  created_by: text('created_by').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Messages table
export const messagesTable = pgTable('messages', {
  id: text('id').primaryKey(),
  sender_id: text('sender_id').notNull(),
  recipient_id: text('recipient_id'), // null for broadcast messages
  subject: text('subject').notNull(),
  content: text('content').notNull(),
  is_read: boolean('is_read').notNull().default(false),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Export all tables for relation queries
export const tables = {
  users: usersTable,
  reports: reportsTable,
  letters: lettersTable,
  announcements: announcementsTable,
  forumPosts: forumPostsTable,
  voting: votingTable,
  fundTransactions: fundTransactionsTable,
  activityEvents: activityEventsTable,
  messages: messagesTable
};
