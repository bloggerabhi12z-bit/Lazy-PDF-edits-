import { useEffect, useRef, useState, type FormEvent } from "react";
import { Github, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getFirebaseClient, isFirebaseConfigured, githubEnabled } from "@/lib/firebase-auth";

type Mode = "login" | "signup" | "recover";
function authMessage(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found"].includes(code)) return "Email or password is incorrect.";
  if(code==="auth/email-already-in-use") return "An account already exists. Try signing in or resetting your password.";
  if(code==="auth/too-many-requests") return "Too many requests. Try again later.";
  if(code==="auth/popup-closed-by-user") return "Sign-in window closed. Please try again.";
  if(code==="auth/popup-blocked") return "Allow popups for LazyPDF, then try again in Safari or Chrome.";
  if(code==="auth/account-exists-with-different-credential") return "Sign in with the original method for this email.";
  if(code==="auth/operation-not-allowed"||code==="auth/unauthorized-domain") return "This sign-in method is not configured. Try email sign-in.";
  if(code==="auth/network-request-failed") return "Could not reach the sign-in service. Check your connection.";
  if(code==="auth/weak-password") return "Choose a stronger password.";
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
    if(lock.current||!isFirebaseConfigured)return;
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
      const {auth,sdk}=await getFirebaseClient();
      if(mode==="recover"){
        try {await sdk.sendPasswordResetEmail(auth,address,{url:redirectTo()});}
        catch(error){if(!(typeof error==="object"&&error!==null&&"code" in error&&error.code==="auth/user-not-found"))throw error;}
        setNotice("If an account exists for this address, a recovery email will be sent. Check your inbox and spam folder.");
        return;
      }
      const result=mode==="signup"?await sdk.createUserWithEmailAndPassword(auth,address,password):await sdk.signInWithEmailAndPassword(auth,address,password);
      if(!result.user.emailVerified){
        try {
          if(mode==="signup")await sdk.sendEmailVerification(result.user,{url:redirectTo()});
          setNotice(mode==="signup"?"Check your inbox to confirm your email before signing in.":"Confirm your email before signing in. If the verification email is missing, use the resend option.");
        }catch {setNotice("Account created, but the verification email could not be sent. Try resending it.");}
        finally {await sdk.signOut(auth);setPassword("");}
        setMode("login");return;
      }
      setPassword("");onOpenChange(false);toast.success("Signed in successfully.");
    });
  }
  async function oauthLogin(provider:"google"|"github"){
    await perform(async()=>{
      const {auth,sdk}=await getFirebaseClient();
      const method=provider==="google"?new sdk.GoogleAuthProvider():new sdk.GithubAuthProvider();
      const result=await sdk.signInWithPopup(auth,method);
      if(!result.user.emailVerified){await sdk.signOut(auth);setFailure("A verified email address is required. Use a different sign-in method.");return;}
      setPassword("");onOpenChange(false);toast.success("Signed in successfully.");
    });
  }
  async function resend(){
    if(!email.trim()||!password){setFailure("Enter your email and password to resend verification.");return;}
    await perform(async()=>{
      const {auth,sdk}=await getFirebaseClient();
      const result=await sdk.signInWithEmailAndPassword(auth,email.trim(),password);
      if(result.user.emailVerified){onOpenChange(false);toast.success("Signed in successfully.");return;}
      try{await sdk.sendEmailVerification(result.user,{url:redirectTo()});setNotice("Verification email sent. Check your inbox and spam folder.");}
      finally{await sdk.signOut(auth);setPassword("");}
    });
  }
  return <Dialog open={open} onOpenChange={next=>{if(!lock.current)onOpenChange(next);}}>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl p-5 sm:max-w-md" onOpenAutoFocus={event=>{event.preventDefault();emailInput.current?.focus();}}>
      <DialogHeader><DialogTitle>{mode==="login"?"Sign in to Lazy PDF":mode==="signup"?"Create your account":"Reset your password"}</DialogTitle>
        <DialogDescription>Access your optional account. PDF tools work without signing in. Synced history and favorites are currently unavailable.</DialogDescription></DialogHeader>
      {!isFirebaseConfigured?<div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Sign-in is temporarily unavailable. You can still use all available PDF tools without an account. Please contact support if this continues.</div>:<form className="grid gap-3" onSubmit={submit} aria-busy={busy}>
        {mode!=="recover"&&<><div className={githubEnabled?"grid grid-cols-2 gap-2":"grid gap-2"}>
          <Button variant="outline" type="button" disabled={busy} onClick={()=>void oauthLogin("google")}><Mail className="mr-2 h-4 w-4"/>Google</Button>
          {githubEnabled&&<Button variant="outline" type="button" disabled={busy} onClick={()=>void oauthLogin("github")}><Github className="mr-2 h-4 w-4"/>GitHub</Button>}
        </div><div className="text-center text-xs text-muted-foreground">or use email</div></>}
        <div className="grid gap-2"><Label htmlFor="auth-email">Email</Label><Input ref={emailInput} id="auth-email" type="email" autoComplete="email" autoCapitalize="none" required disabled={busy} value={email} onChange={e=>setEmail(e.target.value)}/></div>
        {mode!=="recover"&&<div className="grid gap-2"><Label htmlFor="auth-password">Password</Label><Input id="auth-password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="signup"?8:undefined} disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/></div>}
        {failure&&<p role="alert" className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">{failure}</p>}
        {notice&&<p role="status" className="rounded-lg border border-border p-3 text-sm">{notice}</p>}
        <Button type="submit" disabled={busy} className="min-h-11">{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{mode==="login"?"Sign in":mode==="signup"?"Create account":"Send recovery email"}</Button>
        {mode==="login"&&<><Button type="button" variant="ghost" disabled={busy} onClick={()=>switchMode("recover")}>Forgot password?</Button><Button type="button" variant="ghost" disabled={busy} onClick={()=>void resend()}>Resend verification email</Button></>}
        <button type="button" className="min-h-11 text-sm text-muted-foreground hover:text-foreground" disabled={busy} onClick={()=>switchMode(mode==="login"?"signup":"login")}>{mode==="login"?"New here? Create an account":"Back to sign in"}</button>
      </form>}
      <p className="text-center text-xs text-muted-foreground">Using an in-app browser? If Google sign-in is blocked, open LazyPDF in Safari or Chrome.</p>
    </DialogContent>
  </Dialog>;
}
