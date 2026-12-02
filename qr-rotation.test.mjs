import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSoulQR} from './public/soul-core.mjs';
import {QR_IDS,soulQRURL} from './public/qr-links.mjs';
const origin='https://velo-soul-demo-production.up.railway.app';
test('the new print edition and existing bicycle labels open the same companion',()=>{
 for(const soul of Object.keys(QR_IDS)){
  const previous=new URL('/?bike='+soul+'&qr='+QR_IDS[soul],origin);
  const current=new URL(soulQRURL(soul,origin));
  assert.equal(current.searchParams.get('edition'),'3');
  assert.equal(parseSoulQR(previous.href,origin),soul);
  assert.equal(parseSoulQR(current.href,origin),soul);
 }
});
test('revoked, forged, cross-character and ambiguous codes never activate a character',()=>{
 for(const soul of Object.keys(QR_IDS)){
  const valid=soulQRURL(soul,origin);assert.equal(parseSoulQR(valid,origin),soul);
  for(const url of [origin+'/?bike='+soul,valid+'&qr=other',valid+'&bike='+soul,valid.replace(QR_IDS[soul],'old'),valid.replace(origin,'https://evil.example'),valid.replace('bike='+soul,'bike='+Object.keys(QR_IDS).find(id=>id!==soul))])assert.equal(parseSoulQR(url,origin),null,url);
 }
});
