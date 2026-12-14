// Only obvious local text patterns. Nothing is transmitted or persisted.
export const sample = 'Ticket SR-1842: The preview failed after a restart.\nContact: jules@example.test\nDemo token: DEMO_SAMPLE_27\nNext step: ask the preview team to review the retry log.';
export function find(text) {
  return [
    [/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, 'Email address'],
    [/\bDEMO_[A-Z0-9_]{5,}\b/g, 'Labeled demo token'],
  ].flatMap(([re, label]) => [...text.matchAll(re)].map(m=>({
    start:m.index,end:m.index+m[0].length,label,on:true
  }))).sort((a,b)=>a.start-b.start);
}
export function redact(text, spans) {
  const merged=[];
  for (const {start,end} of spans.filter(s=>s.on && Number.isInteger(s.start) && Number.isInteger(s.end) && s.start>=0 && s.end<=text.length && s.start<s.end).sort((a,b)=>a.start-b.start||a.end-b.end)) {
    const last=merged.at(-1);
    if(last && start<last.end) last.end=Math.max(last.end,end);
    else merged.push({start,end});
  }
  let pos=0, out='';
  for(const {start,end} of merged){out+=text.slice(pos,start)+'[REDACTED]';pos=end;}
  return out+text.slice(pos);
}
