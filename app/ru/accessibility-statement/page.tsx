import { AccessibilityPage, accessibilityMetadata } from "@/components/accessibility-page";

export const metadata = accessibilityMetadata("ru");
export default function Page() { return <AccessibilityPage locale="ru" />; }
