import { StrategySessionPage, metadata as originalMetadata } from "@/components/strategy-session-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export const metadata = localizeMetadata(originalMetadata, "/strategy-session", "ru");
export default function Page() { return <StrategySessionPage locale="ru" />; }
