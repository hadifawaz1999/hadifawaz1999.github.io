// Illustrative synthetic examples, not outputs of trained models.
const TASKS = ["Classification", "Extrinsic Regression", "Clustering", "Forecasting",
  "Text-to-Series Generation", "Series-to-Series Transformation", "Representation Learning / Foundation Models"];
const COLORS = ["#A8C7FA", "#B8B0E8", "#91D5B4", "#E8B58C"];
const DURATION = 10000;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x*x*(3-2*x); };
// Deterministic, synthetic sensor-like signals with irregular morphology.
const noise = (t,k) => Math.sin(t*237+k*17)*.48+Math.sin(t*419+k*3)*.32;
const wave = (t,k=0) => {
  const phase = t*3.1 + .055*Math.sin(t*12+k);
  const u = phase-Math.floor(phase);
  const g = (c,w) => Math.exp(-Math.pow((u-c)/w,2));
  const drift = .12*Math.sin(t*8+k);
  if(k%3===0) return .14*g(.16,.055)-.19*g(.32,.023)+.95*g(.36,.025)-.32*g(.40,.035)+.26*g(.64,.10)+drift+.055*noise(t,k);
  if(k%3===1) return (.65+.18*Math.sin(t*9))*Math.sin(phase*6.283+k)+.19*Math.sin(phase*12.566+.4)+drift+.09*noise(t,k);
  return .42*Math.sin(t*10+k)+.28*Math.sin(t*23+1.4*Math.sin(t*8))+.17*Math.sin(t*43)+.13*noise(t,k);
};

export function initTimeSeries() {
  const root = document.querySelector(".research-animation");
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const button = root.querySelector("#motion");
  const title = root.querySelector(".task-name");
  const progress = root.querySelector(".task-progress i");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let running = !preference.matches, task = 0, elapsed = running ? 0 : 8000;
  let frame = 0, last = 0, width = 0, height = 0;
  function line(points,color,alpha=1,dash=[]) {
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=1.6;
    ctx.setLineDash(dash);ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();ctx.restore();
  }
  function text(s,x,y,color="#A1A7B3",align="left",size=14) {
    ctx.fillStyle=color;ctx.font=(width<500?Math.max(10,size-3):size)+"px system-ui, sans-serif";ctx.textAlign=align;
    ctx.fillText(s,x,y);
  }
  function dot(x,y,color,r=3,alpha=1) {
    ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function trace(x,y,w,a,k,color,fn=wave,alpha=1,dash=[]) {
    const pts=Array.from({length:100},(_,i)=>[x+w*i/99,y-a*fn(i/99,k)]);
    line(pts,color,alpha,dash);
  }
  function processing(x,y,w,p) {
    const barWidth=Math.max(24,w), h=5;
    text("ML model",x+barWidth/2,y-13,"#A1A7B3","center",14);
    ctx.fillStyle="#343943";ctx.fillRect(x,y-2,barWidth,h);
    ctx.fillStyle=COLORS[0];ctx.fillRect(x,y-2,barWidth*p,h);
    text(p>=.999?"Complete":"Processing…",x+barWidth/2,y+16,"#A1A7B3","center",12);
  }
  function draw() {
    const W=width,H=height;
    if(!W||!H)return;
    ctx.clearRect(0,0,W,H);
    const p=elapsed/DURATION, q=ease((p-.12)/.48), reveal=ease((p-.60)/.15);
    const left=W*.05, mid=W*.5, right=W*.67, span=W*.28, cy=H*.49;
    const small=W<500;
    for(let x=0;x<W;x+=40)line([[x,0],[x,H]],"#343943",.28);
    for(let y=20;y<H;y+=24)line([[0,y],[W,y]],"#343943",.28);
    title.textContent=TASKS[task];
    progress.style.width=(p*100)+"%";
    ctx.save();
    ctx.globalAlpha=Math.min(1, .25+p*8, .25+(1-p)*8);
    if(task===0){
      text("ECG · rhythm recognition",left,18);text("Class probabilities",right,18);
      trace(left,cy,span,30,0,COLORS[0]);
      processing(W*.38,cy,W*.24,q);
      const probs=[.86,.06,.03,.05];
      const labels=["Normal","AFib","Brady","Tachy"];
      const base=H-35, bw=span/7;
      for(let i=0;i<4;i++){
        const x=right+span*(i+.5)/4, h=(H-65)*probs[i]*reveal;
        ctx.fillStyle=i===0&&reveal>.95?COLORS[2]:COLORS[i];
        ctx.fillRect(x-bw/2,base-h,bw,h);
        text(labels[i],x,base+15,"#A1A7B3","center",12);
        if(reveal>.1)text(Math.round(probs[i]*100)+"%",x,base-h-5,i===0?COLORS[2]:COLORS[i],"center",12);
      }
      if(reveal>.95)text("Normal sinus rhythm",right+span/2,H-3,COLORS[2],"center",13);
    }else if(task===1){
      // A side-view articulated skeleton and joint-angle channels share one motion function.
      const capture=clamp(p/.42), process=ease((p-.42)/.23), ready=p>=.65;
      const depth=t=>Math.pow(Math.sin(Math.PI*clamp(t)),2);
      const pose=t=>{
        const d=depth(t), knee=.95*d, hip=1.30*d, lean=.38*d;
        const ankle=[0,0], k=[Math.sin(knee)*30,-Math.cos(knee)*30];
        const h=[k[0]-Math.sin(hip)*30,k[1]-Math.cos(hip)*30];
        const shoulder=[h[0]+Math.sin(lean)*32,h[1]-Math.cos(lean)*32];
        const head=[shoulder[0]+Math.sin(lean)*12,shoulder[1]-12];
        const elbow=[shoulder[0]+20*d,shoulder[1]+18*(1-d)];
        const wrist=[elbow[0]+18*d,elbow[1]+16*(1-d)];
        return {ankle,k,h,shoulder,head,elbow,wrist};
      };
      const scale=Math.min((H-38)/110,W*.13/78), ox=W*.105, oy=H-12;
      const joints=pose(capture), point=v=>[ox+v[0]*scale,oy+v[1]*scale];
      text("Rehabilitation assessment",W*.05,18);
      line([[ox-30*scale,oy+3],[ox+36*scale,oy+3]],"#667080");
      for(const [u,v] of [["ankle","k"],["k","h"],["h","shoulder"],["shoulder","head"],["shoulder","elbow"],["elbow","wrist"]]){
        line([point(joints[u]),point(joints[v])],"#A8C7FA");
      }
      line([point(joints.ankle),point([13,0])],"#A8C7FA");
      for(const [name,v] of Object.entries(joints)){
        const [x,y]=point(v);dot(x,y,name==="k"?COLORS[0]:name==="h"?COLORS[1]:name==="shoulder"?COLORS[2]:"#E5E7EB",name==="head"?5*scale:2.5);
      }
      const sx=W*.19, sw=W*.24;
      text("Joint angles",sx,32);
      const channels=[["Knee",1.9],["Hip",1.68],["Trunk",.38]];
      channels.forEach(([label,amp],i)=>{
        const y=53+i*(H-58)/3;
        text(label,sx,y-9,COLORS[i],"left",11);
        line([[sx,y+7],[sx+sw,y+7]],"#343943");
        const count=Math.max(2,Math.floor(capture*100)+1);
        const pts=Array.from({length:count},(_,j)=>{
          const t=Math.min(capture,j/100);
          return [sx+sw*t,y+7-depth(t)*amp*9];
        });
        line(pts,COLORS[i]);
        dot(sx+sw*capture,y+7-depth(capture)*amp*9,COLORS[i],2.5);
      });
      processing(W*.47,cy,W*.17,process);
      const rx=W*.70,rw=W*.25,y=cy;
      text("Quality score",rx,18);
      const gradient=ctx.createLinearGradient(rx,0,rx+rw,0);
      gradient.addColorStop(0,"#D88D91");gradient.addColorStop(.49,"#D88D91");
      gradient.addColorStop(.51,COLORS[2]);gradient.addColorStop(1,COLORS[2]);
      ctx.fillStyle=gradient;ctx.fillRect(rx,y,rw,10);
      for(const v of [0,.5,1])text(String(v),rx+rw*v,y+26,"#A1A7B3","center",12);
      line([[rx+rw*.5,y-5],[rx+rw*.5,y+14]],"#E5E7EB");
      if(ready){
        const score=.82,x=rx+rw*score;
        line([[x,y-8],[x,y+14]],"#E5E7EB");dot(x,y+5,"#E5E7EB",4);
        text(score.toFixed(2),x,y-14,COLORS[2],"center",16);
        text(score>.5?"Correct":"Incorrect",rx+rw/2,y+48,score>.5?COLORS[2]:"#D88D91","center",14);
      }
    }else if(task===5){
      const t=clamp((p-.04)/.86), lag=.035, out=Math.max(0,t-lag);
      const grip=u=>.5-.5*Math.cos(4*Math.PI*u);
      const eeg=(u,k)=> (.35+.45*grip(u))*Math.sin(u*(115+k*31)+k)+.24*Math.sin(u*(239+k*17))+ .14*noise(u,k);
      text("EEG · brain activity",left,18);
      text("Robotic hand control",W*.67,18);
      function stream(x,y,w,amp,k,fn,end,color){
        const n=Math.max(1,Math.floor(end*180));
        const pts=Array.from({length:n+1},(_,j)=>{
          const u=end-.65+.65*j/n;
          return [x+w*j/n,y-amp*fn(u,k)];
        });
        line(pts,color);
        dot(x+w,pts[pts.length-1][1],color,2);
      }
      for(let k=0;k<3;k++)stream(left,36+k*(H-48)/3,W*.28,9,k,eeg,t,COLORS[k]);
      processing(W*.38,cy,W*.22,Math.min(1,t/.12));
      const hx=W*.85,hy=H*.65,sc=Math.min(W*.15/90,(H-36)/95);
      const pt=(x,y)=>[hx+x*sc,hy+y*sc];
      const palm=[[-22,0],[-24,-30],[20,-30],[24,0],[-22,0]];
      line(palm.map(v=>pt(...v)),"#A8C7FA");
      line([pt(-12,0),pt(-12,19),pt(12,19),pt(12,0)],"#667080");
      const g=grip(out);
      for(let k=0;k<4;k++){
        let x=-18+k*12,y=-30;
        const lengths=[18+(k===1?5:0),14,10];
        for(let j=0;j<3;j++){
          const angle=g*(.75+j*.60)+(k-1.5)*.07;
          const nx=x+Math.sin(angle)*lengths[j],ny=y-Math.cos(angle)*lengths[j];
          line([pt(x,y),pt(nx,ny)],COLORS[2]);dot(...pt(x,y),"#E5E7EB",2);
          x=nx;y=ny;
        }
        dot(...pt(x,y),COLORS[2],2);
      }
      const thumb=[pt(-23,-8),pt(-38,-19),pt(-40+g*20,-34+g*12)];
      line(thumb,COLORS[2]);thumb.forEach(v=>dot(...v,"#E5E7EB",2));
      stream(W*.66,H-14,W*.12,9,0,u=>2*grip(u)-1,out,COLORS[2]);
      text("Grip",W*.66,H-29,COLORS[2],"left",11);
    }else if(task===2||task===6){
      text(task===2?"EEG · patient recordings":"Wearable sensor signals",left,18);text(task===2?"Patient clusters":"Compact embeddings",right,18);
      for(let i=0;i<5;i++)trace(left,33+i*(H-40)/5,span,6,i%3,task===2 && q<.75?"#A1A7B3":COLORS[i%3],(t,k)=>task===2 ? (.35+.18*Math.sin(t*9+i))*Math.sin(t*(48+k*24)+i)+.22*Math.sin(t*(95+k*15)+i)+.16*noise(t,i)+.15*Math.sin(t*13+i) : wave(t,k)+.12*noise(t,i),.8);
      processing(W*.38,cy,W*.24,q);
      if(task===2){
        for(let i=0;i<30;i++){
          const k=i%3, angle=i*2.39996, r=4+(i%7)*2;
          const cx=right+span*(.19+k*.30), yy=cy+(k===1?-20:15);
          const sx=right+span*(.1+.8*((i*17)%31)/31), sy=24+(H-42)*((i*13)%31)/31;
          dot(sx+(cx+Math.cos(angle)*r-sx)*q,sy+(yy+Math.sin(angle)*r-sy)*q,q>.45?COLORS[k]:"#A1A7B3",2.7,.85);
        }
      }else{
        const cell=span/8;
        for(let i=0;i<5;i++){
          const y=29+i*(H-40)/5;
          for(let j=0;j<8;j++){
            const v=Math.sin(i*2.7+j*1.9);
            ctx.save();ctx.globalAlpha=reveal*(.25+.75*Math.abs(v));
            ctx.fillStyle=v>0?COLORS[0]:COLORS[1];
            ctx.fillRect(right+j*cell,y,Math.max(1,cell-2),11);ctx.restore();
          }
        }
        if(reveal>.9)text("8-D vectors",right+span/2,H-3,"#A1A7B3","center",12);
      }
    }else if(task===3){
      const cut=W*.64, start=W*.05, end=W*.95;
      text("Finance · stock prices",start,18);text("Forecast",cut+8,18);
      let value=0;
      const history=Array.from({length:101},(_,i)=>{
        value+=.13+Math.sin(i*17.31)*1.8+Math.cos(i*7.19)*1.4+Math.sin(i*.17)*.65;
        return value;
      });
      const y=v=>cy+12-v*1.7;
      line([[cut,25],[cut,H-8]],"#667080",.9,[3,4]);
      line(history.map((v,i)=>[start+(cut-start)*i/100,y(v)]),COLORS[0]);
      const n=Math.max(2,Math.floor(q*60));
      // Continue from the last observed price with comparable short-term volatility.
      let predicted=history[100];
      const future=Array.from({length:n},(_,i)=>{
        const u=i/59;
        if(i>0)predicted+=.10+Math.sin((i+100)*17.31)*1.65+
          Math.cos((i+100)*7.19)*1.3+Math.sin((i+100)*.17)*.65;
        return [cut+(end-cut)*u,y(predicted)];
      });
      ctx.save();ctx.fillStyle="rgba(184,176,232,.16)";ctx.beginPath();
      future.forEach(([x,y],i)=>{const d=2+16*i/59;i?ctx.lineTo(x,y-d):ctx.moveTo(x,y-d)});
      future.slice().reverse().forEach(([x,y],i)=>ctx.lineTo(x,y+2+16*(n-1-i)/59));
      ctx.closePath();ctx.fill();ctx.restore();
      line(future,COLORS[1],1,[3,2]);
    }else{
      text("Synthetic ECG · text prompt",left,18);text("Generated ECG",right,18);
      text("“ECG signal with",left,cy-8,"#E5E7EB","left",14);
      text("regular heartbeats”",left,cy+12,"#E5E7EB","left",14);
      processing(W*.38,cy,W*.24,q);
      trace(right,cy,span,34,0,COLORS[0],(t,k)=>(1-q)*noise(t,k)+q*wave(t,k));
    }
    ctx.restore();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    width=rect.width;height=rect.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function tick(now){
    if(!running||document.hidden)return;
    if(last)elapsed+=Math.min(now-last,80);
    last=now;
    if(elapsed>=DURATION){task=(task+1)%TASKS.length;elapsed=0;}
    draw();frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    button.textContent=running?"Pause":"Play";
    if(running&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  button.addEventListener("click",()=>{running=!running;sync();});
  root.querySelectorAll("[data-step]").forEach(b=>b.addEventListener("click",()=>{
    task=(task+Number(b.dataset.step)+TASKS.length)%TASKS.length;
    elapsed=running?0:8000;draw();
  }));
  document.addEventListener("visibilitychange",sync);
  preference.addEventListener("change",()=>{running=!preference.matches;if(!running){elapsed=8000;draw();}sync();});
  new ResizeObserver(resize).observe(canvas);
  resize();sync();
}
