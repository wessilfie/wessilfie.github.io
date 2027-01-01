export const themeIds = ["nyc", "sydney", "sea", "london", "ams", "passport"] as const;
export type SiteTheme = typeof themeIds[number];
export function resolveTheme(value: string | null): SiteTheme {
  return value === "" ? "sydney" : themeIds.includes(value as SiteTheme) ? value as SiteTheme : "nyc";
}
export const themeClocks: Record<SiteTheme, { city: string; timeZone: string; seconds: boolean }> = {
  nyc: { city: "New York", timeZone: "America/New_York", seconds: false },
  sydney: { city: "Sydney", timeZone: "Australia/Sydney", seconds: false },
  sea: { city: "Seattle", timeZone: "America/Los_Angeles", seconds: false },
  london: { city: "London", timeZone: "Europe/London", seconds: false },
  passport: { city: "New York", timeZone: "America/New_York", seconds: false },
  ams: { city: "Amsterdam", timeZone: "Europe/Amsterdam", seconds: false },
};
