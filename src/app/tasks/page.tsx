import Link from 'next/link';
import { and, eq, inArray, asc } from 'drizzle-orm';
import { endOfDueWeek } from '@/lib/casework/task-deadlines';
import { chicagoToday } from '@/server/lifecycle/window';
import { AppShell } from '@/components/shell/app-shell';
import { btnPrimary, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcTasks,jcrcCases,jcrcIndividuals,jcrcInstitutions,users } from '@/server/db/schema';
import { requireCaseActor } from '../cases/access';
import { createTask,toggleTask } from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Tasks · JCRC Casework'};
export default async function Tasks({searchParams}:{searchParams:Promise<{view?:string;due?:string}>}){
 const actor=await requireCaseActor(); const db=getDb(); const {view,due}=await searchParams;
 const [staff,cases,people,institutions,tasks]=await Promise.all([
 db.select({id:users.id,name:users.name,email:users.email}).from(users).where(and(eq(users.active,true),inArray(users.role,['owner','clergy']))).orderBy(users.name),
 db.select({id:jcrcCases.id,name:jcrcCases.title}).from(jcrcCases).orderBy(jcrcCases.title),
 db.select({id:jcrcIndividuals.id,name:jcrcIndividuals.name}).from(jcrcIndividuals).orderBy(jcrcIndividuals.name),
 db.select({id:jcrcInstitutions.id,name:jcrcInstitutions.name}).from(jcrcInstitutions).orderBy(jcrcInstitutions.name),
 db.select().from(jcrcTasks).orderBy(asc(jcrcTasks.dueDate),asc(jcrcTasks.createdAt))]);
 const today=chicagoToday(new Date());
 const weekEnd=endOfDueWeek(today);
 const visible=tasks.filter(t=>view!=='mine'||t.assignedUserId===actor.id);
 const overdue=visible.filter(t=>!t.completedAt&&t.dueDate&&t.dueDate<today);
 const groups=due==='overdue' ? [{title:'Overdue',rows:overdue}]
 : due==='week' ? [{title:'Due this week',rows:visible.filter(t=>!t.completedAt&&t.dueDate&&t.dueDate>=today&&t.dueDate<=weekEnd)}]
 : [{title:'Overdue',rows:overdue},{title:'Open tasks',rows:visible.filter(t=>!t.completedAt&&(!t.dueDate||t.dueDate>=today))},{title:'Completed',rows:visible.filter(t=>t.completedAt)}];
 return <AppShell actor={actor} title="Tasks & follow-ups" wide>
 <p className="mb-4 text-sm text-rubric">Demonstration only. Use fictional information.</p>
 <details className={`${cardClass} mb-4`} open={!due}><summary className="cursor-pointer font-semibold">Add task</summary>
 <form action={createTask} className={`${cardClass} grid gap-4`}>
 <label className={labelClass}>Task<input name="title" required maxLength={200} className={inputClass}/></label>
 <label className={labelClass}>Description<textarea name="description" maxLength={20000} rows={3} className={inputClass}/></label>
 <label className={labelClass}>Assigned to<select name="assignedUserId" required defaultValue={actor.id} className={inputClass}>{staff.map(s=><option key={s.id} value={s.id}>{s.name??s.email}</option>)}</select></label>
 <label className={labelClass}>Due date<input type="date" name="dueDate" className={inputClass}/></label>
 <label className={labelClass}>Priority<select name="priority" defaultValue="normal" className={inputClass}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
 {[{key:'caseId',label:'Related case',items:cases},{key:'individualId',label:'Related individual',items:people},{key:'institutionId',label:'Related institution',items:institutions}].map(g=><label key={g.key} className={labelClass}>{g.label}<select name={g.key} className={inputClass}><option value="">None</option>{g.items.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>)}
 <button className={btnPrimary}>Create task</button></form></details>
 <nav className="my-4 flex gap-4"><Link className="underline" href="/tasks">All team tasks</Link><Link className="underline" href="/tasks?view=mine">My tasks</Link></nav>
 {groups.map(g=><section key={g.title} className="my-4 grid gap-3"><h2 className="text-lg font-bold">{g.title} ({g.rows.length})</h2>{g.rows.length===0?<p>No tasks.</p>:g.rows.map(t=><article key={t.id} className={cardClass}><h3 className="font-bold">{t.title}</h3><p className="text-sm">{staff.find(s=>s.id===t.assignedUserId)?.name??'Staff member'} · {t.dueDate??'No due date'} · {t.priority} priority</p><p className="whitespace-pre-wrap">{t.description}</p><div className="flex flex-wrap gap-3 text-sm">{t.caseId&&<Link className="underline" href={'/cases?id='+t.caseId}>{cases.find(c=>c.id===t.caseId)?.name??'Case'}</Link>}{t.individualId&&<Link className="underline" href={'/contacts?kind=individual&id='+t.individualId}>{people.find(c=>c.id===t.individualId)?.name??'Individual'}</Link>}{t.institutionId&&<Link className="underline" href={'/contacts?kind=institution&id='+t.institutionId}>{institutions.find(c=>c.id===t.institutionId)?.name??'Institution'}</Link>}</div><form action={toggleTask} className="mt-3"><input type="hidden" name="id" value={t.id}/><input type="hidden" name="complete" value={t.completedAt?'no':'yes'}/><button className={btnPrimary}>{t.completedAt?'Reopen':'Mark complete'}</button></form></article>)}</section>)}
 </AppShell>;
}
