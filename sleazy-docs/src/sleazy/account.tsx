"use client";
import { useEffect,useState } from "react";
import { SLEAZY } from "./sites";
import { useAccount } from "./sync";
import { SiGoogle, SiGithub } from "@icons-pack/react-simple-icons";

export function AccountLink() {
  const account=useAccount();
  const [from,setFrom]=useState("");
  useEffect(()=>setFrom(location.href),[]);
  return <div className="sleazy-signin-panel">
    <a className="sleazy-account-link" href={`${SLEAZY}/account?next=${encodeURIComponent(from)}`}>{account.user ? "Your account" : "Sign in to sync"}</a>
    {!account.user ? <form action={`${SLEAZY}/auth/start`} method="post" className="sleazy-signin-providers">
      <input type="hidden" name="next" value={from}/>
      <button type="submit" name="provider" value="google" aria-label="Sign in with Google"><SiGoogle size={14} aria-hidden="true"/><span>Google</span></button>
      <button type="submit" name="provider" value="github" aria-label="Sign in with GitHub"><SiGithub size={14} aria-hidden="true"/><span>GitHub</span></button>
    </form> : null}
  </div>;
}
export function AccountPage() {
  const account=useAccount();
  const [next,setNext]=useState(SLEAZY+"/");
  const [error,setError]=useState("");
  useEffect(()=>{
    const query=new URLSearchParams(location.search);
    setNext(query.get("next") || SLEAZY+"/");
    if(query.has("error")) setError(query.get("error")==="signout" ? "Could not sign out. Please try again." : "Sign-in did not finish. Please try again, or continue without an account.");
  },[]);
  return <main className="sleazy-account">
    <h1>{account.user ? "Your account" : "Keep your taste everywhere."}</h1>
    <p>Browsing and copying are always available without an account. Sign in to sync your libraries, preferences, and copy history across browsers.</p>
    {error ? <p role="alert">{error}</p>:null}
    {account.user ? <>
      <p>Signed in as {account.user.email || "you"}.</p>
      <form action={`${SLEAZY}/auth/signout`} method="post"><input type="hidden" name="next" value={next}/><button className="sleazy-btn" type="submit">Sign out</button></form>
    </> : <>
      <form action={`${SLEAZY}/auth/start`} method="post" className="sleazy-auth-buttons">
        <input type="hidden" name="next" value={next}/>
        <button className="sleazy-btn" type="submit" name="provider" value="google" disabled={!account.configured}>Continue with Google</button>
        <button className="sleazy-btn" type="submit" name="provider" value="github" disabled={!account.configured}>Continue with GitHub</button>
      </form>
      {!account.configured ? <p role="status">{account.loading?"Checking sign-in…":"Sign-in isn’t available yet. Your preferences still work in this browser."}</p>:null}
    </>}
    <a href={SLEAZY+"/resume"}>Continue browsing</a>
  </main>;
}
