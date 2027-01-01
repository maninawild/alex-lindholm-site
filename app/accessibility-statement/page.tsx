import { AccessibilityPage, accessibilityMetadata } from "@/components/accessibility-page";

export const metadata = accessibilityMetadata("en");
export default function Page() { return <AccessibilityPage locale="en" />; }
