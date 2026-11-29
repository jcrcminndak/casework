import { eq } from 'drizzle-orm';
import { requireCaseActor, uuidPattern } from '@/app/cases/access';
import { getDb } from '@/server/db/client';
import { jcrcAttachments } from '@/server/db/schema';

const rasterTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireCaseActor();
  const { id } = await params;
  if (!uuidPattern.test(id)) return new Response(null, { status: 404 });

  const [file] = await getDb().select({
    filename: jcrcAttachments.filename,
    previewType: jcrcAttachments.previewType,
    content: jcrcAttachments.content,
  }).from(jcrcAttachments).where(eq(jcrcAttachments.id, id));
  if (!file) return new Response(null, { status: 404 });

  const inlineType = new URL(request.url).searchParams.has('preview') &&
    file.previewType && rasterTypes.includes(file.previewType) ? file.previewType : null;
  const filename = encodeURIComponent(file.filename).replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16));
  return new Response(new Uint8Array(file.content), {
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': inlineType ?? 'application/octet-stream',
      'Content-Disposition': `${inlineType ? 'inline' : 'attachment'}; filename*=UTF-8''${filename}`,
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
