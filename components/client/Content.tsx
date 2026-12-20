import { copy } from "@/data/i18n/Content";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import Link from "next/link";
import { getSection } from "@/data/site-content";

function clean(text: string) {
  return text.replace(/\*\*/g, "").replace(/[«»]/g, "").trim();
}

export function CustomerSection({
  id,
  locale,
  headingLevel = 2,
  showHeading = true,
  omitClosingQuote = false,
}: Localized & {
  id: import("@/data/site-content").SectionId;
  headingLevel?: 2 | 3;
  showHeading?: boolean;
  omitClosingQuote?: boolean;
}) {
  const section = getSection(id, locale);
  const blocks = section.body.split(/\n\s*\n/);
  if (omitClosingQuote && blocks.at(-1)?.startsWith("“")) blocks.pop();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const Subheading = headingLevel === 2 ? "h3" : "h4";
  return (
    <div className="customer-section">
      {showHeading && <Heading>{section.title}</Heading>}
      {blocks.map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        if (lines.every((line) => line.startsWith("- ")))
          return (
            <ul key={index}>
              {lines.map((line) => (
                <li key={line}>{clean(line.slice(2))}</li>
              ))}
            </ul>
          );
        if (lines[0]?.startsWith("### "))
          return (
            <div key={index}>
              <Subheading>{clean(lines[0].slice(4))}</Subheading>
              {lines.length > 1 && <p>{clean(lines.slice(1).join(" "))}</p>}
            </div>
          );
        if (block.startsWith("**") && block.endsWith("**"))
          return <Subheading key={index}>{clean(block)}</Subheading>;
        if (block.startsWith("“") || block.startsWith("«"))
          return <blockquote key={index}>{clean(block).replace(/\s*\n\s*/g, " ")}</blockquote>;
        return <p key={index}>{clean(block).replace(/\s*\n\s*/g, " ")}</p>;
      })}
    </div>
  );
}

export function PageHero({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="page-hero">
      <div className="site-container">
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>
    </section>
  );
}

export function ContactCallout({
  children,
  locale,
  arrow = false,
  heading = copy[locale].joinUsInService,
  description = copy[locale].learnMoreAboutTheFoundation,
  buttonLabel = copy[locale].contactUs,
}: Localized & {
  arrow?: boolean;
  children?: React.ReactNode;
  heading?: string;
  description?: string;
  buttonLabel?: string;
}) {
  return (
    <section className="contact-callout">
      <div className="site-container callout-inner">
        <div>
          <h2>{heading}</h2>
          <p>{description}</p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          {children}
          <Link href={localPath(locale, "/contact-us#inquiry")} className="site-button site-button-light">
            {buttonLabel}
            {arrow && <span aria-hidden="true"> →</span>}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
