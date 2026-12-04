import type { Metadata } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@/components/v2/analytics";
import { JsonLd } from "@/components/v2/json-ld";
import { SHOW_REVIEW } from "@/components/v2/review";
import { ReviewPanel } from "@/components/v2/review-panel";
import { ContrastToggle, MotionToggle, PREFS_SCRIPT } from "@/components/v2/a11y-toggles";
import { SiteFooter } from "@/components/v2/site-footer";
import { SiteHeader } from "@/components/v2/site-header";
import { href, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { company } from "@/content/site";
import { SITE_URL } from "@/i18n/metadata";
import "./site.css";

// Both families cover Cyrillic, needed for the RU and SR versions.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: dict.meta.title, template: `%s | SBP Management` },
    description: dict.meta.description,
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const dict = await getDictionary();

  return (
    // suppressHydrationWarning: PREFS_SCRIPT adds the visitor's display classes before React starts.
    <html
      lang={locale}
      className={`${manrope.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen">
        {/* Who runs the site, for search engines: name, logo, contact, address, social profiles. */}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": ["Organization", "EmploymentAgency"],
            "@id": `${SITE_URL}/#organization`,
            name: company.name,
            url: `${SITE_URL}${href(locale, "home")}`,
            logo: `${SITE_URL}/images/sbp-logo.png`,
            image: `${SITE_URL}/images/og-image-${locale}.png`,
            description: dict.meta.description,
            email: company.email,
            telephone: company.phoneHref.replace("tel:", ""),
            address: {
              "@type": "PostalAddress",
              streetAddress: company.address[0],
              postalCode: "13507",
              addressLocality: "Berlin",
              addressCountry: "DE",
            },
            areaServed: ["DE", "RS", "KZ"],
            sameAs: company.social.map((s) => s.href),
          }}
        />
        <noscript>
          <style>{`[data-reveal],[data-reveal] .stagger>*,.rise-img,.slide-fade,.slide-in{opacity:1!important;transform:none!important;translate:none!important}[data-reveal] *{animation-play-state:running!important}.tile{scale:1!important}.img-wipe{clip-path:none!important}`}</style>
        </noscript>
        {/* Applies "Hoher Kontrast" / "Animationen anhalten" before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
        {/* First in the page, so keyboard and screen-reader users reach the cookie choice first
            (it is shown fixed at the bottom). */}
        <Analytics text={dict.consent} privacyHref={href(locale, "privacy")} />
        <a
          href="#main"
          className="sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {dict.a11y.skip}
        </a>
        <MotionToggle pause={dict.a11y.pauseMotion} play={dict.a11y.playMotion} variant="skip" />
        <ContrastToggle label={dict.a11y.contrast} variant="skip" />
        <SiteHeader locale={locale} dict={{ nav: dict.nav, a11y: dict.a11y }} />
        {/* clip: elements waiting to slide in sideways must never widen the page */}
        <main id="main" className="overflow-x-clip">
          {children}
        </main>
        <SiteFooter locale={locale} dict={dict} />
        {SHOW_REVIEW && <ReviewPanel />}
      </body>
    </html>
  );
}
