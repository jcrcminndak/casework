import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Actor } from '@/server/access/policy';
import type { Db } from '@/server/db/types';
import { jcrcAttachments, jcrcCases, jcrcIntakeReports } from '@/server/db/schema';
import { addActor, testDb } from './support/db';

vi.mock('@/lib/demo', () => ({ isDemo: () => true }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/server/db/client', () => ({ getDb: () => db }));
vi.mock('@/server/auth/session', () => ({ getViewer: async () => ({ kind: 'authed', actor }) }));

import { POST } from '@/app/api/case-attachments/route';
import { GET } from '@/app/api/case-attachments/[id]/route';
import { reviewReport } from '@/app/cases/intake-actions';

let db: Db;
let actor: Actor;
let reportId: string;
let caseId: string;
const origin = 'https://casework.example.test';
const photo = Uint8Array.from([255, 216, 255, 224, 0, 1, 2, 3]);

function upload(kind: 'case' | 'report', id: string, file: File, from = origin, uploadId = crypto.randomUUID()) {
  const form = new FormData();
  form.set('kind', kind);
  form.set('id', id);
  form.set('uploadId', uploadId);
  form.set('file', file);
  form.set('description', 'Fictional example');
  return POST(new Request(origin + '/api/case-attachments', {
    method: 'POST',
    headers: { origin: from },
    body: form,
  }));
}

function download(id: string, preview = false) {
  return GET(new Request(origin + '/api/case-attachments/' + id + (preview ? '?preview' : '')), {
    params: Promise.resolve({ id }),
  });
}

describe('JCRC attachments', () => {
  beforeEach(async () => {
    db = await testDb();
    actor = await addActor(db, 'educator@example.test', 'clergy');
    const [report] = await db.insert(jcrcIntakeReports)
      .values({ title: 'Example report', body: 'Original report', submittedBy: actor.id }).returning();
    const [record] = await db.insert(jcrcCases)
      .values({ title: 'Example case', createdBy: actor.id }).returning();
    reportId = report.id;
    caseId = record.id;
  });

  it('preserves report evidence through case triage and serves exact original bytes', async () => {
    expect((await upload('report', reportId, new File([photo], 'example.jpg'))).status).toBe(201);
    const form = new FormData();
    form.set('id', reportId);
    form.set('action', 'linked');
    form.set('caseId', caseId);
    await reviewReport(form);

    const [report] = await db.select().from(jcrcIntakeReports);
    const [file] = await db.select().from(jcrcAttachments);
    expect(report).toMatchObject({ body: 'Original report', status: 'linked', caseId });
    expect(file).toMatchObject({ reportId, caseId: null, uploadedBy: actor.id, description: 'Fictional example' });

    const response = await download(file.id);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('content-disposition')).toMatch(/^attachment;/);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(photo);
    expect((await download(file.id, true)).headers.get('content-type')).toBe('image/jpeg');

    actor = await addActor(db, 'caregiver@example.test', 'caregiver');
    await expect(download(file.id)).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    await expect(upload('case', caseId, new File([photo], 'example.jpg'))).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it('rejects foreign origins and invalid uploads, and serves documents as downloads', async () => {
    const file = new File(['%PDF-1.4'], 'example.pdf');
    expect((await upload('case', caseId, file, 'https://other.example.test')).status).toBe(403);
    expect((await upload('case', caseId, new File(['<svg/>'], 'fake.png'))).status).toBe(400);
    expect((await upload('case', crypto.randomUUID(), file)).status).toBe(404);
    expect((await upload('case', caseId, new File([new Uint8Array(4 * 1024 * 1024 + 1)], 'large.jpg'))).status).toBe(400);

    const uploadId = crypto.randomUUID();
    expect((await upload('case', caseId, file, origin, uploadId)).status).toBe(201);
    expect((await upload('case', caseId, file, origin, uploadId)).status).toBe(204);
    expect((await upload('report', reportId, file, origin, uploadId)).status).toBe(409);
    const savedFiles = await db.select().from(jcrcAttachments);
    expect(savedFiles).toHaveLength(1);
    const [saved] = savedFiles;
    expect(saved).toMatchObject({ caseId, reportId: null });
    const response = await download(saved.id, true);
    expect(response.headers.get('content-disposition')).toMatch(/^attachment;/);
    expect(response.headers.get('content-type')).toBe('application/octet-stream');
  });
});
