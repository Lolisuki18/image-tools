import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { HOME_DESCRIPTION_EN, HOME_TITLE_EN } from "@/lib/seoEn";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Free Online Image & PDF Tools",
    description: HOME_DESCRIPTION_EN,
    path: "/",
    locale: "en",
  }),
  title: { absolute: HOME_TITLE_EN },
};

export { default } from "@/app/page";
