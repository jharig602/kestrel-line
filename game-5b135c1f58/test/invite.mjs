import assert from 'node:assert/strict';
import {newInvite, inviteURL, parseInvite, signInvite, verifyInvite} from '../client/invite.js';
import {pastedSquadCode} from '../shared/number.js';

const host=await newInvite(), other=await newInvite();
const game='https://example.org/kestrel-line/';
const link=inviteURL(host,game+'?p=2#debug'), parsed=parseInvite(link,game);
assert.equal(inviteURL(host,game),link);
assert.deepEqual(parsed,{code:host.code,key:host.key});
assert.deepEqual(parseInvite('<'+link+'>',game),parsed);
assert.equal(host.privateKey.extractable,false);
assert.equal(pastedSquadCode(host.code),host.code);
for(const invalid of [link+'!',link.slice(0,-1),link.replace(host.code,'00000000'),link.replace('example.org','example.net'),
  link.replace('/kestrel-line/','/other/'),link+' '+link,'just some text',null])assert.equal(parseInvite(invalid,game),null);
const challenge='f'.repeat(32),channel='local test channel';
const proof=await signInvite(host,challenge,channel);
assert(await verifyInvite(parsed,challenge,channel,proof));
assert(!await verifyInvite(parsed,'a'.repeat(32),channel,proof));
assert(!await verifyInvite(parsed,challenge,'other channel',proof));
assert(!await verifyInvite({...parsed,key:other.key},challenge,channel,proof));
assert(!await verifyInvite(parsed,challenge,channel,undefined));
console.log('Reusable invites, separate careers, validated game URL and host confirmation passed.');
