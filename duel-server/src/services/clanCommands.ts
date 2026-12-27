import type { Request, Response } from "express";
import { getAuth, getFirestore, isFirebaseReady } from "./firebase.js";

type Member = {uid:string; username:string; role:string; weeklyDust:number; weeklyDamage:number; joinedAtMs:number};
type Applicant = {uid:string; username:string; level:number; requestedAtMs:number};
type Clan = {
  id:string; leaderUid:string; members:Member[]; memberUids:string[]; memberCount:number;
  maxMembers:number; pendingRequests:Applicant[]; weekKey:string; runeDustBank:number;
  runeDustGoal:number; weeklyBossCurrentHealth:number; weeklyBossMaxHealth:number;
  isDungeonUnlocked:boolean; isBossDefeated:boolean; claimedRewardUids:string[];
  name:string; tag:string; icon:string;
};
type Command = {action:string; clanId:string; target?:string; amount?:number; role?:string;
  name?:string; tag?:string; icon?:string; description?:string; inviteId?:string};
class Rejected extends Error {}
function requireValid(ok:unknown): asserts ok {
  if (!ok) throw new Rejected("invalid_clan_operation");
}
function week(now:number) {
  const d = new Date(now);
  d.setUTCHours(0,0,0,0);
  d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));
  const year=d.getUTCFullYear();
  return year+"-W"+String(Math.ceil(((+d-Date.UTC(year,0,1))/86400000+1)/7)).padStart(2,"0");
}
function member(uid:string,username:string,joinedAtMs:number,role="member"):Member {
  return {uid,username,joinedAtMs,role,weeklyDamage:0,weeklyDust:0};
}

// The authenticated UID and profile are supplied by the server, never by the command.
export function transition(previous:Clan|undefined, cmd:Command, uid:string, username:string,
                           level:number, now:number, invited=false):Clan|null {
  const {action,target,amount}=cmd;
  if (!previous) {
    requireValid(action==="create" && level>=100 && typeof cmd.name==="string" &&
      cmd.name.trim().length>=3 && cmd.name.length<=48 && typeof cmd.tag==="string" &&
      /^[A-Z0-9]{2,4}$/.test(cmd.tag) && typeof cmd.description==="string" &&
      cmd.description.length<=400 && typeof cmd.icon==="string" && cmd.icon.length<=32);
    return {id:cmd.clanId,name:cmd.name,tag:cmd.tag,icon:cmd.icon,description:cmd.description,
      createdAtMs:now,leaderUid:uid,members:[member(uid,username,now,"leader")],memberUids:[uid],
      memberCount:1,maxMembers:30,pendingRequests:[],weekKey:week(now),runeDustBank:0,runeDustGoal:500,
      isDungeonUnlocked:false,weeklyBossMaxHealth:5000,weeklyBossCurrentHealth:5000,
      isBossDefeated:false,claimedRewardUids:[]} as Clan;
  }
  const c=structuredClone(previous);
  requireValid(c.id===cmd.clanId);
  const actor=c.members.find(m=>m.uid===uid);
  const leader=c.leaderUid===uid && actor?.role==="leader";
  const manager=leader || actor?.role==="officer";
  const other=c.members.find(m=>m.uid===target);
  const full=c.members.length>=c.maxMembers;
  c.pendingRequests ??= [];
  if(c.weekKey!==week(now)){
    c.weekKey=week(now);
    c.runeDustBank=0;
    c.isDungeonUnlocked=false;
    c.weeklyBossCurrentHealth=c.weeklyBossMaxHealth;
    c.isBossDefeated=false;
    c.claimedRewardUids=[];
    for(const m of c.members) m.weeklyDamage=m.weeklyDust=0;
  }
  switch(action){
    case "request":
      requireValid(!actor && !full && c.pendingRequests.length<100 && !c.pendingRequests.some(r=>r.uid===uid));
      c.pendingRequests.push({uid,username,level,requestedAtMs:now});
      break;
    case "approve": case "reject": {
      const r=c.pendingRequests.find(r=>r.uid===target);
      requireValid(manager && r);
      if(action==="approve"){
        requireValid(!other && !full);
        c.members.push(member(r.uid,r.username,now));
      }
      c.pendingRequests=c.pendingRequests.filter(r=>r.uid!==target);
      break;
    }
    case "accept":
      requireValid(invited && !actor && !full);
      c.members.push(member(uid,username,now));
      c.pendingRequests=c.pendingRequests.filter(r=>r.uid!==uid);
      break;
    case "role":
      requireValid(leader && other && target!==uid && (cmd.role==="officer" || cmd.role==="member"));
      other.role=cmd.role;
      break;
    case "kick":
      requireValid(other && target!==uid && (leader || (manager && other.role==="member")));
      c.members=c.members.filter(m=>m.uid!==target);
      break;
    case "leave":
      requireValid(actor);
      c.members=c.members.filter(m=>m.uid!==uid);
      if(!c.members.length) return null;
      if(leader){
        const next=c.members.find(m=>m.role==="officer") || c.members[0];
        next.role="leader";
        c.leaderUid=next.uid;
      }
      break;
    case "dust":
      requireValid(actor && !c.isDungeonUnlocked && amount && Number.isSafeInteger(amount) && amount>0 && amount<=5000);
      actor.weeklyDust+=amount;
      c.runeDustBank+=amount;
      c.isDungeonUnlocked=c.runeDustBank>=c.runeDustGoal;
      break;
    case "damage":
      requireValid(actor && c.isDungeonUnlocked && !c.isBossDefeated && amount && Number.isSafeInteger(amount) && amount>0 && amount<=1800);
      actor.weeklyDamage+=amount;
      c.weeklyBossCurrentHealth=Math.max(0,c.weeklyBossCurrentHealth-amount);
      c.isBossDefeated=c.weeklyBossCurrentHealth===0;
      break;
    case "claim":
      requireValid(actor && c.isBossDefeated && actor.weeklyDust+actor.weeklyDamage>0 && !c.claimedRewardUids.includes(uid));
      c.claimedRewardUids.push(uid);
      break;
    default: throw new Rejected();
  }
  c.memberUids=c.members.map(m=>m.uid);
  c.memberCount=c.members.length;
  return c;
}

function validId(id:unknown):id is string {
  return typeof id==="string" && /^[A-Za-z0-9_-]{1,128}$/.test(id);
}
export async function clanCommand(req:Request,res:Response) {
  if(!isFirebaseReady()) return res.sendStatus(503);
  const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if(!token) return res.sendStatus(401);
  const identity=await getAuth().verifyIdToken(token,true).catch(()=>null);
  if(!identity) return res.sendStatus(401);
  const uid=identity.uid;
  const cmd=req.body as Command;
  if(!validId(cmd?.clanId) || !validId(uid)) return res.sendStatus(400);
  const db=getFirestore();
  const clans=db.collection("clans");
  const invites=db.collection("clan_invites");
  const profiles=db.collection("leaderboard");
  const ref=clans.doc(cmd.clanId);
  const now=Date.now();
  try {
    const result=await db.runTransaction(async tx=>{
      const old=(await tx.get(ref)).data() as Clan|undefined;
      const profile=(await tx.get(profiles.doc(uid))).data();
      const username=profile?.username || "Oyuncu";
      requireValid(typeof username==="string" && username.length<=25 && !/[<>]/.test(username));
      const level=Math.max(1,...["level","level_classic","level_irregular","level_killer","level_wordoku","level_samurai"]
        .map(key=>profile?.[key]).filter(x=>Number.isSafeInteger(x) && x<=1000));
      if(cmd.action==="invite"){
        const actor=old?.members.find(m=>m.uid===uid);
        requireValid(old && actor && (actor.role==="officer" || actor.role==="leader"));
        requireValid(typeof cmd.target==="string" && cmd.target.length<=25);
        const found=await tx.get(profiles.where("username","==",cmd.target).limit(2));
        requireValid(found.size===1);
        const toUid=found.docs[0].id;
        requireValid(validId(toUid) && !old.memberUids.includes(toUid));
        const invitation=invites.doc();
        tx.create(invitation,{id:invitation.id,clanId:old.id,clanName:old.name,clanIcon:old.icon,
          clanTag:old.tag,fromUid:uid,fromUsername:username,toUid,toUsername:cmd.target,createdAtMs:now});
        return {};
      }
      let invited=false;
      if(cmd.action==="accept" || cmd.action==="decline"){
        requireValid(validId(cmd.inviteId));
        const invite=(await tx.get(invites.doc(cmd.inviteId))).data();
        requireValid(invite && invite.toUid===uid && invite.clanId===cmd.clanId);
        if(cmd.action==="decline"){
          tx.delete(invites.doc(cmd.inviteId));
          return {};
        }
        requireValid(old?.members.some(m=>m.uid===invite.fromUid && ["leader","officer"].includes(m.role)));
        invited=true;
      }
      if(["approve","accept","create","request"].includes(cmd.action)){
        const candidate=cmd.action==="approve"?cmd.target:uid;
        requireValid(validId(candidate));
        requireValid((await tx.get(clans.where("memberUids","array-contains",candidate).limit(1))).empty);
      }
      if(cmd.action==="create"){
        requireValid(profile && profile.gold>=500 && profile.crystals>=50 &&
          !/[<>]/.test([cmd.name,cmd.description,cmd.icon].join("")));
      }
      const clan=transition(old,cmd,uid,username,level,now,invited);
      if(invited) tx.delete(invites.doc(cmd.inviteId!));
      if(clan) tx.set(ref,clan);
      else tx.delete(ref);
      return {clan};
    });
    return res.json(result);
  } catch(error) {
    return res.sendStatus(error instanceof Rejected?409:503);
  }
}
