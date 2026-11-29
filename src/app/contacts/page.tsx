import Link from 'next/link';
import { eq, ilike } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary, btnQuiet, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcIndividuals, jcrcInstitutions, jcrcAffiliations, jcrcCases, jcrcCaseIndividuals, jcrcCaseInstitutions } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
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
 const rows=id?[]:individual?await db.select().from(jcrcIndividuals).where(q?ilike(jcrcIndividuals.name,`%${q}%`):undefined).orderBy(jcrcIndividuals.name).limit(200):await db.select().from(jcrcInstitutions).where(q?ilike(jcrcInstitutions.name,`%${q}%`):undefined).orderBy(jcrcInstitutions.name).limit(200);
 return <AppShell actor={actor} title={id?(record?.name??`New ${kind}`):title} wide>
 <p className="mb-4 text-sm text-rubric">Demonstration only. Use fictional information.</p>
 <div className="mb-4 flex flex-wrap gap-2"><Link className={btnQuiet} href="/contacts?kind=individual">Individuals</Link><Link className={btnQuiet} href="/contacts?kind=institution">Institutions</Link></div>
 {id?<><Link className={btnQuiet} href={base}>Back to {title.toLowerCase()}</Link><form action={saveContact} className={`${cardClass} mt-4 grid gap-4`}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={record?.id??''}/><label className={labelClass}>Name<input className={inputClass} name="name" required maxLength={300} defaultValue={record?.name}/></label>
 {individual?<><label className={labelClass}>Email<input className={inputClass} type="email" name="email" maxLength={300} defaultValue={person?.email??''}/></label><label className={labelClass}>Phone<input className={inputClass} name="phone" maxLength={300} defaultValue={person?.phone??''}/></label><label className={labelClass}>Position<input className={inputClass} name="position" maxLength={300} defaultValue={person?.position??''}/></label><label className={labelClass}>Add or update affiliation<select className={inputClass} name="institution"><option value="">No change</option>{institutions.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label><label className={labelClass}>Affiliation role<input className={inputClass} name="role" maxLength={300}/></label></>:<><label className={labelClass}>Institution type<input className={inputClass} name="type" maxLength={300} defaultValue={institution?.type??''}/></label><label className={labelClass}>Location<input className={inputClass} name="location" maxLength={300} defaultValue={institution?.location??''}/></label></>}
 <button className={btnPrimary}>{record?'Save changes':`Create ${kind}`}</button></form>{record&&<div className={`${cardClass} mt-4 grid gap-2`}><h2 className="font-bold">Affiliations</h2>{affiliations.length?affiliations.map(a=><Link className="underline" key={a.id} href={`/contacts?kind=${individual?'institution':'individual'}&id=${a.id}`}>{a.name}{a.role?` · ${a.role}`:''}</Link>):<p>None yet.</p>}<h2 className="mt-4 font-bold">Related cases</h2>{cases.length?cases.map((c,i)=><Link className="underline" key={`${c.id}-${i}`} href={`/cases?id=${c.id}`}>{c.title}</Link>):<p>None yet.</p>}</div>}</>:<><div className="mb-4 flex justify-end"><Link className={btnPrimary} href={`${base}&id=new`}>+ New {kind}</Link></div><form className="mb-4 flex gap-2"><input type="hidden" name="kind" value={kind}/><input aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}`} className={inputClass} name="q" defaultValue={q}/><button className={btnQuiet}>Search</button></form><div className="grid gap-3">{rows.length?rows.map(r=><article key={r.id} className={cardClass}><Link className="font-bold underline" href={`${base}&id=${r.id}`}>{r.name}</Link></article>):<p className={cardClass}>No records found.</p>}</div></>}
 </AppShell>;
}
