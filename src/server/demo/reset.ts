/**
 * Initialize the demo on its first visit. Only an explicit reset clears its data.
 *
 * It empties every table, so it is fenced twice. It runs only in a demo build, and it
 * refuses a database that holds any account that is not a demo account: pointed at a real
 * congregation's database by mistake, it throws and changes nothing.
 */
import { desc, eq, inArray, sql } from "drizzle-orm";
import { DEMO_CASEWORK_PERSONAS, DEMO_EMAIL_DOMAIN, demoEmail, isDemo } from "@/lib/demo";
import { journeyTemplates, sfDayCache, users } from "@/server/db/schema";
import type { Db } from "@/server/db/types";
import { DEFAULT_TEMPLATES, JOURNEY_KEYS } from "@/server/journeys/templates";
import { chicagoToday } from "@/server/lifecycle/window";
import { demoSalesforce } from "./salesforce";
import { insertDemoTeam, seedDemoStory } from "./seed";

export class NotADemoDatabase extends Error {
  constructor() {
    super("This database holds accounts that are not demo accounts");
    this.name = "NotADemoDatabase";
  }
}

const MARK = "demo:seeded";
/** An arbitrary number: the lock two resets wait on, so they cannot both empty the tables. */
const LOCK = 7_231_126;

/** When the story was last written, or null before initialization. */
async function seededAt(db: Db): Promise<Date | null> {
  const [row] = await db.select({ data: sfDayCache.data }).from(sfDayCache).where(eq(sfDayCache.key, MARK)).orderBy(desc(sfDayCache.day)).limit(1);
  if (!row) return null;
  const at = new Date(String((row.data as { at?: unknown } | null)?.at));
  return Number.isNaN(at.getTime()) ? new Date(0) : at;
}

/** "Start over" does nothing when the story was written this recently: a double press, or someone leaning on the button. */
export const START_OVER_GAP_MS = 30_000;

/** Throws unless every account in the database is a demo account (an empty database passes). */
export async function assertDemoDatabase(db: Db): Promise<void> {
  if (!isDemo()) throw new NotADemoDatabase();
  const [other] = await db.select({ id: users.id }).from(users).where(sql`${users.email} not like ${`%${DEMO_EMAIL_DOMAIN}`}`).limit(1);
  if (other) throw new NotADemoDatabase();
}

/**
 * Write the starting story under a lock. Initialization only adds data to an uninitialized demo.
 * An explicit reset clears the existing data first.
 */
export async function resetDemo(db: Db, now: Date = new Date(), opts: { initializeOnly?: boolean; minGapMs?: number } = {}): Promise<{ reset: boolean; failed: string[] }> {
  const today = chicagoToday(now);
  const team = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK})`);
    await assertDemoDatabase(tx);
    const last = await seededAt(tx);
    if (last && (opts.initializeOnly || now.getTime() - last.getTime() < (opts.minGapMs ?? 0))) return null;
    if (opts.initializeOnly) {
      // Keep existing records even if a demo database was created without a seed marker.
      const [existingUser] = await tx.select({ id: users.id }).from(users).limit(1);
      if (existingUser) return null;
    } else {
      // Both drivers (Neon at run time, PGlite in tests) answer with `rows`.
      const tables = (await tx.execute(sql`select tablename from pg_tables where schemaname = 'public'`)) as unknown as { rows: { tablename: string }[] };
      const names = tables.rows.map((r) => `"${r.tablename.replace(/"/g, "")}"`);
      if (names.length > 0) await tx.execute(sql.raw(`truncate ${names.join(", ")} restart identity cascade`));
    }
    await tx.insert(journeyTemplates).values(JOURNEY_KEYS.map((key) => ({ key, name: DEFAULT_TEMPLATES[key].name, steps: DEFAULT_TEMPLATES[key].steps }))).onConflictDoNothing();
    await tx.insert(sfDayCache).values({ key: MARK, day: today, data: { at: now.toISOString() } });
    return insertDemoTeam(tx);
  });
  if (!team) return { reset: false, failed: [] };
  // Outside the lock: the accounts exist already, so a visitor arriving now gets in and sees the story fill.
  const failed = await seedDemoStory(db, demoSalesforce(() => now), team, now);
  return { reset: true, failed };
}

/** Seed a fresh demo once. Visits on later days keep the same data. */
export async function ensureDemoInitialized(db: Db, now: Date = new Date()): Promise<void> {
  if (await seededAt(db)) return;
  await resetDemo(db, now, { initializeOnly: true });
}

/** Add new fictional staff to an already seeded demo without resetting its records. */
export async function ensureDemoCaseworkStaff(db: Db): Promise<void> {
  await assertDemoDatabase(db);
  const staff = DEMO_CASEWORK_PERSONAS.map((persona) => ({
    email: demoEmail(persona.key),
    name: persona.name,
    role: persona.role,
    active: true,
    summaryPref: "none" as const,
  }));
  const existing = await db.select({ email: users.email, name: users.name }).from(users)
    .where(inArray(users.email, staff.map(({ email }) => email)));
  const changes = staff.filter(({ email, name }) => existing.find((row) => row.email === email)?.name !== name);
  if (changes.length === 0) return;
  await db.insert(users).values(changes).onConflictDoUpdate({
    target: users.email,
    set: { name: sql`excluded.name` },
  });
}
