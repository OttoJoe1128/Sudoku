const assert = require('node:assert/strict');
const {generateKeyPairSync,sign} = require('node:crypto');
const {verifiedReward} = require('../dist/services/rewardAudit.js');
const {settle} = require('../dist/services/matchResultService.js');
const pair = generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const keys = {keys:[{keyId:1,pem:pair.publicKey.export({type:'spki',format:'pem'})}]};
const body = 'ad_unit=101&transaction_id=receipt_1';
const query = body + '&signature=' + sign('sha256',Buffer.from(body),pair.privateKey).toString('base64url') + '&key_id=1';
assert.equal(verifiedReward(query,'101',keys),'receipt_1');
assert.equal(verifiedReward(query,'102',keys),undefined);
assert.equal(verifiedReward(query.replace('receipt_1','receipt_2'),'101',keys),undefined);
let exists = false, writes = 0;
const db = {
  collection: name => ({doc: id => name+'/'+id}),
  batch() {
    let count = 0;
    return {
      create(ref) {assert.equal(ref,'duel_matches/test'); count++},
      set() {count++},
      async commit() {if (exists) throw {code:6}; exists=true; writes+=count}
    };
  }
};
const match = {matchId:'test',difficulty:'orta',players:[{uid:'a',mistakes:1},{uid:'b',mistakes:0}],winnerUid:'a',elapsedMs:50,finishReason:'win'};
Promise.all([settle(db,match),settle(db,match)]).then(results=>{
  assert.deepEqual(results,[true,false]);
  assert.equal(writes,4);
  console.log('SSV + settlement OK');
}).catch(error=>{console.error(error);process.exitCode=1});
