import { Bot, Code2, Gamepad2, GraduationCap } from "lucide-react";

export default function ServicesPage() {
  const services = [
    {
      icon: Gamepad2,
      title: "Learn by Playing Games",
      description:
        "Play fun coding games and build small projects that turn what you learn into real skills.",
      card: "bg-brand-yellow/10",
      iconWrap: "bg-brand-yellow text-on-accent",
    },
    {
      icon: Bot,
      title: "AI Coding Assistant",
      description:
        "Get helpful explanations, hints, and guidance when you get stuck while coding.",
      card: "bg-card",
      iconWrap: "bg-brand-purple-soft text-brand-foreground",
    },
    {
      icon: GraduationCap,
      title: "Coding Lessons",
      description:
        "Learn programming concepts through simple, interactive, and beginner-friendly lessons.",
      card: "bg-brand-lavender/40",
      iconWrap: "bg-brand-purple text-brand-foreground",
    },
    {
      icon: Code2,
      title: "Coding Challenges",
      description:
        "Practice programming by solving fun challenges designed to improve your problem-solving skills.",
      card: "bg-brand-orange/10",
      iconWrap: "bg-brand-orange text-on-accent",
    },
  ];

  return (
    <main className="container mx-auto px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-block rounded-lg bg-brand-lavender/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-purple-text">
          What we offer
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Our <span className="text-gradient-brand">Services</span>
        </h1>

        <p className="mt-4 text-muted-foreground">
          Everything Mini Coders provides to make learning programming easier,
          more interactive, and more fun.
        </p>
      </section>

      <section className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2">
        {services.map((service) => {
          const Icon = service.icon;

          return (
            <div
              key={service.title}
              className={`rounded-2xl border border-transparent p-7 transition hover:-translate-y-1 hover:shadow-soft ${service.card}`}
            >
              <div
                className={`mb-5 flex size-14 items-center justify-center rounded-2xl shadow-soft ${service.iconWrap}`}
              >
                <Icon className="size-7" />
              </div>

              <h2 className="text-xl font-bold text-foreground">{service.title}</h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {service.description}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
