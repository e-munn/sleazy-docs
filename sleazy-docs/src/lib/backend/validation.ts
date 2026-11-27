import { z } from "zod";

export const componentId = z.string().min(3).max(240).regex(/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/);
export const copyRequest = z.object({ id: z.uuid(), componentId, mode: z.enum(["code", "prompt", "install"]), trafficKind:z.enum(["visitor","agent"]).default("visitor"), testRun:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/).nullable().optional() }).strict().refine(event=>!event.testRun || event.trafficKind==="agent");
const library = z.object({ name: z.string().max(100), href: z.url().refine(url => ["http:","https:"].includes(new URL(url).protocol)), role: z.string().max(60).optional() });
const tastes = z.array(z.object({id:z.string().max(100),name:z.string().max(100),libraries:z.array(library).max(30)})).max(20);
const validators: Record<string, z.ZodType> = {
  "sleazy-theme": z.enum(["system","light","dark"]),
  "sleazy-copy": z.enum(["code","install","prompt"]),
  "sleazy-animation": z.enum(["static","animated"]),
  "sleazy-size": z.enum(["small","medium","large"]),
  "sleazy-order": z.enum(["auto","popular","category"]),
  "sleazy-taste": z.string().regex(/^\d{1,2}$/),
  "sleazy-tastes": z.string().max(50000).refine(value => { try { return tastes.safeParse(JSON.parse(value)).success; } catch { return false; } }),
  "sleazy-last-page": z.string().max(1500),
};
export const preferenceKeys = Object.keys(validators);
export const stateRequest = z.object({
  changes: z.record(z.string(),z.object({value:z.string().max(50000),base:z.number().int().nonnegative().nullable()})).default({}),
  legacy: z.record(componentId,z.number().int().min(0).max(100000)).default({}),
}).strict().superRefine((data,ctx) => {
  if (Object.keys(data.changes).length>preferenceKeys.length || Object.keys(data.legacy).length>1000) ctx.addIssue({code:"custom",message:"Too many entries"});
  for (const [key,entry] of Object.entries(data.changes)) if (!validators[key]?.safeParse(entry.value).success) ctx.addIssue({code:"custom",message:`Invalid preference: ${key}`});
});

export function safeReturnTo(value: string | null, base: string, allowed: string[]): string {
  try {
    const url = new URL(value || "/", base);
    if (!allowed.includes(url.origin) || url.username || url.password || !["http:","https:"].includes(url.protocol)) return base+"/";
    // Authentication endpoints must never become redirect loops.
    if (url.pathname.startsWith("/auth/") || url.pathname.startsWith("/api/")) return base+"/";
    return url.href;
  } catch { return base+"/"; }
}
