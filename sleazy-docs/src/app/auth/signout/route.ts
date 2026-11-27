import { NextRequest } from "next/server";
import {allowedRequest,backendReady,context,returnTo,siteUrl,admin} from "@/lib/backend/server";
export async function POST(request:NextRequest) {
  const ctx=context(request);
  if(!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  const {error}=ctx.supabase ? await ctx.supabase.auth.signOut({scope:"local"}) : {error:null};
  if(error) return ctx.redirect(`${siteUrl()}/account?error=signout`);
  // Rotate the anonymous identity so new activity cannot attach to the signed-out account.
  if(backendReady()) {
    const {data}=await admin().from("visitors").insert({}).select("id").single();
    if(data) ctx.setVisitor(data.id);
  }
  const form=await request.formData();
  return ctx.redirect(returnTo(String(form.get("next")||"/")));
}
