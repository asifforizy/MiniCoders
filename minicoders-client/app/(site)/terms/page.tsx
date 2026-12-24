import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions — MiniCoders",
  description:
    "The rules for using MiniCoders: accounts, fair play, code submissions, and content ownership.",
};

const sections = [
  {
    title: "Using your account",
    body: [
      "Keep your password private. You are responsible for what happens on your account.",
      "One account per learner. Do not share an account with friends or classmates.",
      "Give us a real email address so you can verify your account and reset your password.",
    ],
  },
  {
    title: "Learning fairly",
    body: [
      "Solve problems yourself. Copying answers off the internet or from another learner is not allowed.",
      "Do not use bots, scripts, or automation to farm points, badges, or rankings.",
      "Code you submit must not attack the site, mine crypto, or try to break other users' accounts.",
    ],
  },
  {
    title: "Code you submit",
    body: [
      "Your code stays yours. We only store and run it to check your answers and show your history.",
      "We may look at submissions to keep the rankings fair or to improve a problem.",
      "Do not submit code or text you do not have the right to share.",
    ],
  },
  {
    title: "Community behaviour",
    body: [
      "Be kind. No bullying, name-calling, or hurtful language in names, comments, or contest chats.",
      "No adult content, spam, or advertising.",
      "We may remove content and suspend accounts that break these rules.",
    ],
  },
  {
    title: "Lessons, contests, and points",
    body: [
      "Points, badges, and rankings are for learning and fun. We can adjust them to fix mistakes or cheating.",
      "Contest rules and schedules may change. We will announce changes on the contest page.",
      "MiniCoders is not a graded school service. Your teacher or school decides how your progress counts.",
    ],
  },
  {
    title: "Availability",
    body: [
      "We work to keep MiniCoders running, but the site may be down for maintenance or outages.",
      "We do not promise that the service is always available or error free.",
    ],
  },
  {
    title: "Ending an account",
    body: [
      "You can ask us to delete your account at any time by emailing support@minicoders.com.",
      "We may suspend or close accounts that break these terms or harm other learners.",
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "If we change these terms in a meaningful way, we will announce it on the site before the change takes effect.",
      "If you keep using MiniCoders after a change, you accept the updated terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="container mx-auto px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-xl bg-brand-lavender/50 shadow-soft">
          <ScrollText className="size-8 text-brand-purple-text" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Terms &amp; <span className="text-gradient-brand">Conditions</span>
        </h1>

        <p className="mt-4 text-muted-foreground">
          Short, friendly rules for learning on MiniCoders. Read them once and
          you are set.
        </p>

        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: January 2026
        </p>
      </section>

      <section className="mx-auto mt-12 max-w-3xl space-y-8">
        {sections.map((section, index) => (
          <article
            key={section.title}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8"
          >
            <h2 className="text-xl font-bold text-foreground">
              <span className="mr-2 text-brand-purple-text">{index + 1}.</span>
              {section.title}
            </h2>

            <ul className="mt-4 space-y-3">
              {section.body.map((line) => (
                <li
                  key={line}
                  className="flex gap-3 text-sm leading-6 text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-purple" />
                  {line}
                </li>
              ))}
            </ul>
          </article>
        ))}

        <div className="rounded-2xl bg-brand-lavender/40 p-6 text-sm leading-6 text-foreground sm:p-8">
          <p className="font-semibold">Need help with these terms?</p>
          <p className="mt-2 text-muted-foreground">
            Email{" "}
            <a
              href="mailto:support@minicoders.com"
              className="font-medium text-brand-purple-text hover:underline"
            >
              support@minicoders.com
            </a>{" "}
            and a grown-up from our team will help. See also our{" "}
            <Link href="/privacy" className="font-medium text-brand-purple-text hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
