import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
async function start(failClipboard=false){
 class Element {
   constructor(){this.value='';this.textContent='';this.listeners={};this.children=[];this.checked=false;this.disabled=false;}
   addEventListener(name,f){this.listeners[name]=f;}
   append(...nodes){this.children.push(...nodes);}
   replaceChildren(){this.children=[];}
   focus(){this.focused=true;}
   setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end;}
   async act(name){await this.listeners[name]?.({preventDefault(){}});}
 }
 const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match=>[match[1],new Element()]));
 const writes=[];
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{async writeText(s){if(failClipboard)throw Error('denied');writes.push(s);}}}});
 globalThis.document={getElementById:id=>nodes[id],createElement:()=>new Element()};
 await import('./ui.mjs?test='+Math.random());
 return {nodes,writes};
}
test('confirming the preview copies only the redacted text',async()=>{const{nodes:n,writes}=await start();assert.equal(n.items.children.length,2);assert.equal(n.copy.disabled,true);n.review.checked=true;await n.review.act('change');assert.equal(n.copy.disabled,false);await n.copy.act('click');assert.equal(writes.length,1);assert.match(writes[0],/SR-1842/);assert.doesNotMatch(writes[0],/jules@|DEMO_SAMPLE/);});
test('editing or marking source text invalidates review',async()=>{const{nodes:n}=await start();n.review.checked=true;await n.review.act('change');n.source.value='Ref: STAFF-42';await n.source.act('input');assert.equal(n.copy.disabled,true);assert.equal(n.items.children.length,0);n.source.setSelectionRange(5,13);await n.manual.act('click');assert.equal(n.output.textContent,'Ref: [REDACTED]');assert.equal(n.copy.disabled,true);assert.equal(n.source.focused,true);});
test('unchecking a suggestion updates the preview and resets review',async()=>{const{nodes:n}=await start();n.review.checked=true;await n.review.act('change');const box=n.items.children[0].children[0];box.checked=false;await box.act('change');assert.match(n.output.textContent,/jules@example.test/);assert.doesNotMatch(n.output.textContent,/DEMO_SAMPLE/);assert.equal(n.copy.disabled,true);});
test('denied clipboard is announced without losing the reviewed output',async()=>{const{nodes:n,writes}=await start(true);n.review.checked=true;await n.review.act('change');await n.copy.act('click');assert.equal(writes.length,0);assert.match(n['copy-status'].textContent,/Clipboard unavailable/);assert.match(n.output.textContent,/REDACTED/);});
