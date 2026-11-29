"use server";
import { and, eq, inArray } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcCases, jcrcCollaborators, jcrcCaseIndividuals, jcrcCaseInstitutions, users } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from './access';
import { caseCategories } from './categories';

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
  const requestedStatus = id ? value('status', 10) : 'open';
  const lead = value('lead', 36) || null;
  const status = requestedStatus === 'closed' ? 'closed' : lead ? 'active' : 'new';
  const category = value('category', 100) || null;
  const incidentDate = value('incidentDate', 10) || null;
  const collaborators = [...new Set(form.getAll('collaborators'))];
  if (!title || (id && !uuidPattern.test(id)) || !['open', 'closed', 'new', 'active'].includes(requestedStatus) || (lead && !uuidPattern.test(lead)) || (incidentDate && !/^\d{4}-\d{2}-\d{2}$/.test(incidentDate)) || collaborators.length > 100 || collaborators.some(v => typeof v !== 'string' || !uuidPattern.test(v) || v === lead)) throw new Error('Invalid case input');
  const assigned = [...(lead ? [lead] : []), ...collaborators as string[]];
  const fields = { title, description: value('description', 20000) || null, category, location: value('location', 300) || null, incidentDate, status, leadUserId: lead, resolution: value('resolution', 20000) || null } as const;
  const saved = await getDb().transaction(async tx => {
    if (assigned.length) {
      const eligible = await tx.select({id: users.id}).from(users).where(and(eq(users.active,true), inArray(users.role,['owner','clergy']), inArray(users.id,assigned)));
      if (eligible.length !== assigned.length) throw new Error('Invalid staff assignment');
    }
    const [old] = id ? await tx.select().from(jcrcCases).where(eq(jcrcCases.id,id)).for('update') : [];
    if (id && !old) throw new Error('Case unavailable');
    if (category && category !== old?.category && !caseCategories.includes(category)) {
      throw new Error('Invalid case category');
    }
    const closedAt = status === 'closed' ? old?.closedAt ?? new Date() : null;
    const [row] = id ? await tx.update(jcrcCases).set({...fields,closedAt}).where(eq(jcrcCases.id,id)).returning({id:jcrcCases.id}) : await tx.insert(jcrcCases).values({...fields,closedAt,createdBy:actor.id}).returning({id:jcrcCases.id});
    await tx.delete(jcrcCollaborators).where(eq(jcrcCollaborators.caseId,row.id));
    if (collaborators.length) await tx.insert(jcrcCollaborators).values((collaborators as string[]).map(userId => ({caseId:row.id,userId})));
    if (form.get('relationshipsPresent') === 'yes') {
      const ids = (key:string) => [...new Set(form.getAll(key))].map(v=>{if(typeof v!=='string'||!uuidPattern.test(v))throw new Error('Invalid relationship');return v;});
      const people=ids('individuals'), institutions=ids('institutions');
      if(people.length>500||institutions.length>500)throw new Error('Too many relationships');
      const oldPeople=await tx.select().from(jcrcCaseIndividuals).where(eq(jcrcCaseIndividuals.caseId,row.id));
      for(const old of oldPeople)if(!people.includes(old.individualId))await tx.delete(jcrcCaseIndividuals).where(and(eq(jcrcCaseIndividuals.caseId,row.id),eq(jcrcCaseIndividuals.individualId,old.individualId)));
      const added=people.filter(individualId=>!oldPeople.some(p=>p.individualId===individualId));
      if(added.length)await tx.insert(jcrcCaseIndividuals).values(added.map(individualId=>({caseId:row.id,individualId})));
      await tx.delete(jcrcCaseInstitutions).where(eq(jcrcCaseInstitutions.caseId,row.id));
      if(institutions.length)await tx.insert(jcrcCaseInstitutions).values(institutions.map(institutionId=>({caseId:row.id,institutionId})));
    }
    return row.id;
  });
  revalidatePath('/');
  revalidatePath('/cases');
  revalidatePath('/contacts');
  redirect(`/cases?id=${saved}&saved=${id ? 'updated' : 'created'}#case-save-status`);
}
