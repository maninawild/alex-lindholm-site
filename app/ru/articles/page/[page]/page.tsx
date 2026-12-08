import { articleArchivePage } from "@/components/article-archive-page";

const archive = articleArchivePage("ru");

export const generateMetadata = archive.generateMetadata;
export default archive.Page;
