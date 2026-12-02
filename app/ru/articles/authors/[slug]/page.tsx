import { AuthorPage } from "@/components/insights/authors-page";
export { generateStaticParams } from "@/components/insights/authors-page";
import { generateMetadata as originalMetadata } from "@/components/insights/authors-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata(props: {params: Promise<{slug:string}>}) {const {slug}=await props.params; return localizeMetadata(await originalMetadata({...props,locale:"ru"}), `/articles/authors/${slug}`, "ru");}
export default function Page(props: {params: Promise<{slug:string}>}) {return <AuthorPage {...props} locale="ru" />;}
