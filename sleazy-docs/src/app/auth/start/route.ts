import { NextRequest } from "next/server";
import {allowedRequest,backendReady,context,returnTo,siteUrl} from "@/lib/backend/server";
export async function POST(request:NextRequest) {
  const ctx=context(request);
  if(!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  if(!backendReady()) return ctx.redirect(`${siteUrl()}/account?error=unavailable`);
  const form=await request.formData();
  const provider=form.get("provider");
  if(provider!=="google" && provider!=="github") return ctx.json({error:"Unsupported provider"},400);
  const next=returnTo(String(form.get("next")||"/"));
  const callback=new URL("/auth/callback",siteUrl());callback.searchParams.set("next",next);
  const {data,error}=await ctx.supabase!.auth.signInWithOAuth({provider,options:{redirectTo:callback.href,skipBrowserRedirect:true}});
  if(error || !data.url) return ctx.redirect(`${siteUrl()}/account?error=provider`);
  return ctx.redirect(data.url);
}
