export const PROGRESS_KEY = "lumos-lab.study-progress.v1";

export function parseProgress(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    const hrefs = value.filter((item): item is string => typeof item === "string")
      .map(href => href === "/genai-repository" ? "/genai-project-structure" : href);
    return [...new Set(hrefs)];
  } catch { return []; }
}
