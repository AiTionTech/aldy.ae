import { ChevronDown } from "lucide-react";
import type { Faq } from "@/content/faqs";
import FaqGroup from "./FaqGroup";

/*
  FAQ accordion – card style adapted from the 21st.dev "FAQ Tabbed Explorer" (uilayout.contact): every question is its
  own soft card with a chevron; the open card gets a sand edge and a white body. Used on /faq/ (inside FaqExplorer) and
  the home page. Opening one question closes the others (shared `name` + FaqGroup fallback); /faq/#slug opens it.
*/
export default function FaqList({ items, group = "faq" }: { items: Faq[]; group?: string }) {
  return (
    <FaqGroup className="space-y-3">
      {items.map((f) => (
        <details
          key={f.slug}
          id={f.slug}
          name={group}
          className="group scroll-mt-24 rounded-2xl border border-line bg-white shadow-card transition-[border-color,box-shadow] duration-300 open:border-accent-500/60 open:shadow-lift hover:border-brand-300"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-semibold sm:px-6 [&::-webkit-details-marker]:hidden">
            <h3 className="text-base text-pretty">{f.question}</h3>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas text-muted transition-[transform,background-color,color] duration-300 group-open:rotate-180 group-open:bg-accent-500 group-open:text-brand-700">
              <ChevronDown className="size-4" aria-hidden />
            </span>
          </summary>
          <div className="prose-aldy border-t border-line px-5 pt-4 pb-5 text-muted sm:px-6">
            {f.answer.map((b, i) =>
              typeof b === "string" ? (
                <p key={i}>{b}</p>
              ) : "list" in b ? (
                <ul key={i} className={b.list.length > 10 ? "columns-2 sm:columns-3" : ""}>
                  {b.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              ) : (
                <h4 key={i} className="mt-3 mb-1 font-semibold text-ink">
                  {b.heading}
                </h4>
              ),
            )}
          </div>
        </details>
      ))}
    </FaqGroup>
  );
}
