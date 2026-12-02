import { Children, cloneElement, isValidElement, type ReactNode, type ReactElement } from "react";

// Translate explicitly selected server-rendered views before serialization. Preserve
// URLs, ids, form values, event handlers and component identity; never rewrite HTML.
export function localizeTree(node: ReactNode, translate: (text: string) => string): ReactNode {
  return Children.map(node, child => {
    if (typeof child === "string") return translate(child);
    if (!isValidElement(child)) return child;
    const element = child as ReactElement<Record<string, unknown>>;
    const props: Record<string, unknown> = {};
    for (const key of ["alt", "title", "label", "text", "description", "aria-label", "placeholder"]) {
      if (typeof element.props[key] === "string") props[key] = translate(element.props[key] as string);
    }
    if (typeof element.type !== "string" && typeof element.props.value === "string") props.value = translate(element.props.value);
    if (element.props.children !== undefined) props.children = localizeTree(element.props.children as ReactNode, translate);
    return cloneElement(element, props);
  });
}
