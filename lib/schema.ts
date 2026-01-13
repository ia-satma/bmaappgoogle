import { pgTable, varchar, boolean, jsonb, primaryKey, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { TicketType } from '@/types';

// Enums for Drizzle (must be defined outside table creation for reusability)
export const roleEnum = pgEnum('role', ['admin', 'attendee']);
export const ticketTypeEnum = pgEnum('ticket_type', [TicketType.FULL, TicketType.ACADEMIC, TicketType.SOCIAL]);
export const sessionTypeEnum = pgEnum('session_type', ['ACADEMIC', 'SOCIAL', 'KEYNOTE']);
export const sponsorLevelEnum = pgEnum('sponsor_level', ['Gold', 'Silver', 'Bronze', 'Media']);


// Users Table
export const usersTable = pgTable('users', {
  id: varchar('id', { length: 256 }).primaryKey(),
  email: varchar('email', { length: 256 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 256 }).notNull(),
  role: roleEnum('role').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(usersTable, ({ one, many }) => ({
  attendee: one(attendeesTable, { fields: [usersTable.id], references: [attendeesTable.userId] }),
}));

// Attendees Table
export const attendeesTable = pgTable('attendees', {
  id: varchar('id', { length: 256 }).primaryKey(),
  userId: varchar('user_id', { length: 256 }).unique().notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  email: varchar('email', { length: 256 }).unique().notNull(),
  ticketType: ticketTypeEnum('ticket_type').notNull(),
  isCheckedIn: boolean('is_checked_in').default(false).notNull(),
  qrCodeData: varchar('qr_code_data', { length: 256 }).unique().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const attendeesRelations = relations(attendeesTable, ({ one, many }) => ({
  user: one(usersTable, { fields: [attendeesTable.userId], references: [usersTable.id] }),
  favoriteSessions: many(attendeeFavoriteSessionsTable),
}));


// Speakers Table
export const speakersTable = pgTable('speakers', {
  id: varchar('id', { length: 256 }).primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  title: varchar('title', { length: 256 }).notNull(),
  bio: varchar('bio', { length: 1024 }).notNull(),
  photoUrl: varchar('photo_url', { length: 512 }),
  socialLinks: jsonb('social_links').$type<{ linkedin?: string; twitter?: string; website?: string }>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const speakersRelations = relations(speakersTable, ({ many }) => ({
  sessions: many(sessionsTable),
}));


// Sessions Table
export const sessionsTable = pgTable('sessions', {
  id: varchar('id', { length: 256 }).primaryKey(),
  title: varchar('title', { length: 256 }).notNull(),
  description: varchar('description', { length: 1024 }).notNull(),
  type: sessionTypeEnum('type').notNull(),
  speakerId: varchar('speaker_id', { length: 256 }).references(() => speakersTable.id, { onDelete: 'set null' }),
  time: varchar('time', { length: 256 }).notNull(), // e.g., "10:00 - 11:00"
  date: varchar('date', { length: 256 }).notNull(), // e.g., "YYYY-MM-DD"
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const sessionsRelations = relations(sessionsTable, ({ one, many }) => ({
  speaker: one(speakersTable, { fields: [sessionsTable.speakerId], references: [speakersTable.id] }),
  favoritedBy: many(attendeeFavoriteSessionsTable),
}));


// Attendee Favorite Sessions (Junction Table)
export const attendeeFavoriteSessionsTable = pgTable('attendee_favorite_sessions', {
  attendeeId: varchar('attendee_id', { length: 256 }).notNull().references(() => attendeesTable.id, { onDelete: 'cascade' }),
  sessionId: varchar('session_id', { length: 256 }).notNull().references(() => sessionsTable.id, { onDelete: 'cascade' }),
  favoritedAt: timestamp('favorited_at').defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.attendeeId, t.sessionId] }),
}));

export const attendeeFavoriteSessionsRelations = relations(attendeeFavoriteSessionsTable, ({ one }) => ({
  attendee: one(attendeesTable, { fields: [attendeeFavoriteSessionsTable.attendeeId], references: [attendeesTable.id] }),
  session: one(sessionsTable, { fields: [attendeeFavoriteSessionsTable.sessionId], references: [sessionsTable.id] }),
}));


// Sponsors Table
export const sponsorsTable = pgTable('sponsors', {
  id: varchar('id', { length: 256 }).primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  level: sponsorLevelEnum('level').notNull(),
  logoUrl: varchar('logo_url', { length: 512 }).notNull(),
  website: varchar('website', { length: 512 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


// Ticket Options Table
export const ticketOptionsTable = pgTable('ticket_options', {
  id: ticketTypeEnum('id').primaryKey(), // Using TicketType as ID
  name: varchar('name', { length: 256 }).notNull(),
  description: varchar('description', { length: 1024 }).notNull(),
  externalLink: varchar('external_link', { length: 512 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


// Hotels Table
export const hotelsTable = pgTable('hotels', {
  id: varchar('id', { length: 256 }).primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  address: varchar('address', { length: 512 }).notNull(),
  description: varchar('description', { length: 1024 }).notNull(),
  imageUrl: varchar('image_url', { length: 512 }),
  website: varchar('website', { length: 512 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('created_at').defaultNow().notNull(),
});