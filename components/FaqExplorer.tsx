"use client";

/*
  /faq/ page – adapted from the 21st.dev "FAQ Tabbed Explorer" (uilayout.contact): topic sidebar on the left, the
  questions of the chosen topic on the right. Changes for aldy.ae:
  - our topics (content/faqs.ts faqTopics) and theme (charcoal active tab, sand icons), no Framer Motion
  - ALL answers are in the server HTML (Google / no-JS see every topic with its heading); the tabs only hide the other
    topics once JS runs
  - /faq/#slug switches to that question's topic and opens it; the hash follows the active topic otherwise
*/

import { useEffect, useState } from "react";
import { CalendarCheck, Car, IdCard, ShieldCheck } from "lucide-react";
import type { Faq, FaqTopic } from "@/content/faqs";
import { cn } from "@/lib/utils";
import FaqList from "./FaqList";

const ICONS = { booking: CalendarCheck, drivers: IdCard, road: Car, support: ShieldCheck } as const;

export default function FaqExplorer({ topics, faqs }: { topics: FaqTopic[]; faqs: Faq[] }) {
  const [active, setActive] = useState(topics[0]!.id);
  const [ready, setReady] = useState(false); // false = server HTML / no JS → every topic shown

  useEffect(() => {
    const pick = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const topic = topics.find((t) => t.id === id || t.slugs.includes(id));
      if (!topic) return;
      setActive(topic.id);
      // after the topic is visible, bring the question back into view (FaqGroup already opened it)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from the URL */
    setReady(true);
    pick();
    /* eslint-enable react-hooks/set-state-in-effect */
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, [topics]);

  return (
    <div className="grid gap-6 rounded-[2rem] border border-line bg-white p-3 shadow-card sm:p-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      {/* topic sidebar */}
      <nav aria-label="FAQ topics" className="rounded-3xl bg-canvas p-4 lg:p-5">
        <p className="px-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">Topics</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
          {topics.map((t) => {
            const Icon = ICONS[t.icon];
            const on = ready && t.id === active;
            return (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActive(t.id);
                    history.replaceState(null, "", `#${t.id}`);
                  }}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "flex h-full items-center gap-3 rounded-2xl border px-3 py-3 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-300",
                    on ? "border-charcoal bg-charcoal text-white shadow-lift" : "border-transparent text-ink hover:-translate-y-px hover:border-line hover:bg-white",
                  )}
                >
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl transition-colors", on ? "bg-accent-500 text-brand-700" : "bg-white text-ink/70 shadow-card")}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 leading-tight">
                    {t.label}
                    <span className={cn("block text-xs font-medium", on ? "text-white/70" : "text-muted")}>{t.slugs.length} questions</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* questions */}
      <div className="min-w-0 px-1 pb-2 sm:px-2 lg:py-3 lg:pr-3">
        {topics.map((t) => {
          const items = t.slugs.map((s) => faqs.find((f) => f.slug === s)).filter((f): f is Faq => Boolean(f));
          return (
            <section key={t.id} id={t.id} aria-labelledby={`${t.id}-title`} hidden={ready && t.id !== active} className="scroll-mt-24 [&:not(:first-child)]:mt-10 [&[hidden]+section]:mt-0">
              <h2 id={`${t.id}-title`} className="text-2xl font-bold tracking-tight">
                {t.label}
              </h2>
              <p className="mt-1 mb-5 text-sm text-muted">
                {items.length} answers about {t.label.toLowerCase()}. Tap a question to open it.
              </p>
              <FaqList items={items} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
