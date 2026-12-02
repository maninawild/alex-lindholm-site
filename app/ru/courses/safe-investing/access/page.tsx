import { SafeInvestingAccessPage } from "@/components/safe-investing-access-page";
export const dynamic = "force-dynamic";
export const metadata={title:"Доступ к курсу",robots:{index:false,follow:false}};
export default function Page(){return <SafeInvestingAccessPage locale="ru"/>;}
