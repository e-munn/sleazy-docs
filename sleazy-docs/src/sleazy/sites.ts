// Where each Sleazy site lives: local ports while developing, the real domains in production.
const live = process.env.NODE_ENV === "production";

export const SLEAZY = (process.env.NEXT_PUBLIC_SITE_URL || (live ? "https://sleazydocs.com" : "http://127.0.0.1:5174")).replace(/\/$/, "");
export const INKLING = live ? "https://inkling.sleazydocs.com" : "http://127.0.0.1:5175";
export const HATCH = live ? "https://hatch.sleazydocs.com" : "http://127.0.0.1:5176";
