import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary,cardClass,inputClass,labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcIntakeReports,jcrcCases } from '@/server/db/schema';
import { requireCaseActor } from '../cases/access';
import { submitReport,reviewReport } from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Inbox · JCRC Casework'};
const labels:Record<string,string>={new:'New',under_review:'Under review',converted:'Converted',linked:'Linked',archived:'Archived'};
export default async function Inbox(){
 const actor=await requireCaseActor(),db=getDb();
 const [reports,cases]=await Promise.all([db.select().from(jcrcIntakeReports).orderBy(desc(jcrcIntakeReports.createdAt)),db.select({id:jcrcCases.id,title:jcrcCases.title}).from(jcrcCases).orderBy(jcrcCases.title)]);
 const pending=reports.filter(r=>['new','under_review'].includes(r.status));
 return <AppShell actor={actor} title="Inbox" wide>
 <p className="mb-4 text-sm text-rubric">Shared incident intake and triage. Demonstration only: use fictional information.</p>
 <form action={submitReport} className={`${cardClass} grid gap-3`}><h2 className="text-lg font-bold">Record an incoming report</h2>
 <label className={labelClass}>Title<input name="title" required maxLength={200} className={inputClass}/></label>
 <label className={labelClass}>Original report<textarea name="body" required maxLength={20000} rows={5} className={inputClass}/></label>
 <label className={labelClass}>Reporter name<input name="reporterName" maxLength={200} className={inputClass}/></label>
 <label className={labelClass}>Reporter email<input name="reporterEmail" type="email" maxLength={320} className={inputClass}/></label>
 <label className={labelClass}>Reporter phone<input name="reporterPhone" maxLength={100} className={inputClass}/></label>
 <button className={btnPrimary}>Submit report</button></form>
 {[{title:'Awaiting action',rows:pending},{title:'Resolved reports',rows:reports.filter(r=>!pending.includes(r))}].map(g=><section key={g.title} className="my-5 grid gap-3"><h2 className="text-lg font-bold">{g.title} ({g.rows.length})</h2>{g.rows.length===0&&<p>No reports.</p>}{g.rows.map(r=><article key={r.id} className={`${cardClass} grid gap-2`}><h3 className="font-bold">{r.title}</h3><p className="text-sm text-rubric">{labels[r.status]} · {r.createdAt.toLocaleDateString('en-US',{timeZone:'America/Chicago'})}</p><p className="whitespace-pre-wrap">{r.body}</p><p className="text-sm">{[r.reporterName,r.reporterEmail,r.reporterPhone].filter(Boolean).join(' · ')}</p>{r.caseId&&<Link className="underline" href={'/cases?id='+r.caseId}>Open associated case</Link>}{r.reviewNotes&&<p className="whitespace-pre-wrap text-sm">Review notes: {r.reviewNotes}</p>}{pending.includes(r)&&<form action={reviewReport} className="grid gap-2 border-t border-rule pt-3"><input type="hidden" name="id" value={r.id}/><label className={labelClass}>Review notes<textarea name="notes" defaultValue={r.reviewNotes??''} maxLength={20000} className={inputClass}/></label><label className={labelClass}>Existing case (for linking only)<select name="caseId" className={inputClass}><option value="">Select case</option>{cases.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><div className="flex flex-wrap gap-2">{[['under_review','Mark under review'],['converted','Create new case'],['linked','Link existing case'],['archived','Archive']].map(([value,label])=><button key={value} name="action" value={value} className={btnPrimary}>{label}</button>)}</div></form>}</article>)}</section>)}
 </AppShell>;
}
