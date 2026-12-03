import type { Metadata } from "next";
import { pageMetadata } from "@/i18n/metadata";
import { LegalPage } from "@/components/v2/legal-page";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const { legal } = await getDictionary();
  return pageMetadata("accessibility", legal.accessibility.meta);
}

/** Erklärung zur Barrierefreiheit (voluntary; based on the audit of 2026-12-03). */
export default async function AccessibilityPage() {
  const { legal } = await getDictionary();
  return (
    <LegalPage
      doc={legal.accessibility}
      risk="Voluntary statement, drafted 2026-12-03 from the internal audit. Confirm whether the BFSG applies to SBP; if it does, the statement may need the market surveillance authority and a fixed reply time"
    />
  );
}
