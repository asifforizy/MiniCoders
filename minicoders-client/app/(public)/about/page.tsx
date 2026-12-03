import { Code2, Lightbulb, Rocket, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="container mx-auto px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-[24px] bg-brand-lavender/50 shadow-soft">
          <Code2 className="size-8 text-brand-purple" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          About <span className="text-gradient-brand">Mini Coders</span>
        </h1>

        <p className="mt-5 text-lg leading-8 text-ink-soft">
          Mini Coders is a fun and interactive platform designed to help kids
          learn programming, solve coding challenges, and build their own
          projects.
        </p>
      </section>

      <section className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-3">
        <div className="rounded-[28px] bg-brand-yellow/10 p-7 text-center transition hover:-translate-y-1 hover:shadow-soft">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-ink shadow-soft">
            <Lightbulb className="size-7" />
          </span>
          <h2 className="font-bold text-ink">Learn</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Understand programming through simple and engaging lessons.
          </p>
        </div>

        <div className="rounded-[28px] bg-brand-lavender/40 p-7 text-center transition hover:-translate-y-1 hover:shadow-soft">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-purple text-white shadow-soft">
            <Rocket className="size-7" />
          </span>
          <h2 className="font-bold text-ink">Build</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Turn your ideas into real coding projects.
          </p>
        </div>

        <div className="rounded-[28px] bg-brand-orange/10 p-7 text-center transition hover:-translate-y-1 hover:shadow-soft">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-soft">
            <Users className="size-7" />
          </span>
          <h2 className="font-bold text-ink">Grow</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Practice, solve challenges, and grow your coding skills.
          </p>
        </div>
      </section>
    </main>
  );
}
