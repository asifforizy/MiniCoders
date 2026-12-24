import type { Metadata } from "next";
import { Mail, MessageCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const metadata: Metadata = {
  title: "Contact | MiniCoders",
  description:
    "Have a question, suggestion, or need help? Get in touch with the MiniCoders team.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-lg bg-brand-lavender/50 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-brand-purple-text">
            <MessageCircle className="size-3.5" />
            Contact
          </span>

          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl">
            Say hello to{" "}
            <span className="text-gradient-brand">MiniCoders.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            Have a question, suggestion, or need help? We would love to hear
            from you.
          </p>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Contact info */}
          <aside className="flex flex-col justify-between gap-8 rounded-[1.75rem] border-2 border-banner-foreground/15 bg-banner-warm p-6 text-banner-foreground sm:p-8">
            <div>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-yellow/20 text-banner-accent">
                <Mail className="size-6" />
              </span>

              <h2 className="mt-5 font-heading text-2xl font-extrabold tracking-tight">
                Get in touch
              </h2>

              <p className="mt-3 text-sm leading-7 text-banner-foreground/75">
                Whether you need help with a coding lesson or have an idea for
                improving MiniCoders, feel free to send us a message.
              </p>
            </div>

            <div className="rounded-2xl border border-banner-foreground/15 bg-banner-foreground/5 p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-banner-foreground/55">
                Email us
              </p>
              <a
                href="mailto:support@minicoders.com"
                className="mt-1.5 block break-all text-base font-bold text-banner-accent transition hover:underline"
              >
                support@minicoders.com
              </a>
            </div>
          </aside>

          {/* Form */}
          <form className="space-y-5 rounded-[1.75rem] border-2 border-border bg-card p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name" className="font-semibold">
                  Name
                </Label>
                <Input
                  id="contact-name"
                  name="name"
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-email" className="font-semibold">
                  Email
                </Label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-message" className="font-semibold">
                Message
              </Label>
              <Textarea
                id="contact-message"
                name="message"
                placeholder="Write your message..."
                className="min-h-36"
              />
            </div>

            <Button type="submit" className="w-full sm:w-auto">
              <Send className="size-4" />
              Send message
            </Button>

            <p className="text-xs leading-5 text-muted-foreground">
              We use your email only to reply to your message.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
