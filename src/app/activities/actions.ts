'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcActivities, jcrcActivityCases, jcrcActivityIndividuals, jcrcActivityInstitutions } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
export async function saveActivity(form: FormData) {
  const actor = await requireCaseActor();
  const kind = form.get('kind'), body = form.get('body'), date = form.get('date');
  if (typeof kind !== 'string' || !['call','email','meeting','text','note','other'].includes(kind) || typeof body !== 'string' || !body.trim() || body.length > 20000 || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid activity');
  const occurredAt = new Date(date+'T12:00:00Z');
  if (!Number.isFinite(occurredAt.getTime()) || occurredAt.toISOString().slice(0,10)!==date) throw new Error('Invalid date');
  const ids = (key:string) => { const values = [...new Set(form.getAll(key))]; if(values.length>100 || values.some(v=>typeof v!=='string'||!uuidPattern.test(v))) throw new Error('Invalid relationship'); return values as string[]; };
  const cases=ids('cases'), people=ids('individuals'), institutions=ids('institutions');
  if (!cases.length && !people.length && !institutions.length) throw new Error('Select at least one related record');
  await getDb().transaction(async tx=>{
    const [row]=await tx.insert(jcrcActivities).values({authorId:actor.id,kind,body:body.trim(),occurredAt}).returning({id:jcrcActivities.id});
    if(cases.length) await tx.insert(jcrcActivityCases).values(cases.map(caseId=>({activityId:row.id,caseId})));
    if(people.length) await tx.insert(jcrcActivityIndividuals).values(people.map(individualId=>({activityId:row.id,individualId})));
    if(institutions.length) await tx.insert(jcrcActivityInstitutions).values(institutions.map(institutionId=>({activityId:row.id,institutionId})));
  });
  revalidatePath('/');
  revalidatePath('/activities');
  revalidatePath('/cases');
  const returnCase = form.get('returnCase');
  if (typeof returnCase === 'string' && cases.includes(returnCase)) redirect('/cases?id='+returnCase+'#case-timeline');
  revalidatePath('/contacts');
  const returnIndividual=form.get('returnIndividual'), returnInstitution=form.get('returnInstitution');
  if(typeof returnIndividual==='string' && people.includes(returnIndividual)) redirect('/contacts?kind=individual&id='+returnIndividual+'#activity-history');
  if(typeof returnInstitution==='string' && institutions.includes(returnInstitution)) redirect('/contacts?kind=institution&id='+returnInstitution+'#activity-history');
  redirect('/activities');
}
