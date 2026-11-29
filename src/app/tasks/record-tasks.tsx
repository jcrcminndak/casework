import { and, eq, inArray, asc } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import { jcrcTasks, users } from '@/server/db/schema';
import { btnPrimary, cardClass, inputClass, labelClass } from '@/components/ui';
import { requireCaseActor } from '../cases/access';
import { createTask, toggleTask } from './actions';
export async function RecordTasks({kind,id}:{kind:'case'|'individual'|'institution';id:string}) {
 const actor=await requireCaseActor(), db=getDb();
 const key=kind==='case'?'caseId':kind==='individual'?'individualId':'institutionId';
 const [staff,tasks]=await Promise.all([
 db.select({id:users.id,name:users.name,email:users.email}).from(users).where(and(eq(users.active,true),inArray(users.role,['owner','clergy']))).orderBy(users.name),
 db.select().from(jcrcTasks).where(eq(jcrcTasks[key],id)).orderBy(asc(jcrcTasks.dueDate),asc(jcrcTasks.createdAt))]);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 return <section id={kind === "case" ? "case-tasks" : undefined} className="mt-6 grid scroll-mt-20 gap-4"><h2 className="text-xl font-bold">Tasks &amp; follow-ups</h2>
 <form action={createTask} className={`${cardClass} grid gap-4`}><h3 className="font-bold">Create a follow-up</h3><input type="hidden" name={key} value={id}/>
 <label className={labelClass}>Task<input name="title" required maxLength={200} className={inputClass}/></label>
 <label className={labelClass}>Description<textarea name="description" maxLength={20000} rows={3} className={inputClass}/></label>
 <label className={labelClass}>Assigned to<select name="assignedUserId" required defaultValue={actor.id} className={inputClass}>{staff.map(s=><option key={s.id} value={s.id}>{s.name??s.email}</option>)}</select></label>
 <label className={labelClass}>Due date<input type="date" name="dueDate" className={inputClass}/></label>
 <label className={labelClass}>Priority<select name="priority" defaultValue="normal" className={inputClass}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
 <button className={btnPrimary}>Create task</button></form>
 {tasks.length===0?<p>No related tasks yet.</p>:tasks.map(t=><article key={t.id} className={cardClass}><h3 className="font-bold">{t.title}</h3><p className="text-sm">{staff.find(s=>s.id===t.assignedUserId)?.name??'Staff member'} · {t.dueDate??'No due date'} · {t.priority} priority · {t.completedAt?'Completed':t.dueDate&&t.dueDate<today?'Overdue':'Open'}</p><p className="whitespace-pre-wrap">{t.description}</p><form action={toggleTask} className="mt-3"><input type="hidden" name="id" value={t.id}/><input type="hidden" name="complete" value={t.completedAt?'no':'yes'}/><button className={btnPrimary}>{t.completedAt?'Reopen':'Mark complete'}</button></form></article>)}
 </section>;
}
