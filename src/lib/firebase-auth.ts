import type { Auth, User } from "firebase/auth";

// Firebase's public web-app configuration identifies the project; it is not
// an administrative credential. Never add service-account keys here.
// This default keeps the Cloudflare production build independent of missing
// Vite build variables. A complete valid alternate configuration may override it.
const productionConfig = {
  apiKey: "AIzaSyC8t57fNKseSlKMpnBk17AAZHzprfDgfHY",
  authDomain: "lazypdf-41871.firebaseapp.com",
  projectId: "lazypdf-41871",
  appId: "1:887823177978:web:0b0f32bc64db241cac9143",
};
const override = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
};
function validConfig(value: typeof override): value is typeof productionConfig {
  return Boolean(value.apiKey && /^AIza[\w-]{35}$/.test(value.apiKey) &&
    value.authDomain && /^[a-z0-9.-]+$/i.test(value.authDomain) &&
    !/placeholder|your-project/i.test(value.authDomain) &&
    value.projectId && /^[a-z0-9-]+$/.test(value.projectId) &&
    value.appId && /^1:\d+:web:[a-f0-9]+$/i.test(value.appId));
}
// Do not combine pieces from different Firebase projects.
const config = validConfig(override) ? override : productionConfig;
export const isFirebaseConfigured = validConfig(config);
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
