"use client";

/*
  Contact page: 21st.dev Contact Card (components/ui/contact-card.tsx) with Aldy's details on the left
  (WhatsApp, phone, email, office – copy buttons, slow globe in the background) and a modern dark message form on the right.
  The form has no backend: it opens WhatsApp (or the email app) with the message filled in – nothing is stored.
*/

import * as React from "react";
import { useState } from "react";
import { ArrowRight, CalendarCheck, Check, Clock, Copy, Ellipsis, FileText, Mail, MapPin, MessageSquareText, Navigation, Phone, Star, Tag, Truck, UserRound } from "lucide-react";
import { ContactCard } from "@/components/ui/contact-card";
import { GlobeWireframe } from "@/components/ui/contact-with-globe";
import { WhatsAppIcon } from "@/components/icons";
import { absoluteUrl, site, waLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const TOPICS = [
  { label: "Booking", icon: CalendarCheck },
  { label: "Prices", icon: Tag },
  { label: "Delivery", icon: Truck },
  { label: "Documents", icon: FileText },
  { label: "Other", icon: Ellipsis },
] as const;

type FieldKey = "name" | "phone" | "email" | "message";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        });
      }}
      aria-label={done ? `${label} copied` : `Copy ${label}`}
      className="grid size-9 place-items-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
    >
      {done ? <Check className="size-4 text-accent-500" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  );
}

/* Dark floating-label field: the label sits inside the field and moves up on focus / when filled. */
function Field({
  id,
  label,
  optional,
  icon: Icon,
  invalid,
  multiline,
  ...props
}: {
  id: string;
  label: string;
  optional?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  invalid?: boolean;
  multiline?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const base = cn(
    "peer w-full rounded-2xl border bg-white/[0.06] pr-4 pl-11 text-base text-white outline-none placeholder:text-transparent transition-[background-color,border-color,box-shadow] duration-200 hover:bg-white/[0.09] focus:bg-white/[0.1] focus:ring-4 sm:text-sm",
    invalid ? "border-red-400 focus:ring-red-400/20" : "border-white/10 focus:border-accent-500 focus:ring-accent-500/20",
  );
  const shared = { id, placeholder: " ", "aria-invalid": invalid || undefined, ...props };
  return (
    <div className="relative">
      {multiline ? (
        <textarea {...(shared as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} className={cn(base, "min-h-32 resize-y pt-7 pb-3")} />
      ) : (
        <input {...(shared as React.InputHTMLAttributes<HTMLInputElement>)} className={cn(base, "h-14 pt-5 pb-1.5")} />
      )}
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute top-2 left-11 text-xs font-medium text-white/60 transition-all duration-200 peer-focus:text-xs peer-focus:text-accent-500",
          multiline
            ? "peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2"
            : "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:translate-y-0",
        )}
      >
        {label}
        {optional && <span className="font-normal text-white/45"> (optional)</span>}
      </label>
      <Icon className={cn("pointer-events-none absolute left-4 size-4.5 text-white/50 transition-colors duration-200 peer-focus:text-accent-500", multiline ? "top-4" : "top-1/2 -translate-y-1/2")} />
    </div>
  );
}

export default function ContactSection({ className }: { className?: string }) {
  const id = React.useId();
  const pageUrl = absoluteUrl("/contact/");
  const [form, setForm] = useState<Record<FieldKey, string>>({ name: "", phone: "", email: "", message: "" });
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<{ field: FieldKey; msg: string } | null>(null);
  const set = (k: FieldKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (error?.field === k) setError(null);
  };

  const body = [
    "Hello Aldy Rent A Car,",
    ...(topic ? [`Topic: ${topic}`] : []),
    form.message.trim(),
    "",
    `Name: ${form.name.trim() || "____"}`,
    ...(form.phone.trim() ? [`Phone: ${form.phone.trim()}`] : []),
    ...(form.email.trim() ? [`Email: ${form.email.trim()}`] : []),
    `Sent from: ${pageUrl}`,
  ].join("\n");

  const validate = (): { field: FieldKey; msg: string } | null => {
    if (!form.name.trim()) return { field: "name", msg: "Please enter your name." };
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return { field: "email", msg: "Please check your email address." };
    if (!form.message.trim()) return { field: "message", msg: "Please write a short message." };
    return null;
  };
  const check = () => {
    const v = validate();
    setError(v);
    if (v) document.getElementById(`${id}-${v.field}`)?.focus();
    return !v;
  };
  const sendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (check()) window.open(`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
  };
  const sendEmail = () => {
    if (!check()) return;
    const subject = `${topic ? `${topic} – ` : ""}Enquiry from ${form.name.trim()}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  const fieldProps = (k: FieldKey) => ({
    id: `${id}-${k}`,
    value: form[k],
    onChange: set(k),
    invalid: error?.field === k,
    "aria-describedby": error?.field === k ? `${id}-error` : undefined,
  });

  return (
    <section className={cn("container-x", className)}>
      <ContactCard
        eyebrow="We're here 24/7"
        title="Talk to a real person at Aldy"
        description="Ask about a car, prices, delivery or documents – pick the way that suits you, or send the form and it opens in WhatsApp."
        decoration={
          <div className="pointer-events-none absolute -right-32 -bottom-40 hidden aspect-square w-[30rem] text-white/10 sm:block" aria-hidden>
            <GlobeWireframe
              className="size-full"
              variant="wireframe"
              rotateToLocation={[-12, 55.27]}
              autoRotate
              autoRotateSpeed={0.08}
              strokeWidth={0.6}
              graticuleOpacity={0.15}
              enableInteraction={false}
              markers={[{ coordinates: [25.2048, 55.2708], label: "Dubai" }]}
            />
          </div>
        }
        contactInfo={[
          {
            icon: <WhatsAppIcon className="size-5" />,
            label: "WhatsApp – quickest",
            value: site.phoneDisplay,
            href: waLink("Hello Aldy Rent A Car, I would like to rent a car."),
            external: true,
          },
          {
            icon: <Phone className="size-5" aria-hidden />,
            label: "Call us",
            value: site.phoneDisplay,
            href: site.phoneHref,
            action: <CopyButton value={site.phoneDisplay} label="phone number" />,
          },
          {
            icon: <Mail className="size-5" aria-hidden />,
            label: "Email",
            value: site.email,
            href: `mailto:${site.email}`,
            action: <CopyButton value={site.email} label="email address" />,
           
          },
          {
            icon: <MapPin className="size-5" aria-hidden />,
            label: "Office",
            value: `${site.address.line1}, ${site.address.line2}, ${site.address.city}`,
            href: site.mapsUrl,
            external: true,
           
          },
        ]}
        footer={
          <div className="flex flex-col gap-5">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-accent-500" aria-hidden /> {site.support}
              </li>
              <li className="flex items-center gap-2">
                <Star className="size-4 fill-accent-500 text-accent-500" aria-hidden /> {site.googleRating} rating on Google
              </li>
            </ul>
            <a href={site.mapsUrl} target="_blank" rel="noopener" className="btn-primary w-fit">
              <Navigation className="size-4" aria-hidden /> Get directions
            </a>
          </div>
        }
      >
        {/* ---------------- modern dark form ---------------- */}
        <form onSubmit={sendWhatsApp} noValidate aria-labelledby={`${id}-form-title`} className="flex w-full flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 id={`${id}-form-title`} className="text-xl font-bold">
                Send us a message
              </h3>
              <p className="mt-1 text-sm text-white/65">Opens in WhatsApp ready to send – nothing is stored on this website.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-wa/20 px-3 py-1.5 text-xs font-semibold text-[#7fe0a6]">
              <WhatsAppIcon className="size-3.5" /> WhatsApp
            </span>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">
              What is it about? <span className="font-normal text-white/55">(optional)</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOPICS.map(({ label, icon: Icon }) => (
                <label
                  key={label}
                  className="group flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 select-none hover:-translate-y-px hover:border-white/35 has-checked:border-accent-500 has-checked:bg-accent-500 has-checked:text-brand-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-500"
                >
                  <input type="radio" name={`${id}-topic`} value={label} checked={topic === label} onChange={() => setTopic(label)} className="sr-only" />
                  <Icon className="size-4 text-white/60 transition-colors group-has-checked:text-brand-700" aria-hidden />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Full name" icon={UserRound} type="text" autoComplete="name" required {...fieldProps("name")} />
              <Field label="Phone" optional icon={Phone} type="tel" autoComplete="tel" {...fieldProps("phone")} />
            </div>
            <Field label="Email" optional icon={Mail} type="email" autoComplete="email" {...fieldProps("email")} />
            <Field label="Which car, which dates, and where?" icon={MessageSquareText} multiline rows={4} required {...fieldProps("message")} />
          </div>

          <div aria-live="polite" className="empty:-mt-6">
            {error && (
              <p id={`${id}-error`} className="rounded-xl bg-red-500/15 px-4 py-2.5 text-sm text-red-200">
                {error.msg}
              </p>
            )}
          </div>


          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="submit" className="group btn-wa h-13 w-full gap-2 px-8 text-base sm:w-auto">
              <WhatsAppIcon className="size-5" /> Send on WhatsApp
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </button>
            <button type="button" onClick={sendEmail} className="inline-flex h-13 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white">
              <Mail className="size-4" aria-hidden /> Send by email instead
            </button>
          </div>
        </form>
      </ContactCard>
    </section>
  );
}
