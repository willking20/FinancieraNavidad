/* Navidad Motion 3.1.0 — motor local de animaciones, sin CDN.
   El navegador ejecuta los keyframes CSS; JS solo decide entrada y salida.
   No depende de app.js, canvas ni de IntersectionObserver. */
(function () {
  "use strict";
  var root = document.documentElement;
  var media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : {matches:false};
  var mode = "auto";
  var registry = new Map();
  var scheduled = false, ready = false, lastScroll = 0, direction = "up";
  var intersection = null;
  var resize = null;
  var stateClasses = ["fx-pending","fx-enter","fx-exit-up","fx-exit-down","fx-steady"];
  function active() { return mode === "on" || (mode === "auto" && !media.matches); }
  function setClass(shell, name) {
    stateClasses.forEach(function (cls) { if(cls !== name) shell.classList.remove(cls); });
    if(name) shell.classList.add(name);
  }
  function notify() {
    var paused = !active();
    root.classList.toggle("motion-paused", paused);
    root.classList.toggle("motion-force", mode === "on");
    var toggle = document.getElementById("motionToggle");
    var label = document.getElementById("motionLabel");
    if(toggle) {
      toggle.disabled = false; // jamás bloquear la reactivación por preferencia del sistema
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.title = paused && media.matches ? "Activar animaciones voluntariamente; el dispositivo prefiere movimiento reducido" : paused ? "Activar animaciones" : "Pausar animaciones";
      var icon = toggle.querySelector(".motion-toggle-icon");
      if(icon) icon.textContent = paused ? "▶" : "Ⅱ";
    }
    if(label) label.textContent = paused ? "Activar animaciones" : "Pausar animaciones";
    document.dispatchEvent(new CustomEvent("navidad:motionchange", {detail:{
      active:active(), mode:mode, systemReduced:!!media.matches
    }}));
  }
  function register(shell) {
    if(registry.has(shell) || !shell.firstElementChild)return;
    registry.set(shell,{inside:false,initial:true});
    if(intersection) intersection.observe(shell);
    if(resize) resize.observe(shell);
    shell.addEventListener("focusin",function(event){
      // Estar enfocado con un click no desactiva las transiciones de scroll.
      if(active() && event.target.matches && event.target.matches(":focus-visible")){
        var state = registry.get(shell);
        if(state && !state.inside){state.inside = true;state.initial=false;setClass(shell,"fx-enter");}
      }
    });
    shell.firstElementChild.addEventListener("animationend",function(event){
      if(event.target===shell.firstElementChild && event.animationName==="navidad-enter"){
        var state=registry.get(shell);
        if(state && state.inside)setClass(shell,"fx-steady");
      }
    });
  }
  function update() {
    scheduled=false;
    try {
      var vh = Math.max(window.innerHeight || root.clientHeight,1);
      var scroll = window.pageYOffset || root.scrollTop || 0;
      var maximum = Math.max(0, root.scrollHeight-vh);
      var bar=document.getElementById("scrollBar");
      if(bar) bar.style.transform="scaleX("+(maximum ? Math.max(0,Math.min(1,scroll/maximum)) : 0)+")";
      if(scroll > lastScroll+1) direction="up";
      if(scroll < lastScroll-1) direction="down";
      lastScroll=scroll;
      if(!active())return;
      var records=[];
      registry.forEach(function(state,shell){
        if(shell.isConnected===false){registry.delete(shell);if(intersection)intersection.unobserve(shell);if(resize)resize.unobserve(shell);return;}
        records.push([shell,state,shell.getBoundingClientRect()]);
      });
      // Primero leemos todos los rectángulos. Después cambiamos clases:
      // evita recalcular layout por cada escena.
      records.forEach(function(record){
        var shell=record[0],state=record[1],rect=record[2];
        if(rect.height<1)return;
        var visible=Math.max(0,Math.min(rect.bottom,vh)-Math.max(rect.top,0));
        var entry=Math.min(136,Math.max(12,rect.height*.34),vh*.19);
        var exit=Math.min(94,Math.max(7,rect.height*.24),vh*.14);
        if(!state.inside && visible>=entry){
          state.inside=true;state.initial=false;setClass(shell,"fx-enter");
        } else if(state.inside && visible<exit){
          state.inside=false;state.initial=false;
          // Dispare mientras aún es parcialmente visible, no cuando ya desapareció.
          setClass(shell,direction==="down"?"fx-exit-down":"fx-exit-up");
        } else if(state.initial){
          state.initial=false;setClass(shell,"fx-pending");
        }
      });
      root.style.setProperty("--hero-parallax",Math.min(Math.max(0,scroll)*.16,vh*.15)+"px");
    } catch(err) {
      // Nunca ocultar contenido si hay un error de animación.
      registry.forEach(function(_,shell){setClass(shell,"");});
      root.classList.remove("fx-ready");
      if(window.console)console.warn("Navidad Motion: se mantienen visibles las escenas.",err);
    }
  }
  function schedule() {
    if(scheduled)return;
    scheduled=true;
    // Fallback robusto: también funciona si un observador no está disponible.
    window.setTimeout(update,24);
  }
  function refresh() {
    document.querySelectorAll(".motion-shell").forEach(register);
    root.classList.add("fx-ready");
    update();
  }
  function replay() {
    registry.forEach(function(state,shell){
      state.inside=false;state.initial=true;
      setClass(shell,"");
    });
    // Separar el retiro de clases del nuevo keyframe garantiza que se reinicie.
    void root.offsetWidth;
    update();
  }
  function setMode(next) {
    if(next!=="auto" && next!=="on" && next!=="off")return;
    mode=next;
    notify();
    if(active())replay();
    else registry.forEach(function(state,shell){state.inside=false;state.initial=true;setClass(shell,"");});
  }
  function init() {
    if(ready)return;ready=true;
    var toggle=document.getElementById("motionToggle");
    if(toggle)toggle.addEventListener("click",function(){setMode(active()?"off":"on");});
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    window.addEventListener("orientationchange",schedule);
    window.addEventListener("load",schedule);
    if(typeof window.IntersectionObserver==="function"){
      try {intersection=new window.IntersectionObserver(schedule,{threshold:[0,.1,.24,.34,.6,1]});}
      catch(err){intersection=null;}
    }
    if(typeof window.ResizeObserver==="function"){
      try {resize=new window.ResizeObserver(schedule);}
      catch(err){resize=null;}
    }
    if(media.addEventListener)media.addEventListener("change",function(){if(mode==="auto")setMode("auto");else notify();});
    else if(media.addListener)media.addListener(function(){if(mode==="auto")setMode("auto");else notify();});
    window.addEventListener("pageshow",function(){refresh();});
    notify();refresh();
  }
  window.NavidadMotion={
    version:"3.1.0",active:active,systemReduced:function(){return !!media.matches;},
    mode:function(){return mode;},setMode:setMode,refresh:refresh,replay:replay,
    schedule:schedule,update:update
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
