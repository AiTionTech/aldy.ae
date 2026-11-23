import Link from "next/link";
import { ArrowRight, HelpCircle } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { businessSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { faqs } from "@/content/faqs";
import ContactSection from "@/components/ContactSection";
import { JsonLd, PageHeader } from "@/components/common";

export const metadata = pageMeta({
  title: "Contact Aldy Rent A Car – WhatsApp, Phone & Office in Garhoud, Dubai",
  description: `Call or WhatsApp ${site.phoneDisplay}, email ${site.email} or visit our office in Al Fajer Business Centre, Garhoud, Dubai.`,
  path: "/contact/",
});

// questions people often ask before they message us
const quickFaqs = ["documents-required", "deposit", "payment"]
  .map((slug) => faqs.find((f) => f.slug === slug))
  .filter((f): f is (typeof faqs)[number] => Boolean(f));

export default function ContactPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Contact", path: "/contact/" }]}
        eyebrow="Contact"
        title="Get in touch"
        intro="WhatsApp is the quickest way to reach us. You can also call, email or visit our office in Garhoud."
      />
      <ContactSection className="pt-10 sm:pt-14" />

      <section aria-labelledby="contact-faq" className="container-x pt-14 pb-4">
        <div data-reveal className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <HelpCircle className="size-5" aria-hidden />
            </span>
            <div>
              <h2 id="contact-faq" className="text-xl font-bold">
                Before you message
              </h2>
              <p className="mt-1 text-sm text-muted">Quick answers to the questions we hear most.</p>
            </div>
          </div>
          <ul data-reveal-stagger className="flex flex-wrap gap-2">
            {quickFaqs.map((f) => (
              <li key={f.slug}>
                <Link href={`/faq/#${f.slug}`} className="chip">
                  {f.question}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/faq/" className="chip border-brand-600 bg-brand-600 text-white hover:border-brand-700 hover:bg-brand-700">
                All FAQs <ArrowRight className="size-4" aria-hidden />
              </Link>
            </li>
          </ul>
        </div>
      </section>
      <JsonLd data={businessSchema()} />
    </>
  );
}
