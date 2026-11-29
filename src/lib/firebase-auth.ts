import type { Auth, User } from "firebase/auth";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
};
export const isFirebaseConfigured = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId &&
  /^[a-z0-9.-]+$/i.test(config.authDomain) && !/placeholder|your-project/i.test(config.authDomain)
);
export const githubEnabled = import.meta.env.VITE_FIREBASE_GITHUB_ENABLED === "true";
type Client = { auth: Auth; sdk: typeof import("firebase/auth") };
let clientPromise: Promise<Client> | undefined;
export function getFirebaseClient(): Promise<Client> {
  if (typeof window === "undefined" || !isFirebaseConfigured) return Promise.reject(new Error("Firebase authentication is not configured."));
  if (!clientPromise) clientPromise = Promise.all([import("firebase/app"),import("firebase/auth")]).then(([app,sdk])=>{
    const name="lazy-pdf-auth";
    const instance=app.getApps().find(item=>item.name===name) ?? app.initializeApp(config,name);
    const auth=sdk.getAuth(instance);
    auth.useDeviceLanguage();
    return {auth,sdk};
  }).catch(error=>{clientPromise=undefined;throw error;});
  return clientPromise;
}
export type Account = { id:string; email:string|null; user_metadata:{name?:string} };
export function toAccount(user:User|null):Account|null {
  // Unverified password accounts do not receive account access.
  if (!user?.emailVerified) return null;
  return {id:user.uid,email:user.email,user_metadata:{name:user.displayName??undefined}};
}
export async function signOutAccount() {
  const {auth,sdk}=await getFirebaseClient();
  await sdk.signOut(auth);
}
