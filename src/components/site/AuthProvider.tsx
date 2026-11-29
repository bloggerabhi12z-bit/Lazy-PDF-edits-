import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getFirebaseClient,isFirebaseConfigured,toAccount,type Account } from "@/lib/firebase-auth";
const AuthContext=createContext<{user:Account|null;loading:boolean}>({user:null,loading:true});
export function AuthProvider({children}:{children:ReactNode}){
  const [user,setUser]=useState<Account|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    let unsubscribe:(()=>void)|undefined;
    if(!isFirebaseConfigured){setLoading(false);return;}
    const timer=window.setTimeout(()=>{if(active)setLoading(false);},12000);
    getFirebaseClient().then(({auth,sdk})=>{
      if(!active)return;
      unsubscribe=sdk.onIdTokenChanged(auth,value=>{
        if(active){setUser(toAccount(value));setLoading(false);window.clearTimeout(timer);}
      },()=>{if(active){setUser(null);setLoading(false);window.clearTimeout(timer);}});
    }).catch(()=>{if(active){setLoading(false);window.clearTimeout(timer);}});
    return ()=>{active=false;unsubscribe?.();window.clearTimeout(timer);};
  },[]);
  const value=useMemo(()=>({user,loading}),[user,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext);}
