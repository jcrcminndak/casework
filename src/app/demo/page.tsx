
import Image from "next/image";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  btnPrimary,
  btnQuiet,
  inputClass,
  noticeClass,
} from "@/components/ui";
import { APP_NAME, CONGREGATION_NAME, DEMO_TAGLINE } from "@/lib/brand";
import { DEMO_PERSONAS, isDemo } from "@/lib/demo";
import { DEMO_GATE_COOKIE, demoGateOpen } from "@/server/demo/gate";
import { enterDemo, startDemoOver, unlockDemo } from "./actions";

export const metadata = {
  title: "JCRC Casework | Demonstration",
};

export const dynamic = "force-dynamic";

const card = "rounded-lg border border-rule bg-surface p-6";
const h2 = "text-xl font-semibold text-ink";

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ fresh?: string; code?: string }>;
}) {
  if (!isDemo()) notFound();

  const query = await searchParams;
  const fresh = query.fresh === "1";
  const open = demoGateOpen(
    (await cookies()).get(DEMO_GATE_COOKIE)?.value
  );

  const staff = DEMO_PERSONAS.slice(0, 2);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-shell text-on-shell">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <h1 className="text-xl font-semibold">
            {APP_NAME}
          </h1>
          <span className="rounded-md border border-on-shell-muted px-3 py-1 text-xs font-medium">
            DEMONSTRATION
          </span>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10"
      >
        {fresh ? (
          <p
            role="status"
            className="rounded-md border border-rule bg-tint px-4 py-3 text-ink"
          >
            The demonstration data has been reset.
          </p>
        ) : null}

        <section className={`${card} flex flex-col gap-6`}>
          <Image
            src="/jcrc_logo_blue_horizontal%20(1).png"
            alt={CONGREGATION_NAME}
            width={1169}
            height={314}
            priority
            className="h-auto w-full max-w-xl"
          />

          <div className="border-t border-rule pt-6">
            <h2 className="text-3xl font-bold text-ink">
              Welcome to JCRC Casework
            </h2>

            <p className="mt-2 text-lg font-medium text-action">
              {DEMO_TAGLINE}
            </p>

            <p className="mt-4 leading-relaxed text-ink">
              A collaborative workspace for managing incident
              response, documenting casework, coordinating staff
              responsibilities, and tracking follow-through with
              individuals and institutions.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="demo-notice"
          className="rounded-lg border border-rule bg-tint p-5"
        >
          <h2
            id="demo-notice"
            className="font-semibold text-ink"
          >
            Demonstration environment
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-rubric">
            JCRC Casework is currently under development.
            All sample casework records and staff profiles
            are fictional. Some features still reflect the
            original application and will be replaced as
            development progresses.
            Do not enter real names, incident reports,
            contact information, or confidential information.
          </p>
        </section>

        {!open ? (
          <section
            aria-labelledby="code"
            className={`${card} flex flex-col gap-4`}
          >
            <h2 id="code" className={h2}>
              Enter your access code
            </h2>

            <p className="text-rubric">
              Access to this demonstration is limited.
            </p>

            {query.code === "wrong" ? (
              <p role="alert" className={noticeClass}>
                Incorrect access code. Please try again.
              </p>
            ) : null}

            <form
              action={unlockDemo}
              className="flex flex-col gap-3"
            >
              <label
                htmlFor="demo-code"
                className="text-sm font-semibold text-ink"
              >
                Access code
              </label>

              <input
                id="demo-code"
                name="code"
                type="password"
                required
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={200}
                className={inputClass}
              />

              <button
                type="submit"
                className={btnPrimary}
              >
                Continue
              </button>
            </form>
          </section>
        ) : null}

        {open ? (
          <>
            <section
              aria-labelledby="who"
              className="flex flex-col gap-4"
            >
              <h2 id="who" className={h2}>
                Enter the demonstration
              </h2>

              <p className="text-rubric">
                Select a fictional staff profile to explore
                the application.
              </p>

              <ul className="grid gap-4 sm:grid-cols-2">
                {staff.map((p, i) => (
                  <li
                    key={p.key}
                    className={`${card} flex flex-col gap-4`}
                  >
                    <div>
                      <p className="text-lg font-semibold text-ink">
                        {i === 0
                          ? "Demo Staff Member 1"
                          : "Demo Staff Member 2"}
                      </p>

                      <p className="mt-1 text-sm text-rubric">
                        Education Team — test profile
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-ink">
                      {i === 0
                        ? "Explore the existing application using the primary demonstration account."
                        : "Explore the application from a second staff perspective."}
                    </p>

                    <form
                      action={enterDemo}
                      className="mt-auto"
                    >
                      <input
                        type="hidden"
                        name="persona"
                        value={p.key}
                      />

                      <button
                        type="submit"
                        className={`${i === 0 ? btnPrimary : btnQuiet} w-full`}
                      >
                        Enter as Staff Member {i + 1}
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>

            <details className={card}>
              <summary className="flex min-h-11 cursor-pointer items-center font-medium text-ink">
                Reset demonstration data
              </summary>

              <p className="mt-2 text-sm text-rubric">
                This restores the original sample data for
                all demonstration users and removes changes
                made during testing.
              </p>

              <form
                action={startDemoOver}
                className="mt-4"
              >
                <button
                  type="submit"
                  className={btnQuiet}
                >
                  Confirm reset
                </button>
              </form>
            </details>
          </>
        ) : null}

        <footer className="flex flex-col gap-2 border-t border-rule pt-5 text-xs leading-relaxed text-rubric">
          <p>
            JCRC Casework | {CONGREGATION_NAME}
          </p>

          <p>
            Adapted from Chesed Care, an open-source
            application created by Rabbi Daniel Bogard
            for Central Reform Congregation in St. Louis.
          </p>
        </footer>
      </main>
    </div>
  );
}
