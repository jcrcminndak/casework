import Link from "next/link";
import { FollowUpRow } from "./follow-up-row";
import { holdersOf } from "./holders";
import { longDate } from "@/lib/format";
import { canSeeLifecycle, isClergyLevel, type Actor } from "@/server/access/policy";
import { listFollowUps } from "@/server/care/follow-ups";
import { listInbox } from "@/server/care/proposals";
import { listTeam } from "@/server/care/users";
import { getDb } from "@/server/db/client";
import { chicagoToday } from "@/server/lifecycle/window";
import { soft } from "@/server/soft";
import { LoadNotice } from "@/components/load-notice";

export async function TodayBody({ actor }: { actor: Actor }) {
  const today = chicagoToday(new Date());
  const inboxAllowed = canSeeLifecycle(actor);
  const [tasks, inbox, holders] = await Promise.all([
    soft("Dashboard: follow-ups unavailable", null, () => listFollowUps(getDb(), actor, { open: true })),
    inboxAllowed ? soft("Dashboard: inbox unavailable", null, () => listInbox(getDb(), actor)) : Promise.resolve(null),
    isClergyLevel(actor) ? soft("Dashboard: holders unavailable", [], async () => holdersOf(await listTeam(getDb(), actor))) : Promise.resolve([]),
  ]);
  const mine = tasks?.filter((f) => f.ownerUserId === actor.id || f.ownerUserId === null);
  const metrics = [
    ...(inboxAllowed ? [{ label: "Incoming reports (legacy)", count: inbox?.length, href: "/inbox" }] : []),
    { label: "Overdue follow-ups", count: mine?.filter((f) => f.dueDate < today).length },
    { label: "Due today", count: mine?.filter((f) => f.dueDate === today).length },
    { label: "Upcoming follow-ups", count: mine?.filter((f) => f.dueDate > today).length },
  ];
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-rubric">{longDate(today)}</p>
      <section className="rounded-md border border-rule bg-tint p-4">
        <h2 className="font-semibold">Workspace under development</h2>
        <p className="mt-2 text-sm text-rubric">Case management, institutions and the New / Active / Closed workflow are not yet available. The counts and follow-ups below use the existing care database, not JCRC case records. Do not enter confidential information in the demonstration.</p>
      </section>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-md border border-rule bg-surface p-4">
            <p className="text-sm text-rubric">{m.label}</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-action">{m.count ?? "—"}</p>
            {"href" in m && m.href ? <Link href={m.href} className="mt-2 inline-block text-sm text-action underline">Open inbox</Link> : null}
          </div>
        ))}
      </div>
      <section id="follow-ups">
        <h2 className="mb-3 text-xl font-bold">My follow-ups and unassigned tasks</h2>
        {mine === undefined ? <LoadNotice what="Your follow-ups" /> : mine.length === 0 ? <p className="text-rubric">No open follow-ups.</p> : (
          <ul className="flex flex-col gap-3">
            {mine.map((f) => <FollowUpRow key={f.id} followUp={f} today={today} canEdit={isClergyLevel(actor)} holders={holders} actorId={actor.id} />)}
          </ul>
        )}
      </section>
    </div>
  );
}
