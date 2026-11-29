import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { demoEmail, isDemo } from "@/lib/demo";
import {
  jcrcActivities, jcrcActivityCases, jcrcAttachments, jcrcCases, jcrcTasks, users,
} from "@/server/db/schema";
import type { Db } from "@/server/db/types";
import { addDays, chicagoToday } from "@/server/lifecycle/window";
import { assertDemoDatabase } from "./reset";

const unassignedId = "087718d7-7bd7-499d-8214-867ea25b13a1";
const activeId = "087718d7-7bd7-499d-8214-867ea25b13a2";
const closedId = "087718d7-7bd7-499d-8214-867ea25b13a3";

const sampleCategories = {
  [activeId]: { previous: "Flyering", current: "Flyers, graffiti, or symbols" },
  [unassignedId]: { previous: "Cyber/Social Media Threat", current: "Threat or physical incident" },
  [closedId]: { previous: "Property Damage or Vandalism", current: "Flyers, graffiti, or symbols" },
} as const;

/** Seed fictional examples and align their original categories with the demo dropdown. */
export async function ensureDemoCaseworkExamples(db: Db, now = new Date()): Promise<void> {
  if (!isDemo()) return;
  const existing = await db.select({ id: jcrcCases.id, category: jcrcCases.category, source: jcrcCases.source })
    .from(jcrcCases).where(inArray(jcrcCases.id, Object.keys(sampleCategories)));
  if (existing.some(record => record.id === activeId)) {
    const outdated = Object.entries(sampleCategories).filter(([id, { previous }]) =>
      existing.some(record => record.id === id && record.category === previous && record.source === "demo-example")
    );
    if (outdated.length) {
      await assertDemoDatabase(db);
      await db.transaction(async tx => {
        for (const [id, { previous, current }] of outdated) {
          await tx.update(jcrcCases).set({ category: current, updatedAt: jcrcCases.updatedAt })
            .where(and(eq(jcrcCases.id, id), eq(jcrcCases.source, "demo-example"), eq(jcrcCases.category, previous)));
        }
      });
    }
    return;
  }
  await assertDemoDatabase(db);

  const today = chicagoToday(now);
  const date = (offset: number) => addDays(today, offset);
  const at = (offset: number) => new Date(date(offset) + "T17:00:00Z");

  await db.transaction(async (tx) => {
    const staff = await tx.select({ id: users.id, email: users.email }).from(users)
      .where(inArray(users.email, [demoEmail("rabbi"), demoEmail("rabbi2")]));
    const administrator = staff.find(person => person.email === demoEmail("rabbi"))?.id;
    const educator = staff.find(person => person.email === demoEmail("rabbi2"))?.id;
    if (!administrator || !educator) return;

    // The active case claims the seed inside the same transaction as its related rows.
    // Concurrent visits wait on the primary key and skip the seed after the first commit.
    const [active] = await tx.insert(jcrcCases).values({
      id: activeId, title: "Flyers near Maple Crossing School", category: sampleCategories[activeId].current,
      description: "A parent reported antisemitic flyers near a fictional school. Staff are coordinating a follow-up with the district.",
      status: "active", source: "demo-example", leadUserId: educator, createdBy: administrator,
      incidentDate: date(-4), reportDate: date(-3), createdAt: at(-3),
    }).onConflictDoNothing({ target: jcrcCases.id }).returning({ id: jcrcCases.id });
    if (!active) return;

    await tx.insert(jcrcCases).values([
      {
        id: unassignedId, title: "Online message reported by a community center", category: sampleCategories[unassignedId].current,
        description: "A staff member at a fictional community center reported a threatening online message and requested a follow-up.",
        status: "new", source: "demo-example", createdBy: administrator, incidentDate: date(-1), reportDate: date(-1), createdAt: at(-1),
      },
      {
        id: closedId, title: "Graffiti at Willow Bend Library", category: sampleCategories[closedId].current,
        description: "A librarian at a fictional library reported antisemitic graffiti on an outdoor sign.",
        status: "closed", source: "demo-example", leadUserId: educator, createdBy: administrator,
        incidentDate: date(-10), reportDate: date(-10), createdAt: at(-10), closedAt: at(-4),
        resolution: "The library removed the graffiti and shared its updated reporting procedure with staff.",
      },
    ]).onConflictDoNothing({ target: jcrcCases.id });

    const [call, meeting] = await tx.insert(jcrcActivities).values([
      { authorId: educator, kind: "call", body: "Confirmed the timeline with the reporting parent and agreed on a follow-up.", occurredAt: at(-3), createdAt: at(-3) },
      { authorId: educator, kind: "meeting", body: "The library shared its response and updated reporting procedure.", occurredAt: at(-4), createdAt: at(-4) },
    ]).returning({ id: jcrcActivities.id });
    await tx.insert(jcrcActivityCases).values([
      { activityId: call.id, caseId: activeId }, { activityId: meeting.id, caseId: closedId },
    ]);
    await tx.insert(jcrcTasks).values([
      { title: "Confirm the district received the report", caseId: activeId, assignedUserId: administrator, createdBy: educator, dueDate: date(-1), priority: "high" },
      { title: "Schedule follow-up with the school", caseId: activeId, assignedUserId: educator, createdBy: administrator, dueDate: today },
      { title: "Check in with the reporting parent", caseId: activeId, assignedUserId: administrator, createdBy: educator, dueDate: today },
      { title: "Confirm the sign was cleaned", caseId: closedId, assignedUserId: educator, createdBy: administrator, dueDate: date(-4), completedAt: at(-4), completedBy: educator },
    ]);
    await tx.insert(jcrcAttachments).values({
      caseId: activeId, uploadedBy: educator, createdAt: at(-2), filename: "Fictional school report.txt",
      description: "A fictional evidence note for the demonstration.",
      content: Buffer.from("FICTIONAL DEMO EVIDENCE\nMaple Crossing School\nA parent reported finding flyers near a fictional school. The original material is omitted.\n"),
    });
  });
}
