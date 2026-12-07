import * as React from "react";
import { Plus } from "lucide-react";
import { Reveal, Stagger } from "@/components/motion/reveal";

const FAQ_ITEMS = [
  {
    question: "Do customers need an account?",
    answer:
      "No. Customers visit your public /b/[your-slug] booking page, pick a service and available time, and confirm with just their name and email—no password or sign-up required.",
  },
  {
    question: "Can I use my own time zone?",
    answer:
      "Yes. You choose your business's IANA time zone in workspace settings. Availability slots, dashboard bookings, and confirmation emails automatically adjust for your local time, including daylight saving transitions.",
  },
  {
    question: "How do you stop double bookings?",
    answer:
      "BookEase enforces non-overlapping appointments directly at the PostgreSQL database level with an exclusion constraint, not only in application checks—so two people booking the exact same time slot can never both succeed.",
  },
  {
    question: "Can customers cancel?",
    answer:
      "Yes. Every confirmation email includes a private, unguessable cancellation link that lets customers cancel their appointment up to 2 hours before it starts, immediately freeing the time slot for someone else.",
  },
  {
    question: "Is it free?",
    answer:
      "Yes. It is free to create a workspace, add your services and weekly hours, and start taking bookings. No credit card is required to get started.",
  },
  {
    question: "Can I manage several staff members?",
    answer:
      "Right now, public bookings for a workspace are scheduled against the workspace owner's availability. Multi-staff assignment and individual staff calendars are coming soon.",
  },
] as const;

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 py-24 sm:py-32">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-700/15 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              FAQ
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-950 sm:text-5xl lg:text-6xl dark:text-stone-50">
              Questions,{" "}
              <em className="font-serif-accent font-normal text-emerald-700 italic dark:text-emerald-400">
                answered
              </em>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg dark:text-stone-400">
              Honest details on how BookEase handles scheduling, cancellations,
              and availability today.
            </p>
          </div>
        </Reveal>

        <Stagger staggerMs={80} className="mt-14 space-y-3.5">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="landing-faq-details group rounded-3xl border border-stone-200/80 bg-white shadow-2xs transition-colors hover:border-stone-300 dark:border-white/10 dark:bg-stone-900 dark:hover:border-white/20"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-6 py-5 text-left text-base font-bold tracking-tight text-stone-950 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none sm:px-7 sm:py-6 sm:text-lg dark:text-stone-50 dark:focus-visible:ring-emerald-400 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 transition-colors group-hover:border-emerald-700/30 group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-300 dark:group-hover:border-emerald-400/30 dark:group-hover:bg-emerald-500/15 dark:group-hover:text-emerald-300"
                >
                  <Plus className="size-4 transition-transform duration-300 ease-out group-open:rotate-45 motion-reduce:transition-none" />
                </span>
              </summary>
              <div className="px-6 pb-6 text-sm leading-relaxed text-stone-600 sm:px-7 sm:text-base dark:text-stone-400">
                {item.answer}
              </div>
            </details>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
