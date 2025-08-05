
import { z } from 'zod';

// User role enum
export const userRoleSchema = z.enum(['admin', 'warga']);
export type UserRole = z.infer<typeof userRoleSchema>;

// User schema
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firebase_uid: z.string(),
  role: userRoleSchema,
  verified: z.boolean(),
  full_name: z.string(),
  nik: z.string(),
  address: z.string(),
  date_of_birth: z.coerce.date(),
  place_of_birth: z.string(),
  ktp_photo_url: z.string(),
  username: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Registration input schema
export const registerUserInputSchema = z.object({
  email: z.string().email(),
  firebase_uid: z.string(),
  full_name: z.string(),
  nik: z.string(),
  address: z.string(),
  date_of_birth: z.coerce.date(),
  place_of_birth: z.string(),
  ktp_photo_url: z.string(),
  username: z.string().nullable()
});

export type RegisterUserInput = z.infer<typeof registerUserInputSchema>;

// OCR result schema
export const ocrResultSchema = z.object({
  full_name: z.string(),
  nik: z.string(),
  address: z.string(),
  date_of_birth: z.string(),
  place_of_birth: z.string()
});

export type OcrResult = z.infer<typeof ocrResultSchema>;

// Report status enum
export const reportStatusSchema = z.enum(['pending', 'in_progress', 'resolved', 'rejected']);
export type ReportStatus = z.infer<typeof reportStatusSchema>;

// Report schema
export const reportSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  status: reportStatusSchema,
  photo_urls: z.array(z.string()).nullable(),
  admin_response: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Report = z.infer<typeof reportSchema>;

// Create report input schema
export const createReportInputSchema = z.object({
  user_id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  photo_urls: z.array(z.string()).nullable()
});

export type CreateReportInput = z.infer<typeof createReportInputSchema>;

// Update report input schema
export const updateReportInputSchema = z.object({
  id: z.string(),
  status: reportStatusSchema.optional(),
  admin_response: z.string().nullable().optional()
});

export type UpdateReportInput = z.infer<typeof updateReportInputSchema>;

// Letter type enum
export const letterTypeSchema = z.enum(['domicile', 'rt_introduction', 'income', 'other']);
export type LetterType = z.infer<typeof letterTypeSchema>;

// Letter status enum
export const letterStatusSchema = z.enum(['pending', 'approved', 'rejected', 'ready']);
export type LetterStatus = z.infer<typeof letterStatusSchema>;

// Letter schema
export const letterSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  type: letterTypeSchema,
  purpose: z.string(),
  status: letterStatusSchema,
  admin_notes: z.string().nullable(),
  pdf_url: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Letter = z.infer<typeof letterSchema>;

// Create letter input schema
export const createLetterInputSchema = z.object({
  user_id: z.string(),
  type: letterTypeSchema,
  purpose: z.string()
});

export type CreateLetterInput = z.infer<typeof createLetterInputSchema>;

// Update letter input schema
export const updateLetterInputSchema = z.object({
  id: z.string(),
  status: letterStatusSchema.optional(),
  admin_notes: z.string().nullable().optional(),
  pdf_url: z.string().nullable().optional()
});

export type UpdateLetterInput = z.infer<typeof updateLetterInputSchema>;

// Announcement schema
export const announcementSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  photo_urls: z.array(z.string()).nullable(),
  created_by: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Announcement = z.infer<typeof announcementSchema>;

// Create announcement input schema
export const createAnnouncementInputSchema = z.object({
  title: z.string(),
  content: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  photo_urls: z.array(z.string()).nullable(),
  created_by: z.string()
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementInputSchema>;

// Forum post schema
export const forumPostSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  title: z.string(),
  content: z.string(),
  photo_urls: z.array(z.string()).nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type ForumPost = z.infer<typeof forumPostSchema>;

// Create forum post input schema
export const createForumPostInputSchema = z.object({
  user_id: z.string(),
  title: z.string(),
  content: z.string(),
  photo_urls: z.array(z.string()).nullable()
});

export type CreateForumPostInput = z.infer<typeof createForumPostInputSchema>;

// Voting schema
export const votingSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  options: z.array(z.string()),
  votes: z.array(z.object({
    user_id: z.string(),
    option_index: z.number().int()
  })),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  created_by: z.string(),
  created_at: z.coerce.date()
});

export type Voting = z.infer<typeof votingSchema>;

// Create voting input schema
export const createVotingInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  options: z.array(z.string()).min(2),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  created_by: z.string()
});

export type CreateVotingInput = z.infer<typeof createVotingInputSchema>;

// Cast vote input schema
export const castVoteInputSchema = z.object({
  voting_id: z.string(),
  user_id: z.string(),
  option_index: z.number().int()
});

export type CastVoteInput = z.infer<typeof castVoteInputSchema>;

// Fund transaction schema
export const fundTransactionSchema = z.object({
  id: z.string(),
  type: z.enum(['income', 'expense']),
  amount: z.number(),
  description: z.string(),
  category: z.string(),
  receipt_url: z.string().nullable(),
  created_by: z.string(),
  created_at: z.coerce.date()
});

export type FundTransaction = z.infer<typeof fundTransactionSchema>;

// Create fund transaction input schema
export const createFundTransactionInputSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  description: z.string(),
  category: z.string(),
  receipt_url: z.string().nullable(),
  created_by: z.string()
});

export type CreateFundTransactionInput = z.infer<typeof createFundTransactionInputSchema>;

// Activity event schema
export const activityEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  event_date: z.coerce.date(),
  location: z.string().nullable(),
  photo_urls: z.array(z.string()).nullable(),
  created_by: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type ActivityEvent = z.infer<typeof activityEventSchema>;

// Create activity event input schema
export const createActivityEventInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  event_date: z.coerce.date(),
  location: z.string().nullable(),
  photo_urls: z.array(z.string()).nullable(),
  created_by: z.string()
});

export type CreateActivityEventInput = z.infer<typeof createActivityEventInputSchema>;

// Message schema
export const messageSchema = z.object({
  id: z.string(),
  sender_id: z.string(),
  recipient_id: z.string().nullable(), // null for broadcast messages
  subject: z.string(),
  content: z.string(),
  is_read: z.boolean(),
  created_at: z.coerce.date()
});

export type Message = z.infer<typeof messageSchema>;

// Create message input schema
export const createMessageInputSchema = z.object({
  sender_id: z.string(),
  recipient_id: z.string().nullable(),
  subject: z.string(),
  content: z.string()
});

export type CreateMessageInput = z.infer<typeof createMessageInputSchema>;
