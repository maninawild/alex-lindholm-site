import {courseSchema, freeVideoSchema} from "@/lib/safe-investing-content";
import { metadata as originalMetadata } from "@/app/ru/courses/safe-investing/page";
import { SafeInvestingCoursePage } from "@/components/safe-investing-course-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
import { localizedSchema } from "@/lib/i18n/schema";
export const metadata = localizeMetadata(originalMetadata,"/courses/safe-investing","en");
export default function Page(){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(localizedSchema([courseSchema,freeVideoSchema],"en"))}}/><SafeInvestingCoursePage locale="en"/></>;}
