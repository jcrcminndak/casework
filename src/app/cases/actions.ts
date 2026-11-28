"use server";
import { and, eq, inArray } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcCases, jcrcCollaborators, users } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from './access';

export async function saveCase(form: FormData) {
  const actor = await requireCaseActor();
  const value = (key: string, max: number) => {
    const v = form.get(key);
    if (v === null) return '';
    if (typeof v !== 'string' || v.length > max) throw new Error('Invalid case input');
    return v.trim();
  };
  const id = value('id', 36);
  const title = value('title', 200);
  const status = value('status', 10);
  const lead = value('lead', 36) || null;
  const incidentDate = value('incidentDate', 10) || null;
  const collaborators = [...new Set(form.getAll('collaborators'))];
  if (!title || (id && !uuidPattern.test(id)) || (status !== 'new' && status !== 'active' && status !== 'closed') || (lead && !uuidPattern.test(lead)) || (status === 'new' && lead) || (status === 'active' && !lead) || (incidentDate && !/^\d{4}-\d{2}-\d{2}$/.test(incidentDate)) || collaborators.length > 100 || collaborators.some(v => typeof v !== 'string' || !uuidPattern.test(v) || v === lead)) throw new Error('Invalid case input');
  const assigned = [...(lead ? [lead] : []), ...collaborators as string[]];
  const fields = { title, description: value('description', 20000) || null, category: value('category', 100) || null, location: value('location', 300) || null, incidentDate, status, leadUserId: lead, resolution: value('resolution', 20000) || null } as const;
  const saved = await getDb().transaction(async tx => {
    if (assigned.length) {
      const eligible = await tx.select({id: users.id}).from(users).where(and(eq(users.active,true), inArray(users.role,['owner','clergy']), inArray(users.id,assigned)));
      if (eligible.length !== assigned.length) throw new Error('Invalid staff assignment');
    }
    const [old] = id ? await tx.select().from(jcrcCases).where(eq(jcrcCases.id,id)).for('update') : [];
    if (id && !old) throw new Error('Case unavailable');
    const closedAt = status === 'closed' ? old?.closedAt ?? new Date() : null;
    const [row] = id ? await tx.update(jcrcCases).set({...fields,closedAt}).where(eq(jcrcCases.id,id)).returning({id:jcrcCases.id}) : await tx.insert(jcrcCases).values({...fields,closedAt,createdBy:actor.id}).returning({id:jcrcCases.id});
    await tx.delete(jcrcCollaborators).where(eq(jcrcCollaborators.caseId,row.id));
    if (collaborators.length) await tx.insert(jcrcCollaborators).values((collaborators as string[]).map(userId => ({caseId:row.id,userId})));
    return row.id;
  });
  revalidatePath('/cases');
  redirect('/cases?id='+saved);
}
