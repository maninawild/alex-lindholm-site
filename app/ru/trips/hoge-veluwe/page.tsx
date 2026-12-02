import { HogeVeluweTripPage, metadata as originalMetadata } from "@/components/hoge-veluwe-trip-page";
import { localizeMetadata } from "@/lib/i18n/metadata";
export const metadata = localizeMetadata(originalMetadata,"/trips/hoge-veluwe","ru");
export default function Page(){return <HogeVeluweTripPage locale="ru"/>;}
