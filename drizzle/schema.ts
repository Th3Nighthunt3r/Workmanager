import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
  json,
  longtext,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 512 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  passwordHash: varchar("passwordHash", { length: 128 }),
  passwordSalt: varchar("passwordSalt", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Teams for organizing users and their work
 */
export const teams = mysqlTable("teams", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: int("ownerId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Team = typeof teams.$inferSelect;
export type InsertTeam = typeof teams.$inferInsert;

/**
 * Team members with roles and permissions
 */
export const teamMembers = mysqlTable("teamMembers", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["admin", "manager", "member"]).default("member").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = typeof teamMembers.$inferInsert;

/**
 * Tasks with assignments, priorities, and status
 */
export const tasks = mysqlTable(
  "tasks",
  {
    id: int("id").autoincrement().primaryKey(),
    teamId: int("teamId").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: longtext("description"),
    status: mysqlEnum("status", ["todo", "in_progress", "done"]).default("todo").notNull(),
    priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(),
    assigneeId: int("assigneeId"),
    createdById: int("createdById").notNull(),
    dueDate: timestamp("dueDate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teamIdIdx: index("tasks_teamId_idx").on(table.teamId),
    assigneeIdIdx: index("tasks_assigneeId_idx").on(table.assigneeId),
  })
);

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

/**
 * Channels for team communication
 */
export const channels = mysqlTable(
  "channels",
  {
    id: int("id").autoincrement().primaryKey(),
    teamId: int("teamId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    isPrivate: boolean("isPrivate").default(false).notNull(),
    createdById: int("createdById").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teamIdIdx: index("channels_teamId_idx").on(table.teamId),
  })
);

export type Channel = typeof channels.$inferSelect;
export type InsertChannel = typeof channels.$inferInsert;

/**
 * Channel members
 */
export const channelMembers = mysqlTable("channelMembers", {
  id: int("id").autoincrement().primaryKey(),
  channelId: int("channelId").notNull(),
  userId: int("userId").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type ChannelMember = typeof channelMembers.$inferSelect;
export type InsertChannelMember = typeof channelMembers.$inferInsert;

/**
 * Messages in channels with threading support
 */
export const messages = mysqlTable(
  "messages",
  {
    id: int("id").autoincrement().primaryKey(),
    channelId: int("channelId").notNull(),
    authorId: int("authorId").notNull(),
    content: longtext("content").notNull(),
    threadParentId: int("threadParentId"), // For threaded replies
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    channelIdIdx: index("messages_channelId_idx").on(table.channelId),
    threadParentIdIdx: index("messages_threadParentId_idx").on(table.threadParentId),
  })
);

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Work planner pages with rich content
 */
export const pages = mysqlTable(
  "pages",
  {
    id: int("id").autoincrement().primaryKey(),
    teamId: int("teamId").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    content: longtext("content"), // JSON structure for blocks
    parentPageId: int("parentPageId"), // For nested pages
    createdById: int("createdById").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teamIdIdx: index("pages_teamId_idx").on(table.teamId),
    parentPageIdIdx: index("pages_parentPageId_idx").on(table.parentPageId),
  })
);

export type Page = typeof pages.$inferSelect;
export type InsertPage = typeof pages.$inferInsert;

/**
 * File attachments for tasks, messages, and pages
 */
export const attachments = mysqlTable(
  "attachments",
  {
    id: int("id").autoincrement().primaryKey(),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    fileUrl: text("fileUrl").notNull(),
    fileKey: varchar("fileKey", { length: 512 }).notNull(),
    fileSize: int("fileSize"),
    mimeType: varchar("mimeType", { length: 100 }),
    taskId: int("taskId"),
    messageId: int("messageId"),
    pageId: int("pageId"),
    uploadedById: int("uploadedById").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    taskIdIdx: index("attachments_taskId_idx").on(table.taskId),
    messageIdIdx: index("attachments_messageId_idx").on(table.messageId),
    pageIdIdx: index("attachments_pageId_idx").on(table.pageId),
  })
);

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;

/**
 * Addon/Plugin registry
 */
export const addons = mysqlTable(
  "addons",
  {
    id: int("id").autoincrement().primaryKey(),
    teamId: int("teamId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    version: varchar("version", { length: 50 }).notNull(),
    isEnabled: boolean("isEnabled").default(true).notNull(),
    settings: json("settings"), // JSON config for addon
    author: varchar("author", { length: 255 }),
    repositoryUrl: text("repositoryUrl"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teamIdIdx: index("addons_teamId_idx").on(table.teamId),
  })
);

export type Addon = typeof addons.$inferSelect;
export type InsertAddon = typeof addons.$inferInsert;

/**
 * Notifications for users
 */
export const notifications = mysqlTable(
  "notifications",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    type: mysqlEnum("type", [
      "task_assigned",
      "task_updated",
      "deadline_approaching",
      "mention",
      "channel_message",
      "system",
    ]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    content: text("content"),
    relatedTaskId: int("relatedTaskId"),
    relatedMessageId: int("relatedMessageId"),
    isRead: boolean("isRead").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("notifications_userId_idx").on(table.userId),
  })
);

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * User preferences for notifications
 */
export const notificationPreferences = mysqlTable("notificationPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emailOnTaskAssigned: boolean("emailOnTaskAssigned").default(true).notNull(),
  emailOnMention: boolean("emailOnMention").default(true).notNull(),
  emailOnDeadline: boolean("emailOnDeadline").default(true).notNull(),
  inAppNotifications: boolean("inAppNotifications").default(true).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

/**
 * Activity log for tracking changes
 */
export const activityLog = mysqlTable(
  "activityLog",
  {
    id: int("id").autoincrement().primaryKey(),
    teamId: int("teamId").notNull(),
    userId: int("userId").notNull(),
    action: varchar("action", { length: 255 }).notNull(),
    entityType: varchar("entityType", { length: 100 }).notNull(),
    entityId: int("entityId").notNull(),
    details: json("details"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    teamIdIdx: index("activityLog_teamId_idx").on(table.teamId),
    userIdIdx: index("activityLog_userId_idx").on(table.userId),
  })
);

export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;
