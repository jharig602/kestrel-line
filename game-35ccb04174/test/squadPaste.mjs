import assert from 'node:assert/strict';
import {pastedSquadCode,newCode,spaced} from '../shared/number.js';
for(let i=0;i<100;i++){
  const code=newCode();
  for(const str of [code,spaced(code),code.toLowerCase(),spaced(code).replace(' ','–'),
    '**Squad code:** `'+code+'`', '||'+code+'||','\n'+code+'\u200b\r\n', 'Code: '+spaced(code)]){
    assert.equal(pastedSquadCode(str),code);
  }
}
for(const bad of ['','0OO0I1LL','K3ST','K3ST-23QW4','K3ST23QW or Y8TC7PRB','K3ST23QW43256',null])
  assert.equal(pastedSquadCode(bad),null);
console.log('Squad codes, Discord formatting and invalid invites passed.');
