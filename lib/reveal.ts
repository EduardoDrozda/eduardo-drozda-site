/**
 * Fade das seções ao entrar na tela (todos os navegadores). Script inline, sem chunk de JS extra:
 * - o conteúdo é visível por padrão (sem JS, buscadores e robôs de IA veem tudo);
 * - só o que está abaixo da dobra no carregamento é preparado (Web Animations pausada em opacidade 0);
 * - quando o elemento cruza ~88% da altura da tela, o fade (0,7 s, leve subida) toca uma única vez;
 * - não mexe em classes do React (sobrevive à hidratação) e observa elementos novos (troca de idioma);
 * - não roda com prefers-reduced-motion nem sem IntersectionObserver/Web Animations.
 */
export const REVEAL_SCRIPT = `(function(){try{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)||!Element.prototype.animate)return;
var seen=new WeakSet(),anims=new WeakMap();
var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
var a=anims.get(e.target);if(!a)return;a.onfinish=function(){a.cancel();};a.play();});},{rootMargin:'0px 0px -12% 0px'});
function add(el){if(seen.has(el))return;seen.add(el);if(el.getBoundingClientRect().top<innerHeight*0.88)return;
var a=el.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(0.2,0,0,1)',fill:'both'});
a.pause();a.currentTime=0;anims.set(el,a);io.observe(el);}
function scan(){document.querySelectorAll('.reveal').forEach(add);}
scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
}catch(_){}})();`;
