import { LONG, SIGNS, newCode } from '../shared/number.js';

// The web host keeps a separate identity per local career. The URL contains
// only a lobby address and its public verification key, never a save token.
const validCode = code => typeof code==='string' && code.length===LONG && [...code].every(c=>SIGNS.includes(c));
const algorithm={name:'ECDSA',namedCurve:'P-256'};
const signing={name:'ECDSA',hash:'SHA-256'};
function encode64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function decode64(text) {
  return Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
}
export function inviteURL({code,key},href=location.href) {
  const u=new URL(href);
  u.search=u.searchParams.get('scale')==='long'?'?scale=long':'';
  u.hash='squad='+code+'.'+key;
  return u.href;
}
export function parseInvite(text,href=location.href) {
  if(typeof text!=='string'||text.length>1024)return null;
  try {
    const url=new URL(text.trim().replace(/^<([^<>]+)>$/,'$1'),href), home=new URL(href);
    if (url.origin!==home.origin || url.pathname!==home.pathname || url.username || url.password) return null;
    const match=/^#squad=([A-Z2-9]{8})\.([a-zA-Z0-9_-]{87})$/.exec(url.hash);
    if(!match || !validCode(match[1]))return null;
    const bytes=decode64(match[2]);
    if(bytes[0]!==4 || encode64(bytes)!==match[2])return null;
    return {code:match[1],key:match[2]};
  } catch { return null; }
}

export async function newInvite() {
  const pair=await crypto.subtle.generateKey(algorithm,false,['sign','verify']);
  return {code:newCode(),key:encode64(await crypto.subtle.exportKey('raw',pair.publicKey)),privateKey:pair.privateKey};
}

// Keep the non-exportable key out of localStorage, backups and guest saves.
function database() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('kestrel.invites',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('hosts');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=req.onblocked=()=>reject(new Error('Invite storage unavailable'));
  });
}
export async function hostIdentity(slot,action='read') {
  const db=await database();
  try {
    const fresh=action==='read'?null:await newInvite();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('hosts',fresh?'readwrite':'readonly');
      const hosts=tx.objectStore('hosts'), req=hosts.get(slot);
      let result;
      req.onsuccess=()=>{
        result=req.result;
        if(fresh && (!result || action==='replace')) {
          result=fresh;
          hosts.put(result,slot);
        }
      };
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error);
    });
  } finally { db.close(); }
}

// A broker address can be occupied by another browser while the host is
// away. Verify a fresh challenge on the connected channel before sending hi.
const message=(code,nonce,channel)=>new TextEncoder().encode('kestrel-squad-v1|'+code+'|'+nonce+'|'+channel);
export async function signInvite(identity,nonce,channel) {
  if(!identity || !/^[0-9a-f]{32}$/.test(nonce) || !channel) throw Error('Invalid invite');
  return encode64(await crypto.subtle.sign(signing,identity.privateKey,message(identity.code,nonce,channel)));
}
export async function verifyInvite({code,key},nonce,channel,signature) {
  try {
    if(!channel || typeof signature!=='string' || signature.length!==86)return false;
    const pub=await crypto.subtle.importKey('raw',decode64(key),algorithm,false,['verify']);
    return await crypto.subtle.verify(signing,pub,decode64(signature),message(code,nonce,channel));
  } catch { return false; }
}

export async function forgetHost(slot) {
  const db=await database();
  try {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('hosts','readwrite');
      tx.objectStore('hosts').delete(slot);
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(tx.error);
    });
  } finally { db.close(); }
}
