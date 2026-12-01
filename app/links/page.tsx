import { LinksPage, metadata as originalMetadata } from "@/components/links-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export const metadata = localizeMetadata(originalMetadata, "/links", "en");
export default function Page() { return <LinksPage />; }
