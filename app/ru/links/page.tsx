import { LinksPage, metadata as originalMetadata } from "@/components/links-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
const localized = localizeMetadata(originalMetadata, "/links", "ru");
const image = {url: "https://www.axlindholm.nl/ru/links/opengraph-image", width:1200, height:630, alt:"Алекс Линдхольм — консультации, материалы о релокации и акселерации"};
export const metadata = {...localized, openGraph:{...localized.openGraph, images:[image]}, twitter:{...localized.twitter, images:[image]}};
export default function Page() { return <LinksPage locale="ru" />; }
