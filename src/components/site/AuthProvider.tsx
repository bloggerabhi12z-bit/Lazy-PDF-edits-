import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { getFirebaseClient,isFirebaseConfigured,toAccount,type Account } from "@/lib/firebase-auth";
const SESSION_HINT="lazy-pdf-auth-session";
const AuthContext=createContext<{user:Account|null;loading:boolean;startAuth:()=>void}>({user:null,loading:true,startAuth:()=>{}});
export function AuthProvider({children}:{children:ReactNode}){
  const [user,setUser]=useState<Account|null>(null);
  const [loading,setLoading]=useState(true);
  const [started,setStarted]=useState(false);
  const pathname=useRouterState({select:s=>s.location.pathname});
  const startAuth=useCallback(()=>setStarted(true),[]);
  // A hint only controls scheduling; Firebase still verifies the real session.
  // Restore existing users immediately, initialize guests after first paint,
  // and keep compatibility with sessions created before the hint was introduced.
  useEffect(()=>{
    let existing=false;
    try{existing=localStorage.getItem(SESSION_HINT)==="1";}catch{ /* Session hints are optional when storage is blocked. */ }
    if(existing||pathname==="/dashboard"){startAuth();return;}
    if(started)return;
    const timer=window.setTimeout(startAuth,5000);
    return()=>window.clearTimeout(timer);
  },[pathname,started,startAuth]);
  useEffect(()=>{
    if(!isFirebaseConfigured){setLoading(false);return;}
    if(!started)return;
    let active=true;
    let unsubscribe:(()=>void)|undefined;
    const timer=window.setTimeout(()=>{if(active)setLoading(false);},12000);
    getFirebaseClient().then(({auth,sdk})=>{
      if(!active)return;
      unsubscribe=sdk.onIdTokenChanged(auth,value=>{
        if(!active)return;
        const account=toAccount(value);
        setUser(account);setLoading(false);window.clearTimeout(timer);
        try{if(account)localStorage.setItem(SESSION_HINT,"1");else localStorage.removeItem(SESSION_HINT);}catch{ /* Session hints are optional when storage is blocked. */ }
      },()=>{if(active){setUser(null);setLoading(false);window.clearTimeout(timer);}});
    }).catch(()=>{if(active){setLoading(false);window.clearTimeout(timer);}});
    return ()=>{active=false;unsubscribe?.();window.clearTimeout(timer);};
  },[started]);
  const value=useMemo(()=>({user,loading,startAuth}),[user,loading,startAuth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext);}
