// Run only with firebase emulators:exec and the isolated demo project.
import {initializeApp,deleteApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,getDoc,setDoc,doc,collection,where,query,getDocs,terminate} from 'firebase/firestore';
import assert from 'node:assert/strict';

const projectId='demo-sudokumap';
const host='127.0.0.1:8080';
assert.equal(process.env.FIRESTORE_EMULATOR_HOST,host);
const app=initializeApp({projectId},'rules-check');
const db=getFirestore(app);
connectFirestoreEmulator(db,'127.0.0.1',8080,{mockUserToken:{sub:'member'}});
async function seed(path,toUid){
  const response=await fetch('http://'+host+'/v1/projects/'+projectId+'/databases/(default)/documents/'+path,{
    method:'PATCH',redirect:'error',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
    body:JSON.stringify({fields:{toUid:{stringValue:toUid}}})
  });
  assert.equal(response.ok,true);
}
const denied={code:'permission-denied'};
try {
  await seed('clan_invites/mine','member');
  await seed('clan_invites/other','someone');
  assert.ok((await getDoc(doc(db,'clan_invites/mine'))).exists());
  await assert.rejects(getDoc(doc(db,'clan_invites/other')),denied);
  const inbox=collection(db,'clan_invites');
  await assert.rejects(getDocs(inbox),denied);
  assert.equal((await getDocs(query(inbox,where('toUid','==','member')))).size,1);
  await assert.rejects(setDoc(doc(db,'clan_invites/mine'),{toUid:'member'}),denied);
  await assert.rejects(setDoc(doc(db,'clans/example'),{leaderUid:'member'}),denied);
  await assert.rejects(getDoc(doc(db,'users/other')),denied);
  console.log('Server-only clan rules passed');
} finally {
  await terminate(db);
  await deleteApp(app);
}
