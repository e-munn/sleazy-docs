import { NextRequest } from "next/server";
import {authReady,backendReady,context,returnTo,siteUrl} from "@/lib/backend/server";
export async function GET(request:NextRequest) {
  const ctx=context(request);
  const code=request.nextUrl.searchParams.get("code");
  if(authReady() && code) {
    const {error}=await ctx.supabase!.auth.exchangeCodeForSession(code);
    if(!error) {
      // Merge guest data atomically. If the database is briefly down, the next state request retries.
      if(backendReady()) try {
        const {db,user,visitor}=await ctx.identity();
        await db.rpc("sync_state",{p_visitor:visitor.id,p_user:user?.id??null});
      } catch {}
      return ctx.redirect(returnTo(request.nextUrl.searchParams.get("next")));
    }
  }
  return ctx.redirect(`${siteUrl()}/account?error=callback`);
}
