import { and, eq } from 'drizzle-orm';
import { requireCaseActor, uuidPattern } from '@/app/cases/access';
import { getDb } from '@/server/db/client';
import { attachmentExtensions, maxAttachmentBytes } from '@/server/db/jcrc-attachment-limits';
import { jcrcAttachments, jcrcCases, jcrcIntakeReports } from '@/server/db/schema';

function fileType(extension: string, content: Buffer) {
  const startsWith = (hex: string) => content.subarray(0, hex.length / 2).equals(Buffer.from(hex, 'hex'));
  switch (extension) {
    case '.jpg':
    case '.jpeg':
      return startsWith('ffd8ff') && 'image/jpeg';
    case '.png':
      return startsWith('89504e470d0a1a0a') && 'image/png';
    case '.gif':
      return (startsWith('474946383761') || startsWith('474946383961')) && 'image/gif';
    case '.webp':
      return startsWith('52494646') && content.toString('ascii', 8, 12) === 'WEBP' && 'image/webp';
    case '.heic':
    case '.heif':
      return content.toString('ascii', 4, 8) === 'ftyp';
    case '.pdf':
      return startsWith('255044462d');
    case '.doc':
      return startsWith('d0cf11e0a1b11ae1');
    case '.docx':
      return startsWith('504b0304');
    default:
      return false;
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || (origin !== new URL(request.url).origin && origin !== `https://${host}`)) {
    return Response.json({ error: 'Upload must come from Casework.' }, { status: 403 });
  }
  const actor = await requireCaseActor();
  const limit = maxAttachmentBytes + 32 * 1024;
  const length = Number(request.headers.get('content-length'));
  if (length > limit) {
    return Response.json({ error: 'Each file must be 4 MB or smaller.' }, { status: 413 });
  }

  let received = 0;
  const body = request.body?.pipeThrough(new TransformStream<Uint8Array>({
    transform(chunk, controller) {
      received += chunk.byteLength;
      if (received > limit) {
        controller.error();
        return;
      }
      controller.enqueue(chunk);
    },
  }));
  const form = await new Response(body, { headers: request.headers }).formData().catch(() => null);
  if (received > limit) {
    return Response.json({ error: 'Each file must be 4 MB or smaller.' }, { status: 413 });
  }
  const kind = form?.get('kind');
  const id = form?.get('id');
  const uploadId = form?.get('uploadId');
  const file = form?.get('file');
  const description = form?.get('description');
  if ((kind !== 'case' && kind !== 'report') || typeof id !== 'string' || !uuidPattern.test(id) ||
      typeof uploadId !== 'string' || !uuidPattern.test(uploadId) || !(file instanceof File) || typeof description !== 'string' || description.length > 500) {
    return Response.json({ error: 'Invalid attachment details.' }, { status: 400 });
  }

  const filename = Array.from(file.name, char => {
    const code = char.charCodeAt(0);
    return code < 32 || code === 127 || char === '/' || char === '\\' ? '_' : char;
  }).join('').trim();
  const extension = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  if (filename.length > 240 || !attachmentExtensions.split(',').includes(extension) ||
      file.size === 0 || file.size > maxAttachmentBytes) {
    return Response.json({ error: 'Choose a supported, nonempty file up to 4 MB with a filename up to 240 characters.' }, { status: 400 });
  }
  const content = Buffer.from(await file.arrayBuffer());
  const type = fileType(extension, content);
  if (!type) return Response.json({ error: 'The file contents do not match the filename extension.' }, { status: 400 });

  const db = getDb();
  const parent = kind === 'case' ? jcrcCases : jcrcIntakeReports;
  const [record] = await db.select({ id: parent.id }).from(parent).where(eq(parent.id, id));
  if (!record) return Response.json({ error: 'The associated record is unavailable.' }, { status: 404 });

  const [saved] = await db.insert(jcrcAttachments).values({
    id: uploadId,
    caseId: kind === 'case' ? id : null,
    reportId: kind === 'report' ? id : null,
    filename,
    description: description.trim() || null,
    previewType: typeof type === 'string' ? type : null,
    content,
    uploadedBy: actor.id,
  }).onConflictDoNothing({ target: jcrcAttachments.id }).returning({ id: jcrcAttachments.id });

  if (!saved) {
    const [previous] = await db.select({ id: jcrcAttachments.id }).from(jcrcAttachments).where(and(
      eq(jcrcAttachments.id, uploadId),
      eq(jcrcAttachments.uploadedBy, actor.id),
      eq(kind === 'case' ? jcrcAttachments.caseId : jcrcAttachments.reportId, id),
    ));
    if (!previous) return Response.json({ error: 'Upload identifier unavailable. Select the file again.' }, { status: 409 });
    return new Response(null, { status: 204 });
  }

  return new Response(null, { status: 201 });
}
