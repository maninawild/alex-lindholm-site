import { alexOsProjects, type LeadInput } from "./types";

export function parseLeadInput(value: unknown): LeadInput | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const text = (key: string, max: number, required = false) => {
    const raw = input[key];
    if (raw == null && !required) return undefined;
    if (typeof raw !== "string") return null;
    const result = raw.trim();
    if ((required && !result) || result.length > max) return null;
    return result || undefined;
  };
  const source = text("source", 80, true);
  const externalId = text("external_id", 200, true);
  const project = text("project", 80, true);
  const name = text("name", 180);
  const email = text("email", 254);
  const phone = text("phone", 80);
  const message = text("message", 10_000);
  const sourceUrl = text("source_url", 2_000);
  if (!source || !externalId || !project || [name, email, phone, message, sourceUrl].includes(null)) return null;
  if (!alexOsProjects.includes(project as LeadInput["project"])) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (sourceUrl) {
    try {
      const url = new URL(sourceUrl);
      if (!['https:', 'http:'].includes(url.protocol)) return null;
    } catch { return null; }
  }
  const metadata = input.metadata;
  if (metadata != null && (!metadata || typeof metadata !== "object" || Array.isArray(metadata))) return null;
  return {
    source,
    external_id: externalId,
    project: project as LeadInput["project"],
    name: name ?? undefined,
    email: email?.toLocaleLowerCase(),
    phone: phone ?? undefined,
    message: message ?? undefined,
    source_url: sourceUrl ?? undefined,
    metadata: (metadata as Record<string, unknown> | undefined) ?? {},
  };
}
