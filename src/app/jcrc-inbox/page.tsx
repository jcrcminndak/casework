import { redirect } from 'next/navigation';
import { requireCaseActor } from '../cases/access';

export default async function PreviousInbox() {
  await requireCaseActor();
  redirect('/cases?view=intake');
}
