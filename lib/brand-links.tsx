import { Children, cloneElement, isValidElement, type ReactNode, type ReactElement } from "react";
import { splitCompanyMentions } from "@/data/company-links";

const protectedTags = new Set(["a","button","form","input","textarea","select","option","code","pre","script","style","svg","title"]);
const linkClass = "underline decoration-current/30 underline-offset-4 transition hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

// Shared server/client text linking. Existing navigation, citations, share actions,
// code, form values and attributes retain their original targets and text.
export function linkBrandMentions(node: ReactNode): ReactNode {
  return Children.map(node, child => {
    if (typeof child === "string") {
      return splitCompanyMentions(child).map((part,index)=>part.url ? <a key={index} href={part.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{part.text}</a> : part.text);
    }
    if (!isValidElement(child)) return child;
    const element = child as ReactElement<Record<string,unknown>>;
    if ((typeof element.type === "string" && protectedTags.has(element.type)) || element.props.href !== undefined || element.props.dangerouslySetInnerHTML !== undefined) return child;
    return element.props.children === undefined ? child : cloneElement(element,{children:linkBrandMentions(element.props.children as ReactNode)});
  });
}
