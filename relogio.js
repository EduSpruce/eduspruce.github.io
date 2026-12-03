/* EduSpruce — relógio online: a hora vem do servidor (cabeçalho Date), não do relógio do aparelho.
   Substitui Date/Date.now por uma versão com a diferença para o servidor; volta a acertar de 10 em 10 min e ao regressar à página. */
(function(){
  'use strict';
  if(window.__esRelogio)return;
  var D=Date,dn=D.now.bind(D),off=0;
  function agora(){return dn()+off}
  try{
    window.Date=new Proxy(D,{
      construct:function(t,a,nt){return a.length?Reflect.construct(t,a,nt):Reflect.construct(t,[agora()],nt)},
      apply:function(){return new D(agora()).toString()},
      get:function(t,p){return p==='now'?agora:Reflect.get(t,p)}
    });
  }catch(e){return}
  var ok=false,aCorrer=false;
  function acerta(){
    if(aCorrer||!window.fetch)return;aCorrer=true;
    var t0=dn();
    fetch('/versao.json?relogio='+t0.toString(36),{method:'HEAD',cache:'no-store',credentials:'omit'}).then(function(r){
      var t1=dn(),h=r.headers.get('Date'),s=h?D.parse(h):NaN;
      if(!isNaN(s)&&t1-t0<10000){
        /* o cabeçalho tem precisão de segundos: +500 ms aponta para o meio do segundo */
        off=Math.round(s+500-(t0+t1)/2);ok=true;
        try{document.dispatchEvent(new CustomEvent('es-relogio',{detail:{diferenca:off}}))}catch(_){}
      }
    }).catch(function(){}).then(function(){aCorrer=false});
  }
  window.__esRelogio={agora:agora,acerta:acerta,diferenca:function(){return off},acertado:function(){return ok},relogioAparelho:dn};
  acerta();
  setInterval(acerta,600000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)acerta()});
  window.addEventListener('online',acerta);
})();
