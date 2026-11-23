/*
  Contact card – adapted from the 21st.dev "Contact Card" block by efferd (https://21st.dev/@efferd/components/contact-card).
  One panel: title, text and contact details on the left, the form (children) on the right, "+" marks on the corners.
  Changes for aldy.ae: charcoal panel in the site theme, sand "+" marks, rounded corners, details are links
  (tel:, mailto:, WhatsApp, Maps) with an optional copy button (idea from the 21st.dev "Contact Page" by efferd),
  optional background decoration slot, form column wider (our form has more fields), h2 instead of h1.
*/

import * as React from "react";
import { PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ContactInfo = {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  /** extra element on the right, e.g. a copy button */
  action?: React.ReactNode;
  className?: string;
};

type ContactCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  eyebrow?: string;
  title: React.ReactNode;
  titleId?: string;
  description?: React.ReactNode;
  contactInfo?: ContactInfo[];
  /** under the contact details (e.g. hours, rating, directions button) */
  footer?: React.ReactNode;
  /** absolutely positioned background decoration for the left side */
  decoration?: React.ReactNode;
  formSectionClassName?: string;
};

export function ContactCard({
  eyebrow,
  title,
  titleId,
  description,
  contactInfo,
  footer,
  decoration,
  className,
  formSectionClassName,
  children,
  ...props
}: ContactCardProps) {
  return (
    <div className={cn("relative grid w-full rounded-[2rem] bg-charcoal text-white shadow-lift lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]", className)} {...props}>
      {/* corner marks */}
      {["-top-3 -left-3", "-top-3 -right-3", "-bottom-3 -left-3", "-right-3 -bottom-3"].map((p) => (
        <PlusIcon key={p} className={cn("absolute z-10 size-6 text-accent-500", p)} aria-hidden />
      ))}

      <div className="relative flex flex-col overflow-hidden rounded-t-[2rem] lg:rounded-l-[2rem] lg:rounded-tr-none">
        {decoration}
        <div className="relative flex h-full flex-col gap-6 px-5 py-8 sm:p-10">
          <div>
            {eyebrow && <p className="text-xs font-semibold tracking-[0.18em] text-accent-500 uppercase">{eyebrow}</p>}
            <h2 id={titleId} className="mt-3 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              {title}
            </h2>
            {description && <p className="mt-4 max-w-md text-base text-pretty text-white/75">{description}</p>}
          </div>
          {contactInfo && (
            <ul className="grid gap-3">
              {contactInfo.map((info) => (
                <ContactInfoItem key={info.label} {...info} />
              ))}
            </ul>
          )}
          {footer && <div className="mt-auto">{footer}</div>}
        </div>
      </div>

      <div className={cn("flex h-full w-full items-center rounded-b-[2rem] border-t border-white/10 bg-white/[0.04] p-5 sm:p-8 lg:rounded-r-[2rem] lg:rounded-bl-none lg:border-t-0 lg:border-l", formSectionClassName)}>
        {children}
      </div>
    </div>
  );
}

function ContactInfoItem({ icon, label, value, href, external, action, className }: ContactInfo) {
  const inner = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-accent-500 transition-colors duration-300 group-hover:bg-accent-500 group-hover:text-brand-700">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-white/60">{label}</span>
        <span className="block font-semibold break-words">{value}</span>
      </span>
    </>
  );
  return (
    <li className={cn("group relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-colors duration-300 hover:border-accent-500/50", className)}>
      {href ? (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="flex min-w-0 flex-1 items-center gap-3 after:absolute after:inset-0">
          {inner}
        </a>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-3">{inner}</span>
      )}
      {action && <span className="relative z-[1] shrink-0">{action}</span>}
    </li>
  );
}

export default ContactCard;
