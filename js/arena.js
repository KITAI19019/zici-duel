'use strict';
const sprites=new Image(), stage=new Image(), spirits=new Image();
spirits.src='assets/spirits.png';
sprites.src='assets/poses.png'; stage.src='assets/arena.png';
const frames=[
  [[5,0,387,441],[444,0,456,441],[915,0,387,441],[1326,0,430,441]],
  [[40,444,374,443],[423,444,454,443],[942,444,365,443],[1341,444,433,443]]
];
const tau=2*Math.PI;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function surface(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2);
  const a=Math.round(w*dpr), b=Math.round(h*dpr);
  if(a!==canvas.width || b!==canvas.height){canvas.width=a;canvas.height=b;}
  const g=canvas.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  return {g,w,h};
}
const leaf=new Path2D('M0 7L-3 5 -8 5 -6 2 -11 -3 -5 -2 -6 -8 -2 -5 0 -12 3 -4 7 -8 6 -2 11 -3 7 2 9 5 3 5 1 7 1 11 0 11Z');
function breeze(g,w,h,t,count) {
  if(motion.matches)return;
  for(let i=1;i<=count;i++){
    const phase=t*.00012+i*3.17;
    const y=h*((phase*.72+i*.74)%1.15-.07);
    const x=w*(1.08-(phase*.63+.071*Math.cos(phase*5+i)+i*.07)%1.16);
    const s=Math.max(.23,Math.min(1.17,w/1200))*(.4+(i%4)*.21);
    g.save();g.translate(x,y);g.rotate(i+t*.0015);
    g.scale(s,s*(.55+.45*Math.sin(i+t*.0025)));
    g.fillStyle=['#ffb227c9','#ff541dca','#cc3119d9'][i%3];g.fill(leaf);g.restore();
  }
}
let leafTime=0;
function menuBreeze(t){
  if (!$('#lobby').hidden && !motion.matches && t-leafTime>40) {
    const {g,w,h}=surface($('#leaves'));g.clearRect(0,0,w,h);
    breeze(g,w,h,t,11);leafTime=t;
  }
}
function renderArena(s) {
  const {g,w,h}=surface($('#fight'));
  if (!w || !h || !stage.naturalWidth || !sprites.naturalWidth)return;
  const {phase,attacker:a,blocked,level,fatal,time}=s;
  const attack=phase==='attack',impact=phase==='impact',d=1-a;
  const unit=Math.min(w*.32,h*.63);
  const p=Math.min(1,s.elapsed/s.duration);
  const colors=[['#0275ff','#42eaff','#d7fffe'],['#f22806','#ff9810','#fff69f']];
  const pop=impact?Math.sin(Math.min(1,p*3.4)*Math.PI):0;
  const rattle=motion.matches?0:pop*(blocked?2:level*2.8);
  const zoom=motion.matches?1:1+Math.max(0,level-1)*.029*(attack?p:impact?1-p:0);
  g.save();g.translate(w/2+Math.cos(time*.14)*rattle,h/2+Math.sin(time*.11)*rattle*.5);
  g.scale(zoom,zoom);g.translate(-w/2,-h/2);
  const bgWidth=Math.max(w,h*1.93);
  g.drawImage(stage,(w-bgWidth)/2,0,bgWidth,h);
  if(level>=2 && (attack||impact)){
    g.fillStyle='rgba(12,19,52,'+(attack?.15*level*Math.sin(p*2.5):.18*level*(1-p))+')';
    g.fillRect(0,0,w,h);
  }
  breeze(g,w,h,time,8);
  const base=h*.917, sign=a===0?1:-1, half=Math.max(unit*.61,w*.235);
  const rest=[w*.5-half,w*.5+half],x=[...rest],jump=[0,0],pose=[0,0];
  const ultimate=level===3 && spirits.naturalWidth;
  const dash=ultimate?unit*.18:2*half-unit*.69;
  const wind = attack ? Math.min(1,p/.46) : 0;
  const fly = attack ? Math.max(0,(p-.46)/.54) : 0;
  if (attack){
    x[a]+=sign*(dash*fly**2-unit*.105*Math.sin(Math.PI*(wind*.5+fly*.5)));
    jump[a]=unit*(level===2?.32:level===3?0:.06)*4*fly*(1-fly);
    pose[a]=(ultimate?p>.37:fly>.48)?1:2;
    if(blocked)pose[d]=2;
  }
  if(impact){
    const back=Math.min(1,Math.max(0,(p-.24)/.67));
    x[a]+=sign*dash*(1-back*back*(3-2*back));
    jump[a]=ultimate?0:unit*.13*4*back*(1-back);
    pose[a]=p<.34?1:p<.61?2:0;
    const kick=fatal?Math.min(1,p*3):Math.sin(Math.PI*(1-(1-p)**3));
    x[d]+=sign*unit*kick*(blocked?.06:fatal?.38:.22);
    jump[d]=blocked?0:unit*(fatal?.35:.15)*4*kick*(1-kick);
    pose[d]=blocked?(p<.75?2:0):fatal||p<.72?3:0;
  }
  function orb(cx,cy,r,c,alpha=1){
    const gradient=g.createRadialGradient(cx,cy,0,cx,cy,r);
    gradient.addColorStop(0,c[2]);gradient.addColorStop(.28,c[1]);
    gradient.addColorStop(.62,c[0]+'a0');gradient.addColorStop(1,c[0]+'00');
    g.save();g.globalAlpha=alpha;g.fillStyle=gradient;g.fillRect(cx-r,cy-r,r*2,r*2);g.restore();
  }
  function arcs(cx,cy,r,c,k,opacity) {
    g.save();g.globalAlpha=opacity;g.translate(cx,cy);g.lineCap='round';
    for(let j=0;j<k;j++){
      g.rotate(tau/k);g.lineWidth=r*.048*(j%3+1)/2;g.strokeStyle=c[j%3];
      g.beginPath();g.ellipse(0,0,r*(.86+.08*(j%3)),r,0,time*.009,time*.009+1.9);g.stroke();
    }
    g.restore();
  }
  function paint(side,px,py,id,opacity=1){
    const rect=frames[side][id],cw=unit*rect[2]/rect[3];
    g.save();g.globalAlpha=opacity;
    g.drawImage(sprites,...rect,px-cw/2,py-unit,cw,unit);g.restore();
  }
  if(attack && fly>.12 && !ultimate){
    // Tapered energy trails follow the launch path.
    for(let j=0;j<27;j++){
      const px=x[a]-sign*unit*.2;
      const y=base-jump[a]-unit*(.12+.7*((j*.437)%1));
      const len=unit*(.34+.9*((.61*j+time*.003)%1))*fly;
      g.fillStyle=colors[a][j%3]+'ce';g.beginPath();
      g.moveTo(px,y-unit*.014);g.lineTo(px-sign*len,y+jump[a]*.6);g.lineTo(px,y+unit*.029);g.fill();
    }
    for(let j=3;j>=1;j--)paint(a,x[a]-sign*j*unit*.117,base-jump[a],pose[a],.14*(4-j));
  }
  for(const i of [d,a]){
    const y=base-jump[i];
    const low=s.hp[i]/s.max[i]<=.4 && s.hp[i]>0;
    g.fillStyle='#27112f52';g.beginPath();g.ellipse(x[i],base-unit*.023,unit*.41,unit*.054,0,0,tau);g.fill();
    if((attack&&i===a)||low){
      const c=colors[i];
      orb(x[i],y-unit*.38,unit*(.56+level*.06),c,.64);
      for(let j=0;j<18;j++){
        const f=(time*.0017+j*.131)%1;
        const xx=x[i]+unit*(.45*Math.sin(j*6.9+f*.3));
        const yy=y-unit*f*.88;
        g.fillStyle=c[j%3];g.fillRect(xx,yy,2+unit*.008,unit*.067*(1-f));
      }
    }
    const bob=motion.matches||pose[i]!==0?0:Math.sin(time*.006+i*1.9)*unit*.009;
    paint(i,x[i],y+bob,pose[i]);
  }
  const cx=x[d]-sign*.34*unit,cy=base-unit*.49;
  if (attack) {
    const px=x[a]+sign*unit*(pose[a]===1?.45:.28);
    const py=base-unit*.51-jump[a];
    const r=unit*(.22+.09*level)*(.3+wind*.7)*(ultimate?1-fly*.8:1);
    orb(px,py,r,colors[a],.9);arcs(px,py,r*.72,colors[a],3+level,.92);
  }
  if(ultimate && (attack || (impact && p<.42))){
    // Keep the summoner on the ground. The spirit travels to the defender
    // on a cresting arc, then dissipates on contact with the guard or target.
    const flight=impact?1:Math.max(0,(p-.34)/.66);
    const hand=rest[a]+sign*.36*unit;
    const head=hand+(cx-hand)*flight;
    const crest=4*flight*(1-flight);
    const y=cy-unit*crest*(a===0?.09:.1);
    const width=Math.min(unit*1.93,w*.63);
    const height=width*(a===0?450:500)/1586;
    const visibility=impact?1-p/.42:Math.min(1,flight*4);
    g.save();g.translate(head,y);g.globalAlpha=visibility;
    g.rotate(sign*(flight-.5)*(a===0?.32:.41));
    if(a===0)g.drawImage(spirits,0,0,1586,450,-width,-height*.54,width,height);
    else g.drawImage(spirits,0,492,1586,500,0,-height*.73,width,height);
    g.restore();
    if (attack)paint(a,x[a],base,pose[a]);
    if(attack&&flight>0)arcs(head,y,unit*.19,colors[a],4,visibility*.62);
  }
  if(blocked&&(attack||impact&&p<.7)){
    const c=['#4b47f8','#7afaff','#ffffff'];
    g.save();g.translate(cx,cy);g.scale(.54,1);
    orb(0,0,unit*.64,c,.68);arcs(0,0,unit*.58,c,5,1);g.restore();
  }
  if(impact&&p<.73){
    const c=blocked?['#665afa','#8bffff','#ffffff']:colors[a];
    const f=p/.73;
    const radius=unit*(.45+level*.13);
    orb(cx,cy,radius*(.85+f*.5),c,1-f);
    arcs(cx,cy,radius*(.35+f*.9),c,4+level,1-f);
    for(let j=0;j<18+level*11;j++){
      const t=j*2.398, speed=.6+(j*3.51)%1, travel=radius*speed*(1-(1-f)**2);
      g.save();g.translate(cx+Math.cos(t)*travel,cy+Math.sin(t)*travel+unit*f*f*.27);
      g.rotate(t);g.globalAlpha=1-f;g.fillStyle=j%4===0?'#fff':c[j%3];
      g.beginPath();g.moveTo(-unit*.24*(1-f),0);g.lineTo(0,-unit*.014);g.lineTo(unit*.16,0);g.lineTo(0,unit*.014);g.fill();g.restore();
    }
    if(!blocked){
      g.save();g.translate(x[d],base-unit*(1.02+.26*f));
      g.font='italic 1000 '+Math.floor(unit*.25)+'px Arial';g.textAlign='center';g.lineWidth=5;
      g.strokeStyle='#151225';g.fillStyle='#ffe867';g.strokeText('−1',0,0);g.fillText('−1',0,0);g.restore();
    }
  }
  g.restore();
}
