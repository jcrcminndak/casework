'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getDb } from '@/server/db/client';
import { jcrcIntakeReports, jcrcCases } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from './access';
import { pendingReportStatuses } from './intake-status';

function field(form: FormData, key: string, max: number) {
  const value = form.get(key);
  if (value === null) return '';
  if (typeof value !== 'string' || value.length > max) throw new Error('Invalid report input');
  return value.trim();
}

export async function submitReport(form: FormData) {
  const actor = await requireCaseActor();
  const title = field(form, 'title', 200);
  const body = field(form, 'body', 20000);
  if (!title || !body) throw new Error('Title and report required');

  const [report] = await getDb().insert(jcrcIntakeReports).values({
    title,
    body,
    reporterName: field(form, 'reporterName', 200) || null,
    reporterEmail: field(form, 'reporterEmail', 320) || null,
    reporterPhone: field(form, 'reporterPhone', 100) || null,
    submittedBy: actor.id,
    source: 'staff',
  }).returning({ id: jcrcIntakeReports.id });

  revalidatePath('/cases');
  revalidatePath('/');
  redirect('/cases?report=' + report.id);
}

export async function reviewReport(form: FormData) {
  const actor = await requireCaseActor();
  const id = field(form, 'id', 36);
  const action = field(form, 'action', 30);
  const notes = field(form, 'notes', 20000);
  if (!uuidPattern.test(id) || !['under_review', 'archived', 'converted', 'linked'].includes(action)) {
    throw new Error('Invalid review');
  }

  await getDb().transaction(async tx => {
    const [report] = await tx.select().from(jcrcIntakeReports).where(eq(jcrcIntakeReports.id, id)).for('update');
    if (!report || !pendingReportStatuses.includes(report.status)) throw new Error('Report already resolved');

    let caseId: string | null = null;
    if (action === 'converted') {
      const [created] = await tx.insert(jcrcCases).values({
        title: report.title,
        description: report.body,
        status: 'new',
        createdBy: actor.id,
      }).returning({ id: jcrcCases.id });
      caseId = created.id;
    }
    if (action === 'linked') {
      const target = field(form, 'caseId', 36);
      if (!uuidPattern.test(target)) throw new Error('Select a case');
      const [existing] = await tx.select({ id: jcrcCases.id }).from(jcrcCases).where(eq(jcrcCases.id, target));
      if (!existing) throw new Error('Case unavailable');
      caseId = existing.id;
    }

    const now = new Date();
    await tx.update(jcrcIntakeReports).set({
      status: action,
      caseId,
      reviewNotes: notes || null,
      reviewedBy: actor.id,
      reviewedAt: now,
      updatedAt: now,
    }).where(eq(jcrcIntakeReports.id, id));
  });

  revalidatePath('/cases');
  revalidatePath('/');
}
