import { TopicPage } from "@/components/insights/topics-page";
export { generateStaticParams } from "@/components/insights/topics-page";
import { generateMetadata as originalMetadata } from "@/components/insights/topics-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata(props: {params: Promise<{slug:string}>}) {const {slug}=await props.params; return localizeMetadata(await originalMetadata({...props,locale:"ru"}), `/articles/topics/${slug}`, "ru");}
export default function Page(props: {params: Promise<{slug:string}>}) {return <TopicPage {...props} locale="ru" />;}
