import { articleArchivePage } from "@/components/article-archive-page";

const archive = articleArchivePage("ru");

export const dynamicParams = false;
export const generateStaticParams = archive.generateStaticParams;
export const generateMetadata = archive.generateMetadata;
export default archive.Page;
