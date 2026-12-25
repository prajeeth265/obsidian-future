const DEFAULT_SITE_URL = "https://obsidian-web-xi.vercel.app";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  const cleaned = raw.replace(/^["']|["']$/g, "").replace(/\/+$/, "");
  try {
    return new URL(cleaned).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}
