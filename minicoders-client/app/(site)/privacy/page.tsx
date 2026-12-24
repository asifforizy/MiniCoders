import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — MiniCoders",
  description:
    "How MiniCoders collects, uses, and protects the information of kids, parents, and teachers.",
};

const sections = [
  {
    title: "Information we collect",
    body: [
      "Account details you give us: a display name, username, email address, and password.",
      "Learning activity: problems you open, code you run or submit, quiz answers, points, badges, and progress.",
      "Technical information: browser type, device type, and general location (city level) so we can keep the site fast and safe.",
    ],
  },
  {
    title: "How we use it",
    body: [
      "To sign you in, save your progress, and show your points, rankings, and badges.",
      "To help teachers and parents see how learning is going, when an account is linked to them.",
      "To fix bugs, understand which lessons are confusing, and make MiniCoders better.",
    ],
  },
  {
    title: "What we never do",
    body: [
      "We never sell your data or share it with advertisers.",
      "We never show your email address or personal details to other learners.",
      "We never ask for a home address, phone number, or payment card on this site.",
    ],
  },
  {
    title: "Children's privacy",
    body: [
      "MiniCoders is built for learners and is meant to be used with a parent, guardian, or teacher nearby.",
      "We ask for as little information as possible from kids. A nickname is enough to start learning.",
      "If you are a parent or guardian and would like your child's account and data deleted, email us and we will remove it.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "We use two cookies, accessToken and refreshToken, to keep you signed in. They are httpOnly and are not used for advertising.",
      "We also store your light or dark theme choice in your browser.",
    ],
  },
  {
    title: "Keeping your data safe",
    body: [
      "Passwords are stored as one-way hashes, never as plain text.",
      "Traffic between your browser and MiniCoders is encrypted.",
      "Only the engineers who need access to run the site can reach the database.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can change your display name and password at any time.",
      "You can ask us to export or delete your account data by emailing support@minicoders.com.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "If this policy changes in a meaningful way, we will announce it on the site before it takes effect.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="container mx-auto px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-xl bg-brand-lavender/50 shadow-soft">
          <ShieldCheck className="size-8 text-brand-purple-text" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Privacy <span className="text-gradient-brand">Policy</span>
        </h1>

        <p className="mt-4 text-muted-foreground">
          MiniCoders is a place for kids to learn, so we keep data collection
          small and simple. This page explains what we keep and why.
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
          <p className="font-semibold">Questions about privacy?</p>
          <p className="mt-2 text-muted-foreground">
            Write to{" "}
            <a
              href="mailto:support@minicoders.com"
              className="font-medium text-brand-purple-text hover:underline"
            >
              support@minicoders.com
            </a>{" "}
            and we will reply as soon as we can. You can also read our{" "}
            <Link href="/terms" className="font-medium text-brand-purple-text hover:underline">
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
