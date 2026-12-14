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
