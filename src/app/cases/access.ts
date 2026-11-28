import 'server-only';
import { notFound } from 'next/navigation';
import { isDemo } from '@/lib/demo';
import { isClergyLevel } from '@/server/access/policy';
import { actorOrRedirect } from '@/server/auth/page-actor';
import { getViewer } from '@/server/auth/session';
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function requireCaseActor() {
  if (!isDemo()) notFound();
  const actor = actorOrRedirect(await getViewer());
  if (!isClergyLevel(actor)) notFound();
  return actor;
}
