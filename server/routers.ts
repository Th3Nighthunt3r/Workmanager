import { eq } from "drizzle-orm";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { invokeLLM } from "./_core/llm";
import {
  teams,
  teamMembers,
  tasks,
  channels,
  messages,
  pages,
  addons,
  notifications,
  attachments,
  channelMembers,
} from "../drizzle/schema";
import {
  getTeamsByUserId,
  getTeamById,
  getTeamMembers,
  getTasksByTeam,
  getTasksByAssignee,
  getTaskById,
  getChannelsByTeam,
  getChannelById,
  getMessagesByChannel,
  getThreadMessages,
  getPagesByTeam,
  getPageById,
  getAddonsByTeam,
  getNotificationsByUser,
  getUnreadNotifications,
  getActivityLog,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Team procedures
  team: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getTeamsByUserId(ctx.user.id);
    }),

    get: protectedProcedure.input(z.object({ teamId: z.number() })).query(async ({ input }) => {
      return await getTeamById(input.teamId);
    }),

    create: protectedProcedure
      .input(z.object({ name: z.string(), description: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(teams).values({
          name: input.name,
          description: input.description,
          ownerId: ctx.user.id,
        });

        // Auto-add creator as admin member
        await db.insert(teamMembers).values({
          teamId: result[0].insertId,
          userId: ctx.user.id,
          role: "admin",
        });

        return { id: result[0].insertId, ...input };
      }),

    members: protectedProcedure
      .input(z.object({ teamId: z.number() }))
      .query(async ({ input }) => {
        return await getTeamMembers(input.teamId);
      }),

    addMember: protectedProcedure
      .input(z.object({ teamId: z.number(), userId: z.number(), role: z.enum(["admin", "manager", "member"]) }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(teamMembers).values({
          teamId: input.teamId,
          userId: input.userId,
          role: input.role,
        });

        return { success: true };
      }),

    updateMemberRole: protectedProcedure
      .input(z.object({ teamId: z.number(), userId: z.number(), role: z.enum(["admin", "manager", "member"]) }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(teamMembers)
          .set({ role: input.role })
          .where(eq(teamMembers.teamId, input.teamId));

        return { success: true };
      }),
  }),

  // Task procedures
  task: router({
    list: protectedProcedure.input(z.object({ teamId: z.number() })).query(async ({ input }) => {
      return await getTasksByTeam(input.teamId);
    }),

    assigned: protectedProcedure.query(async ({ ctx }) => {
      return await getTasksByAssignee(ctx.user.id);
    }),

    get: protectedProcedure.input(z.object({ taskId: z.number() })).query(async ({ input }) => {
      return await getTaskById(input.taskId);
    }),

    create: protectedProcedure
      .input(
        z.object({
          teamId: z.number(),
          title: z.string(),
          description: z.string().optional(),
          priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
          assigneeId: z.number().optional(),
          dueDate: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(tasks).values({
          teamId: input.teamId,
          title: input.title,
          description: input.description,
          priority: input.priority || "medium",
          assigneeId: input.assigneeId,
          createdById: ctx.user.id,
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        });

        return { id: result[0].insertId, ...input };
      }),

    update: protectedProcedure
      .input(
        z.object({
          taskId: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["todo", "in_progress", "done"]).optional(),
          priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
          assigneeId: z.number().nullable().optional(),
          dueDate: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updateData: Record<string, unknown> = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.status !== undefined) updateData.status = input.status;
        if (input.priority !== undefined) updateData.priority = input.priority;
        if (input.assigneeId !== undefined) updateData.assigneeId = input.assigneeId;
        if (input.dueDate !== undefined) updateData.dueDate = input.dueDate ? new Date(input.dueDate) : null;

        await db.update(tasks).set(updateData).where(eq(tasks.id, input.taskId));

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ taskId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(tasks).where(eq(tasks.id, input.taskId));

        return { success: true };
      }),
  }),

  // Channel procedures
  channel: router({
    list: protectedProcedure.input(z.object({ teamId: z.number() })).query(async ({ input }) => {
      return await getChannelsByTeam(input.teamId);
    }),

    get: protectedProcedure.input(z.object({ channelId: z.number() })).query(async ({ input }) => {
      return await getChannelById(input.channelId);
    }),

    create: protectedProcedure
      .input(
        z.object({
          teamId: z.number(),
          name: z.string(),
          description: z.string().optional(),
          isPrivate: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(channels).values({
          teamId: input.teamId,
          name: input.name,
          description: input.description,
          isPrivate: input.isPrivate || false,
          createdById: ctx.user.id,
        });

        // Add creator as member
        await db.insert(channelMembers).values({
          channelId: result[0].insertId,
          userId: ctx.user.id,
        });

        return { id: result[0].insertId, ...input };
      }),
  }),

  // Message procedures
  message: router({
    list: protectedProcedure
      .input(z.object({ channelId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await getMessagesByChannel(input.channelId, input.limit);
      }),

    thread: protectedProcedure
      .input(z.object({ parentId: z.number() }))
      .query(async ({ input }) => {
        return await getThreadMessages(input.parentId);
      }),

    send: protectedProcedure
      .input(
        z.object({
          channelId: z.number(),
          content: z.string(),
          threadParentId: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(messages).values({
          channelId: input.channelId,
          authorId: ctx.user.id,
          content: input.content,
          threadParentId: input.threadParentId,
        });

        return { id: result[0].insertId, ...input };
      }),
  }),

  // Page procedures
  page: router({
    list: protectedProcedure.input(z.object({ teamId: z.number() })).query(async ({ input }) => {
      return await getPagesByTeam(input.teamId);
    }),

    get: protectedProcedure.input(z.object({ pageId: z.number() })).query(async ({ input }) => {
      return await getPageById(input.pageId);
    }),

    create: protectedProcedure
      .input(
        z.object({
          teamId: z.number(),
          title: z.string(),
          content: z.string().optional(),
          parentPageId: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(pages).values({
          teamId: input.teamId,
          title: input.title,
          content: input.content,
          parentPageId: input.parentPageId,
          createdById: ctx.user.id,
        });

        return { id: result[0].insertId, ...input };
      }),

    update: protectedProcedure
      .input(
        z.object({
          pageId: z.number(),
          title: z.string().optional(),
          content: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updateData: Record<string, unknown> = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.content !== undefined) updateData.content = input.content;

        await db.update(pages).set(updateData).where(eq(pages.id, input.pageId));

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ pageId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(pages).where(eq(pages.id, input.pageId));

        return { success: true };
      }),
  }),

  // Addon procedures
  addon: router({
    list: protectedProcedure.input(z.object({ teamId: z.number() })).query(async ({ input }) => {
      return await getAddonsByTeam(input.teamId);
    }),

    create: protectedProcedure
      .input(
        z.object({
          teamId: z.number(),
          name: z.string(),
          description: z.string().optional(),
          version: z.string(),
          author: z.string().optional(),
          repositoryUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(addons).values({
          teamId: input.teamId,
          name: input.name,
          description: input.description,
          version: input.version,
          author: input.author,
          repositoryUrl: input.repositoryUrl,
        });

        return { id: result[0].insertId, ...input };
      }),

    toggle: protectedProcedure
      .input(z.object({ addonId: z.number(), isEnabled: z.boolean() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.update(addons).set({ isEnabled: input.isEnabled }).where(eq(addons.id, input.addonId));

        return { success: true };
      }),
  }),

  // Notification procedures
  notification: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await getNotificationsByUser(ctx.user.id, input.limit);
      }),

    unread: protectedProcedure.query(async ({ ctx }) => {
      return await getUnreadNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(notifications)
          .set({ isRead: true })
          .where(eq(notifications.id, input.notificationId));

        return { success: true };
      }),

    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, ctx.user.id));

      return { success: true };
    }),
  }),

  // Activity log procedures
  activity: router({
    list: protectedProcedure
      .input(z.object({ teamId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await getActivityLog(input.teamId, input.limit);
      }),
  }),

  // LLM integration procedures
  llm: router({
    generateTask: protectedProcedure
      .input(z.object({ teamId: z.number(), briefDescription: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let title = input.briefDescription.substring(0, 100);
        let description = input.briefDescription;

        try {
          const result = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are a project management assistant. Given a brief task description, generate a clear, actionable task title and a detailed description. Respond with JSON: {"title": "...", "description": "..."}.`,
              },
              {
                role: "user",
                content: `Generate a task from this brief: ${input.briefDescription}`,
              },
            ],
            responseFormat: { type: "json_object" },
          });

          const content = result.choices[0]?.message?.content;
          if (typeof content === "string") {
            const parsed = JSON.parse(content);
            title = parsed.title || title;
            description = parsed.description || description;
          }
        } catch {
          // Fall through to create task with original description
        }

        const insertResult = await db.insert(tasks).values({
          teamId: input.teamId,
          title,
          description,
          status: "todo",
          priority: "medium",
          createdById: ctx.user.id,
        });

        return { success: true, taskId: insertResult[0].insertId, title, description };
      }),

    generateBreakdown: protectedProcedure
      .input(z.object({ teamId: z.number(), taskDescription: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let parentTitle = input.taskDescription.substring(0, 100);
        let subtasks: string[] = [];

        try {
          const result = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are a project management assistant. Break down the given task into 3-6 specific subtasks. Respond with JSON: {"title": "main task title", "subtasks": ["subtask 1", "subtask 2", ...]}.`,
              },
              {
                role: "user",
                content: `Break down this task: ${input.taskDescription}`,
              },
            ],
            responseFormat: { type: "json_object" },
          });

          const content = result.choices[0]?.message?.content;
          if (typeof content === "string") {
            const parsed = JSON.parse(content);
            parentTitle = parsed.title || parentTitle;
            subtasks = parsed.subtasks || [];
          }
        } catch {
          subtasks = [
            `Research and plan: ${input.taskDescription}`,
            `Implement: ${input.taskDescription}`,
            `Test and review: ${input.taskDescription}`,
          ];
        }

        const parentTask = await db.insert(tasks).values({
          teamId: input.teamId,
          title: parentTitle,
          description: input.taskDescription,
          status: "todo",
          priority: "high",
          createdById: ctx.user.id,
        });

        for (const subtaskTitle of subtasks) {
          await db.insert(tasks).values({
            teamId: input.teamId,
            title: subtaskTitle,
            status: "todo",
            priority: "medium",
            createdById: ctx.user.id,
          });
        }

        return { success: true, taskId: parentTask[0].insertId, subtaskCount: subtasks.length };
      }),

    summarizeThread: protectedProcedure
      .input(z.object({ channelId: z.number() }))
      .query(async ({ input }) => {
        const channelMessages = await getMessagesByChannel(input.channelId, 50);

        if (channelMessages.length === 0) {
          return { summary: "No messages to summarize.", messageCount: 0 };
        }

        let summary = `${channelMessages.length} messages in this channel.`;

        try {
          const messageText = channelMessages
            .map((m) => `[${new Date(m.createdAt).toLocaleString()}]: ${m.content}`)
            .join("\n");

          const result = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `You are a helpful assistant. Summarize the following channel messages in 2-3 sentences, highlighting key decisions and action items.`,
              },
              {
                role: "user",
                content: messageText,
              },
            ],
          });

          const content = result.choices[0]?.message?.content;
          if (typeof content === "string") {
            summary = content;
          }
        } catch {
          // Fall through to simple summary
        }

        return { summary, messageCount: channelMessages.length };
      }),
  }),
});

export type AppRouter = typeof appRouter;
