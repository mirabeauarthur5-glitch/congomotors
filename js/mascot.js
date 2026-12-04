/* CongoMotors — Clédor, la clé de voiture concierge (mascotte originale, SVG + GSAP).
   Widget flottant près de WhatsApp + versions grand format (data-mascot). Statique si mouvement réduit. */
(function(){
  var CM=window.CM, d=document, reduce=CM.reduce;
  var n=0;
  function eye(k,cx){
    return '<g class="mk-eye"><clipPath id="'+k+'"><ellipse cx="'+cx+'" cy="58" rx="7" ry="8.5"/></clipPath><ellipse class="mk-white" cx="'+cx+'" cy="58" rx="7" ry="8.5"/>'+
      '<g clip-path="url(#'+k+')"><g class="mk-pupil"><circle class="mk-iris" cx="'+cx+'" cy="59" r="4.6"/><circle class="mk-dot" cx="'+cx+'" cy="59" r="2.2"/><circle class="mk-glint" cx="'+(cx+1.6)+'" cy="57.2" r="1"/></g>'+
      '<rect class="mk-lid" x="'+(cx-9)+'" y="49" width="18" height="19"/></g></g>';
  }
  CM.mascotSVG=function(){
    var k="mk"+(n++);
    return '<svg class="mk" viewBox="0 0 140 150" aria-hidden="true" focusable="false">'+
      '<g class="mk-all">'+
      /* anneau porte-clés doré */
      '<g class="mk-keyring"><circle class="mk-ring" cx="70" cy="16" r="11"/><path class="mk-link" d="M70 27 L70 34"/></g>'+
      /* lame de clé crantée */
      '<path class="mk-blade" d="M61 94 L61 132 L70 141 L79 132 L79 126 L72 126 L72 120 L79 120 L79 112 L72 112 L72 106 L79 106 L79 94 Z"/>'+
      '<path class="mk-groove" d="M66 100 L66 130"/>'+
      /* bras */
      '<g class="mk-armL"><path class="mk-arm" d="M37 70 C26 74 20 82 20 92"/><circle class="mk-hand" cx="20" cy="94" r="5"/></g>'+
      '<g class="mk-armR"><path class="mk-arm" d="M103 70 C114 74 120 82 120 92"/><circle class="mk-hand" cx="120" cy="94" r="5"/></g>'+
      /* boîtier de la télécommande = corps */
      '<rect class="mk-body" x="34" y="32" width="72" height="66" rx="26"/>'+
      '<path class="mk-shine" d="M44 46 C46 40 50 38 55 37"/>'+
      /* sourcils, yeux */
      '<path class="mk-brow" d="M48 45 Q55 41 62 44"/><path class="mk-brow" d="M78 44 Q85 41 92 45"/>'+
      eye(k+"a",55)+eye(k+"b",85)+
      /* sourire, joues, bouton */
      '<path class="mk-smile" d="M61 75 Q70 83 79 75"/>'+
      '<circle class="mk-cheek" cx="45" cy="74" r="4.5"/><circle class="mk-cheek" cx="95" cy="74" r="4.5"/>'+
      '<circle class="mk-btn" cx="70" cy="89" r="3.2"/>'+
      '</g></svg>';
  };

  /* Animation d'une instance */
  function rig(root){
    var q=function(s){return root.querySelectorAll(s)};
    var api={wave:function(){},look:function(){}};
    if(reduce||!window.gsap)return api;
    gsap.set(q(".mk-lid"),{scaleY:0,transformOrigin:"50% 0%"});
    var armL=q(".mk-armL")[0],armR=q(".mk-armR")[0],ring=q(".mk-keyring")[0],all=q(".mk-all")[0];
    /* respiration, bras qui se balancent, anneau qui oscille */
    var idle=gsap.timeline({repeat:-1,yoyo:true,defaults:{ease:"sine.inOut",duration:1.6}})
      .to(all,{y:-3,svgOrigin:"70 140"},0)
      .to(armL,{rotation:8,svgOrigin:"37 70"},0)
      .to(armR,{rotation:-8,svgOrigin:"103 70"},0)
      .to(ring,{rotation:10,svgOrigin:"70 34"},0);
    /* clignement naturel, parfois double */
    var lids=q(".mk-lid"),blinkCall;
    function blink(){
      gsap.timeline().to(lids,{scaleY:1,duration:.07}).to(lids,{scaleY:0,duration:.12}).add(function(){if(Math.random()<.2)blink()});
      blinkCall=gsap.delayedCall(gsap.utils.random(2.5,6),blink);
    }
    blinkCall=gsap.delayedCall(gsap.utils.random(1,3),blink);
    /* regard qui suit la souris (pupilles bornées) */
    var pups=[].map.call(q(".mk-pupil"),function(p){return{x:gsap.quickTo(p,"x",{duration:.35,ease:"power3"}),y:gsap.quickTo(p,"y",{duration:.35,ease:"power3"})}});
    api.look=function(cx,cy){var r=root.getBoundingClientRect();if(!r.width)return;
      var dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height*.38),a=Math.atan2(dy,dx),m=Math.min(2.6,Math.hypot(dx,dy)/60);
      pups.forEach(function(p){p.x(Math.cos(a)*m);p.y(Math.sin(a)*m)})};
    /* salut : bras levé qui fait coucou, petit saut, clin d'œil, anneau qui tourne */
    var waving=false;
    api.wave=function(){if(waving)return;waving=true;idle.pause();
      gsap.timeline({onComplete:function(){waving=false;idle.resume()}})
        .to(armR,{rotation:-150,svgOrigin:"103 70",duration:.45,ease:"back.out(2)"})
        .to(all,{y:-8,duration:.25,ease:"power2.out",yoyo:true,repeat:1},"<")
        .to(q(".mk-brow"),{y:-3,duration:.25},"<")
        .to(ring,{rotation:"+=360",svgOrigin:"70 34",duration:.9,ease:"power2.inOut"},"<")
        .to(armR,{rotation:-120,duration:.16,yoyo:true,repeat:3,ease:"sine.inOut"})
        .to(lids[1],{scaleY:1,duration:.1,yoyo:true,repeat:1},"-=.5")
        .to(armR,{rotation:0,duration:.6,ease:"power3.inOut"})
        .to(q(".mk-brow"),{y:0,duration:.3},"<")
        .set(ring,{rotation:0});
    };
    /* pause hors écran */
    if("IntersectionObserver" in window){new IntersectionObserver(function(en){var v=en[0].isIntersecting;idle[v?"resume":"pause"]();blinkCall[v?"resume":"pause"]()}).observe(root)}
    return api;
  }
  var rigs=[];
  window.addEventListener("pointermove",function(e){rigs.forEach(function(r){r.look(e.clientX,e.clientY)})},{passive:true});

  /* Bulle de dialogue selon la page */
  var page=(location.pathname.split("/").pop()||"index.html");
  var LINES={
    "index.html":"Bonjour, je suis Clédor&nbsp;! Un véhicule en tête&nbsp;? Écrivez-nous, on s'occupe de tout.",
    "showroom.html":"Vous ne trouvez pas le bon modèle&nbsp;? Dites-le-moi, on vous le trouve.",
    "vehicule.html":"Ce modèle vous plaît&nbsp;? Demandez prix et disponibilité en un message.",
    "location.html":"Pour quelles dates&nbsp;? Je vérifie la disponibilité pour vous.",
    "recherche.html":"Marque, budget, année : décrivez votre rêve, c'est notre mission.",
    "a-propos.html":"Ravi de vous présenter la maison. Une question&nbsp;? Je transmets.",
    "contact.html":"Une question&nbsp;? Nous répondons directement sur WhatsApp."
  };
  var line=LINES[page];

  /* Widget flottant (pas sur l'admin) */
  var waFloat=d.querySelector(".wa-float");
  if(line&&waFloat){
    var w=d.createElement("div");w.className="mk-widget";
    w.innerHTML='<div class="mk-bubble" id="mkBubble" role="status" aria-live="polite" hidden><button class="mk-close" type="button" aria-label="Fermer le message">×</button><p>'+line+'</p><a class="mk-cta" target="_blank" rel="noopener" href="'+CM.waLink("Bonjour CongoMotors, je souhaite des informations.")+'">'+CM.WA+'Écrire sur WhatsApp</a></div>'+
      '<button class="mk-open" type="button" aria-label="Clédor, l\'assistant CongoMotors : afficher le message" aria-controls="mkBubble" aria-expanded="false">'+CM.mascotSVG()+'</button>';
    d.body.appendChild(w);
    var bubble=w.querySelector(".mk-bubble"),btn=w.querySelector(".mk-open"),r=rig(btn);rigs.push(r);
    function show(o){bubble.hidden=!o;btn.setAttribute("aria-expanded",o);
      if(o&&!reduce&&window.gsap){gsap.fromTo(bubble,{y:12,scale:.92,opacity:0,transformOrigin:"100% 100%"},{y:0,scale:1,opacity:1,duration:.5,ease:"back.out(1.8)"});
        gsap.fromTo(bubble.querySelectorAll("p,.mk-cta"),{y:8,opacity:0},{y:0,opacity:1,stagger:.08,delay:.15,duration:.4});r.wave()}}
    btn.addEventListener("click",function(){show(bubble.hidden)});
    w.querySelector(".mk-close").addEventListener("click",function(){show(false);try{sessionStorage.setItem("mk-closed","1")}catch(e){}});
    d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!bubble.hidden)show(false)});
    /* il salue quand on survole un bouton WhatsApp */
    d.addEventListener("pointerover",function(e){var a=e.target.closest(".wa,.wa-float,.mk-cta");if(a&&!a.contains(e.relatedTarget))r.wave()});
    /* entrée + message automatique une fois par session */
    var closed=false;try{closed=sessionStorage.getItem("mk-closed")==="1"}catch(e){}
    function enter(){
      if(!reduce&&window.gsap)gsap.from(btn,{y:120,rotation:-20,duration:1,ease:"back.out(1.6)"});
      if(!closed)setTimeout(function(){show(true)},reduce?600:2600);
    }
    (CM.onReady||function(f){f()})(function(){setTimeout(enter,400)});
  }

  /* Versions grand format : <div data-mascot></div> */
  d.querySelectorAll("[data-mascot]").forEach(function(el){
    el.innerHTML=CM.mascotSVG();var r=rig(el);rigs.push(r);
    if(!reduce&&window.gsap&&window.ScrollTrigger){
      gsap.from(el,{y:60,opacity:0,rotation:-8,duration:1.1,ease:"back.out(1.4)",scrollTrigger:{trigger:el,start:"top 85%",once:true,onEnter:function(){setTimeout(r.wave,700)}}});
    }
    el.addEventListener("pointerenter",r.wave);
  });
})();
