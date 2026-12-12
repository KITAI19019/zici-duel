'use strict';
// The writing area is a unit square. Use arc length so pointer event frequency
// and the child's writing speed do not affect the comparison.
const dist = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const lengthOf = line => line.slice(1).reduce((n,p,i)=>n+dist(line[i],p),0);
const template = ch => MEDIANS[ch].map(line => line.map(([x,y])=>[(x+20)/1064,(916-y)/1064]));
function sample(line,count=14) {
  const len=lengthOf(line);
  if(len<.001)return Array(count).fill(line[0]);
  let at=0,j=1,step=dist(line[0],line[1]);
  return Array.from({length:count},(_,i)=>{
    const goal=len*i/(count-1);
    while(j<line.length-1 && at+step<goal){
      at+=step; j++; step=dist(line[j-1],line[j]);
    }
    const frac=(goal-at)/(step||1);
    return line[j-1].map((a,k)=>a+(line[j][k]-a)*frac);
  });
}
function matches(drawn,expected) {
  const a=sample(drawn), b=sample(expected);
  const al=lengthOf(a), bl=lengthOf(b);
  const gap=a.reduce((s,p,i)=>s+dist(p,b[i]),0)/a.length;
  if (gap>.205 || al>bl*1.85+.072 || al<bl*.4-.016) return false;
  if (bl<.125 && al<.085) return gap<.155;
  if (al<.036 || dist(a[0],b[0])>.31 || dist(a.at(-1),b.at(-1))>.32) return false;
  // Compare several tangents in addition to the endpoints, including bends.
  let direction=0;
  for(let i=0;i<a.length-3;i++) {
    const dot=(a[i+3][0]-a[i][0])*(b[i+3][0]-b[i][0])+
              (a[i+3][1]-a[i][1])*(b[i+3][1]-b[i][1]);
    direction+=dot/(dist(a[i],a[i+3])*dist(b[i],b[i+3])||1);
  }
  return direction/(a.length-3)>(bl<.17?.22:.51);
}
function drawLine(g,points,color,width=.042) {
  if(!points.length)return;
  g.strokeStyle=color; g.fillStyle=color; g.lineWidth=width;
  g.lineCap=g.lineJoin='round';
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1))g.lineTo(...p);
  g.stroke();
  g.beginPath(); g.arc(...points[0],width/2,0,Math.PI*2);g.fill();
}
function writingPad(panel,chars,allow,onDone,onMiss) {
  const pads=$$('canvas',panel).map((canvas,index)=>({
    canvas,strokes:template(chars[index]),n:0,g:canvas.getContext('2d'),drawing:[],id:null,hint:false
  }));
  let current=pads[0];
  const status=$('.writing-status',panel);
  function paint(p) {
    const g=p.g;
    g.setTransform(p.canvas.width,0,0,p.canvas.height,0,0);
    g.clearRect(0,0,1,1);
    for(const s of p.strokes.slice(0,p.n))drawLine(g,s,'#1a243a');
    if(p.revealed){
      for(const line of p.strokes.slice(p.n))drawLine(g,line,'#ce422e');
    }else if(p.hint && p.n<p.strokes.length){
      const line=p.strokes[p.n];
      drawLine(g,line,'#df694666');
      drawLine(g,[line[0]],'#ed5329',.058);
    }
    drawLine(g,p.drawing,'#15579c',.033);
    p.canvas.classList.toggle('written',p.n===p.strokes.length);
  }
  function refresh(){
    const n=pads.reduce((sum,p)=>sum+p.n,0), total=pads.reduce((sum,p)=>sum+p.strokes.length,0);
    status.textContent=n===total?'书写完成':(current.hint?'从红点起笔':'按笔顺书写')+' · '+n+' / '+total+' 笔';
    $('.undo',panel).disabled=!n;
  }
  function clearStroke(p) {
    p.id=null;p.drawing=[];paint(p);
  }
  for (const p of pads) {
    const c=p.canvas;
    function point(e) {
      const rect=c.getBoundingClientRect();
      return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
    }
    c.addEventListener('pointerdown',e=>{
      if(e.button!==0 || p.id!==null || p.n===p.strokes.length || !allow())return;
      e.preventDefault();c.setPointerCapture(e.pointerId);
      current=p; p.id=e.pointerId; p.drawing=[point(e)];paint(p);
    });
    c.addEventListener('pointermove',e=>{
      if(p.id!==e.pointerId)return;
      const a=point(e);
      if(dist(a,p.drawing.at(-1))>.005){p.drawing.push(a);paint(p);}
    });
    c.addEventListener('lostpointercapture',e=>{if(p.id===e.pointerId)clearStroke(p);});
    c.addEventListener('pointerup',e=>{
      if(p.id!==e.pointerId)return;
      if(!allow())return clearStroke(p);
      p.drawing.push(point(e));
      if(matches(p.drawing,p.strokes[p.n])){
        p.n++;p.hint=false;clearStroke(p);
        if(p.n===p.strokes.length)current=pads.find(o=>o.n<o.strokes.length)||p;
        refresh();
        if(pads.every(o=>o.n===o.strokes.length))onDone();
        else tone(420+p.n*27,660,.09,.035);
      }else{
        clearStroke(p);onMiss();
        status.textContent='这一笔再试试，注意笔顺';
        c.animate([{boxShadow:'0 0 0 5px #ff7150'},{boxShadow:'0 0 0 0 transparent'}],{duration:430});
      }
    });
  }
  panel.addEventListener('reveal',()=>{
    const unfinished=pads.filter(p=>p.n<p.strokes.length);
    for(const p of unfinished){p.revealed=true;clearStroke(p);}
    if(unfinished.length)status.textContent='红色是待补的笔画';
  });
  $('.undo',panel).onclick=()=>{
    if(!allow())return;
    const p=current.n?current:pads.find(o=>o.n);
    if(p){p.n--;p.hint=false;current=p;clearStroke(p);refresh();}
  };
  $('.hint',panel).onclick=()=>{
    if(!allow())return;
    current=pads.find(p=>p.n<p.strokes.length) || current;
    current.hint=!current.hint;paint(current);refresh();
  };
  refresh();
}
