import { and, asc, desc, eq, isNull, or, isNotNull } from 'drizzle-orm';
import { btnQuiet, cardClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import {
  jcrcActivities, jcrcActivityCases, jcrcAttachments, jcrcCases, jcrcIntakeReports, jcrcTasks, users,
} from '@/server/db/schema';
import { chicagoToday } from '@/server/lifecycle/window';

const activityLabels: Record<string, string> = {
  call: 'Phone call', email: 'Email', meeting: 'Meeting', text: 'Text message', note: 'Note', other: 'Activity',
};

const displayDate = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium', timeZone: 'America/Chicago',
});

export async function CaseOverview({ record }: { record: typeof jcrcCases.$inferSelect }) {
  const db = getDb();
  const [leads, deadlines, activities, attachments, completions] = await Promise.all([
    record.leadUserId
      ? db.select({ name: users.name, email: users.email }).from(users).where(eq(users.id, record.leadUserId))
      : [],
    db.select({ title: jcrcTasks.title, date: jcrcTasks.dueDate, assignee: users.name })
      .from(jcrcTasks).innerJoin(users, eq(users.id, jcrcTasks.assignedUserId))
      .where(and(eq(jcrcTasks.caseId, record.id), isNull(jcrcTasks.completedAt), isNotNull(jcrcTasks.dueDate)))
      .orderBy(asc(jcrcTasks.dueDate), asc(jcrcTasks.createdAt)).limit(1),
    db.select({ id: jcrcActivities.id, at: jcrcActivities.occurredAt, kind: jcrcActivities.kind, body: jcrcActivities.body, author: users.name })
      .from(jcrcActivityCases).innerJoin(jcrcActivities, eq(jcrcActivities.id, jcrcActivityCases.activityId))
      .innerJoin(users, eq(users.id, jcrcActivities.authorId))
      .where(eq(jcrcActivityCases.caseId, record.id)).orderBy(desc(jcrcActivities.createdAt)),
    db.select({ id: jcrcAttachments.id, at: jcrcAttachments.createdAt, filename: jcrcAttachments.filename, body: jcrcAttachments.description, author: users.name })
      .from(jcrcAttachments).leftJoin(jcrcIntakeReports, eq(jcrcIntakeReports.id, jcrcAttachments.reportId))
      .innerJoin(users, eq(users.id, jcrcAttachments.uploadedBy))
      .where(or(eq(jcrcAttachments.caseId, record.id), eq(jcrcIntakeReports.caseId, record.id))),
    db.select({ id: jcrcTasks.id, at: jcrcTasks.completedAt, title: jcrcTasks.title, author: users.name })
      .from(jcrcTasks).leftJoin(users, eq(users.id, jcrcTasks.completedBy))
      .where(and(eq(jcrcTasks.caseId, record.id), isNotNull(jcrcTasks.completedAt))),
  ]);

  const timeline = [
    ...activities.map(event => ({ ...event, label: activityLabels[event.kind] ?? 'Activity', url: null })),
    ...attachments.map(event => ({
      ...event, label: 'Attachment added', body: [event.filename, event.body].filter(Boolean).join('\n'),
      url: '/api/case-attachments/' + event.id,
    })),
    ...completions.flatMap(event => event.at ? [{ ...event, at: event.at, label: 'Task completed', body: event.title, url: null }] : []),
  ].sort((a, b) => b.at.getTime() - a.at.getTime() || a.id.localeCompare(b.id));
  const [lead] = leads;
  const [next] = deadlines;
  const [latest] = timeline;
  const today = chicagoToday(new Date());
  const status = { new: 'Unassigned', active: 'Active', closed: 'Closed' }[record.status];

  return <>
    <section className={`${cardClass} grid gap-4`} aria-labelledby="case-title">
      <div>
        <h2 id="case-title" className="break-words text-2xl font-bold">{record.title}</h2>
        {record.source === 'demo-example' && <p className="text-sm text-rubric">Fictional sample case</p>}
      </div>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div><dt className="text-sm text-rubric">Status</dt><dd className="font-semibold">{status}</dd></div>
        <div><dt className="text-sm text-rubric">Category</dt><dd>{record.category ?? 'Uncategorized'}</dd></div>
        <div><dt className="text-sm text-rubric">Case lead</dt><dd>{lead?.name ?? lead?.email ?? 'Unassigned'}</dd></div>
        <div>
          <dt className="text-sm text-rubric">Next due task</dt>
          <dd>{next?.date ? <>
            <a href="#case-tasks" className="break-words font-semibold underline">{next.title}</a>
            <span className="block text-sm">{next.date < today ? 'Overdue · ' : next.date === today ? 'Due today · ' : ''}{next.date}{next.assignee ? ' · ' + next.assignee : ''}</span>
          </> : 'No dated open tasks'}</dd>
        </div>
      </dl>
      {record.description && <p className="whitespace-pre-wrap break-words">{record.description}</p>}
      {record.status === 'closed' && record.resolution && <div>
        <h3 className="font-semibold">Outcome</h3><p className="whitespace-pre-wrap break-words">{record.resolution}</p>
      </div>}
      {latest && <div>
        <h3 className="text-sm font-semibold">Latest update</h3>
        <p className="text-sm text-rubric">{latest.label} · {displayDate.format(latest.at)}</p>
        <p className="line-clamp-2 break-words text-sm">{latest.body}</p>
      </div>}
      <nav aria-label="Case actions" className="flex flex-wrap gap-2">
        <a href="#case-log-activity" className={btnQuiet}>Log activity</a>
        <a href="#case-tasks" className={btnQuiet}>Add task</a>
        <a href="#case-attachments" className={btnQuiet}>Add attachment</a>
        <a href="#case-timeline" className={btnQuiet}>View timeline</a>
      </nav>
    </section>
    <section id="case-timeline" className={`${cardClass} mt-4 scroll-mt-20`} aria-labelledby="case-timeline-heading">
      <h2 id="case-timeline-heading" className="mb-3 text-lg font-bold">Case timeline</h2>
      {timeline.length === 0 ? <p className="text-sm text-rubric">No activity, attachments, or completed tasks yet.</p> :
        <ol className="divide-y divide-rule">
          {timeline.map(event => <li key={event.label + event.id} className="py-3">
            <p className="font-semibold">{event.label}</p>
            <p className="text-sm text-rubric"><time dateTime={event.at.toISOString()}>{displayDate.format(event.at)}</time> · {event.author ?? 'Staff member'}</p>
            <p className="whitespace-pre-wrap break-words">{event.body}</p>
            {event.url && <a href={event.url} className="text-sm underline">Download attachment</a>}
          </li>)}
        </ol>}
    </section>
  </>;
}
