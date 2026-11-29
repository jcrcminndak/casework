import Link from "next/link";
import { SignOutButton } from "@/components/auth-buttons";
import { DemoStrip } from "@/components/demo-strip";
import { isDemo } from "@/lib/demo";
import { facingLine } from "@/components/ui";
import { isClergyLevel, type Actor } from "@/server/access/policy";
import { BottomBar } from "./bottom-bar";
import { NavDrawer, SideNav, type NavItem } from "./nav-drawer";

const ROLE_LABEL: Record<Actor["role"], string> = { owner: "Administrator", clergy: "Educator", caregiver: "Team member", staff: "Staff", lead: "Team lead", senior_staff: "Senior staff" };

export function navItems(actor: Actor): NavItem[] {
  if (!isDemo() || !isClergyLevel(actor)) return [];
  return [
    { href: "/", label: "Dashboard" },
    { href: "/jcrc-inbox", label: "Inbox" },
    { href: "/cases", label: "Cases" },
    { href: "/contacts?kind=individual", label: "Individuals" },
    { href: "/contacts?kind=institution", label: "Institutions" },
    { href: "/activities", label: "Activities" },
    { href: "/tasks", label: "Tasks" },
  ];
}

const signOutClass = "inline-flex min-h-11 items-center text-base font-medium text-on-shell underline underline-offset-4 hover:text-on-shell-muted";

/**
 * The frame for every signed-in page. Small screens: a navy top bar (menu button and the
 * page's one h1), a left drawer and a bottom bar. Large screens: a permanent navy side rail
 * and a wider column, with the title on the page. `facing` is the Hebrew that faces the
 * title on the same line (the Hebrew date on Today, a person's Hebrew name on their page).
 * `wide` gives a laptop a broader column, for a page set in two (a person's page: the record
 * at the left, the note being written at the right).
 * A caregiver, who cannot search the congregation, gets a link to their care list in the
 * bottom bar instead of search.
 */
export function AppShell({ actor, title, wide = false, children }: { actor: Actor; title: string; facing?: string | null; wide?: boolean; children: React.ReactNode }) {
  const column = wide ? "max-w-xl lg:max-w-5xl" : "max-w-xl lg:max-w-3xl";
  const who = `${actor.name ?? actor.email} · ${ROLE_LABEL[actor.role]}`;
  const items = navItems(actor);

  // The demo has no sign-in to sign out of: the link goes back to the page where a visitor picks who to be.
  const leave = isDemo() ? (
    <Link href="/demo" className={signOutClass}>
      Switch demo profile
    </Link>
  ) : (
    <SignOutButton className={signOutClass} />
  );
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <SideNav items={items} who={who}>
        {leave}
      </SideNav>
      <div className="min-w-0">
        {isDemo() ? <DemoStrip who={actor.name ?? ""} /> : null}
        <header className="print:hidden sticky top-0 z-20 bg-shell text-on-shell max-lg:[--focus-ring:var(--color-focus-on-shell)] short:static lg:static lg:bg-transparent lg:text-ink">
          <div className={`mx-auto flex min-h-14 ${column} items-center gap-2 px-4 py-2 lg:px-8 lg:pt-8`}>
            <NavDrawer items={items} who={who}>
              {leave}
            </NavDrawer>
            <div className={`${facingLine} min-w-0 flex-1 lg:border-b lg:border-rule lg:pb-4`}>
              <h1 className="min-w-0 break-words font-serif text-[1.375rem] font-bold leading-tight lg:text-3xl">{title}</h1>
            </div>
          </div>
        </header>
        <main id="main" className={`mx-auto ${column} px-4 pb-32 pt-5 lg:px-8 lg:pb-16 lg:pt-6`}>
          {children}
          {isDemo() ? (
            <p data-testid="demo-credit" className="print:hidden mt-10 border-t border-rule pt-4 text-sm text-rubric">
              Adapted from the open-source Chesed Care project by Rabbi Daniel Bogard.{" "}
              <Link href="/demo/own" className="font-medium text-action underline underline-offset-4 hover:text-action-strong">
                Make it your own
              </Link>
            </p>
          ) : null}
        </main>
      </div>
      {isDemo() && isClergyLevel(actor) ? <BottomBar href="/cases" label="Cases" search={false} /> : null}
    </div>
  );
}
