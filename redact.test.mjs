import test from 'node:test';import assert from 'node:assert/strict';import{find,redact,sample}from'./redact.mjs';
test('sample review preserves the issue and removes two matches',()=>{const out=redact(sample,find(sample));assert.equal(find(sample).length,2);assert.match(out,/SR-1842/);assert.doesNotMatch(out,/jules@|DEMO_SAMPLE/);});
test('repeated occurrences can be kept independently',()=>{const t='a@example.test and a@example.test';const s=find(t);s[1].on=false;assert.equal(redact(t,s),'[REDACTED] and a@example.test');});
test('overlapping candidates export exactly one replacement',()=>assert.equal(redact('abcdefgh',[{start:2,end:5,on:true},{start:4,end:7,on:true}]),'ab[REDACTED]h'));
test('ordinary text is not altered',()=>{const t='The preview failed after a restart.';assert.equal(redact(t,find(t)),t);});
test('markup is returned as literal plain text',()=>{const t='<b>note</b>';assert.equal(redact(t,find(t)),t);});
test('manual range redacts an unsupported fictional identifier',()=>{const t='Ref: STAFF-42';assert.equal(find(t).length,0);assert.equal(redact(t,[{start:5,end:t.length,on:true}]),'Ref: [REDACTED]');});
