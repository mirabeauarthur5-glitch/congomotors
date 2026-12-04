/* CongoMotors — couche de mouvement commune : défilement fluide, préchargeur, transitions de page,
   curseur, boutons magnétiques, inclinaison 3D des cartes. Tout est désactivé si l'utilisateur
   préfère réduire les animations. */
(function(){
  var CM=window.CM, reduce=CM.reduce, d=document, root=d.documentElement;
  var fine=window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var queue=[], ready=false;
  CM.onReady=function(fn){ready?fn():queue.push(fn)};
  function go(){if(ready)return;ready=true;queue.splice(0).forEach(function(f){f()})}

  /* Transition de page : rideau sombre */
  var pt=d.createElement("div");pt.className="pt";pt.setAttribute("aria-hidden","true");
  pt.innerHTML='<img src="assets/congomotors-logo-reference.jpg" alt="" width="64" height="64">';
  var arrived=root.classList.contains("pt-in");try{sessionStorage.removeItem("cm-pt")}catch(e){}
  if(arrived&&!reduce&&window.gsap)pt.classList.add("cover");
  d.body.appendChild(pt);

  root.classList.remove("pt-in");
  if(reduce||!window.gsap){go();return}
  gsap.registerPlugin(ScrollTrigger);
  /* Mobile : ne pas tout recalculer quand la barre d'adresse apparaît/disparaît (cause de sauts) */
  ScrollTrigger.config({ignoreMobileResize:true});
  /* Vidéos : lecture seulement quand elles sont visibles (moins de travail pour le processeur) */
  if("IntersectionObserver" in window){
    var vio=new IntersectionObserver(function(en){en.forEach(function(e){var v=e.target;
      if(e.isIntersecting){if(!v.dataset.userPaused&&v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})}}else if(!v.paused)v.pause()})},{threshold:.05});
    d.querySelectorAll("video[autoplay]").forEach(function(v){vio.observe(v)});
  }

  /* Défilement fluide (Lenis) synchronisé avec ScrollTrigger */
  if(window.Lenis){
    var lenis=new Lenis({lerp:.1,smoothWheel:true,syncTouch:false});
    CM.lenis=lenis;
    lenis.on("scroll",ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
    var obs=new MutationObserver(function(){lenis[d.body.classList.contains("menu-open")?"stop":"start"]()});
    obs.observe(d.body,{attributes:true,attributeFilter:["class"]});
    d.addEventListener("click",function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute("href").length<2)return;var t=d.querySelector(a.getAttribute("href"));if(t){e.preventDefault();lenis.scrollTo(t,{offset:-80})}});
  }

  /* En-tête : se cache en descendant, revient en remontant */
  var hdr=d.getElementById("hdr"),lastY=0;
  window.addEventListener("scroll",function(){var y=window.scrollY;if(hdr&&!d.body.classList.contains("menu-open"))hdr.classList.toggle("hide",y>lastY&&y>400);lastY=y},{passive:true});

  /* Arrivée : rideau qui se lève, ou préchargeur à la première visite de l'accueil */
  var home=!!d.getElementById("hero"), seen=false;
  try{seen=sessionStorage.getItem("cm-loaded")==="1";sessionStorage.setItem("cm-loaded","1")}catch(e){}
  if(arrived){
    gsap.to(pt,{yPercent:-100,duration:.9,ease:"power4.inOut",delay:.05,onStart:go,onComplete:function(){pt.classList.remove("cover");gsap.set(pt,{yPercent:100})}});
  }else if(home&&!seen){
    /* Préchargeur : le nom monte lettre par lettre, compteur, puis double rideau (ivoire puis noir) */
    var L=d.createElement("div");L.className="loader";L.setAttribute("aria-hidden","true");
    var word="CongoMotors".split("").map(function(ch,i){return '<span'+(i>=5?' class="g"':'')+'>'+ch+'</span>'}).join("");
    L.innerHTML='<div class="lp lp2"></div><div class="lp lp1"></div><div class="loader-in"><div><div class="wm">'+word+'</div><div class="tg"><span>Votre rêve, notre mission</span></div></div></div>'+
      '<div class="foot"><span>Pointe-Noire · Brazzaville</span><span class="ct">00</span></div><span class="bar"></span>';
    d.body.appendChild(L);
    if(CM.lenis)CM.lenis.stop();
    var c={v:0},ct=L.querySelector(".ct"),chars=L.querySelectorAll(".wm span");
    gsap.timeline({defaults:{ease:"expo.out"}})
      .from(chars,{yPercent:115,rotate:8,duration:1.1,stagger:.045})
      .from(L.querySelector(".tg span"),{yPercent:120,duration:.9},.35)
      .from(L.querySelector(".foot"),{opacity:0,y:10,duration:.8},.2)
      .to(c,{v:100,duration:1.6,ease:"power2.inOut",onUpdate:function(){ct.textContent=String(Math.round(c.v)).padStart(2,"0")}},.1)
      .to(L.querySelector(".bar"),{scaleX:1,duration:1.6,ease:"power2.inOut"},.1)
      .to(chars,{yPercent:-115,duration:.7,stagger:.025,ease:"power3.in"},"+=.15")
      .to([L.querySelector(".tg span"),L.querySelector(".foot"),L.querySelector(".bar")],{opacity:0,duration:.4},"<")
      .to(L.querySelector(".lp1"),{yPercent:-100,duration:.9,ease:"power4.inOut"},"-=.2")
      .to(L.querySelector(".lp2"),{yPercent:-100,duration:.9,ease:"power4.inOut",onStart:function(){setTimeout(go,150)},onComplete:function(){L.remove();if(CM.lenis)CM.lenis.start()}},"-=.72");
  }else go();

  /* Liens internes : rideau qui descend avant de changer de page */
  d.addEventListener("click",function(e){
    var a=e.target.closest("a[href]");if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
    var h=a.getAttribute("href");if(a.target==="_blank"||!/^[\w-]+\.html(\?.*)?$/.test(h))return;
    e.preventDefault();
    try{sessionStorage.setItem("cm-pt","1")}catch(err){}
    gsap.fromTo(pt,{yPercent:100},{yPercent:0,duration:.6,ease:"power4.inOut",onComplete:function(){location.href=h}});
    setTimeout(function(){location.href=h},1200);
  });
  window.addEventListener("pageshow",function(e){if(e.persisted)gsap.set(pt,{yPercent:100})});

  /* Apparitions au défilement (pages internes) : titres en masque, éléments en cascade, images zoomées */
  if(!home)CM.onReady(function(){setTimeout(appear,0)});
  function appear(){
    d.querySelectorAll("main .sec h2, main .vd h2, main .two h2").forEach(function(h){
      if(h.querySelector(".mask,.rv-ln"))return;
      h.innerHTML=h.innerHTML.trim().split(/\s+/).map(function(w){return '<span class="rv-ln" style="display:inline-block;margin-right:.24em"><span>'+w+'</span></span>'}).join("");
      gsap.from(h.querySelectorAll(".rv-ln>span"),{yPercent:115,duration:1.1,stagger:.06,ease:"power4.out",scrollTrigger:{trigger:h,start:"top 88%",once:true}});
    });
    var items=[].filter.call(d.querySelectorAll("main .grid>*, main .list-plain li, main .steps li, main .notice:not(.pagehead .notice), main form .field, main .spec tr, main .vd-info>*, main .empty:not([hidden])"),function(e){return !e.closest("[data-rv]")&&!e.closest(".pagehead")});
    if(items.length){gsap.set(items,{y:36,opacity:0});
      ScrollTrigger.batch(items,{start:"top 92%",once:true,onEnter:function(b){gsap.to(b,{y:0,opacity:1,duration:.9,stagger:.07,ease:"power3.out",overwrite:true,clearProps:"transform"})}});}
    d.querySelectorAll("main .gal-main img, main .vmedia img").forEach(function(img){
      gsap.from(img,{scale:1.18,duration:1.6,ease:"expo.out",scrollTrigger:{trigger:img,start:"top 92%",once:true}})});
    ScrollTrigger.refresh();
  }

  /* Titres des pages internes : lettres qui montent */
  CM.onReady(function(){
    d.querySelectorAll(".pagehead h1").forEach(function(h){
      var words=h.textContent.trim().split(/\s+/);
      h.innerHTML=words.map(function(w){return '<span class="ln" style="display:inline-block;margin-right:.22em"><span>'+CM.esc(w)+'</span></span>'}).join("");
      gsap.from(h.querySelectorAll(".ln>span"),{yPercent:110,duration:1.1,stagger:.08,ease:"power4.out"});
    });
    gsap.from(".pagehead .eyebrow,.pagehead p,.pagehead .notice",{y:20,opacity:0,duration:.8,stagger:.08,delay:.3,ease:"power3.out"});
  });

  if(!fine)return;
  /* Curseur personnalisé */
  root.classList.add("has-cursor");
  var dot=d.createElement("div"),ring=d.createElement("div");dot.className="cur";ring.className="cur-ring";ring.innerHTML="<span>Voir</span>";
  d.body.append(dot,ring);gsap.set([dot,ring],{opacity:0});var moved=false;
  var xd=gsap.quickTo(dot,"x",{duration:.08}),yd=gsap.quickTo(dot,"y",{duration:.08}),xr=gsap.quickTo(ring,"x",{duration:.45,ease:"power3"}),yr=gsap.quickTo(ring,"y",{duration:.45,ease:"power3"});
  window.addEventListener("mousemove",function(e){if(!moved){moved=true;gsap.set([dot,ring],{x:e.clientX,y:e.clientY});gsap.to([dot,ring],{opacity:1,duration:.3})}xd(e.clientX);yd(e.clientY);xr(e.clientX);yr(e.clientY)});
  d.addEventListener("mouseover",function(e){
    var card=e.target.closest(".vmedia,.gal-main"), act=e.target.closest("a,button,input,select,textarea,label,.chip");
    ring.classList.toggle("view",!!card&&!e.target.closest(".vfoot"));
    ring.classList.toggle("hov",!card&&!!act);
  });
  d.addEventListener("mouseleave",function(){gsap.to([dot,ring],{opacity:0,duration:.2})});
  d.addEventListener("mouseenter",function(){gsap.to([dot,ring],{opacity:1,duration:.2})});

  /* Boutons magnétiques */
  function magnet(el){
    var xt=gsap.quickTo(el,"x",{duration:.6,ease:"elastic.out(1,.4)"}),yt=gsap.quickTo(el,"y",{duration:.6,ease:"elastic.out(1,.4)"});
    el.addEventListener("mousemove",function(e){var r=el.getBoundingClientRect();xt((e.clientX-r.left-r.width/2)*.3);yt((e.clientY-r.top-r.height/2)*.4)});
    el.addEventListener("mouseleave",function(){xt(0);yt(0)});
  }
  d.querySelectorAll("[data-magnetic],.wa-float,.hdr-cta .btn").forEach(magnet);

  /* Cartes : inclinaison 3D + reflet qui suit la souris (délégué, marche pour les cartes ajoutées) */
  var cur=null;
  d.addEventListener("mousemove",function(e){
    var c=e.target.closest(".vcard");
    if(cur&&cur!==c){gsap.to(cur,{rotateX:0,rotateY:0,duration:.8,ease:"power3.out"});cur=null}
    if(!c)return;
    if(!c.querySelector(".shine")){var s=d.createElement("span");s.className="shine";c.appendChild(s)}
    cur=c;var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    c.style.setProperty("--sx",px*100+"%");c.style.setProperty("--sy",py*100+"%");
    gsap.to(c,{rotateY:(px-.5)*8,rotateX:(.5-py)*8,transformPerspective:900,duration:.5,ease:"power2.out"});
  });
  /* Services : le disque sombre part du point d'entrée de la souris */
  d.addEventListener("mouseover",function(e){var s=e.target.closest(".svc");if(!s||s.contains(e.relatedTarget))return;var r=s.getBoundingClientRect();s.style.setProperty("--mx",(e.clientX-r.left)+"px");s.style.setProperty("--my",(e.clientY-r.top)+"px")});
})();
