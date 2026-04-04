import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertUser,
  users,
  teams,
  teamMembers,
  tasks,
  channels,
  messages,
  pages,
  attachments,
  addons,
  notifications,
  notificationPreferences,
  activityLog,
  channelMembers,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const url = new URL(process.env.DATABASE_URL);
      const pool = mysql.createPool({
        host: url.hostname,
        port: parseInt(url.port) || 3306,
        user: url.username,
        password: decodeURIComponent(url.password),
        database: url.pathname.replace(/^\//, ""),
        ssl: { rejectUnauthorized: false },
        waitForConnections: true,
        connectionLimit: 10,
      });
      _db = drizzle(pool);
      console.log("[Database] Pool created for", url.hostname);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "avatar", "passwordHash", "passwordSalt"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Team queries
export async function getTeamsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(teams)
    .where(eq(teams.ownerId, userId));
}

export async function getTeamById(teamId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getTeamMembers(teamId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId));
}

// Task queries
export async function getTasksByTeam(teamId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(tasks)
    .where(eq(tasks.teamId, teamId))
    .orderBy(desc(tasks.createdAt));
}

export async function getTasksByAssignee(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(tasks)
    .where(eq(tasks.assigneeId, userId))
    .orderBy(desc(tasks.createdAt));
}

export async function getTaskById(taskId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Channel queries
export async function getChannelsByTeam(teamId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(channels)
    .where(eq(channels.teamId, teamId))
    .orderBy(desc(channels.createdAt));
}

export async function getChannelById(channelId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(channels)
    .where(eq(channels.id, channelId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Message queries
export async function getMessagesByChannel(channelId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(messages)
    .where(eq(messages.channelId, channelId))
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function getThreadMessages(parentId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(messages)
    .where(eq(messages.threadParentId, parentId))
    .orderBy(desc(messages.createdAt));
}

// Page queries
export async function getPagesByTeam(teamId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(pages)
    .where(eq(pages.teamId, teamId))
    .orderBy(desc(pages.createdAt));
}

export async function getPageById(pageId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(pages).where(eq(pages.id, pageId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Attachment queries
export async function getAttachmentsByTask(taskId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(attachments).where(eq(attachments.taskId, taskId));
}

export async function getAttachmentsByMessage(messageId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(attachments)
    .where(eq(attachments.messageId, messageId));
}

// Addon queries
export async function getAddonsByTeam(teamId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(addons).where(eq(addons.teamId, teamId));
}

export async function getAddonById(addonId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(addons).where(eq(addons.id, addonId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Notification queries
export async function getNotificationsByUser(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
    .orderBy(desc(notifications.createdAt));
}

// Activity log queries
export async function getActivityLog(teamId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(activityLog)
    .where(eq(activityLog.teamId, teamId))
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
}
