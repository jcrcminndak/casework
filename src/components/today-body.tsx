import Link from 'next/link';
import { and, asc, count, desc, eq, inArray, isNull, lt, sql } from 'drizzle-orm';
import { isDemo } from '@/lib/demo';
import { isClergyLevel, type Actor } from '@/server/access/policy';
import { getDb } from '@/server/db/client';
import { pendingReportStatuses } from '@/app/cases/intake-status';
import { jcrcIntakeReports, jcrcCases, jcrcTasks, jcrcActivities, users } from '@/server/db/schema';
import { chicagoToday } from '@/server/lifecycle/window';
import { btnPrimary, cardClass } from '@/components/ui';

const activityLabels: Record<string,string> = {call:'Phone call',email:'Email',meeting:'Meeting',text:'Text message',note:'General note',other:'Other'};

export async function TodayBody({ actor }: { actor: Actor }) {
  // Match the existing JCRC record access boundary. Never query these tables outside demo mode.
  if (!isDemo() || !isClergyLevel(actor)) return <p className={cardClass}>The JCRC dashboard is not available for this account.</p>;
  const db = getDb();
  const today = chicagoToday(new Date());
  const mine = and(eq(jcrcTasks.assignedUserId,actor.id),isNull(jcrcTasks.completedAt));
  const [pendingReports,active,newCases,openTasks,overdue,cases,tasks,activities] = await Promise.all([
    db.select({n:count()}).from(jcrcIntakeReports).where(inArray(jcrcIntakeReports.status,pendingReportStatuses)),
    db.select({n:count()}).from(jcrcCases).where(eq(jcrcCases.status,'active')),
    db.select({n:count()}).from(jcrcCases).where(eq(jcrcCases.status,'new')),
    db.select({n:count()}).from(jcrcTasks).where(mine),
    db.select({n:count()}).from(jcrcTasks).where(and(mine,lt(jcrcTasks.dueDate,today))),
    db.select({id:jcrcCases.id,title:jcrcCases.title,status:jcrcCases.status,lead:users.name}).from(jcrcCases).leftJoin(users,eq(users.id,jcrcCases.leadUserId)).where(inArray(jcrcCases.status,['new','active'])).orderBy(sql`case when ${jcrcCases.status} = 'new' then 0 else 1 end`,desc(jcrcCases.updatedAt)).limit(8),
    db.select({id:jcrcTasks.id,title:jcrcTasks.title,dueDate:jcrcTasks.dueDate,priority:jcrcTasks.priority,caseId:jcrcTasks.caseId,individualId:jcrcTasks.individualId,institutionId:jcrcTasks.institutionId}).from(jcrcTasks).where(mine).orderBy(asc(jcrcTasks.dueDate),asc(jcrcTasks.createdAt)).limit(8),
    db.select({id:jcrcActivities.id,kind:jcrcActivities.kind,body:jcrcActivities.body,occurredAt:jcrcActivities.occurredAt,author:users.name}).from(jcrcActivities).leftJoin(users,eq(users.id,jcrcActivities.authorId)).orderBy(desc(jcrcActivities.occurredAt),desc(jcrcActivities.createdAt)).limit(6),
  ]);
  const metrics = [
    {label:'Reports awaiting review',n:pendingReports[0]?.n??0,href:'/cases?view=intake'},
    {label:'Active cases',n:active[0]?.n??0,href:'/cases?status=active'},
    {label:'Unassigned cases',n:newCases[0]?.n??0,href:'/cases?status=new'},
    {label:'My open tasks',n:openTasks[0]?.n??0,href:'/tasks?view=mine'},
    {label:'My overdue tasks',n:overdue[0]?.n??0,href:'/tasks?view=mine'},
  ];
  return <div className="grid gap-6">
    <header><h2 className="text-2xl font-bold">Your casework at a glance</h2><p className="text-sm text-rubric">{today} · Demonstration only. Use fictional information.</p></header>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{metrics.map(m=><Link key={m.label} href={m.href} className={`${cardClass} block hover:underline`}><p className="text-sm text-rubric">{m.label}</p><p className="mt-2 text-3xl font-bold tabular-nums text-action">{m.n}</p></Link>)}</div>
    <nav className="flex flex-wrap gap-2"><Link className={btnPrimary} href="/cases?id=new">+ New case</Link><Link className={btnPrimary} href="/activities">+ Log activity</Link><Link className={btnPrimary} href="/tasks">+ New task</Link></nav>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={cardClass}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">My open tasks</h2><Link className="text-sm underline" href="/tasks?view=mine">All my tasks</Link></div>
      {tasks.length===0?<p className="text-sm text-rubric">No open tasks assigned to you.</p>:<ul className="divide-y divide-rule">{tasks.map(t=><li key={t.id} className="py-3"><Link className="font-semibold underline" href="/tasks?view=mine">{t.title}</Link><p className="text-sm text-rubric">{t.dueDate?(t.dueDate<today?'Overdue · ':t.dueDate===today?'Due today · ':'Due · ')+t.dueDate:'No due date'} · {t.priority} priority</p><div className="flex flex-wrap gap-3 text-sm">{t.caseId&&<Link className="underline" href={'/cases?id='+t.caseId}>Related case</Link>}{t.individualId&&<Link className="underline" href={'/contacts?kind=individual&id='+t.individualId}>Related individual</Link>}{t.institutionId&&<Link className="underline" href={'/contacts?kind=institution&id='+t.institutionId}>Related institution</Link>}</div></li>)}</ul>}</section>
      <section className={cardClass}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Active &amp; unassigned cases</h2><Link className="text-sm underline" href="/cases">All cases</Link></div>{cases.length===0?<p className="text-sm text-rubric">No active or unassigned cases.</p>:<ul className="divide-y divide-rule">{cases.map(c=><li key={c.id} className="py-3"><Link className="font-semibold underline" href={'/cases?id='+c.id}>{c.title}</Link><p className="text-sm text-rubric">{c.status==='new'?'Unassigned':`Active · ${c.lead??'Assigned staff member'}`}</p></li>)}</ul>}</section>
    </div>
    <section className={cardClass}><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Recent team activity</h2><Link className="text-sm underline" href="/activities">All activities</Link></div>{activities.length===0?<p className="text-sm text-rubric">No activities recorded yet.</p>:<ul className="divide-y divide-rule">{activities.map(a=><li key={a.id} className="py-3"><p className="font-semibold">{activityLabels[a.kind]??a.kind}</p><p className="text-sm text-rubric">{a.occurredAt.toISOString().slice(0,10)} · {a.author??'Staff member'}</p><p className="text-sm break-words">{a.body.length>180?a.body.slice(0,180)+'…':a.body}</p></li>)}</ul>}</section>
  </div>;
}
