import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverInterface} from '../public/recover-interface.js';

const origin='https://alfred-studies-iphone-preview.alfred-bm-laboratory.workers.dev';
function fixture() {
  const removed=[], unregistered=[];
  const options={
    location:new URL(origin+'/recover.html'), now:()=>123,
    navigator:{onLine:true,serviceWorker:{getRegistrations:async()=>[
      {scope:origin+'/',unregister:async()=>{unregistered.push('root');return true}},
      {scope:origin+'/other/',unregister:async()=>{unregistered.push('other');return true}},
    ]}},
    caches:{keys:async()=>['alfred-app-shell-v3-old','alfred-ocr-assets-v1','studies-demo-app-shell-v3-old','other'],delete:async key=>{removed.push(key);return true}},
    fetch:async(url,init)=>{
      assert.equal(url,origin+'/version.json?recovery=123');
      assert.equal(init.redirect,'error');assert.equal(init.cache,'no-store');assert.equal(init.credentials,'same-origin');
      return {ok:true,redirected:false,json:async()=>({revision:'a'.repeat(40),build:'b'.repeat(16)})}
    }
  };
  return {options,removed,unregistered};
}
test('recovers only the private root worker and shell cache',async()=>{
 const {options,removed,unregistered}=fixture();
 const result=await recoverInterface(options);
 assert.deepEqual(unregistered,['root']);assert.deepEqual(removed,['alfred-app-shell-v3-old']);
 assert.equal(result.url,origin+'/?recovered='+'b'.repeat(16)+'&t=123');
});
test('offline, wrong origin or invalid version leave the cache untouched',async()=>{
 for(const change of [o=>{o.navigator.onLine=false},o=>{o.location=new URL('https://example.org')},o=>{o.fetch=async()=>({ok:true,json:async()=>({})})},o=>{o.fetch=async()=>{throw new Error('redirect')}}]){
  const {options,removed,unregistered}=fixture();change(options);await assert.rejects(recoverInterface(options));
  assert.deepEqual(removed,[]);assert.deepEqual(unregistered,[]);
 }
});
