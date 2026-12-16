import { articleArchivePage } from "@/components/article-archive-page";

const archive = articleArchivePage("en");

export const dynamicParams = false;
export const generateStaticParams = archive.generateStaticParams;
export const generateMetadata = archive.generateMetadata;
export default archive.Page;
