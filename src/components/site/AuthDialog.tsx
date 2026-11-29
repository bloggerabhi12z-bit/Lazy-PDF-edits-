import { useEffect, useRef, useState, type FormEvent } from "react";
import { Github, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Mode = "login" | "signup" | "recover";
function authMessage(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  if(code === "invalid_credentials") return "Email or password is incorrect.";
  if(code === "email_not_confirmed") return "Confirm your email before signing in.";
  if(code === "over_email_send_rate_limit" || code === "over_request_rate_limit") return "Too many requests. Please try again later.";
  if(code === "provider_disabled" || code === "validation_failed") return "This sign-in method is unavailable. Try email sign-in.";
  if(code === "signup_disabled") return "New account registration is temporarily unavailable.";
  if(code === "weak_password") return "Choose a stronger password.";
  if(error instanceof Error && /fetch|network|timeout|abort/i.test(error.message)) return "Could not reach the sign-in service. Check your connection and try again.";
  return "Authentication could not be completed. Please try again.";
}

export function AuthDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [mode,setMode]=useState<Mode>("login");
  const [busy,setBusy]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [failure,setFailure]=useState("");
  const [notice,setNotice]=useState("");
  const lock=useRef(false);
  const emailInput=useRef<HTMLInputElement>(null);
  useEffect(()=>{if(!open&&!lock.current){setPassword("");setFailure("");setNotice("");setMode("login");}},[open]);
  function switchMode(next:Mode){if(lock.current)return;setMode(next);setPassword("");setFailure("");setNotice("");}
  async function perform(action:()=>Promise<void>){
    if(lock.current||!isSupabaseConfigured)return;
    lock.current=true;setBusy(true);setFailure("");setNotice("");
    try{await action();}catch(error){setFailure(authMessage(error));}
    finally{lock.current=false;setBusy(false);}
  }
  const redirectTo=()=>new URL("/dashboard",window.location.origin).href;
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const address=email.trim();
    if(!address || !emailInput.current?.checkValidity()){setFailure("Enter a valid email address.");return;}
    if(mode==="signup"&&password.length<8){setFailure("Choose a password with at least 8 characters.");return;}
    if(mode==="login"&&!password){setFailure("Enter your password.");return;}
    await perform(async()=>{
      if(mode==="recover"){
        const {error}=await supabase.auth.resetPasswordForEmail(address,{redirectTo:redirectTo()});
        if(error)throw error;
        setNotice("If an account exists for this address, a recovery email will be sent. Check your inbox and spam folder.");
        return;
      }
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email:address,password,options:{emailRedirectTo:redirectTo()}});
        if(error)throw error;
        if(!data.session){setPassword("");setNotice("Check your inbox to confirm your email before signing in.");return;}
      }else{
        const {data,error}=await supabase.auth.signInWithPassword({email:address,password});
        if(error)throw error;
        if(!data.session)throw new Error("No session returned");
      }
      setPassword("");onOpenChange(false);toast.success("Signed in successfully.");
    });
  }
  async function oauthLogin(provider:"google"|"github"){
    await perform(async()=>{
      const {data,error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:redirectTo(),skipBrowserRedirect:true}});
      if(error)throw error;
      if(!data.url)throw new Error("No OAuth redirect");
      window.location.assign(data.url);
    });
  }
  return <Dialog open={open} onOpenChange={next=>{if(!lock.current)onOpenChange(next);}}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl p-5 sm:max-w-md" onOpenAutoFocus={event=>{event.preventDefault();emailInput.current?.focus();}}>
      <DialogHeader><DialogTitle>{mode==="login"?"Sign in to Lazy PDF":mode==="signup"?"Create your account":"Reset your password"}</DialogTitle>
        <DialogDescription>Access your optional account. PDF tools work without signing in. Synced history and favorites are currently unavailable.</DialogDescription></DialogHeader>
      {!isSupabaseConfigured?<div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Sign-in is temporarily unavailable. You can still use all available PDF tools without an account. Please contact support if this continues.</div>:<form className="grid gap-3" onSubmit={submit} aria-busy={busy}>
        {mode!=="recover"&&<><div className="grid grid-cols-2 gap-2">
          <Button variant="outline" type="button" disabled={busy} onClick={()=>void oauthLogin("google")}><Mail className="mr-2 h-4 w-4"/>Google</Button>
          <Button variant="outline" type="button" disabled={busy} onClick={()=>void oauthLogin("github")}><Github className="mr-2 h-4 w-4"/>GitHub</Button>
        </div><div className="text-center text-xs text-muted-foreground">or use email</div></>}
        <div className="grid gap-2"><Label htmlFor="auth-email">Email</Label><Input ref={emailInput} id="auth-email" type="email" autoComplete="email" autoCapitalize="none" required disabled={busy} value={email} onChange={e=>setEmail(e.target.value)}/></div>
        {mode!=="recover"&&<div className="grid gap-2"><Label htmlFor="auth-password">Password</Label><Input id="auth-password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="signup"?8:undefined} disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/></div>}
        {failure&&<p role="alert" className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">{failure}</p>}
        {notice&&<p role="status" className="rounded-lg border border-border p-3 text-sm">{notice}</p>}
        <Button type="submit" disabled={busy} className="min-h-11">{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{mode==="login"?"Sign in":mode==="signup"?"Create account":"Send recovery email"}</Button>
        {mode==="login"&&<Button type="button" variant="ghost" disabled={busy} onClick={()=>switchMode("recover")}>Forgot password?</Button>}
        <button type="button" className="min-h-11 text-sm text-muted-foreground hover:text-foreground" disabled={busy} onClick={()=>switchMode(mode==="login"?"signup":"login")}>{mode==="login"?"New here? Create an account":"Back to sign in"}</button>
      </form>}
      <p className="text-center text-xs text-muted-foreground">Using an in-app browser? If Google sign-in is blocked, open LazyPDF in Safari or Chrome.</p>
    </DialogContent>
  </Dialog>;
}
