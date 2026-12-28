// 스크롤 진행도 도우미: 구획 안에서 0~1
function prog(el){const r=el.getBoundingClientRect(),h=el.offsetHeight-innerHeight;return Math.min(1,Math.max(0,-r.top/(h||1)))}
const scenes=[];function onScroll(fn){scenes.push(fn)}
let ticking=false;function run(){scenes.forEach(f=>f());ticking=false}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(run)}},{passive:true});
addEventListener('resize',run);addEventListener('load',run);
// 왼쪽 아래: 지금 보고 있는 구획 이름
addEventListener('DOMContentLoaded',()=>{
  const bl=document.querySelector('.c.bl');if(!bl)return;
  const secs=[...document.querySelectorAll('[data-name]')];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)bl.textContent=e.target.dataset.name}),{rootMargin:'-45% 0px -45% 0px'});
  secs.forEach(s=>io.observe(s));run();
});
