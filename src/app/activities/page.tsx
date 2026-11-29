import { desc, eq } from 'drizzle-orm';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcActivities, jcrcCases, jcrcIndividuals, jcrcInstitutions, users } from '@/server/db/schema';
import { requireCaseActor } from '../cases/access';
import { saveActivity } from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Activities · JCRC Casework'};
export default async function Activities(){
  const actor=await requireCaseActor();
  const db=getDb();
  const [cases,people,institutions,rows]=await Promise.all([
    db.select({id:jcrcCases.id,name:jcrcCases.title}).from(jcrcCases).orderBy(jcrcCases.title),
    db.select({id:jcrcIndividuals.id,name:jcrcIndividuals.name}).from(jcrcIndividuals).orderBy(jcrcIndividuals.name),
    db.select({id:jcrcInstitutions.id,name:jcrcInstitutions.name}).from(jcrcInstitutions).orderBy(jcrcInstitutions.name),
    db.select({activity:jcrcActivities,author:users.name}).from(jcrcActivities).leftJoin(users,eq(users.id,jcrcActivities.authorId)).orderBy(desc(jcrcActivities.occurredAt),desc(jcrcActivities.createdAt)).limit(100)
  ]);
  return <AppShell actor={actor} title="Activities" wide>
    <p className="mb-4 text-sm text-rubric">Demonstration only. Use fictional information.</p>
    <form action={saveActivity} className={`${cardClass} grid gap-4`}>
      <h2 className="text-lg font-bold">Log an activity</h2>
      <label className={labelClass}>Type<select name="kind" className={inputClass}>{[['call','Phone call'],['email','Email'],['meeting','Meeting'],['text','Text message'],['note','General note'],['other','Other']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label className={labelClass}>Date<input type="date" name="date" required className={inputClass}/></label>
      <label className={labelClass}>Description<textarea name="body" required maxLength={20000} rows={5} className={`${inputClass} py-2`}/></label>
      <p className="text-sm">Select at least one related record. Your signed-in staff identity is recorded automatically.</p>
      {([{key:'cases',title:'Cases',items:cases},{key:'individuals',title:'Individuals',items:people},{key:'institutions',title:'Institutions',items:institutions}]).map(group=><fieldset key={group.key}><legend className={labelClass}>{group.title}</legend>{group.items.length===0?<p className="text-sm">No records yet.</p>:group.items.map(item=><label key={item.id} className="flex gap-2 py-2"><input type="checkbox" name={group.key} value={item.id}/>{item.name}</label>)}</fieldset>)}
      <button type="submit" className={btnPrimary}>Save activity</button>
    </form>
    <h2 className="my-4 text-lg font-bold">Recent activities</h2>
    <div className="grid gap-3">{rows.length===0?<p>No activities yet.</p>:rows.map(({activity:a,author})=><article key={a.id} className={cardClass}><p className="font-bold capitalize">{a.kind} · {a.occurredAt.toISOString().slice(0,10)}</p><p className="text-sm text-rubric">{author??'Staff member'}</p><p className="whitespace-pre-wrap break-words">{a.body}</p></article>)}</div>
  </AppShell>;
}
