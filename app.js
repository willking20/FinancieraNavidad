"use strict";
const $ = id => document.getElementById(id);
const chapters = Array.isArray(window.CONTENIDO_NAVIDAD) ? window.CONTENIDO_NAVIDAD : [];
const recuerdos = chapters.flatMap(chapter => chapter.elementos.filter(item => item.tipo === "foto"));
const pauseMotion = () => window.NavidadMotion ? !window.NavidadMotion.active() : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const opened = new Set();
const giftList = $("giftList");
const photoDialog = $("photoDialog");
let activeDialogTrigger = null;
const effects = ["left","right","tilt","zoom","rise","blur"];

const scenes = {
  gift: {label:"Abrir regalo", help:"Toca para abrir la caja", markup:""},
  envelope: {label:"Abrir la carta", help:"Rompe el sello y descubre qué hay dentro", markup:'<span class="scene-object envelope"><i class="letter-sheet"></i><i class="envelope-front"></i><i class="envelope-flap"></i><i class="wax">✦</i></span>'},
  ornament: {label:"Descubrir la esfera", help:"Toca el adorno navideño", markup:'<span class="scene-object bauble"><i class="bauble-ring"></i><i class="bauble-mark">✧</i><i class="bauble-line"></i></span>'},
  window: {label:"Abrir la ventana", help:"Abre las hojas de la ventana nevada", markup:'<span class="scene-object frost-window"><i class="window-pane left"></i><i class="window-pane right"></i></span>'},
  polaroid: {label:"Revelar fotografía", help:"Descubre qué ocultan las fotos instantáneas", markup:'<span class="scene-object polaroid-stack"><i class="print">✦</i><i class="print">✧</i><i class="print">✦</i></span>'},
  globe: {label:"Agitar el globo", help:"Toca el globo de nieve", markup:'<span class="scene-object snow-globe"><i class="globe-glass"><i class="globe-tree"></i></i><i class="globe-base"></i></span>'}
};

function setProgress() {
  const total = recuerdos.length;
  $("giftCount").textContent = total;
  $("openCount").textContent = opened.size;
  $("giftProgress").setAttribute("aria-valuemax", total || 1);
  $("giftProgress").setAttribute("aria-valuenow", opened.size);
  $("giftBar").style.width = total ? opened.size / total * 100 + "%" : "0%";
  const completed = total > 0 && opened.size === total;
  $("completion").hidden = !completed;
  $("progressMessage").textContent = completed ? "¡Todos los recuerdos descubiertos!" :
    opened.size ? "Aún quedan sorpresas por descubrir." : "Cada escena guarda un recuerdo.";
}
function celebrate(container) {
  if (pauseMotion()) return;
  container.replaceChildren();
  const colors = ["#fce5ae","#bf8747","#f9f0da","#8cb39a","#db6576"];
  for(let i=0;i<(innerWidth<640?22:38);i++){
    const piece = document.createElement("i");
    const angle = Math.random()*Math.PI*2;
    const dist = 90+Math.random()*235;
    piece.style.setProperty("--x", Math.cos(angle)*dist+"px");
    piece.style.setProperty("--y", Math.sin(angle)*dist-55+"px");
    piece.style.setProperty("--turn", Math.random()*800-400+"deg");
    piece.style.setProperty("--c", colors[i%colors.length]);
    piece.style.setProperty("--w",4+Math.random()*6+"px");
    piece.style.setProperty("--h",4+Math.random()*8+"px");
    piece.style.setProperty("--r",i%3===0?"50%":"1px");
    container.append(piece);
  }
  setTimeout(()=>container.replaceChildren(),1150);
}
function showPhoto(img,title,opener){
  if(!img.src || img.hidden)return;
  if(typeof photoDialog.showModal!=="function"){window.open(img.src,"_blank","noopener");return;}
  activeDialogTrigger=opener;
  $("dialogTitle").textContent=title;
  $("dialogImage").src=img.src;
  $("dialogImage").alt=img.alt;
  if(!photoDialog.open)photoDialog.showModal();
}
$("closeDialog").addEventListener("click",()=>photoDialog.close());
photoDialog.addEventListener("click",e=>{if(e.target===photoDialog)photoDialog.close();});
photoDialog.addEventListener("close",()=>{
  $("dialogImage").removeAttribute("src");
  activeDialogTrigger?.focus({preventScroll:true});
  activeDialogTrigger=null;
});
function makeTransition(){
  const div=document.createElement("div");
  div.className="transition-ribbon motion-shell";
  div.dataset.motion="ribbon";
  div.setAttribute("aria-hidden","true");
  div.innerHTML='<div class="motion-target"><span class="ribbon-line"></span><i class="ribbon-spark">✧</i><i class="ribbon-spark main">✦</i><i class="ribbon-spark">✧</i><span class="ribbon-line"></span></div>';
  return div;
}
function makeChapterBox(chapter){
  const shell=document.createElement("div");
  shell.className="motion-shell chapter-shell";
  shell.dataset.motion="zoom";
  const content=document.createElement("div");
  content.className="chapter-head motion-target";
  const star=document.createElement("span");star.className="chapter-star";star.setAttribute("aria-hidden","true");star.textContent="✦";
  const tag=document.createElement("p");tag.className="kicker";tag.textContent=chapter.capitulo;
  const heading=document.createElement("h2");heading.textContent=chapter.titulo;
  const sub=document.createElement("p");sub.textContent=chapter.subtitulo;
  content.append(star,tag,heading,sub);shell.append(content);return shell;
}
function makeMessage(item, index){
  const article=$("messageTemplate").content.firstElementChild.cloneNode(true);
  article.dataset.motion=effects[(index+2)%effects.length];
  const message=article.querySelector(".message-card");
  message.dataset.style=item.estilo||"cream";
  article.querySelector(".message-icon").textContent=item.simbolo||"✦";
  article.querySelector(".message-category").textContent=item.categoria||"";
  article.querySelector("h3").textContent=item.titulo;
  article.querySelector(".message-body").textContent=item.texto;
  return article;
}
function makePhoto(recuerdo,i){
  const article=$("giftTemplate").content.firstElementChild.cloneNode(true);
  const method=Object.prototype.hasOwnProperty.call(scenes,recuerdo.metodo)?recuerdo.metodo:"gift";
  const scene=scenes[method];
  article.dataset.theme=recuerdo.tema||"red";
  article.dataset.method=method;
  if(recuerdo.orientacion==="vertical")article.classList.add("photo-portrait");
  if(i%2)article.classList.add("is-reversed");
  article.querySelector(".copy-shell").dataset.motion=i%2?"right":"left";
  article.querySelector(".photo-shell").dataset.motion=effects[(i+1)%effects.length];
  article.querySelector(".memory-number").textContent="Recuerdo "+String(i+1).padStart(2,"0");
  article.querySelector("h3").textContent=recuerdo.titulo;
  article.querySelector(".memory-copy p").textContent=recuerdo.texto;
  article.querySelector(".caption-text").textContent=recuerdo.pie||recuerdo.titulo;
  const card=article.querySelector(".gift-card"),
        trigger=article.querySelector(".gift-trigger"),
        photo=article.querySelector(".gift-photo"),
        img=article.querySelector(".memory-photo"),
        placeholder=article.querySelector(".photo-placeholder"),
        zoom=article.querySelector(".zoom-button"),
        close=article.querySelector(".close-gift"),
        confetti=article.querySelector(".confetti");
  const visual=article.querySelector(".discovery-scene");
  if(method!=="gift")visual.innerHTML='<i class="scene-glow"></i><i class="star-a">✧</i><i class="star-b">✦</i><i class="star-c">✧</i>'+scene.markup;
  trigger.querySelector(".gift-cta-text").textContent=scene.label;
  trigger.querySelector(".gift-help").textContent=scene.help;
  let busy=false,initialized=false;
  const photoId="foto-escena-"+(i+1);
  photo.id=photoId;
  trigger.setAttribute("aria-controls",photoId);
  trigger.setAttribute("aria-label",scene.label+": "+recuerdo.titulo);
  close.setAttribute("aria-label","Ocultar recuerdo: "+recuerdo.titulo);
  zoom.setAttribute("aria-label","Ampliar fotografía: "+recuerdo.titulo);
  img.alt=recuerdo.alt||("Fotografía: "+(recuerdo.pie||recuerdo.titulo));
  function initPhoto(){
    if(initialized)return;
    initialized=true;
    placeholder.hidden=false;
    placeholder.querySelector("strong").textContent="Revelando el recuerdo…";
    placeholder.querySelector("small").textContent="Preparando la fotografía.";
    if(!recuerdo.foto){placeholder.querySelector("strong").textContent="Fotografía no disponible";placeholder.querySelector("small").textContent="Este recuerdo todavía no tiene una imagen asignada.";return;}
    img.addEventListener("load",()=>{img.hidden=false;placeholder.hidden=true;zoom.hidden=false;},{once:true});
    img.addEventListener("error",()=>{img.hidden=true;placeholder.hidden=false;zoom.hidden=true;initialized=false;placeholder.querySelector("strong").textContent="No se pudo cargar la fotografía";placeholder.querySelector("small").textContent="Oculta el recuerdo y vuelve a abrirlo para intentar nuevamente.";},{once:true});
    const separator=recuerdo.foto.includes("?")?"&":"?";
    img.src=recuerdo.foto+separator+"v=3.2.0";
  }
  trigger.addEventListener("click",()=>{
    if(busy||!photo.hidden)return;
    busy=true;trigger.disabled=true;card.classList.add("opening");
    celebrate(confetti);
    setTimeout(()=>{
      initPhoto();trigger.setAttribute("aria-expanded","true");trigger.hidden=true;photo.hidden=false;
      photo.classList.add("revealed");card.classList.remove("opening");article.classList.add("is-open");
      article.querySelector(".copy-status").textContent="✓ Recuerdo descubierto";
      opened.add(i);setProgress();busy=false;
      close.focus({preventScroll:true});scheduleScroll();
    },pauseMotion()?0: method==="gift"?680:750);
  });
  close.addEventListener("click",()=>{
    if(busy||photo.hidden)return;
    busy=true;close.disabled=true;card.classList.add("closing");
    setTimeout(()=>{
      card.classList.remove("closing");photo.classList.remove("revealed");photo.hidden=true;
      trigger.hidden=false;trigger.disabled=false;close.disabled=false;
      trigger.setAttribute("aria-expanded","false");
      trigger.querySelector(".gift-cta-text").textContent="Descubrir de nuevo";
      trigger.querySelector(".gift-help").textContent="Revive este recuerdo";
      busy=false;trigger.focus({preventScroll:true});scheduleScroll();
    },pauseMotion()?0:360);
  });
  zoom.addEventListener("click",()=>showPhoto(img,recuerdo.titulo,zoom));
  return article;
}
let photoIndex=0,messageIndex=0;
chapters.forEach((chapter,ci)=>{
  const section=document.createElement("section");
  section.className="chapter";
  section.dataset.chapter=ci+1;
  section.setAttribute("aria-label",chapter.capitulo);
  section.append(makeTransition(),makeChapterBox(chapter));
  chapter.elementos.forEach(item=>{
    section.append(makeTransition());
    section.append(item.tipo==="foto"?makePhoto(item,photoIndex++):makeMessage(item,messageIndex++));
  });
  giftList.append(section);
});
giftList.append(makeTransition());
setProgress();

/* El motor independiente activa las escenas mediante keyframes CSS. */
function scheduleScroll(){
  if(window.NavidadMotion)window.NavidadMotion.schedule();
}
if(window.NavidadMotion)window.NavidadMotion.refresh();

/* Luces de Año Nuevo: partículas suaves, sin destellos rápidos. */
let fireworkTimer=0;
function fireworks(){
  if(pauseMotion())return;
  const container=$("fireworks");container.replaceChildren();clearTimeout(fireworkTimer);
  const colors=["#f7dcaa","#e6bb6e","#ffeccc","#b1dbb5","#de95a1"];
  for(let burst=0;burst<(window.innerWidth<640?4:7);burst++){
    const x=8+Math.random()*84,y=10+Math.random()*60;
    for(let i=0;i<16;i++){
      const p=document.createElement("i"),a=i*Math.PI*2/16;
      const radius=40+Math.random()*(window.innerWidth<640?62:120);
      p.style.setProperty("--x",Math.cos(a)*radius+"px");p.style.setProperty("--y",Math.sin(a)*radius+"px");
      p.style.setProperty("--origin-x",x+"%");p.style.setProperty("--origin-y",y+"%");
      p.style.setProperty("--c",colors[i%colors.length]);p.style.setProperty("--w",3+Math.random()*3+"px");
      p.style.setProperty("--delay",burst*.09+"s");container.append(p);
    }
  }
  fireworkTimer=setTimeout(()=>container.replaceChildren(),2400);
}
$("celebrateYear").addEventListener("click",()=>{
  if(pauseMotion()){$("celebrateYear").textContent="¡Feliz 2027! ✦";return;}
  fireworks();
});
if("IntersectionObserver"in window){
  let played=false;
  const finalObserver=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)&&!played&&!pauseMotion()){played=true;fireworks();}
  },{threshold:.25});
  finalObserver.observe(document.querySelector(".finale"));
}

/* Nieve + brillo continuo. Cap de partículas y resolución en móviles. */
const canvas=$("snow");
let ctx=null;
try{ctx=canvas && canvas.getContext("2d");}catch(err){/* Nieve CSS de respaldo. */}
let flakes=[],w=0,h=0,snowFrame=0,previous=0;
function resizeSnow(){
  if(!ctx)return;
  w=window.innerWidth;h=window.innerHeight;
  const dpr=Math.min(window.devicePixelRatio||1,1.6);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  flakes=Array.from({length:w<640?36:72},(_,i)=>({
    x:Math.random()*w,y:Math.random()*h,r:.7+Math.random()*1.75,
    v:14+Math.random()*32,sway:Math.random()*Math.PI*2,opacity:.2+Math.random()*.65,gold:i%7===0
  }));
}
function snow(now){
  if(!ctx||pauseMotion()||document.hidden){snowFrame=0;return;}
  const dt=previous?Math.min(.05,(now-previous)/1000):.016;previous=now;
  ctx.clearRect(0,0,w,h);
  flakes.forEach(p=>{
    p.y+=p.v*dt;p.x+=Math.sin(p.sway+now/1700)*14*dt;
    if(p.y>h+5){p.y=-6;p.x=Math.random()*w;}
    if(p.x>w+6)p.x=-6;if(p.x< -6)p.x=w+6;
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=(p.gold?"rgba(231,190,113,":"rgba(255,249,231,")+p.opacity+")";ctx.fill();
  });
  snowFrame=requestAnimationFrame(snow);
}
function syncSnow(){
  if(!ctx)return;
  if(snowFrame)cancelAnimationFrame(snowFrame);
  snowFrame=0;previous=0;ctx.clearRect(0,0,w,h);
  if(!pauseMotion()&&!document.hidden)snowFrame=requestAnimationFrame(snow);
}
function syncMotion(){
  if(pauseMotion()){
    $("fireworks").replaceChildren();
    document.querySelectorAll(".confetti").forEach(c=>c.replaceChildren());
  }
  syncSnow();scheduleScroll();
}
document.addEventListener("navidad:motionchange",syncMotion);
window.addEventListener("resize",resizeSnow,{passive:true});
document.addEventListener("visibilitychange",syncSnow);
resizeSnow();syncMotion();
