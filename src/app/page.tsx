import { Suspense } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { ContentSkeleton } from "@/components/skeleton";
import { TodayBody } from "@/components/today-body";
import { actorOrRedirect } from "@/server/auth/page-actor";
import { getViewer } from "@/server/auth/session";

export const metadata = { title: "Dashboard · JCRC Casework" };
export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const actor = actorOrRedirect(await getViewer());
  return (
    <AppShell actor={actor} title="Dashboard" wide>
      <Suspense fallback={<ContentSkeleton />}>
        <TodayBody actor={actor} />
      </Suspense>
    </AppShell>
  );
}
