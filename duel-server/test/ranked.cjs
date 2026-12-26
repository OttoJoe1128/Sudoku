const assert = require('node:assert/strict');
const { DuelRoom } = require('../dist/rooms/DuelRoom.js');
const { rankedTier, duelBoard } = require('../dist/shared/ranked.js');
for (const [mmr,tier] of [[999,'basit'],[1000,'orta'],[1400,'zor'],[1800,'uzman']]) {
  assert.equal(rankedTier(mmr),tier);
  const matchId = 'test-' + mmr;
  const room = new DuelRoom();
  room.onCreate({ matchId, difficulty: tier });
  const expected = duelBoard(tier, matchId);
  const messages = [];
  for (const uid of ['a','b']) {
    room.onJoin({send(event,data) {
      if (event === 'BOARD_SYNC') messages.push(data);
    }}, {}, {uid,displayName:uid});
  }
  assert.equal(messages.length,2);
  for (const data of messages) {
    assert.deepEqual(data.initialPuzzle,expected.puzzle);
    assert.deepEqual(data.board,expected.puzzle);
    assert.ok(!('solution' in data));
  }
  assert.notEqual(messages[0].board,messages[1].board);
  room.clock.clear();
  console.log(expected.seed, 'OK');
}
// No network or live Firebase credentials are used in this isolated test process.
async function verifyLobby() {
  const firebase = require('../dist/services/firebase.js');
  const auth = require('../dist/services/auth.js');
  const { LobbyRoom } = require('../dist/rooms/LobbyRoom.js');
  const lobby = new LobbyRoom();
  process.env.NODE_ENV = 'development';
  auth.verifyClientAuth = async () => ({uid:'test'});
  firebase.isFirebaseReady = () => true;
  firebase.getFirestore = () => ({
    collection: name => ({
      doc: uid => ({
        get: async () => ({data: () => ({
          duel_mmr: name === 'leaderboard' && uid === 'test' ? 1850 : 1000
        })})
      })
    })
  });
  await lobby.onAuth({}, {});
  assert.equal(lobby.ranks.get('test'), 'uzman');
  console.log('Lobby rank OK');
}
verifyLobby().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
