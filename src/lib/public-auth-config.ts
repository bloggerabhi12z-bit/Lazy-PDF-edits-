/** Validate browser-safe Supabase configuration without exposing privileged keys. */
export function validatePublicAuthConfig(url:unknown,key:unknown):{url:string;key:string}|null {
 if(typeof url!=="string"||typeof key!=="string")return null;
 const u=url.trim(),k=key.trim();
 try{
  const parsed=new URL(u);
  if(parsed.protocol!=="https:" || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname!=="/" || /placeholder|your-project|example/i.test(parsed.hostname))return null;
  if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(k))return {url:parsed.origin,key:k};
  const parts=k.split(".");
  if(parts.length!==3)return null;
  const payload=parts[1].replace(/-/g,"+").replace(/_/g,"/");
  const claims=JSON.parse(atob(payload.padEnd(Math.ceil(payload.length/4)*4,"=")));
  if(claims.role!=="anon")return null;
  return {url:parsed.origin,key:k};
 }catch{return null;}
}
