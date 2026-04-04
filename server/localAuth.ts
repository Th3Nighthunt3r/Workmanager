import type { Express, Request, Response } from "express";
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import * as db from "./db";

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(salt + password + salt).digest("hex");
}

function makeOpenId(email: string): string {
  return "local:" + email.toLowerCase().trim();
}

export function registerLocalAuthRoutes(app: Express) {
  // Register new user
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { name, email, password } = req.body ?? {};

      if (!email || !password || !name) {
        res.status(400).json({ error: "name, email and password are required" });
        return;
      }

      const openId = makeOpenId(email);
      const existing = await db.getUserByOpenId(openId);
      if (existing) {
        res.status(409).json({ error: "User already exists" });
        return;
      }

      const salt = randomBytes(16).toString("hex");
      const hash = hashPassword(password, salt);

      await db.upsertUser({
        openId,
        name,
        email,
        loginMethod: "local",
        passwordHash: hash,
        passwordSalt: salt,
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(openId, {
        name,
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.json({ success: true });
    } catch (err) {
      console.error("[Auth] Register failed:", err);
      const e = err instanceof Error ? err : new Error(String(err));
      const cause = [(e as any).code, (e as any).sqlMessage, (e as any).errno, e.cause ? String(e.cause) : undefined].filter(Boolean).join(" | ") || undefined;
      res.status(500).json({ error: "Registration failed: " + String(err), cause });
    }
  });

  // Login existing user
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body ?? {};

      if (!email || !password) {
        res.status(400).json({ error: "email and password are required" });
        return;
      }

      const openId = makeOpenId(email);
      const user = await db.getUserByOpenId(openId);

      if (!user || !user.passwordHash || !user.passwordSalt) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
      }

      const hash = hashPassword(password, user.passwordSalt);
      const expected = Buffer.from(user.passwordHash);
      const actual = Buffer.from(hash);

      if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
      }

      await db.upsertUser({ openId, lastSignedIn: new Date() });

      const sessionToken = await sdk.createSessionToken(openId, {
        name: user.name || email,
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.json({ success: true });
    } catch (err) {
      console.error("[Auth] Login failed:", err);
      const e = err instanceof Error ? err : new Error(String(err));
      const cause = [(e as any).code, (e as any).sqlMessage, (e as any).errno, e.cause ? String(e.cause) : undefined].filter(Boolean).join(" | ") || undefined;
      res.status(500).json({ error: "Login failed: " + String(err), cause });
    }
  });
}
