import { RecordTasks } from '../tasks/record-tasks';
import Link from 'next/link';
import { eq, ilike, desc } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary, btnQuiet, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcActivities, jcrcActivityIndividuals, jcrcActivityInstitutions, users, jcrcIndividuals, jcrcInstitutions, jcrcAffiliations, jcrcCases, jcrcCaseIndividuals, jcrcCaseInstitutions } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
import { saveActivity } from '../activities/actions';
import { saveContact } from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Contacts · JCRC Casework'};
export default async function Contacts({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 const actor=await requireCaseActor(), p=await searchParams, db=getDb();
 const individual=p.kind!=='institution', kind=individual?'individual':'institution', title=individual?'Individuals':'Institutions';
 const base=`/contacts?kind=${kind}`, id=typeof p.id==='string'?p.id:'', q=typeof p.q==='string'?p.q.trim().slice(0,200):'';
 if(id&&id!=='new'&&!uuidPattern.test(id))notFound();
 const person=individual&&id&&id!=='new'?(await db.select().from(jcrcIndividuals).where(eq(jcrcIndividuals.id,id)))[0]:undefined;
 const institution=!individual&&id&&id!=='new'?(await db.select().from(jcrcInstitutions).where(eq(jcrcInstitutions.id,id)))[0]:undefined;
 const record=person??institution;
 if(id&&id!=='new'&&!record)notFound();
 const institutions=individual&&id?await db.select().from(jcrcInstitutions).orderBy(jcrcInstitutions.name):[];
 const affiliations=person?await db.select({id:jcrcInstitutions.id,name:jcrcInstitutions.name,role:jcrcAffiliations.role}).from(jcrcAffiliations).innerJoin(jcrcInstitutions,eq(jcrcAffiliations.institutionId,jcrcInstitutions.id)).where(eq(jcrcAffiliations.individualId,person.id)):institution?await db.select({id:jcrcIndividuals.id,name:jcrcIndividuals.name,role:jcrcAffiliations.role}).from(jcrcAffiliations).innerJoin(jcrcIndividuals,eq(jcrcAffiliations.individualId,jcrcIndividuals.id)).where(eq(jcrcAffiliations.institutionId,institution.id)):[];
 const cases=person?await db.select({id:jcrcCases.id,title:jcrcCases.title}).from(jcrcCaseIndividuals).innerJoin(jcrcCases,eq(jcrcCaseIndividuals.caseId,jcrcCases.id)).where(eq(jcrcCaseIndividuals.individualId,person.id)):institution?await db.select({id:jcrcCases.id,title:jcrcCases.title}).from(jcrcCaseInstitutions).innerJoin(jcrcCases,eq(jcrcCaseInstitutions.caseId,jcrcCases.id)).where(eq(jcrcCaseInstitutions.institutionId,institution.id)):[];
 const history=person?await db.select({activity:jcrcActivities,author:users.name}).from(jcrcActivityIndividuals).innerJoin(jcrcActivities,eq(jcrcActivities.id,jcrcActivityIndividuals.activityId)).leftJoin(users,eq(users.id,jcrcActivities.authorId)).where(eq(jcrcActivityIndividuals.individualId,person.id)).orderBy(desc(jcrcActivities.occurredAt),desc(jcrcActivities.createdAt)):institution?await db.select({activity:jcrcActivities,author:users.name}).from(jcrcActivityInstitutions).innerJoin(jcrcActivities,eq(jcrcActivities.id,jcrcActivityInstitutions.activityId)).leftJoin(users,eq(users.id,jcrcActivities.authorId)).where(eq(jcrcActivityInstitutions.institutionId,institution.id)).orderBy(desc(jcrcActivities.occurredAt),desc(jcrcActivities.createdAt)):[];
 const rows=id?[]:individual?await db.select().from(jcrcIndividuals).where(q?ilike(jcrcIndividuals.name,`%${q}%`):undefined).orderBy(jcrcIndividuals.name).limit(200):await db.select().from(jcrcInstitutions).where(q?ilike(jcrcInstitutions.name,`%${q}%`):undefined).orderBy(jcrcInstitutions.name).limit(200);
 return <AppShell actor={actor} title={id?(record?.name??`New ${kind}`):title} wide>
 <p className="mb-4 text-sm text-rubric">Demonstration only. Use fictional information.</p>
 <div className="mb-4 flex flex-wrap gap-2"><Link className={btnQuiet} href="/contacts?kind=individual">Individuals</Link><Link className={btnQuiet} href="/contacts?kind=institution">Institutions</Link></div>
 {id?<><Link className={btnQuiet} href={base}>Back to {title.toLowerCase()}</Link><form action={saveContact} className={`${cardClass} mt-4 grid gap-4`}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={record?.id??''}/><label className={labelClass}>Name<input className={inputClass} name="name" required maxLength={300} defaultValue={record?.name}/></label>
 {individual?<><label className={labelClass}>Email<input className={inputClass} type="email" name="email" maxLength={300} defaultValue={person?.email??''}/></label><label className={labelClass}>Phone<input className={inputClass} name="phone" maxLength={300} defaultValue={person?.phone??''}/></label><label className={labelClass}>Position<input className={inputClass} name="position" maxLength={300} defaultValue={person?.position??''}/></label><label className={labelClass}>Add or update affiliation<select className={inputClass} name="institution"><option value="">No change</option>{institutions.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label><label className={labelClass}>Affiliation role<input className={inputClass} name="role" maxLength={300}/></label></>:<><label className={labelClass}>Institution type<input className={inputClass} name="type" maxLength={300} defaultValue={institution?.type??''}/></label><label className={labelClass}>Location<input className={inputClass} name="location" maxLength={300} defaultValue={institution?.location??''}/></label></>}
 <button className={btnPrimary}>{record?'Save changes':`Create ${kind}`}</button></form>{record&&<div className={`${cardClass} mt-4 grid gap-2`}><h2 className="font-bold">Affiliations</h2>{affiliations.length?affiliations.map(a=><Link className="underline" key={a.id} href={`/contacts?kind=${individual?'institution':'individual'}&id=${a.id}`}>{a.name}{a.role?` · ${a.role}`:''}</Link>):<p>None yet.</p>}<h2 className="mt-4 font-bold">Related cases</h2>{cases.length?cases.map((c,i)=><Link className="underline" key={`${c.id}-${i}`} href={`/cases?id=${c.id}`}>{c.title}</Link>):<p>None yet.</p>}</div>}{record && <RecordTasks kind={kind} id={record.id} />}{record && <section className="mt-6 grid gap-4" id="activity-history">
        <h2 className="text-xl font-bold">Activity history</h2>
        <form action={saveActivity} className={`${cardClass} grid gap-4`}>
          <h3 className="font-bold">Log an activity for this contact</h3>
          <input type="hidden" name={individual?"individuals":"institutions"} value={record.id}/>
          <input type="hidden" name={individual?"returnIndividual":"returnInstitution"} value={record.id}/>
          <label className={labelClass}>Type<select name="kind" className={inputClass}>{[['call','Phone call'],['email','Email'],['meeting','Meeting'],['text','Text message'],['note','General note'],['other','Other']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <label className={labelClass}>Date<input type="date" name="date" required className={inputClass}/></label>
          <label className={labelClass}>Description<textarea name="body" required maxLength={20000} rows={4} className={`${inputClass} py-2`}/></label>
          <p className="text-sm text-rubric">This activity will be linked to this contact. Save any changes to the contact above before logging an activity.</p>
          <button type="submit" className={btnPrimary}>Save activity</button>
        </form>
        {history.length===0?<p>No activities recorded for this contact yet.</p>:history.map(({activity:a,author})=><article key={a.id} className={cardClass}><p className="font-bold capitalize">{a.kind} · {a.occurredAt.toISOString().slice(0,10)}</p><p className="text-sm text-rubric">Recorded by {author??'Staff member'} · {a.createdAt.toISOString().slice(0,10)}</p><p className="whitespace-pre-wrap break-words">{a.body}</p></article>)}
      </section>}</>:<><div className="mb-4 flex justify-end"><Link className={btnPrimary} href={`${base}&id=new`}>+ New {kind}</Link></div><form className="mb-4 flex gap-2"><input type="hidden" name="kind" value={kind}/><input aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}`} className={inputClass} name="q" defaultValue={q}/><button className={btnQuiet}>Search</button></form><div className="grid gap-3">{rows.length?rows.map(r=><article key={r.id} className={cardClass}><Link className="font-bold underline" href={`${base}&id=${r.id}`}>{r.name}</Link></article>):<p className={cardClass}>No records found.</p>}</div></>}
 </AppShell>;
}
