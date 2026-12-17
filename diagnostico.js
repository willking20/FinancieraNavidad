(function(){
  "use strict";
  var $=function(id){return document.getElementById(id);};
  var root=document.documentElement,orb=$("testOrb");
  var engine=window.NavidadMotion;
  var started=false,completed=false,timer=0,entries=0,exits=0;
  $("jsStatus").textContent="OK · JavaScript ejecutándose";
  function status(){
    var css=getComputedStyle(root).getPropertyValue("--navidad-fx-version").trim();
    $("cssStatus").textContent=css==="3.1.0"?"OK · animaciones.css 3.1.0":"ERROR · animaciones.css no está cargado o es una versión anterior";
    $("engineStatus").textContent=engine?"OK · Navidad Motion "+engine.version:"ERROR · animaciones.js no está cargado";
    $("systemStatus").textContent=engine && engine.systemReduced()?"Reducir movimiento activado":"Sin reducción de movimiento detectada";
    $("modeStatus").textContent=engine && engine.active()?"Animaciones activas ("+engine.mode()+")":"Animaciones pausadas";
  }
  function run(force){
    clearTimeout(timer);started=false;completed=false;
    orb.classList.remove("fx-test-run");
    if(force && engine)engine.setMode("on");
    status();
    if(!engine){$("animationStatus").textContent="ERROR · falta animaciones.js";return;}
    if(!engine.active()){
      $("animationStatus").textContent="Pausada por la preferencia de movimiento. Puedes activar la prueba manualmente.";return;
    }
    void orb.offsetWidth;
    orb.classList.add("fx-test-run");
    $("animationStatus").textContent="Esperando animationstart…";
    timer=setTimeout(function(){
      if(!completed){
        $("animationStatus").textContent=started?"La animación se inició pero no se completó; vuelve a probar con la pestaña visible.":"No se recibió animationstart. Revisa la carga de CSS o extensiones que bloqueen animaciones.";
      }
    },2600);
  }
  orb.addEventListener("animationstart",function(e){
    if(e.animationName!=="navidad-test")return;
    started=true;$("animationStatus").textContent="OK · animationstart recibido";
  });
  orb.addEventListener("animationend",function(e){
    if(e.animationName!=="navidad-test")return;
    completed=true;clearTimeout(timer);
    $("animationStatus").textContent="OK · animationstart y animationend recibidos";
  });
  document.addEventListener("animationstart",function(e){
    if(e.animationName==="navidad-enter")entries++;
    else if(e.animationName==="navidad-exit-up"||e.animationName==="navidad-exit-down")exits++;
    else return;
    $("scrollStatus").textContent="Entradas: "+entries+" · Salidas: "+exits;
  });
  document.addEventListener("navidad:motionchange",status);
  $("runTest").addEventListener("click",function(){run(true);});
  $("autoMode").addEventListener("click",function(){if(engine)engine.setMode("auto");run(false);});
  // Esperar a que la página esté visible y que el primer frame se pueda pintar.
  window.addEventListener("load",function(){setTimeout(function(){run(false);},150);});
  status();
})();
