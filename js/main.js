// mobilni meni
var h=document.querySelector('.hamburger'),n=document.querySelector('.nav');
if(h){h.addEventListener('click',function(){var o=n.classList.toggle('open');h.setAttribute('aria-expanded',o);});}

// kontaktni obrazec -> FormSubmit posreduje sporocilo na e-naslov studia
var f=document.querySelector('.contact-form');
if(f){f.addEventListener('submit',function(e){
  e.preventDefault();
  var s=f.querySelector('.form-status'),b=f.querySelector('button');
  function stanje(razred,besedilo){s.className='form-status'+(razred?' '+razred:'');s.textContent=besedilo;}
  stanje('',T('st.sending'));b.disabled=true;

  // imena polj brez sumnikov, da jih storitev zanesljivo sprejme
  var podatki=new FormData();
  new FormData(f).forEach(function(v,k){podatki.append(k==='Sporočilo'?'Sporocilo':k,v);});

  fetch(f.dataset.ajax,{method:'POST',headers:{'Accept':'application/json'},body:podatki})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(d){return {ok:r.ok,d:d};});})
    .then(function(o){
      var msg=String(o.d.message||'');
      if(o.ok&&String(o.d.success)!=='false'){f.reset();stanje('ok',T('st.ok'));return;}
      if(/activat/i.test(msg)){
        stanje('err',T('st.inactive'));
        return;
      }
      console.warn('FormSubmit:',o.d);
      stanje('err',T('st.fail')+(msg?' ('+msg+')':''));
    })
    .catch(function(err){
      console.warn('FormSubmit:',err);
      stanje('err',T('st.fail'));
    })
    .then(function(){b.disabled=false;});
});}

// vhodna animacija: odstrani prekrivni sloj, ko se izteče
var intro=document.querySelector('.intro');
if(intro){setTimeout(function(){intro.remove();},2800);}

// uvodna slika: vsakih 8 sekund počasen prehod
(function(){
  var hero=document.querySelector('.hero'); if(!hero)return;
  var s=hero.querySelectorAll('.slide'),ln=hero.querySelector('.hero-link');
  if(s.length<2)return;
  var i=0,timer,CAS=8000;
  function pojdi(k){
    s[i].classList.remove('on');i=(k+s.length)%s.length;s[i].classList.add('on');
    if(ln&&s[i].dataset.href)ln.href=s[i].dataset.href;
  }
  function zacni(){clearInterval(timer);timer=setInterval(function(){pojdi(i+1);},CAS);}
  // poteg s prstom na telefonu
  var x0=null;
  hero.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  hero.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50){pojdi(dx<0?i+1:i-1);zacni();}},{passive:true});
  zacni();
})();

// izbira jezika: en gumb, ob kliku se odpre seznam
document.querySelectorAll('.lang-dd').forEach(function(d){
  var b=d.querySelector('.lang-cur');
  b.addEventListener('click',function(e){e.stopPropagation();var o=d.classList.toggle('open');b.setAttribute('aria-expanded',o);});
});
document.addEventListener('click',function(e){
  document.querySelectorAll('.lang-dd.open').forEach(function(d){if(!d.contains(e.target)){d.classList.remove('open');d.querySelector('.lang-cur').setAttribute('aria-expanded','false');}});
  document.querySelectorAll('.has-sub.open').forEach(function(d){if(!d.contains(e.target))d.classList.remove('open');});
});

// meni Projekti: na zaslonu na dotik prvi dotik odpre podmeni, drugi odpre stran
document.querySelectorAll('.has-sub>a.link').forEach(function(a){
  a.addEventListener('click',function(e){
    var d=a.parentNode;
    if(window.matchMedia('(hover:none)').matches&&!d.classList.contains('open')&&window.innerWidth>1100){e.preventDefault();d.classList.add('open');}
  });
});

// prva stran: preklop med verzijo 1 (meni na sliki) in verzijo 2 (bela glava)
(function(){
  var g=document.querySelector('.ver');if(!g)return;
  var b=document.body,h=document.querySelector('.site-header');
  function vis(){b.style.setProperty('--hh',h.offsetHeight+'px');}
  function nastavi(v,shrani){
    b.classList.toggle('v2',v==='2');
    g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ver===v?'true':'false');});
    vis();
    if(shrani){try{localStorage.setItem('nuaVer',v);}catch(e){}}
  }
  g.querySelectorAll('button').forEach(function(x){x.addEventListener('click',function(){nastavi(x.dataset.ver,true);});});
  window.addEventListener('resize',vis);
  nastavi(b.classList.contains('v2')?'2':'1',false);
})();
