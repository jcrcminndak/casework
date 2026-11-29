import { desc, eq } from 'drizzle-orm';
import { cardClass } from '@/components/ui';
import { getDb } from '@/server/db/client';
import { jcrcAttachments, users } from '@/server/db/schema';
import { AttachmentUpload } from './attachment-upload';

export async function Attachments({ kind, id }: { kind: 'case' | 'report'; id: string }) {
  const files = await getDb().select({
    id: jcrcAttachments.id,
    filename: jcrcAttachments.filename,
    description: jcrcAttachments.description,
    previewType: jcrcAttachments.previewType,
    createdAt: jcrcAttachments.createdAt,
    author: users.name,
  }).from(jcrcAttachments).innerJoin(users, eq(users.id, jcrcAttachments.uploadedBy))
    .where(eq(kind === 'case' ? jcrcAttachments.caseId : jcrcAttachments.reportId, id))
    .orderBy(desc(jcrcAttachments.createdAt));

  return <section id={kind === "case" ? "case-attachments" : undefined} className={`${cardClass} my-6 grid scroll-mt-20 gap-4`}>
    <h2 className="text-lg font-bold">Attachments &amp; evidence</h2>
    <AttachmentUpload kind={kind} id={id} />
    {files.length > 0 && <ul className="divide-y divide-rule">{files.map(file => {
      const url = '/api/case-attachments/' + file.id;
      return <li key={file.id} className="grid gap-2 py-3">
        <p className="break-words font-semibold">{file.filename}</p>
        {file.description && <p className="break-words">{file.description}</p>}
        <p className="text-sm text-rubric">
          Uploaded by {file.author ?? 'Staff member'} · {file.createdAt.toLocaleDateString('en-US', { timeZone: 'America/Chicago' })}
        </p>
        <div className="flex flex-wrap gap-3">
          {file.previewType && <a href={url + '?preview'} target="_blank" rel="noreferrer" className="underline">Preview image</a>}
          <a href={url} className="underline" aria-label={`Download ${file.filename}`}>Download original</a>
        </div>
      </li>;
    })}</ul>}
  </section>;
}
