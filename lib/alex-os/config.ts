import "server-only";

import { alexOsProjects, type AlexOsProject } from "./types";

function parseIdList(value: string | undefined) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

export function automationEnabled() {
  return process.env.ALEX_OS_AUTOMATION_ENABLED === "true" && process.env.VERCEL_ENV !== "preview" && Boolean(process.env.ALEX_OS_OWNER_CHAT_ID);
}

export function aiEnabled() {
  return process.env.ALEX_OS_AI_ENABLED === "true";
}

export function telegramAdminIds() {
  return parseIdList(process.env.ALEX_OS_TELEGRAM_ADMIN_IDS);
}

export function telegramAdminUsernames() {
  return parseIdList(process.env.ALEX_OS_TELEGRAM_ADMIN_USERNAMES?.toLocaleLowerCase());
}

export function allowedProfessionalChatIds() {
  return parseIdList(process.env.ALEX_OS_ALLOWED_CHAT_IDS);
}

export function excludedChatIds() {
  return parseIdList(process.env.ALEX_OS_EXCLUDED_CHAT_IDS);
}

export function isAllowedProfessionalChat(chatId: string | number) {
  const id = String(chatId);
  return allowedProfessionalChatIds().has(id) && !excludedChatIds().has(id);
}

export function isBusinessChatAllowed(chatId: string | number) {
  return !excludedChatIds().has(String(chatId));
}

export function projectThreads(): Partial<Record<AlexOsProject, number>> {
  const raw = process.env.ALEX_OS_LEADS_TOPIC_IDS;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(
      alexOsProjects.flatMap((project) => {
        const value = Number(parsed[project]);
        return Number.isSafeInteger(value) && value > 0 ? [[project, value]] : [];
      }),
    );
  } catch {
    throw new Error("ALEX_OS_LEADS_TOPIC_IDS must be valid JSON.");
  }
}

export function sensitiveKeywords() {
  const configured = process.env.ALEX_OS_SENSITIVE_KEYWORDS;
  return (configured ?? "family,medical,doctor,diagnosis,lawyer,legal,семья,медицин,врач,диагноз,юрист")
    .split(",")
    .map((item) => item.trim().toLocaleLowerCase())
    .filter(Boolean);
}

export function containsSensitiveCategory(text: string) {
  const normalized = text.toLocaleLowerCase();
  return sensitiveKeywords().some((keyword) => normalized.includes(keyword));
}

export function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}
