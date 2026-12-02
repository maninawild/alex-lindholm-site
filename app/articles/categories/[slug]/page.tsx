import { CategoryPage } from "@/components/insights/categories-page";
export { generateStaticParams } from "@/components/insights/categories-page";
import { generateMetadata as originalMetadata } from "@/components/insights/categories-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata(props: {params: Promise<{slug:string}>}) {const {slug}=await props.params; return localizeMetadata(await originalMetadata(props), `/articles/categories/${slug}`, "en");}
export default CategoryPage;
