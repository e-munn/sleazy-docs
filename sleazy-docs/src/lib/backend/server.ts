import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { safeReturnTo } from "./validation";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://sleazydocs.com" : "http://127.0.0.1:5174")).replace(/\/$/, "");
export function origins() {
  return [...new Set([siteUrl(),"https://sleazydocs.com","https://inkling.sleazydocs.com","https://hatch.sleazydocs.com",...(process.env.SLEAZY_ALLOWED_ORIGINS || "").split(",").filter(Boolean),...(process.env.NODE_ENV !== "production" ? ["http://127.0.0.1:5174","http://127.0.0.1:5175","http://127.0.0.1:5176"] : [])])];
}
export const returnTo = (value: string | null) => safeReturnTo(value,siteUrl(),origins());
export const authReady = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const backendReady = () => authReady() && Boolean(process.env.SUPABASE_SECRET_KEY);
export function admin() {
  if (!backendReady()) throw new Error("Backend not configured");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function allowedRequest(request: NextRequest) {
  const origin=request.headers.get("origin");
  return origin ? origins().includes(origin) : request.method === "GET";
}
export function context(request: NextRequest) {
  const response=NextResponse.next();
  const supabase=authReady() ? createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{
    cookieOptions: {httpOnly:true,secure:siteUrl().startsWith("https:"),sameSite:"lax",path:"/"},
    cookies: {
      getAll:()=>request.cookies.getAll(),
      setAll(cookies,headers) {
        cookies.forEach(({name,value,options})=> {request.cookies.set(name,value);response.cookies.set(name,value,{...options,httpOnly:true});});
        Object.entries(headers || {}).forEach(([key,value])=>response.headers.set(key,value));
      },
    },
  }) : null;
  function finish(out: NextResponse) {
    response.cookies.getAll().forEach(cookie=>out.cookies.set(cookie));
    out.headers.set("Cache-Control","private, no-store");
    out.headers.set("Vary","Origin, Cookie");
    const origin=request.headers.get("origin");
    if(origin && origins().includes(origin)) {
      out.headers.set("Access-Control-Allow-Origin",origin);
      out.headers.set("Access-Control-Allow-Credentials","true");
      out.headers.set("Access-Control-Allow-Methods","GET, POST, OPTIONS");
      out.headers.set("Access-Control-Allow-Headers","Content-Type");
    }
    return out;
  }
  const json=(data: unknown,status=200)=>finish(NextResponse.json(data,{status}));
  const redirect=(url:string)=>finish(NextResponse.redirect(url,303));
  function setVisitor(id:string) {
    response.cookies.set("sleazy-visitor",id,{httpOnly:true,secure:siteUrl().startsWith("https:"),sameSite:"lax",path:"/",maxAge:60*60*24*365});
  }
  async function identity() {
    const db=admin();
    const {data:auth,error:authError}=await supabase!.auth.getUser();
    // A missing session is normal. Network/auth failures must not rotate a signed-in visitor.
    if (authError && authError.name !== "AuthSessionMissingError" && ![400,401,403].includes(authError.status || 0)) throw authError;
    const user=auth.user;
    const cookie=request.cookies.get("sleazy-visitor")?.value;
    let visitor: {id:string;user_id:string|null}|null=null;
    if(cookie && /^[0-9a-f-]{36}$/i.test(cookie)) {
      const {data,error}=await db.from("visitors").select("id,user_id").eq("id",cookie).maybeSingle();
      if(error) throw error;
      if(data && (!data.user_id || data.user_id === user?.id)) visitor=data;
    }
    if(!visitor) {
      const {data,error}=await db.from("visitors").insert({user_id:user?.id ?? null}).select("id,user_id").single();
      if(error) throw error;
      visitor=data;
      setVisitor(data.id);
    }
    return {db,user,visitor:visitor!};
  }
  return {supabase,json,redirect,finish,identity,setVisitor};
}
export async function readJson(request: NextRequest) {
  if(Number(request.headers.get("content-length")||0)>100000) throw new Error("Request too large");
  const reader=request.body?.getReader();
  if(!reader) throw new Error("Missing body");
  let bytes=0; const chunks:Uint8Array[]=[];
  for(;;) {const {done,value}=await reader.read(); if(done) break; bytes+=value.length;if(bytes>100000){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
