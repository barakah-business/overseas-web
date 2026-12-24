import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from "@/lib/seo";
import Link from "next/link";
import { ArrowUpRight, Facebook, Globe, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import { siteConfig } from "@/config/site";
import ContactForm from "@/components/ContactForm";
import WhatsAppButton, { WhatsAppIcon } from "@/components/WhatsAppButton";
import { getGlobalSettings, getMarkets, type SiteSettings } from "@/src/server/queries";

/**
 * CONTACT — /contact.
 *
 * Copy provenance:
 *  - Hero intro: opening sentence of the global footer CTA (H12) verbatim,
 *    plus one editorial sentence pointing at the destination/purpose fields.
 *  - Direct channels, offices, socials and map render ONLY from values
 *    supplied in siteConfig.contact / brand.whatsappHref. None are supplied
 *    yet, so those sections are omitted entirely — no placeholders, no
 *    invented phone/email/address/social URLs, no map.
 *  - Owned offices and partner locations are labelled as such when
 *    supplied; partner locations are never presented as owned offices.
 */

const TITLE = "Contact | Overseas Property & Business Consultants";
const DESCRIPTION =
  "Start a conversation with Overseas Property & Business Consultants. Tell us the destination you are considering and your enquiry purpose, and an advisor will confirm availability, prices and next steps.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/contact",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [...DEFAULT_TWITTER_IMAGES],
  },
};

function buildContactData(settings: SiteSettings) {
  const contact = {
    ...siteConfig.contact,
    phone: settings.contact.phone || siteConfig.contact.phone,
    email: settings.contact.email || siteConfig.contact.email,
    address: settings.contact.address || siteConfig.contact.address,
    socials: settings.socials.length ? settings.socials : siteConfig.contact.socials,
  };
  const whatsappHref = settings.contact.whatsappHref || siteConfig.brand.whatsappHref;
  const ownedOffices = contact.offices.filter((o) => o.kind === "owned");
  const partnerLocations = contact.offices.filter((o) => o.kind === "partner");
  const mapAddress = contact.address.trim() || contact.offices.find((o) => o.address.trim())?.address.trim() || "";

  const channelRows = [
    ...(contact.phone ? [{ label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, "")}`, Icon: Phone }] : []),
    ...(contact.email ? [{ label: "Email", value: contact.email, href: `mailto:${contact.email}`, Icon: Mail }] : []),
    ...(whatsappHref ? [{ label: "WhatsApp", value: "WhatsApp Us", href: whatsappHref, external: true, Icon: WhatsAppIcon }] : []),
    ...(contact.address ? [{ label: "Address", value: contact.address, Icon: MapPin }] : []),
  ];

  const hasDirectChannels = channelRows.length > 0 || ownedOffices.length > 0 || partnerLocations.length > 0 || contact.socials.length > 0;

  const contactPoints = [
    ...(contact.phone ? [{ "@type": "ContactPoint", telephone: contact.phone, contactType: "customer service" }] : []),
    ...(contact.email ? [{ "@type": "ContactPoint", email: contact.email, contactType: "customer service" }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        name: TITLE,
        url: `${siteConfig.seo.url}/contact`,
        description: DESCRIPTION,
      },
      {
        "@type": "Organization",
        name: siteConfig.brand.fullName,
        url: siteConfig.seo.url,
        ...(contactPoints.length ? { contactPoint: contactPoints } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.seo.url },
          { "@type": "ListItem", position: 2, name: "Contact", item: `${siteConfig.seo.url}/contact` },
        ],
      },
    ],
  };
  return { contact, whatsappHref, ownedOffices, partnerLocations, mapAddress, channelRows, hasDirectChannels, jsonLd };
}

type OwnedOffice = { label: string; kind: "owned" | "partner"; address: string };
const SOCIAL_ICONS: Record<string, typeof Globe> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
  x: Twitter,
  youtube: Youtube,
};

function OfficeGroup({ title, offices, note }: { title: string; offices: OwnedOffice[]; note?: string }) {
  if (!offices.length) return null;
  return (
    <div className="mt-8">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">{title}</h3>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {offices.map((o) => (
          <li key={o.label} className="rounded-[12px] border border-[var(--line)] bg-paper px-5 py-4">
            <p className="text-sm font-bold text-ink">{o.label}</p>
            {o.address ? <p className="mt-1 text-sm leading-relaxed text-ink-2">{o.address}</p> : null}
          </li>
        ))}
      </ul>
      {note ? <p className="mt-3 text-xs leading-relaxed text-ink-2">{note}</p> : null}
    </div>
  );
}

export default async function ContactPage() {
  const [settings, markets] = await Promise.all([getGlobalSettings(), getMarkets()]);
  const { whatsappHref, ownedOffices, partnerLocations, mapAddress, channelRows, hasDirectChannels, jsonLd, contact } = buildContactData(settings);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1) Hero */}
      <section className="bg-night px-6 pb-20 pt-36 text-paper md:pb-28 md:pt-44">
        <div className="ax-container">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">
              <li>
                <Link href="/" className="transition-colors hover:text-[#7FD1AE]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#7FD1AE]">
                Contact
              </li>
            </ol>
          </nav>
          <p className="ax-eyebrow text-[#7FD1AE]">CONTACT</p>
          <h1 className="ax-h1 mt-6 max-w-4xl font-display font-light leading-[1.06] tracking-[-0.01em]">
            Start a <em className="italic text-[#7FD1AE]">conversation</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75 md:text-lg">
            Share your preferred destination, budget and property requirements. Our team will help you understand the available options and the next
            steps. Choose a destination and an enquiry purpose below so we can route your message correctly.
          </p>
        </div>
      </section>

      {/* 2) Enquiry form (primary) */}
      <section className="bg-paper py-24 md:py-32" aria-labelledby="form-title">
        <div className="ax-container">
          <p className="ax-eyebrow text-brand-blue-deep">ENQUIRY FORM</p>
          <h2 id="form-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
            Tell Us What You’re <em className="italic text-brand-teal">Considering</em>
          </h2>
          <div className="mt-10 max-w-3xl">
            <ContactForm markets={markets} />
          </div>
        </div>
      </section>

      {/* 3) Direct contact channels — rendered only for supplied values */}
      {hasDirectChannels ? (
        <section className="bg-paper-2 py-24 md:py-32" aria-labelledby="channels-title">
          <div className="ax-container">
            <p className="ax-eyebrow text-brand-blue-deep">DIRECT CONTACT</p>
            <h2 id="channels-title" className="ax-h2 mt-5 max-w-3xl font-display font-light leading-[1.1] tracking-[-0.01em] text-ink">
              Other Ways to <em className="italic text-brand-teal">Reach Us</em>
            </h2>

            {channelRows.length > 0 ? (
              <ul className="mt-10 grid gap-4 sm:grid-cols-2">
                <li>
                  <WhatsAppButton href={whatsappHref} label="WhatsApp Us" className="mt-2.5" />
                </li>
                {false &&
                  channelRows.map((row) => (
                    <li key={row.label} className="rounded-[12px] border border-[var(--line)] bg-paper px-5 py-4">
                      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue-deep">
                        <row.Icon className="h-4 w-4" aria-hidden="true" /> {row.label}
                      </p>
                      {row.label === "WhatsApp" && "href" in row && row.href ? (
                        /* Same green WhatsApp pill as the homepage (shared button). */
                        <WhatsAppButton href={row.href} label="WhatsApp Us" className="mt-2.5" />
                      ) : "href" in row && row.href ? (
                        <a
                          href={row.href}
                          {...("external" in row && row.external ? { target: "_blank", rel: "noreferrer" } : {})}
                          className="mt-1.5 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-ink hover:text-brand-blue-deep"
                        >
                          {row.value} <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <p className="mt-1.5 break-all text-sm font-semibold text-ink">{row.value}</p>
                      )}
                    </li>
                  ))}
              </ul>
            ) : null}

            <OfficeGroup title="Owned Offices" offices={ownedOffices} />
            <OfficeGroup
              title="Partner Locations"
              offices={partnerLocations}
              note="Partner locations are represented through local partners and are not owned offices."
            />

            {contact.socials.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-3" aria-label="Social links">
                {contact.socials.map((s) => {
                  const Icon = SOCIAL_ICONS[s.label.trim().toLowerCase()] ?? Globe;
                  return (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={s.label}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-paper text-ink transition-colors hover:border-brand-teal hover:text-brand-blue-deep"
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 4) Map — only when an exact address is supplied */}
      {mapAddress ? (
        <section className="bg-paper-2 py-16 md:py-20" aria-label="Map">
          <div className="ax-container">
            <div className="overflow-hidden rounded-[16px] border border-[var(--line)]">
              <iframe
                title={`Map — ${mapAddress}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapAddress)}&output=embed`}
                className="aspect-[16/9] w-full"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* 6) Disclaimer microcopy */}
      <section className="bg-paper px-6 py-12" aria-label="Disclaimer">
        <div className="ax-container">
          <p className="max-w-4xl text-[11px] leading-relaxed text-ink-2">{siteConfig.brand.disclaimer}</p>
        </div>
      </section>
    </>
  );
}
