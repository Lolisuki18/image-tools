import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideArticle from "@/components/guides/GuideArticle";
import { getGuide, guides } from "@/lib/guides";
import { buildMetadata } from "@/lib/seo";

type GuidePageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const { title, description } = guide.en;
  return buildMetadata({
    title,
    description,
    path: `/guides/${guide.slug}`,
    locale: "en",
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  return <GuideArticle slug={(await params).slug} />;
}
