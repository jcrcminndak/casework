import Link from 'next/link';
import { desc, eq, isNull } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { btnPrimary, btnQuiet, cardClass, inputClass, labelClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcCases, jcrcIntakeReports } from '@/server/db/schema';
import { uuidPattern } from './access';
import { Attachments } from './attachments';
import { reviewReport } from './intake-actions';
import { pendingReportStatuses, reportStatusLabels } from './intake-status';

const submissionsUrl = '/cases?view=submissions';

function dateLabel(date: Date) {
  return date.toLocaleDateString('en-US', { timeZone: 'America/Chicago' });
}

export async function IntakeQueue() {
  const reports = await getDb().select({
    id: jcrcIntakeReports.id,
    title: jcrcIntakeReports.title,
    status: jcrcIntakeReports.status,
    createdAt: jcrcIntakeReports.createdAt,
  }).from(jcrcIntakeReports).where(isNull(jcrcIntakeReports.caseId))
    .orderBy(desc(jcrcIntakeReports.createdAt));

  return <section className="my-4 grid gap-4">
    {reports.length === 0 && <p className={cardClass}>No earlier submissions.</p>}
    {reports.map(report => <article key={report.id} className={cardClass}>
      <h3 className="break-words font-bold"><Link className="underline" href={'/cases?report=' + report.id}>{report.title}</Link></h3>
      <p className="text-sm text-rubric">{reportStatusLabels[report.status]} · {dateLabel(report.createdAt)}</p>
    </article>)}
  </section>;
}

export async function IntakeReport({ id }: { id: string }) {
  if (!uuidPattern.test(id)) notFound();
  const db = getDb();
  const [report] = await db.select().from(jcrcIntakeReports).where(eq(jcrcIntakeReports.id, id));
  if (!report) notFound();

  const pending = pendingReportStatuses.includes(report.status);
  const cases = pending ? await db.select({ id: jcrcCases.id, title: jcrcCases.title })
    .from(jcrcCases).orderBy(jcrcCases.title) : [];

  return <>
    <Link className={btnQuiet} href={report.caseId ? '/cases?id=' + report.caseId : submissionsUrl}>
      {report.caseId ? 'Back to case' : 'Back to earlier submissions'}
    </Link>
    <article className={`${cardClass} my-4 grid gap-2`}>
      <h2 className="break-words text-xl font-bold">{report.title}</h2>
      <p className="text-sm text-rubric">{reportStatusLabels[report.status]} · Received {dateLabel(report.createdAt)}</p>
      <p className="whitespace-pre-wrap break-words">{report.body}</p>
      <p className="break-words text-sm">{[report.reporterName, report.reporterEmail, report.reporterPhone].filter(Boolean).join(' · ')}</p>
      {!pending && report.reviewNotes && <p className="whitespace-pre-wrap break-words text-sm">Review notes: {report.reviewNotes}</p>}
    </article>
    <Attachments key={id} kind="report" id={id} />
    {pending && <form action={reviewReport} className={`${cardClass} grid gap-3`}>
      <h2 className="text-lg font-bold">Review report</h2>
      <input type="hidden" name="id" value={report.id} />
      <label className={labelClass}>Review notes<textarea name="notes" defaultValue={report.reviewNotes ?? ''} maxLength={20000} className={inputClass} /></label>
      <div className="flex flex-wrap gap-2">
        <button name="action" value="converted" className={btnPrimary}>Create new case</button>
        <button name="action" value="under_review" className={btnQuiet}>{report.status === 'under_review' ? 'Save review notes' : 'Mark under review'}</button>
        <button name="action" value="archived" className={btnQuiet}>Archive without action</button>
      </div>
      {cases.length > 0 && <div className="grid gap-2 border-t border-rule pt-3">
        <label className={labelClass}>Existing case
          <select name="caseId" className={inputClass}>
            <option value="">Select case</option>
            {cases.map(record => <option key={record.id} value={record.id}>{record.title}</option>)}
          </select>
        </label>
        <button name="action" value="linked" className={btnQuiet}>Link to selected case</button>
      </div>}
    </form>}
  </>;
}

export async function OriginalReports({ caseId }: { caseId: string }) {
  const reports = await getDb().select({
    id: jcrcIntakeReports.id,
    title: jcrcIntakeReports.title,
    createdAt: jcrcIntakeReports.createdAt,
  }).from(jcrcIntakeReports).where(eq(jcrcIntakeReports.caseId, caseId)).orderBy(desc(jcrcIntakeReports.createdAt));

  if (reports.length === 0) return null;
  return <section className={`${cardClass} my-6 grid gap-3`}>
    <h2 className="text-lg font-bold">Original submissions</h2>
    <ul className="grid gap-2">{reports.map(report => <li key={report.id}>
      <Link href={'/cases?report=' + report.id} className="break-words underline">{report.title}</Link>
      <span className="ml-2 text-sm text-rubric">{dateLabel(report.createdAt)}</span>
    </li>)}</ul>
  </section>;
}
