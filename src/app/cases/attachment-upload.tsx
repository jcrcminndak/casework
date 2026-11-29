'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { btnPrimary, inputClass, labelClass } from '@/components/ui';
import { attachmentExtensions, maxAttachmentBytes } from '@/server/db/jcrc-attachment-limits';

export function AttachmentUpload({ kind, id }: { kind: 'case' | 'report'; id: string }) {
  const router = useRouter();
  const [queue, setQueue] = useState<{ uploadId: string; file: File; description: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  function addFiles(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files, file => ({ uploadId: crypto.randomUUID(), file, description: '' }));
    setQueue(previous => [...previous, ...selected]);
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('Uploading files…');
    const failed: typeof queue = [];
    const errors: string[] = [];
    for (const entry of queue) {
      const data = new FormData();
      data.set('id', id);
      data.set('uploadId', entry.uploadId);
      data.set('kind', kind);
      data.set('file', entry.file);
      data.set('description', entry.description);
      try {
        if (entry.file.size > maxAttachmentBytes) throw new Error('File exceeds 4 MB.');
        const response = await fetch('/api/case-attachments', { method: 'POST', body: data, redirect: 'error' });
        if (!response.ok) {
          const result = await response.json().catch(() => null);
          throw new Error(result?.error ?? 'Upload failed.');
        }
      } catch (error) {
        failed.push(entry);
        errors.push(`${entry.file.name}: ${error instanceof Error ? error.message : 'Upload failed.'}`);
      }
    }
    const uploaded = queue.length - failed.length;
    setQueue(failed);
    setMessage([uploaded ? `Uploaded ${uploaded} ${uploaded === 1 ? 'file' : 'files'}.` : '', ...errors].filter(Boolean).join(' '));
    setBusy(false);
    if (uploaded) router.refresh();
  }

  return <form onSubmit={upload} className="grid gap-3">
    <fieldset disabled={busy} className="grid gap-3">
      <p className="text-sm text-rubric">Use fictional files only. Photos, PDFs and Word documents can be up to 4 MB per file.</p>
      <label className={`${labelClass} rounded border border-dashed border-rule p-3`}
        onDragOver={event => event.preventDefault()}
        onDrop={event => { event.preventDefault(); if (!busy) addFiles(event.dataTransfer.files); }}>
        Drop files here or choose files
        <input type="file" multiple accept={attachmentExtensions} className={inputClass}
          onChange={event => { addFiles(event.currentTarget.files); event.currentTarget.value = ''; }} />
      </label>
      <label className={labelClass}>Take a photo
        <input type="file" accept="image/*" capture="environment" className={inputClass}
          onChange={event => { addFiles(event.currentTarget.files); event.currentTarget.value = ''; }} />
      </label>
      {queue.map(({ uploadId, file, description }, index) => <div key={uploadId} className="grid gap-2 border-t border-rule pt-2">
        <p className="break-words font-semibold">{file.name}</p>
        <label className={labelClass}>Description for {file.name}
          <input value={description} maxLength={500} className={inputClass}
            onChange={event => setQueue(previous => previous.map((entry, i) => i === index ? { ...entry, description: event.target.value } : entry))} />
        </label>
        <button type="button" className="justify-self-start underline"
          onClick={() => setQueue(previous => previous.filter((_, i) => i !== index))}>Remove {file.name}</button>
      </div>)}
      <button type="submit" className={btnPrimary} disabled={!queue.length}>Upload selected files</button>
    </fieldset>
    <p role="status" className="break-words text-sm">{message}</p>
  </form>;
}
