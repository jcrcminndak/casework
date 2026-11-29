import "server-only";
import { cookies } from "next/headers";
import { DEMO_COOKIE, demoEmail, demoPersona } from "@/lib/demo";
import { viewerFor, type ViewerState } from "@/server/auth/viewer";
import { getDb } from "@/server/db/client";
import { ensureDemoCaseworkExamples } from "./casework-examples";
import { DEMO_GATE_COOKIE, demoGateOpen } from "./gate";
import { ensureDemoCaseworkStaff, ensureDemoInitialized } from "./reset";

/**
 * Who a demo visitor is being: the persona their cookie names, when that demo account exists.
 * There is no sign-in. Only the fictional roster is synchronized, after checking
 * that the database contains demo accounts exclusively.
 */
export async function getDemoViewer(): Promise<ViewerState> {
  const jar = await cookies();
  const persona = demoPersona(jar.get(DEMO_COOKIE)?.value);
  // With an access code set, a visitor who has not typed it is nobody yet.
  if (!persona || !demoGateOpen(jar.get(DEMO_GATE_COOKIE)?.value)) return { kind: "signed-out" };
  const db = getDb();
  await ensureDemoInitialized(db);
  await ensureDemoCaseworkStaff(db);
  await ensureDemoCaseworkExamples(db);
  return viewerFor({ email: demoEmail(persona.key), name: persona.name });
}
