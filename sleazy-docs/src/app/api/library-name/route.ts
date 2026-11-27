import {NextRequest} from "next/server";
import {aiEnabled,aiIdentity,aiScope,boundedGenerate} from "@/lib/backend/ai";
import {allowedRequest,context} from "@/lib/backend/server";
import { findKnownLibrary, libraryLabel } from "@/sleazy/library-directory";
import { findRegistry } from "@/sleazy/registry";

// Names a library from its link: GET /api/library-name?url=https://ui.shadcn.com → { name: "shadcn/ui", registry: true }.
// registry says whether it publishes a shadcn registry, so Sleazy can show it as a gallery.
// Reads the page's title tags, then asks a model for the short name a developer would use.
// With no AI Gateway key set, it falls back to the cleaned-up page title.

// The sidebar on the other local sites (other ports) calls this too.
const CORS = { "Access-Control-Allow-Origin": "*" };

// Grounded in the page's own title, not the model's memory (which guesses wrong for small libraries).
const NAMING = `You name UI component libraries for a sidebar. Use the page title and site name, not your own knowledge.
Rules: the name developers write, in its official spelling and casing; never split a name written as one word (HeroUI stays HeroUI); hyphens or underscores used as separators become spaces; drop taglines and words like "Docs" or "Home". Reply with the name only.
Examples:
Title "shadcn/ui" → shadcn/ui
Title "Magic UI - UI library for Design Engineers" → Magic UI
Title "react-bits | Animated React components" → React Bits
Title "Kibo UI" → Kibo UI
Title "daisyUI — Tailwind CSS Components" → daisyUI`;

const tag = (html: string, pattern: RegExp) => html.match(pattern)?.[1]?.trim() ?? "";

export async function GET(request: NextRequest) {
  if(!allowedRequest(request))return context(request).json({error:"Origin not allowed"},403);
  const url = new URL(request.url).searchParams.get("url") ?? "";
  if (!/^https?:\/\//.test(url)) return Response.json({ error: "Give an http(s) link." }, { status: 400, headers: CORS });

  let parsed: URL;
  try { parsed = new URL(url); } catch { return Response.json({error:"Invalid URL"},{status:400,headers:CORS}); }
  const known = findKnownLibrary(url);
  if (known) return Response.json({name:libraryLabel(known),displayName:known.name,sourceRepo:known.repo?`https://github.com/${known.repo}`:null,libraryId:known.id,recognized:true,canonicalUrl:known.origin,galleryPath:known.galleryPath??null,registry:false},{headers:CORS});

  const host = parsed.hostname.replace(/^www\./, "");
  const registry = findRegistry(new URL(url).hostname);

  let title = "";
  let site = "";
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { "user-agent": "Mozilla/5.0 (Sleazy Docs)" } });
    // Some pages put megabytes of inline code before <title>, so read up to 2MB.
    const html = (await res.text()).slice(0, 2_000_000);
    // A blocked or failed page (a bot checkpoint, a 404) has its own title, not the library's.
    if (!res.ok) throw new Error(String(res.status));
    title = tag(html, /<title[^>]*>([^<]*)<\/title>/i);
    site = tag(html, /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']*)["']/i);
  } catch {
    // An unreachable page still gets a name from its address below.
  }

  // Without a model: the site name, else the title's first part, else the domain.
  let name = site || title.split(/\s[|·\-–—:]\s/)[0] || host;

  if (aiEnabled()) {
    try {
      const {db,owner}=await aiIdentity(request);const scope=aiScope(host);
      const {data:cached,error:cacheError}=await db.from('ai_cache').select('payload').eq('scope',scope).eq('purpose','name').gt('next_eligible_at',new Date().toISOString()).limit(1).maybeSingle();
      if(cacheError)throw cacheError;
      if(typeof cached?.payload==='string')name=cached.payload;
      else {
        const {data:reservation,error}=await db.rpc('reserve_ai',{p_owner:owner,p_scope:scope,p_purpose:'name'});if(error)throw error;
        if(reservation?.allowed){
          const {text}=await boundedGenerate(NAMING,`Host: ${host.slice(0,253)}\nPage title: ${title.slice(0,250)}\nSite name: ${site.slice(0,120)}`);
          if(text.trim()){
            name=text.trim().split('\n')[0].slice(0,60);
            await db.from('ai_cache').update({payload:name}).eq('owner',owner).eq('scope',scope).eq('purpose','name');
          }
        }
      }
    } catch { /* Keep the free title-based name when budget or AI is unavailable. */ }
  }

  return Response.json({ name, registry: Boolean(await registry) }, { headers: CORS });
}
