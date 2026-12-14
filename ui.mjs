import {sample,find,redact} from './redact.mjs';
const el=id=>document.getElementById(id);
const input=el('source'),items=el('items'),status=el('status'),output=el('output'),review=el('review'),copy=el('copy');
let spans=[],scanned=false;
function render(){
  status.textContent=scanned?(spans.length?`${spans.length} candidate${spans.length===1?'':'s'} · ${spans.filter(x=>x.on).length} marked`:'No obvious matches. Review the preview yourself.'):'Find suggestions or mark text manually to begin.';
  output.textContent=scanned?redact(input.value,spans):'No reviewed output yet.';
  copy.disabled=!scanned||!review.checked||!input.value.trim();
}
function list(){
  items.replaceChildren();
  for(const span of spans){
    const label=document.createElement('label'),box=document.createElement('input'),group=document.createElement('span'),value=document.createElement('code');
    box.type='checkbox';box.checked=span.on;
    group.textContent=span.label+' · character '+(span.start+1);
    value.textContent=input.value.slice(span.start,span.end);
    label.append(box,group,value);items.append(label);
    box.addEventListener('change',()=>{span.on=box.checked;changed();});
  }
  changed();
}
function changed(){review.checked=false;el('copy-status').textContent='';render();}
function scan(){spans=find(input.value);scanned=!!input.value.trim();list();}
el('scan').addEventListener('click',scan);
el('reset').addEventListener('click',()=>{input.value=sample;scan();});
input.addEventListener('input',()=>{spans=[];scanned=false;list();});
el('manual').addEventListener('pointerdown',e=>e.preventDefault());
el('manual').addEventListener('click',()=>{
  const {selectionStart:start,selectionEnd:end}=input;
  if(start===end){status.textContent='Select text in the source note first.';input.focus();return;}
  if(!scanned){spans=find(input.value);scanned=true;}
  if(!spans.some(s=>s.start===start&&s.end===end&&s.on))spans.push({start,end,label:'Manual selection',on:true});
  list();input.focus();input.setSelectionRange(start,end);
});
review.addEventListener('change',render);
copy.addEventListener('click',async()=>{
  if(copy.disabled)return;
  try {await navigator.clipboard.writeText(output.textContent);el('copy-status').textContent='Copied only the reviewed output.';}
  catch {el('copy-status').textContent='Clipboard unavailable. You can select and copy the output preview manually.';}
});
input.value=sample;scan();
