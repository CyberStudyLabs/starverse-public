/* Starverse Missions: shared "juice" + read-aloud helper.
   - Read-aloud: uses the most natural voice on the device; tapping the same 🔊 again stops it.
   - FX.win(slot): streak count, rising chime, snap/pop on what the kid just tapped; shows "🔥 N in a row" in slot.
   - FX.miss(): quietly resets the streak. FX.snap(el) / FX.pop(el) for station-specific touches. */
(function(){
  /* ---------- read-aloud ---------- */
  let voice=null,lastBtn=null;
  const pickVoice=()=>{try{const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));const us=vs.filter(v=>/^en[-_]US/i.test(v.lang));const pool=us.length?us:vs;
    const pref=[/natural/i,/neural/i,/enhanced|premium/i,/samantha/i,/aria|jenny|ava|allison/i,/google us english/i];for(const p of pref){const v=pool.find(v=>p.test(v.name));if(v)return v;}return pool[0]||null;}catch(e){return null;}};
  try{
    const ss=window.speechSynthesis,orig=ss.speak.bind(ss),cancel=ss.cancel.bind(ss);
    ss.addEventListener&&ss.addEventListener('voiceschanged',()=>{voice=pickVoice();});
    ss.speak=function(u){const ev=window.event,b=ev&&ev.type==='click'&&ev.target&&ev.target.closest?ev.target.closest('button'):null;
      if(b&&b===lastBtn&&ss.speaking){cancel();b.classList.remove('fx-on');lastBtn=null;return;}
      if(lastBtn)lastBtn.classList.remove('fx-on');lastBtn=b;
      voice=voice||pickVoice();try{if(voice)u.voice=voice;u.pitch=1.08;u.text=String(u.text).replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+/g,' ');}catch(e){}
      if(b){b.classList.add('fx-on');const end=()=>{b.classList.remove('fx-on');if(lastBtn===b)lastBtn=null;};u.addEventListener('end',end);u.addEventListener('error',end);}
      orig(u);};
  }catch(e){}

  /* ---------- sound ---------- */
  let ac=null;
  const tone=(f,d,v)=>{if(window.SV_MUTE)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}catch(e){}};

  /* ---------- styles ---------- */
  const css=`.fx-snap{animation:fxsnap .45s cubic-bezier(.3,1.6,.5,1);transform-box:fill-box;transform-origin:center}@keyframes fxsnap{0%{transform:scale(.7)}55%{transform:scale(1.15)}80%{transform:scale(.96)}100%{transform:scale(1)}}
.fx-pop{position:fixed;z-index:9999;pointer-events:none;width:0;height:0}.fx-pop i{position:absolute;left:-10px;top:-10px;width:20px;height:20px;border:4px solid;border-radius:50%;animation:fxring .55s ease-out forwards}
@keyframes fxring{to{transform:scale(3.4);opacity:0}}.fx-pop b{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;animation:fxspark .6s ease-out forwards}@keyframes fxspark{to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.fx-streak{display:inline-block;background:linear-gradient(90deg,#FF8A3D,#FF5ACD);color:#fff;font:800 15px Nunito,system-ui,sans-serif;border-radius:999px;padding:4px 12px;margin:0 0 8px;box-shadow:0 0 14px #FF8A3D88;animation:fxsnap .5s cubic-bezier(.3,1.6,.5,1)}
.fx-chipwrap{display:block;text-align:center}.fx-chipwrap .fx-streak{margin:0 0 6px}
.fx-on{box-shadow:0 0 0 3px #22D3EE!important;background:#2D3B78!important;color:#fff!important}
@media (prefers-reduced-motion:reduce){.fx-snap,.fx-streak{animation:none!important}}
main button,main .tok,main .piece,main .opt{transition:translate .18s cubic-bezier(.3,1.6,.5,1),scale .18s cubic-bezier(.3,1.6,.5,1),box-shadow .18s,filter .18s}
@media(hover:hover){main button:not(:disabled):hover,main .tok:hover,main .piece:hover{translate:0 -2px;filter:brightness(1.06)}}
main button:not(:disabled):active,main .tok:active,main .piece:active{scale:.95;translate:0 1px}
@media (prefers-reduced-motion:reduce){main button,main .tok,main .piece,main .opt{transition:none!important;translate:none!important;scale:none!important}}`;
  const st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).append(st);

  /* ---------- juice ---------- */
  let n=0,last=null;
  document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('button,[data-k],[data-i],[data-v],.tile,.chip,.tok,svg g');if(t)last=t;},true);
  const snap=el=>{if(!el)return;el.classList.remove('fx-snap');void el.getBoundingClientRect();el.classList.add('fx-snap');};
  const pop=(el,col)=>{if(!el||!el.isConnected)return;const r=el.getBoundingClientRect();if(!r.width)return;const w=document.createElement('div');w.className='fx-pop';w.style.left=(r.left+r.width/2)+'px';w.style.top=(r.top+r.height/2)+'px';
    const ring=document.createElement('i');ring.style.borderColor=col||'#FFD93D';w.append(ring);for(let k=0;k<8;k++){const d=document.createElement('b'),a=k*Math.PI/4;d.style.setProperty('--dx',Math.cos(a)*46+'px');d.style.setProperty('--dy',Math.sin(a)*46+'px');d.style.background=k%2?(col||'#FFD93D'):'#22D3EE';w.append(d);}
    document.body.append(w);setTimeout(()=>w.remove(),700);};
  window.FX={
    win(slot){n++;const f=660*Math.pow(1.122,Math.min(n,10));tone(f,.14,.05);setTimeout(()=>tone(f*1.5,.12,.035),70);
      if(n===3||n===5||n===8)[880,1175,1568].forEach((q,i)=>setTimeout(()=>tone(q,.2,.045),180+i*90));
      if(last&&last.isConnected){snap(last);pop(last);}
      if(slot){slot.innerHTML=n>=2?`<span class="fx-streak">🔥 ${n} in a row${n>=8?' · UNSTOPPABLE!':n>=5?' · ON FIRE!':''}</span>`:'';}
      return n;},
    miss(){n=0;},
    reset(){n=0;},
    get streak(){return n;},
    snap,pop,tone
  };

  /* ---------- automatic hookup: watch for each station's own right/wrong signals ----------
     right: a ✓/✅ "why" line, a win pop-up, a choice marked .right, or feedback marked "fb ok"
     wrong: a 🧭 coach line, a choice marked .wrong, or feedback marked "fb no" */
  let lastSig=0;
  const sig=(kind,el)=>{const t=Date.now();if(t-lastSig<450)return;lastSig=t;
    if(kind==='win'){const slot=el&&el.nodeType===1?el:null;let chip=null;
      if(slot&&n>=1){chip=document.createElement('div');chip.className='fx-chipwrap';}
      FX.win(chip);if(chip&&chip.innerHTML){slot.prepend(chip);}}
    else FX.miss();};
  const txt=el=>(el.textContent||'').trim();
  const isWin=el=>el.matches&&(el.matches('.winpop,.wincard')||(el.matches('.why,.fb,.ok,.right,.yes')&&/^[✓✅]/.test(txt(el))));
  const isMiss=el=>el.matches&&(el.matches('.coach')||/^🧭/.test(txt(el)));
  let bW=false,bSlot=null,bM=false;
  const scan=el=>{if(!el||el.nodeType!==1||el.closest('.fx-pop,.fx-chipwrap'))return;
    if(isWin(el)){bW=true;bSlot=bSlot||(el.matches('.winpop')?el.querySelector('.wincard')||el:el);return;}
    if(isMiss(el)&&txt(el)){bM=true;return;}
    const w=el.querySelector&&el.querySelector('.winpop,.why,.fb.ok');if(w&&isWin(w)){bW=true;bSlot=bSlot||(w.matches('.winpop')?w.querySelector('.wincard')||w:w);return;}
    const m=el.querySelector&&el.querySelector('.coach');if(m&&txt(m))bM=true;};
  const start=()=>{if(window.FX_MANUAL)return;try{new MutationObserver(ms=>{bW=false;bSlot=null;bM=false;for(const m of ms){
      if(m.type==='attributes'){const el=m.target,old=m.oldValue||'';
        if(el.classList.contains('right')&&!/\bright\b/.test(old))bW=true;
        else if(el.classList.contains('fb')&&el.classList.contains('ok')&&!/\bok\b/.test(old)){bW=true;bSlot=el;}
        else if(el.classList.contains('wrong')&&!/\bwrong\b/.test(old))bM=true;
        else if(el.classList.contains('fb')&&el.classList.contains('no')&&!/\bno\b/.test(old))bM=true;continue;}
      if(m.type==='characterData'){const el=m.target.parentElement;if(el)scan(el);continue;}
      m.addedNodes.forEach(nd=>scan(nd.nodeType===3?nd.parentElement:nd));}
      if(bW)sig('win',bSlot);else if(bM)sig('miss');
    }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class'],attributeOldValue:true,characterData:true});}catch(e){}};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

/* ---------- Mission sounds and small motions (opt-in: a page sets window.SFX_USE=1 before this file loads).
   Every sound is made in code, no files. One Sound on/off switch; the hub passes the setting in and hears changes back. ---------- */
(function(){ if(!window.SFX_USE) return;
  let ac=null,out=null,nb=null,on=true; try{ on=sessionStorage.getItem("svSound")!=="off"; }catch(e){} if(window.SV_SND0!=null) on=!!window.SV_SND0; window.SV_MUTE=!on;
  const ctx=()=>{ if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); out=ac.createGain(); out.gain.value=.55; out.connect(ac.destination);
      nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
    if(ac.state==="suspended") ac.resume(); return ac; };
  const tone=(type,f0,f1,dur,vol,at=0)=>{ const a=ctx(),t=a.currentTime+at,o=a.createOscillator(),g=a.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); if(f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.02); };
  const nz=(kind,f0,f1,q,dur,vol,at=0)=>{ const a=ctx(),t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(); s.buffer=nb; s.loop=true; f.type=kind; f.Q.value=q;
    f.frequency.setValueAtTime(f0,t); if(f1!==f0) f.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.005); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t,Math.random()*.5); s.stop(t+dur+.02); };
  const swell=(freq,q,dur,vol,at=0,peak=.45)=>{ const a=ctx(),t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain(); s.buffer=nb; s.loop=true; f.type="bandpass"; f.frequency.value=freq; f.Q.value=q;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+dur*peak); g.gain.exponentialRampToValueAtTime(.0001,t+dur); l.frequency.value=5.5; lg.gain.value=freq*.18; l.connect(lg); lg.connect(f.frequency);
    s.connect(f); f.connect(g); g.connect(out); s.start(t,Math.random()*.5); s.stop(t+dur+.05); l.start(t); l.stop(t+dur+.05); };
  const K={
    key(){ nz("highpass",3500,3500,1,.012,.1); tone("sine",880,760,.025,.05); },
    tap(){ tone("sine",520,700,.04,.07); },
    pop(){ tone("sine",420,900,.07,.2); nz("highpass",3000,3000,1,.012,.08,.06); },
    good(){ const n=Date.now(); if(n-(K._g||0)<200) return; K._g=n; tone("sine",420,900,.07,.18); tone("triangle",988,988,.1,.17,.05); tone("triangle",1319,1319,.16,.15,.12); },
    shown(){ tone("sine",523,523,.14,.1); tone("sine",392,392,.2,.09,.12); },
    bonk(){ tone("triangle",230,150,.16,.28); tone("sine",115,90,.16,.2); },
    happy(){ [523,659,784,1047].forEach((f,i)=>tone("triangle",f,f,.13,.2,i*.075)); tone("sine",1568,1568,.25,.12,.32); },
    snap(v=1){ nz("highpass",2600,2600,1,.022,.4*v); tone("square",1300,620,.04,.1*v); tone("sine",700,700,.07,.12*v,.055); },
    slide(){ nz("bandpass",420,1700,2.2,.22,.22); tone("sine",115,68,.09,.5,.21); nz("lowpass",700,400,1,.04,.2,.21); },
    stamp(v=1){ tone("sine",95,38,.28,.9*v); nz("lowpass",520,200,1,.09,.6*v); nz("highpass",2000,2000,1,.015,.2*v); },
    confetti(){ nz("highpass",4000,7000,1,.12,.12); for(let i=0;i<14;i++){ const f=1500+Math.random()*2600; tone("sine",f,f*1.05,.09,.1,.04+i*.035+Math.random()*.02); } },
    pack(){ nz("bandpass",900,600,2,.05,.3); tone("sine",210,140,.07,.3); },                                   /* a ticket pack set down */
    shuffle(){ for(let i=0;i<7;i++) nz("highpass",2800,3600,1,.028,.22,i*.036); tone("sine",200,120,.06,.2,.27); },   /* trade 10 for 1, or break a pack */
    flip(){ for(let i=0;i<5;i++) nz("bandpass",1900,1500,6,.018,.5,i*.055); tone("square",392,392,.06,.06,.3); tone("square",523,523,.09,.06,.37); },   /* scoreboard */
    plaque(){ tone("triangle",330,250,.1,.4); nz("bandpass",750,500,3,.05,.3); tone("triangle",300,240,.07,.16,.19); nz("bandpass",700,500,3,.03,.1,.19); },
    coin(){ const j=Math.random()*200; [3100+j,4350+j,5800+j].forEach((f,k)=>tone("sine",f,f*.995,.2-k*.04,.11-k*.025)); nz("highpass",5000,5000,1,.012,.12); },
    bill(){ nz("bandpass",1800,3200,1.5,.09,.16); nz("highpass",4000,4000,1,.03,.08,.07); },
    ding(){ nz("lowpass",600,300,1,.05,.3); tone("sine",110,70,.08,.35); [1568,2349,3136,4699].forEach((f,k)=>tone("sine",f,f,1.0-k*.18,.2-k*.045,.07)); },
    cheer(){ swell(650,.7,1.6,.5); swell(1500,.9,1.6,.3,0,.4); swell(2600,1.2,1.3,.14,.1,.4); },
    lights(){ for(let i=0;i<4;i++){ tone("sine",80,48,.16,.7,i*.2); nz("highpass",2200,2200,1,.02,.25,i*.2); } tone("sawtooth",120,120,.9,.02,.75); tone("sine",240,240,.9,.03,.75); } };
  const api=window.SFX={};
  Object.keys(K).forEach(k=>api[k]=(...a)=>{ if(!on) return; try{ K[k](...a); }catch(e){} });
  /* give the newest matching thing a one-time entrance (pages here redraw the whole stage, so mark it after the redraw) */
  api.last=(sel,cls)=>{ try{ const e=[...document.querySelectorAll(sel)].pop(); if(e){ e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); } }catch(e){} };
  api.burst=()=>{ try{ if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches) return; const C=["#FFD93D","#22D3EE","#FF5ACD","#7CFBB2","#FF8A3D","#6832F6"];
    for(let i=0;i<36;i++){ const b=document.createElement("i"); b.className="fxbit"; b.style.cssText=`left:${8+Math.random()*84}vw;background:${C[i%6]};animation-delay:${Math.random()*.35}s;--dx:${(Math.random()*120-60)|0}px;--rot:${(Math.random()*720-360)|0}deg`; document.body.append(b); setTimeout(()=>b.remove(),2400); } }catch(e){} };
  const label=()=>on?"🔊 Sound on":"🔇 Sound off";
  const setup=()=>{
    const st=document.createElement("style"); st.textContent=`.sndbtn{position:fixed;top:10px;right:12px;z-index:60;background:#1C2444;color:#fff;border:2px solid #2D3768;border-radius:999px;font:800 13px 'Nunito',system-ui,sans-serif;padding:6px 12px;cursor:pointer}
.fxdrop{animation:fxdrop .32s cubic-bezier(.3,1.5,.5,1) both}@keyframes fxdrop{0%{transform:translateY(-14px) scale(1.25);opacity:.3}70%{transform:translateY(1px) scale(.92);opacity:1}100%{transform:none;opacity:1}}
.fxswing{display:inline-block;transform-origin:50% 0;animation:fxswing .7s ease-out both}@keyframes fxswing{0%{transform:translateY(-10px) rotate(-7deg)}35%{transform:rotate(5deg)}65%{transform:rotate(-3deg)}100%{transform:none}}
.fxshake{animation:fxshake .3s}@keyframes fxshake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.fxbit{position:fixed;top:-14px;width:9px;height:14px;border-radius:2px;z-index:70;pointer-events:none;animation:fxfall 1.9s ease-in forwards}@keyframes fxfall{to{transform:translate(var(--dx),105vh) rotate(var(--rot));opacity:.9}}
@media (prefers-reduced-motion:reduce){.fxdrop,.fxswing,.fxshake{animation:none!important}}`; document.head.append(st);
    document.body.insertAdjacentHTML("beforeend",`<button id="snd" class="sndbtn" aria-pressed="${on}">${label()}</button>`);
    document.getElementById("snd").onclick=e=>{ on=!on; window.SV_MUTE=!on; try{ sessionStorage.setItem("svSound",on?"on":"off"); }catch(x){} try{ window.SV_SNDCB&&window.SV_SNDCB(on); }catch(x){} e.currentTarget.textContent=label(); e.currentTarget.setAttribute("aria-pressed",on); if(on) api.pop(); };
    document.addEventListener("click",e=>{ const c=e.target.closest; if(!c) return; if(e.target.closest("#stage .key")) return api.key(); const t=e.target.closest("#stage button,#stage .tile,#stage .plaque,#stage .gap,#stage .sline,#stage .rm"); if(t&&!t.disabled) api.tap(); },true); };
  if(document.body) setup(); else document.addEventListener("DOMContentLoaded",setup);
})();
