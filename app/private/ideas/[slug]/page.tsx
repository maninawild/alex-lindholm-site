import { privateLocale, privateTranslator } from "@/components/private/localized-view";
import { PrivateLocalizedView } from "@/components/private/localized-view";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrivateIdeaPage } from "@/components/private/private-idea-page";
import { BuildWhatHateCantPage } from "@/components/private/build-what-hate-cant-page";
import { CommunityImpactTrackPage } from "@/components/private/community-impact-track-page";
import { YouthExchangeIdeasHub } from "@/components/private/youth-exchange-ideas-hub";
import { getPrivateIdea } from "@/data/private-ideas";

const originalMetadata: Metadata = {
  title: "Private Area",
  description: "Unlisted private development concept.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
  },
};

export default async function PrivateIdeaRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idea = getPrivateIdea(slug);
  if (!idea) notFound();

  if (slug === "youth-exchange") {
    return <PrivateLocalizedView>{<YouthExchangeIdeasHub />}</PrivateLocalizedView>;
  }

  if (slug === "build-what-hate-cant") {
    return <PrivateLocalizedView>{<BuildWhatHateCantPage />}</PrivateLocalizedView>;
  }

  if (slug === "community-impact-track-2027") {
    return <PrivateLocalizedView>{<CommunityImpactTrackPage />}</PrivateLocalizedView>;
  }

  return <PrivateLocalizedView>{<PrivateIdeaPage title={idea.title} />}</PrivateLocalizedView>;
}

export async function generateMetadata():Promise<Metadata>{const locale=await privateLocale();const t=privateTranslator(locale);return {...originalMetadata,title:typeof originalMetadata.title==="string"?t(originalMetadata.title):originalMetadata.title,description:originalMetadata.description?t(originalMetadata.description):undefined,alternates:{canonical:null,languages:{}}};}
