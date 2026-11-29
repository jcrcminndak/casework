import { redirect } from 'next/navigation';

export default function PreviousInbox() {
  redirect('/cases?view=intake');
}
