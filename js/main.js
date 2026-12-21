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


// predogled: preklop med opcijo menija A in B
(function(){
  var g=document.querySelector('.mopt');if(!g)return;
  function nastavi(m,shrani){
    document.body.classList.toggle('menu-a',m==='a');document.body.classList.toggle('menu-b',m==='b');
    g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.m===m?'true':'false');});
    if(shrani){try{localStorage.setItem('nuaMeni',m);}catch(e){}}
  }
  g.querySelectorAll('button').forEach(function(x){x.addEventListener('click',function(){nastavi(x.dataset.m,true);});});
  nastavi(document.body.classList.contains('menu-b')?'b':'a',false);
})();

// projekt: klik na sliko jo poveča, puščice in poteg za premik med slikami
(function(){
  var imgs=[].slice.call(document.querySelectorAll('.pd-hero img,.pd-gallery img'));
  if(!imgs.length)return;
  var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
  lb.innerHTML='<img alt=""><button type="button" class="lb-x" aria-label="Zapri">&times;</button>'+
    '<button type="button" class="lb-p" aria-label="Prejšnja">&#8249;</button><button type="button" class="lb-n" aria-label="Naslednja">&#8250;</button><span class="lb-c"></span>';
  document.body.appendChild(lb);
  var big=lb.querySelector('img'),cnt=lb.querySelector('.lb-c'),i=0;
  function kaz(k){i=(k+imgs.length)%imgs.length;big.src=imgs[i].currentSrc||imgs[i].src;big.alt=imgs[i].alt;cnt.textContent=(i+1)+' / '+imgs.length;}
  function odpri(k){kaz(k);lb.classList.add('on');document.documentElement.style.overflow='hidden';}
  function zapri(){lb.classList.remove('on');document.documentElement.style.overflow='';}
  imgs.forEach(function(im,k){im.style.cursor='zoom-in';im.addEventListener('click',function(){odpri(k);});});
  lb.querySelector('.lb-x').addEventListener('click',zapri);
  lb.querySelector('.lb-p').addEventListener('click',function(e){e.stopPropagation();kaz(i-1);});
  lb.querySelector('.lb-n').addEventListener('click',function(e){e.stopPropagation();kaz(i+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)zapri();});
  if(imgs.length<2)lb.classList.add('one');
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;
    if(e.key==='Escape')zapri();else if(e.key==='ArrowLeft')kaz(i-1);else if(e.key==='ArrowRight')kaz(i+1);});
  var x0=null;
  lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)kaz(dx<0?i+1:i-1);},{passive:true});
})();
