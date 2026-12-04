(function(){
  var CM=window.CM, d=document;
  var pick=["toyota-land-cruiser-300","mercedes-benz-classe-g","land-rover-range-rover","nissan-patrol","toyota-land-cruiser-prado","toyota-hilux","bmw-x5","lexus-lx-600"];
  var all=CM.store.all(), list=pick.map(function(id){return all.find(function(v){return v.id===id})}).filter(Boolean);
  if(list.length<8) list=all.slice(0,8);
  d.getElementById("featured").innerHTML=list.map(CM.card).join("")+
    '<a class="hs-end" href="showroom.html"><span class="eyebrow" style="color:var(--gold)">Catalogue</span><h3>Voir tous les véhicules</h3><span class="more" style="font:700 12px Manrope;letter-spacing:.14em;text-transform:uppercase">Entrer dans le showroom →</span></a>';
  var wa=d.getElementById("homeWa");wa.href=CM.waLink("Bonjour CongoMotors, je souhaite des informations.");wa.innerHTML=CM.WA+"WhatsApp";

  /* Bandeau défilant des marques du catalogue */
  var brands=Array.from(new Set(all.map(function(v){return v.brand})));
  var grp='<div class="grp">'+brands.map(function(b,i){return '<span'+(i%2?' class="o"':'')+'>'+CM.esc(b)+'</span><i></i>'}).join("")+'</div>';
  var mq=d.getElementById("marquee");mq.innerHTML=grp+grp;

  /* Vidéo 360° : lecture muette, contrôle, repli élégant */
  var hero=d.getElementById("hero"), vid=d.getElementById("heroVideo"), tog=d.getElementById("heroToggle");
  function fallback(){hero.classList.add("no-video");tog.hidden=true}
  var srcs=vid.querySelectorAll("source"), failed=0;
  srcs.forEach(function(s){s.addEventListener("error",function(){if(++failed>=srcs.length)fallback()})});
  vid.addEventListener("error",fallback);
  vid.addEventListener("loadeddata",function(){tog.hidden=false;
    if(!CM.reduce){var p=vid.play();if(p&&p.catch)p.catch(function(){tog.textContent="Lecture";tog.setAttribute("aria-label","Lancer la vidéo")})}
    else{tog.textContent="Lecture";tog.setAttribute("aria-label","Lancer la vidéo")}});
  setTimeout(function(){if(vid.readyState===0&&vid.networkState===3)fallback()},1200);
  tog.addEventListener("click",function(){if(vid.paused){delete vid.dataset.userPaused;vid.play();tog.textContent="Pause";tog.setAttribute("aria-label","Mettre la vidéo en pause")}else{vid.dataset.userPaused="1";vid.pause();tog.textContent="Lecture";tog.setAttribute("aria-label","Lancer la vidéo")}});

  /* Manifeste : découpage en mots (allumés au défilement) */
  var man=d.getElementById("manif");
  man.innerHTML=man.textContent.trim().split(/\s+/).map(function(w){return '<span class="w">'+CM.esc(w)+'</span>'}).join(" ");

  var host=d.getElementById("hostVideo");if(host&&CM.reduce){host.removeAttribute("autoplay");host.pause()}
  if(!window.gsap||CM.reduce){CM.reveal();return}
  gsap.registerPlugin(ScrollTrigger);
  var mm=gsap.matchMedia();

  /* État initial caché tant que le préchargeur tourne */
  gsap.set(".hero h1 .ln>span",{yPercent:115,rotate:3});
  gsap.set("[data-hero]",{y:24,opacity:0});
  gsap.set(".hero-media",{clipPath:"inset(100% "+gut()+"px 0% "+gut()+"px round 28px)"});
  gsap.set(".hero-media video,.hero-fallback",{scale:1.35});
  gsap.set("#hdr",{yPercent:-100,opacity:0});

  CM.onReady(function(){
    var tl=gsap.timeline({defaults:{ease:"expo.out"}});
    tl.to("#hdr",{yPercent:0,opacity:1,duration:1.1,clearProps:"transform,opacity"},0)
      .to(".hero h1 .ln>span",{yPercent:0,rotate:0,duration:1.4,stagger:.1},.05)
      .to("[data-hero]",{y:0,opacity:1,duration:1.1,stagger:.08},.35)
      /* la vidéo monte du bas et se « dézoome » */
      .to(".hero-media",{clipPath:"inset(0% "+gut()+"px 0% "+gut()+"px round 28px)",duration:1.6,ease:"expo.inOut",clearProps:"clipPath"},.25)
      .to(".hero-media video,.hero-fallback",{scale:1,duration:2.2,ease:"expo.out",clearProps:"transform"},.55)
      .from(".hero-badge",{scale:0,rotate:-120,opacity:0,duration:1.2,ease:"back.out(1.6)"},1.2)
      .from(".hero-ctrl,.hero-note",{opacity:0,y:10,duration:.6},1.4)
      .from(".marquee",{opacity:0,y:20,duration:.9,ease:"power3.out"},1.1)
      .add(scrollFx);
  });
  function gut(){return parseFloat(getComputedStyle(d.querySelector(".wrap")).paddingLeft)||24}

  function scrollFx(){
    /* Le cadre du hero s'ouvre en plein écran au défilement (souris uniquement : trop lourd sur téléphone) */
    var touch=matchMedia("(hover:none),(pointer:coarse)").matches;
    if(!touch)gsap.fromTo(".hero-media",{clipPath:function(){return "inset(0% "+gut()+"px 0% "+gut()+"px round 28px)"}},{clipPath:"inset(0% 0px 0% 0px round 0px)",ease:"none",
      scrollTrigger:{trigger:".hero-stage",start:"top 85%",end:"top top",scrub:true,invalidateOnRefresh:true}});
    if(!touch)gsap.to(".hero-fallback img",{scale:1.25,ease:"none",scrollTrigger:{trigger:".hero-stage",start:"top bottom",end:"bottom top",scrub:true}});
    gsap.to(".hero-fallback .big",{xPercent:-12,ease:"none",scrollTrigger:{trigger:".hero-stage",start:"top bottom",end:"bottom top",scrub:true}});
    gsap.to(".hero-top",{yPercent:-20,opacity:.3,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"40% top",scrub:true}});

    /* Bandeau : défilement continu, accéléré par la vitesse de scroll */
    var loop=gsap.to(mq,{xPercent:-50,ease:"none",duration:26,repeat:-1});
    ScrollTrigger.create({trigger:".marquee",start:"top bottom",end:"bottom top",onUpdate:function(s){
      var v=s.getVelocity()/300;gsap.to(loop,{timeScale:v<0?Math.min(-1,v):Math.max(1,v),duration:.2,overwrite:true,
        onComplete:function(){gsap.to(loop,{timeScale:v<0?-1:1,duration:1})}})}});

    /* Manifeste : chaque mot s'allume */
    gsap.to("#manif .w",{opacity:1,stagger:.06,ease:"none",scrollTrigger:{trigger:"#manif",start:"top 80%",end:"bottom 45%",scrub:true}});

    /* Compteurs */
    d.querySelectorAll("[data-count]").forEach(function(el){var n=+el.dataset.count,o={v:0};
      gsap.to(o,{v:n,duration:1.6,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%",once:true},onUpdate:function(){el.textContent=Math.round(o.v)}})});
    gsap.from(".stat",{y:40,opacity:0,duration:1,stagger:.1,ease:"power3.out",scrollTrigger:{trigger:".stats",start:"top 88%",once:true}});

    /* Titres de section en masque */
    gsap.utils.toArray(".sec .mask>span").forEach(function(el){
      gsap.from(el,{yPercent:110,duration:1.1,ease:"power4.out",scrollTrigger:{trigger:el,start:"top 90%",once:true}})});
    gsap.from(".manif-side>*",{y:30,opacity:0,stagger:.1,duration:.9,ease:"power3.out",scrollTrigger:{trigger:".manif-side",start:"top 85%",once:true}});

    /* Services : cartes qui montent avec rotation légère */
    gsap.from(".svc",{y:80,rotate:2,opacity:0,duration:1.1,stagger:.12,ease:"power3.out",scrollTrigger:{trigger:".services",start:"top 82%",once:true}});

    /* Sélection : galerie horizontale épinglée sur grand écran */
    var track=d.getElementById("featured"), bar=d.getElementById("hsBar");
    mm.add("(min-width:1025px)",function(){
      var dist=function(){return Math.max(0,track.scrollWidth-window.innerWidth)};
      gsap.to(track,{x:function(){return -dist()},ease:"none",scrollTrigger:{trigger:"#hs",start:"center center",end:function(){return "+="+dist()},pin:"#selection",pinSpacing:true,scrub:.8,invalidateOnRefresh:true,
        onUpdate:function(s){gsap.set(bar,{scaleX:s.progress})}}});
      gsap.from("#featured>*",{y:120,opacity:0,duration:1.1,stagger:.08,ease:"power3.out",scrollTrigger:{trigger:"#hs",start:"top 85%",once:true}});
    });
    mm.add("(max-width:1024px)",function(){
      gsap.from("#featured>*",{x:60,opacity:0,duration:.9,stagger:.08,ease:"power3.out",scrollTrigger:{trigger:"#hs",start:"top 88%",once:true}});
    });

    /* Étapes : trait doré qui se remplit */
    gsap.utils.toArray(".pstep").forEach(function(p,i){
      gsap.fromTo(p,{"--p":0},{"--p":1,ease:"none",scrollTrigger:{trigger:p,start:"top 85%",end:"top 50%",scrub:true}});
      gsap.from(p.children,{y:40,opacity:0,stagger:.08,duration:1,ease:"power3.out",scrollTrigger:{trigger:p,start:"top 85%",once:true}});
    });

    /* CTA : léger zoom d'entrée */
    gsap.from(".cta",{scale:.92,borderRadius:80,duration:1.4,ease:"expo.out",scrollTrigger:{trigger:".cta",start:"top 85%",once:true}});
    CM.reveal();
    ScrollTrigger.refresh();
  }
})();
