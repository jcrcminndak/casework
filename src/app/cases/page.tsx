import Link from 'next/link';
import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary, btnQuiet, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcCases, jcrcCollaborators, jcrcIndividuals, jcrcInstitutions, jcrcCaseIndividuals, jcrcCaseInstitutions, users } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from './access';
import { saveCase } from './actions';
export const dynamic = 'force-dynamic';
export const metadata = {title:'Cases · JCRC Casework'};
export default async function Cases({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const actor = await requireCaseActor();
  const p = await searchParams;
  const db = getDb();
  const id = typeof p.id === 'string' ? p.id : '';
  const editing = id === 'new' || !!id;
  const staff = await db.select({id:users.id,name:users.name,email:users.email}).from(users).where(and(eq(users.active,true),inArray(users.role,['owner','clergy']))).orderBy(users.name);
  if (editing) {
    if (id !== 'new' && !uuidPattern.test(id)) notFound();
    const [record] = id === 'new' ? [] : await db.select().from(jcrcCases).where(eq(jcrcCases.id,id));
    if (id !== 'new' && !record) notFound();
    const collaborators = record ? await db.select().from(jcrcCollaborators).where(eq(jcrcCollaborators.caseId,record.id)) : [];
    const people=await db.select().from(jcrcIndividuals).orderBy(jcrcIndividuals.name);
    const institutions=await db.select().from(jcrcInstitutions).orderBy(jcrcInstitutions.name);
    const linkedPeople=record?await db.select().from(jcrcCaseIndividuals).where(eq(jcrcCaseIndividuals.caseId,record.id)):[];
    const linkedInstitutions=record?await db.select().from(jcrcCaseInstitutions).where(eq(jcrcCaseInstitutions.caseId,record.id)):[];
    return <AppShell actor={actor} title={record ? 'Case record' : 'New case'} wide>
      <Link href="/cases" className={btnQuiet}>Back to cases</Link>
      <p className="my-4 text-sm text-rubric">Demonstration only. Use fictional information. Demo records may be reset automatically.</p>
      <form action={saveCase} className={`${cardClass} grid gap-4`}>
        <input type="hidden" name="id" value={record?.id ?? ''}/>
        <label className={labelClass}>Case title<input className={inputClass} name="title" required maxLength={200} defaultValue={record?.title}/></label>
        <label className={labelClass}>Category<input className={inputClass} name="category" maxLength={100} defaultValue={record?.category ?? ''}/></label>
        <label className={labelClass}>Incident date<input className={inputClass} type="date" name="incidentDate" defaultValue={record?.incidentDate ?? ''}/></label>
        <label className={labelClass}>Location<input className={inputClass} name="location" maxLength={300} defaultValue={record?.location ?? ''}/></label>
        <label className={labelClass}>Description<textarea className={`${inputClass} py-2`} rows={5} name="description" maxLength={20000} defaultValue={record?.description ?? ''}/></label>
        <label className={labelClass}>Status<select className={inputClass} name="status" defaultValue={record?.status ?? 'new'}><option value="new">New</option><option value="active">Active</option><option value="closed">Closed</option></select></label>
        <label className={labelClass}>Case lead<select className={inputClass} name="lead" defaultValue={record?.leadUserId ?? ''}><option value="">Unassigned</option>{staff.map(s=><option key={s.id} value={s.id}>{s.name ?? s.email}</option>)}</select></label>
        <p className="text-sm text-rubric">New cases must be unassigned. Active cases require a lead. Do not select the lead as a collaborator.</p>
        <fieldset><legend className={labelClass}>Collaborators</legend>{staff.map(s=><label key={s.id} className="flex gap-2 py-2"><input type="checkbox" name="collaborators" value={s.id} defaultChecked={collaborators.some(c=>c.userId===s.id)}/>{s.name ?? s.email}</label>)}</fieldset>
        <input type="hidden" name="relationshipsPresent" value="yes"/>
        <fieldset><legend className={labelClass}>Related individuals</legend><Link className="underline text-sm" href="/contacts?kind=individual&id=new" target="_blank">Create individual (opens new tab)</Link>{people.map(p=><label key={p.id} className="flex gap-2 py-2"><input type="checkbox" name="individuals" value={p.id} defaultChecked={linkedPeople.some(l=>l.individualId===p.id)}/>{p.name}</label>)}</fieldset>
        <fieldset><legend className={labelClass}>Related institutions</legend><Link className="underline text-sm" href="/contacts?kind=institution&id=new" target="_blank">Create institution (opens new tab)</Link>{institutions.map(p=><label key={p.id} className="flex gap-2 py-2"><input type="checkbox" name="institutions" value={p.id} defaultChecked={linkedInstitutions.some(l=>l.institutionId===p.id)}/>{p.name}</label>)}</fieldset>
        <label className={labelClass}>Resolution / closing notes<textarea className={`${inputClass} py-2`} name="resolution" rows={3} maxLength={20000} defaultValue={record?.resolution ?? ''}/></label>
        <button className={btnPrimary} type="submit">{record?'Save changes':'Create case'}</button>
      </form>
    </AppShell>;
  }
  const q = typeof p.q === 'string' ? p.q.trim().slice(0,200) : '';
  const status = p.status === 'new' || p.status === 'active' || p.status === 'closed' ? p.status : undefined;
  const rows = await db.select().from(jcrcCases).where(and(status ? eq(jcrcCases.status,status) : undefined,q ? or(ilike(jcrcCases.title,`%${q}%`),ilike(jcrcCases.category,`%${q}%`)) : undefined)).orderBy(desc(jcrcCases.updatedAt)).limit(200);
  return <AppShell actor={actor} title="Cases" wide>
    <p className="mb-4 text-sm text-rubric">Demonstration only. Use fictional information. Demo records may be reset automatically.</p>
    <div className="mb-4 flex justify-end"><Link href="/cases?id=new" className={btnPrimary}>+ New case</Link></div>
    <form className="mb-5 flex flex-wrap gap-2"><label className="flex-1">Search cases<input name="q" className={inputClass} defaultValue={q}/></label><label>Status<select name="status" className={inputClass} defaultValue={status ?? ''}><option value="">All cases</option><option value="new">New</option><option value="active">Active</option><option value="closed">Closed</option></select></label><button className={`${btnQuiet} self-end`}>Filter</button></form>
    <div className="grid gap-3">{rows.length===0?<p className={cardClass}>No cases found.</p>:rows.map(r=><article key={r.id} className={cardClass}><Link className="text-lg font-bold text-action underline" href={'/cases?id='+r.id}>{r.title}</Link><p className="text-sm text-rubric">{r.category ?? 'Uncategorized'} · <span className="capitalize">{r.status}</span></p><p className="text-sm">Case lead: {staff.find(s=>s.id===r.leadUserId)?.name ?? (r.leadUserId?'Assigned staff member':'Unassigned')}</p></article>)}</div>
    {rows.length===200 && <p>Showing up to 200 cases. Use filters to narrow results.</p>}
  </AppShell>;
}
