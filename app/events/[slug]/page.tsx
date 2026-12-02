import {EventPage, generateMetadata as originalMetadata} from "@/components/event-page";
import {localizeMetadata} from "@/lib/i18n/metadata";
export {generateStaticParams} from "@/components/event-page";
export async function generateMetadata(props:{params:Promise<{slug:string}>}){const {slug}=await props.params;return localizeMetadata(await originalMetadata(props),`/events/${slug}`,"en");}
export default EventPage;
