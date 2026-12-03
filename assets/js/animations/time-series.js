// Illustrative synthetic examples, not outputs of trained models.
const TASKS = ["Classification", "Regression", "Clustering", "Forecasting",
  "Generation", "Series-to-Series Transformation", "Representation Learning"];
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
  function text(s,x,y,color="#A1A7B3",align="left",size=11) {
    ctx.fillStyle=color;ctx.font=size+"px system-ui, sans-serif";ctx.textAlign=align;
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
    text("ML model",x+barWidth/2,y-13,"#A1A7B3","center",10);
    ctx.fillStyle="#343943";ctx.fillRect(x,y-2,barWidth,h);
    ctx.fillStyle=COLORS[0];ctx.fillRect(x,y-2,barWidth*p,h);
    text(p>=.999?"Complete":"Processing…",x+barWidth/2,y+16,"#A1A7B3","center",9);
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
    title.textContent=TASKS[task]+" · synthetic illustration";
    progress.style.width=(p*100)+"%";
    ctx.save();
    ctx.globalAlpha=Math.min(1, .25+p*8, .25+(1-p)*8);
    if(task===0){
      text("Input sequences",left,14);text("Predicted classes",right,14);
      processing(W*.38,cy,W*.24,q);
      for(let i=0;i<3;i++){
        const y=30+i*(H-42)/3;
        trace(left,y,span,10,i,COLORS[i],wave,.9);
        
        dot(right+8,y,COLORS[i],5,reveal);
        if(reveal>.1)text("Class "+String.fromCharCode(65+i),right+20,y+4,COLORS[i]);
      }
    }else if(task===1||task===5){
      text("Multivariate input",left,14);text(task===1?"Predicted value":"Output sequence",right,14);
      for(let i=0;i<3;i++)trace(left,32+i*(H-42)/3,span,9,i,COLORS[i]);
      processing(W*.38,cy,W*.24,q);
      if(task===1){
        text(reveal>.1?"0.82":"—",right+span*.45,cy+10,COLORS[0],"center",small?26:36);
        text("Regression output",right+span*.45,cy+30,"#A1A7B3","center",10);
      }else{
        for(let i=0;i<2;i++)trace(right,40+i*(H-55)/2,span,14,i,COLORS[i+2],(t,k)=>wave(t,k+2)*.7+Math.sin(t*6)*.3,reveal);
      }
    }else if(task===2||task===6){
      text("Time series",left,14);text(task===2?"Pattern clusters":"Latent space",right,14);
      for(let i=0;i<6;i++)trace(left,25+i*(H-32)/6,span,5,i%3,COLORS[i%3],(t,k)=>wave(t,k)+.12*noise(t,i),.8);
      processing(W*.38,cy,W*.24,q);
      for(let i=0;i<30;i++){
        const k=i%3, angle=i*2.39996, r=4+(i%7)*2;
        const cx=right+span*(.19+k*.30), yy=cy+(k===1?-20:15);
        const sx=right+span*(.1+.8*((i*17)%31)/31), sy=24+(H-42)*((i*13)%31)/31;
        dot(sx+(cx+Math.cos(angle)*r-sx)*reveal,sy+(yy+Math.sin(angle)*r-sy)*reveal,COLORS[k],2.7,.85);
      }
    }else if(task===3){
      const cut=W*.64, start=W*.05, end=W*.95;
      text("Observed history",start,14);text("Forecast",cut+8,14);
      const y=t=>cy-24*wave(t,0);
      line([[cut,22],[cut,H-8]],"#667080",.9,[3,4]);
      const points=Array.from({length:100},(_,i)=>[start+(cut-start)*i/99,y(i/99*.64)]);
      line(points,COLORS[0]);
      const n=Math.max(2,Math.floor(q*60));
      const future=Array.from({length:n},(_,i)=>{const u=i/59;return [cut+(end-cut)*u,y(.64+.36*u)]});
      ctx.save();ctx.fillStyle="rgba(184,176,232,.13)";ctx.beginPath();
      future.forEach(([x,y],i)=>{const d=2+16*i/59;i?ctx.lineTo(x,y-d):ctx.moveTo(x,y-d)});
      future.slice().reverse().forEach(([x,y],i)=>ctx.lineTo(x,y+2+16*(n-1-i)/59));
      ctx.closePath();ctx.fill();ctx.restore();
      line(future,COLORS[1],1,[5,4]);
    }else{
      text("Random noise",left,14);text("Generated structure",right,14);
      processing(W*.38,cy,W*.24,q);
      for(let i=0;i<3;i++){
        const y=32+i*(H-42)/3;
        trace(left,y,span,10,i,"#78818F",noise);
        
        trace(right,y,span,12,i,COLORS[i],(t,k)=>(1-q)*noise(t,k)+q*wave(t,k));
      }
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
