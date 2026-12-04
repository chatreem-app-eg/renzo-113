(function(){
var CFG={},PV=0;
function vol(v){v=+(v||CFG.vol);if(!(v>=1))v=7;return Math.min(10,v)*.1}
function flyMs(){var f=+CFG.fly;return f>=300?f:1300}
var AC=window.AudioContext||window.webkitAudioContext,ctx,mst,lp;
function init(){if(!AC)return null;if(!ctx){ctx=new AC();mst=ctx.createGain();mst.gain.value=vol();lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.Q.value=.5;mst.connect(lp);lp.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume();return ctx}
function env(g,t,a,d,pk){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function osc(type,f1,f2,t,a,d,pk){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);env(g,t,a,d,pk);o.connect(g);g.connect(mst);o.start(t);o.stop(t+a+d+.05)}
function noise(t,dur,f1,f2,q,pk,type){var n=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;var s=ctx.createBufferSource();s.buffer=b;var f=ctx.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);var g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+dur*.35);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(mst);s.start(t)}
function notes(list,T,type,dec,sub){list.forEach(function(n){osc(type||'sine',n[0],0,T+n[1],n[3]||.04,dec,n[2]);if(sub)osc('sine',n[0]*2,0,T+n[1],.02,dec*.5,n[2]*.25)})}
function lead(t){return PV?.05:flyMs()/1000-.05}
var S={
add:{
 kalimba:function(t){var T=t+lead();notes([[523.25,0,.24],[659.25,.13,.2],[880,.26,.18]],T,'sine',.9,1)},
 zen:function(t){var T=t+lead();osc('sine',261.63,0,T,.05,2.6,.2);osc('sine',523.25,0,T,.05,2,.1);osc('sine',784,0,T,.08,1.4,.04)},
 sparkle:function(t){var T=t+lead();notes([[1046.5,0,.1],[1318.5,.1,.09],[1568,.2,.08],[2093,.3,.05]],T,'sine',1.1)},
 musicbox:function(t){var T=t+lead();notes([[784,0,.2],[987.77,.12,.18],[1174.66,.24,.16],[1568,.36,.14]],T,'triangle',.7,1)},
 bubble:function(t){var T=t+lead();osc('sine',320,720,T,.02,.16,.28);osc('sine',480,980,T+.13,.02,.16,.18)},
 chime:function(t){var T=t+lead();noise(t,PV?.2:Math.min(1.2,flyMs()/1300),220,800,.7,.035);notes([[587.33,0,.17],[880,.22,.15],[1174.66,.22,.05]],T,'sine',1.6);osc('sine',293.66,0,T,.06,1.8,.08)},
 bell:function(t){var T=t+lead();notes([[784,0,.2],[1175,.12,.12],[1568,.12,.05]],T,'sine',1.3)},
 pluck:function(t){var T=t+lead();notes([[523.25,0,.26],[659.25,.1,.22],[784,.2,.2]],T,'triangle',.5,1)},
 glass:function(t){var T=t+lead();notes([[1318.5,0,.1],[1760,.14,.08],[2093,.28,.05]],T,'sine',1.4)},
 marimba:function(t){var T=t+lead();notes([[392,0,.3],[587.33,.12,.24]],T,'sine',.7,1)},
 drop:function(t){var T=t+lead();osc('sine',900,380,T,.01,.25,.3);osc('sine',1300,600,T+.12,.01,.3,.14)},
 harp:function(t){var T=t+lead();notes([[392,0,.18],[493.88,.1,.16],[587.33,.2,.16],[783.99,.3,.15]],T,'triangle',1.1,1)},
 cash:function(t){var T=t+lead();[1318.5,1975.5,2637].forEach(function(f,i){osc('sine',f,0,T,.003,.8-i*.15,[.25,.15,.08][i])});osc('sine',1568,0,T+.09,.003,.7,.16);noise(T,.04,5000,4000,3,.15)},
 none:function(){}},
pick:{
 bubble:function(t){osc('sine',380,680,t,.01,.1,.2)},
 kalimba:function(t){osc('sine',784,0,t,.005,.25,.2)},
 glass:function(t){osc('sine',1244.5,0,t,.005,.2,.1)},
 soft:function(t){osc('sine',340,250,t,.015,.12,.24)},
 wood:function(t){osc('sine',520,330,t,.004,.07,.3);noise(t,.02,1200,800,2,.08)},
 drop:function(t){osc('sine',620,400,t,.01,.1,.2)},
 tick:function(t){osc('triangle',700,500,t,.003,.05,.18)},
 none:function(){}},
qty:{
 bubble:function(t,up){osc('sine',up?360:520,up?620:300,t,.01,.1,.2)},
 glass:function(t,up){osc('sine',up?1318.5:1046.5,0,t,.005,.18,.1)},
 marimba:function(t,up){osc('sine',up?587.33:440,0,t,.005,.22,.24)},
 soft:function(t,up){osc('sine',up?380:300,up?460:240,t,.015,.12,.22)},
 wood:function(t,up){osc('sine',up?560:420,up?400:300,t,.004,.07,.28)},
 tick:function(t,up){osc('triangle',up?760:560,0,t,.003,.05,.16)},
 none:function(){}},
tap:{
 bubble:function(t){osc('sine',380,600,t,.01,.08,.18)},
 glass:function(t){osc('sine',1174.66,0,t,.005,.14,.08)},
 kalimba:function(t){osc('sine',659.25,0,t,.005,.2,.18)},
 soft:function(t){osc('sine',420,260,t,.012,.09,.22)},
 wood:function(t){osc('sine',480,300,t,.004,.06,.26)},
 tick:function(t){osc('triangle',680,0,t,.003,.04,.15)},
 none:function(){}},
cart:{
 shimmer:function(t,up){notes(up?[[1046.5,0,.06],[1318.5,.07,.05],[1568,.14,.04]]:[[1568,0,.05],[1318.5,.07,.05],[1046.5,.14,.04]],t,'sine',.6)},
 bowl:function(t,up){osc('sine',up?330:262,0,t,.04,.9,.12)},
 breeze:function(t,up){up?noise(t,.6,200,700,.6,.06):noise(t,.5,700,200,.6,.05)},
 air:function(t,up){up?noise(t,.45,250,1100,.8,.08):noise(t,.4,1100,250,.8,.07)},
 sweep:function(t,up){osc('sine',up?260:420,up?420:260,t,.08,.35,.1)},
 pad:function(t,up){notes(up?[[392,0,.09],[587.33,.08,.08]]:[[587.33,0,.08],[392,.08,.08]],t,'sine',.6)},
 none:function(){}},
send:{
 musicbox:function(t){notes([[784,0,.2],[987.77,.14,.18],[1174.66,.28,.18],[1568,.42,.16],[1174.66,.58,.12],[1568,.72,.14]],t,'triangle',.8,1)},
 kalimba:function(t){notes([[523.25,0,.24],[659.25,.16,.22],[783.99,.32,.22],[1046.5,.48,.2]],t,'sine',1,1)},
 zen:function(t){osc('sine',261.63,0,t,.05,2.6,.2);osc('sine',392,0,t+.3,.05,2.2,.14);osc('sine',523.25,0,t+.6,.05,2,.12)},
 sparkle:function(t){notes([[1046.5,0,.1],[1318.5,.1,.09],[1568,.2,.09],[2093,.3,.08],[2637,.4,.05]],t,'sine',1.2)},
 chime4:function(t){[392,493.88,587.33,783.99].forEach(function(f,i){var T=t+i*.16;osc('sine',f,0,T,.03,1,.2);osc('sine',f*2,0,T,.03,.6,.04)})},
 harp:function(t){notes([[392,0,.18],[493.88,.12,.16],[587.33,.24,.16],[783.99,.36,.16],[987.77,.48,.12]],t,'triangle',1.1,1)},
 bell:function(t){notes([[659.25,0,.2],[987.77,.2,.15],[1318.5,.4,.1]],t,'sine',1.4)},
 glow:function(t){notes([[440,0,.12],[554.37,0,.1],[659.25,0,.1],[880,.3,.1]],t,'sine',1.8)},
 none:function(){}},
zoom:{soft:function(t){osc('sine',300,420,t,.03,.2,.15)}}
};
var DEF={add:'chime',pick:'soft',qty:'soft',tap:'soft',cart:'air',send:'chime4'};
function variant(ev){var T=CFG.tones||{},v=T[ev];if(!v&&ev==='add'&&CFG.tone)v=CFG.tone;if(!v||!S[ev][v])v=DEF[ev]||'soft';return v}
function muted(){var v=null;try{v=localStorage.getItem('r2snd')}catch(e){}if(CFG.hideBtn||v===null)return !!CFG.off;return v==='0'}
function play(n,a){if(muted())return;try{if(!init())return;var ev=n==='open'||n==='close'?'cart':n==='pick'?'pick':n;if(!S[ev])return;var v=variant(ev);if(S[ev][v])S[ev][v](ctx.currentTime+.005,n==='open'?true:n==='close'?false:a)}catch(e){}}
window.__sfx=play;
window.__sfxPreview=function(ev,v,level){try{PV=1;if(!init())return;mst.gain.value=vol(level);var f=S[ev]&&S[ev][v];if(f)f(ctx.currentTime+.005,true)}catch(e){}PV=0};
window.__sfxApply=function(c){CFG=c||{};if(mst)mst.gain.value=vol();var b=document.getElementById('snd');if(b)b.style.display=CFG.hideBtn?'none':'inline-flex';paintSnd()};
if(!document.getElementById('cartbtn'))return;
function fly(img){var cb=document.getElementById('cartbtn');if(!img||!cb)return;var a=img.getBoundingClientRect(),c=cb.getBoundingClientRect();if(!a.width)return;var f=document.createElement('div');f.className='fly';f.innerHTML='<img src="'+img.currentSrc+'">';var w=Math.min(a.width,120),h=w*1.25;f.style.cssText='left:'+(a.left+a.width/2-w/2)+'px;top:'+(a.top+a.height/2-h/2)+'px;width:'+w+'px;height:'+h+'px';document.body.appendChild(f);var dx=c.left+c.width/2-(a.left+a.width/2),dy=c.top+c.height/2-(a.top+a.height/2);var an=f.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.6+'px,'+(dy*.6-50)+'px) scale(.6)',opacity:.95,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:.2}],{duration:flyMs(),easing:'cubic-bezier(.4,.0,.3,1)'});an.onfinish=function(){f.remove();cb.classList.remove('bump');void cb.offsetWidth;cb.classList.add('bump')}}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
var add=t.closest('.add[data-a]');
if(add&&!add.disabled){var card=add.closest('.card'),im=card&&card.querySelector('.pic img');fly(im);play('add');return}
if(t.closest('#snd')){var m=!muted();try{localStorage.setItem('r2snd',m?'0':'1')}catch(x){}paintSnd();if(!m)play('pick');return}
if(t.closest('#cartbtn')){play('open');return}
if(t.closest('#backb,#close')||t.id==='cart'){play('close');return}
if(t.closest('#send')){play('send');return}
var b=t.closest('button');
if(b){var d=b.dataset;if(d.q){play('qty',d.q.split(':')[1]>0)}else if(d.s||d.k||d.c||d.cv||d.cvn||b.id==='lang'){play('pick')}else play('tap');return}
if(t.closest('[data-z]')&&!t.closest('button')){play('zoom');return}
if(t.id==='zoom'||t.closest('#zoom'))play('close')
},true);
var ON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',OFF='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
function paintSnd(){var b=document.getElementById('snd');if(!b)return;var m=muted();b.innerHTML=m?OFF:ON;b.style.opacity=m?.6:1;b.setAttribute('aria-label',m?'Sound off':'Sound on');b.title=m?'Sound off':'Sound on'}
window.__paintSnd=paintSnd;
paintSnd();if(window.__v2sfx)window.__sfxApply(window.__v2sfx);
['touchstart','mousedown'].forEach(function(ev){document.addEventListener(ev,init,{once:true,passive:true})});
})();
