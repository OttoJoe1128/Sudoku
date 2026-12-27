import {verify} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import type {Request,Response} from 'express';
import {getFirestore,isFirebaseReady} from './firebase.js';

type Keys = {keys: {keyId:number; pem:string}[]};
let cached: Promise<Keys> | undefined;
let expires = 0;
async function keys(): Promise<Keys> {
  if (!cached || Date.now() >= expires) {
    expires = Date.now() + 3600000;
    cached = fetch('https://www.gstatic.com/admob/reward/verifier-keys.json', {
      signal:AbortSignal.timeout(4000)
    }).then(async response => {
      if (!response.ok) throw Error('Key server unavailable');
      return await response.json() as Keys;
    }).catch(err => {cached = undefined; throw err;});
  }
  return cached;
}

// Audit only. Never grant a balance from a client-supplied amount or user ID.
export function verifiedReward(query:string, unit:string, trusted:Keys) {
  const parts = /^(.+)&signature=([A-Za-z0-9_-]+={0,2})&key_id=(\d+)$/.exec(query);
  if (!parts) return;
  const [,body,sig,id] = parts;
  const key = trusted.keys.find(k => String(k.keyId) === id);
  if (!key || !verify('sha256',Buffer.from(body),key.pem,Buffer.from(sig,'base64url'))) return;
  const data = new URLSearchParams(body);
  if (data.get('ad_unit') !== unit) return;
  const tx = data.get('transaction_id') || '';
  if (!/^[a-zA-Z0-9_-]{1,160}$/.test(tx)) return;
  return tx;
}

export async function receiveReward(req:Request,res:Response) {
  const query = req.originalUrl.slice(req.originalUrl.indexOf('?')+1);
  if (!isFirebaseReady()) return res.sendStatus(503);
  if (query.length > 4096 || !query.includes('&signature=')) return res.sendStatus(400);
  try {
    const tx = verifiedReward(query,process.env.ADMOB_REWARDED_UNIT!,await keys());
    if (!tx) return res.sendStatus(403);
    await getFirestore().collection('reward_receipts').doc(tx).create({
      receivedAt:FieldValue.serverTimestamp(), expiresAt:new Date(Date.now()+90*86400000)
    });
    return res.sendStatus(200);
  } catch (error) {
    return res.sendStatus((error as {code?:number}).code === 6 ? 200 : 503);
  }
}
