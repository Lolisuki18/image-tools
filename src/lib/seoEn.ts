import type { Metadata } from "next";
import { buildMetadata } from "./seo";
import { tools } from "./tools";

export const HOME_TITLE_EN = "Picsmith — Free Online Image & PDF Tools";
export const HOME_DESCRIPTION_EN =
  "Free image and PDF tools that run right in your browser: compress images, remove backgrounds with AI, erase logos, sign PDFs, create QR codes... No uploads, no usage limits.";

export const INFO_PAGES_EN = {
  guides: {
    title: "Guides",
    description:
      "Short guides: compress an image under 200KB, make an ID photo at home, scan documents with your phone, and redact or sign PDFs.",
  },
  about: {
    title: "About",
    description:
      "Picsmith is a free image and file toolkit that runs entirely in your browser — no uploads, no servers, no usage limits.",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    description:
      "Picsmith privacy policy: files are processed 100% in your browser, images are never stored, and no personal data is collected.",
  },
  "terms-of-use": {
    title: "Terms of Use",
    description:
      "Terms and conditions for using the free image and PDF tools on Picsmith.",
  },
  contact: {
    title: "Contact & Feedback",
    description:
      "Get in touch with Picsmith to report a bug, give feedback, or suggest a new tool.",
  },
} as const;

/** Metadata cho trang /en/<slug>; tên và mô tả tool lấy từ tools.ts. */
export function enMetadata(slug: string): Metadata {
  const path = `/${slug}`;
  const tool = tools.find((t) => t.slug === slug);
  if (tool) {
    return buildMetadata({
      title: `${tool.nameEn} — Free Online Tool`,
      description: `${tool.shortDescriptionEn} Free, runs in your browser — your files are never uploaded.`,
      path,
      locale: "en",
    });
  }
  if (!(slug in INFO_PAGES_EN)) throw new Error(`No English metadata for "${slug}"`);
  return buildMetadata({
    ...INFO_PAGES_EN[slug as keyof typeof INFO_PAGES_EN],
    path,
    locale: "en",
  });
}
