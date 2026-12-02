import {linkBrandMentions} from "@/lib/brand-links";
import "server-only";
import { headers } from "next/headers";
import { Children, cloneElement, isValidElement, type ReactNode, type ReactElement } from "react";
import { privateRuCopy } from "@/lib/i18n/private-ru";
import { translator, type Locale } from "@/lib/i18n";
import { localizeTree } from "@/lib/i18n/tree";
export async function privateLocale():Promise<Locale>{return (await headers()).get("x-private-locale")==="ru"?"ru":"en";}
export function privateTranslator(locale:Locale){const fallback=translator(locale);return(text:string)=>{if(locale!=="ru")return text;const key=text.replace(/\s+/g," ").trim();const value=privateRuCopy[key];return value?`${text.match(/^\s*/)?.[0]??""}${value}${text.match(/\s*$/)?.[0]??""}`:fallback(text);};}
function links(node:ReactNode, locale:Locale):ReactNode{return Children.map(node,child=>{if(!isValidElement(child))return child;const e=child as ReactElement<Record<string,unknown>>;const props:Record<string,unknown>={};if(typeof e.props.href==="string"&&/^\/private(?:\/|\?|#|$)/.test(e.props.href)){const url=new URL(e.props.href,"https://www.axlindholm.nl");if(locale==="ru")url.searchParams.set("lang","ru");else url.searchParams.delete("lang");props.href=url.pathname+url.search+url.hash;}if(e.type==="main")props.lang=locale;if(e.props.children!==undefined)props.children=links(e.props.children as ReactNode,locale);return cloneElement(e,props);});}
export async function PrivateLocalizedView({children}:{children:ReactNode}){const locale=await privateLocale();return linkBrandMentions(links(localizeTree(children,privateTranslator(locale)),locale));}
