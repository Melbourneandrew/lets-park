const rows=[...document.querySelectorAll('.listing')];
const query=document.querySelector('#query'),more=document.querySelector('#more'),dialog=document.querySelector('#details');
let limit=10;
function show(){
 let n=0;
 for(const row of rows){
  const link=row.firstElementChild,match=link.querySelector('.property-name').textContent.toLowerCase().includes(query.value.trim().toLowerCase());
  row.hidden=!match||n>=limit;
  if(!match)continue;
  const right=n++%2===1;
  link.classList.toggle('left',!right);
  for(const el of [link,...link.children])el.classList.toggle('right',right);
 }
 more.hidden=n<=limit;
 document.querySelector('#empty').hidden=n!==0;
}
query.addEventListener('input',()=>{limit=10;show()});
more.addEventListener('click',()=>{limit+=10;show()});
document.querySelector('.location-search').addEventListener('click',e=>{
 const link=e.target.closest('a.property');
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return;
 e.preventDefault();
 document.querySelector('#selected-name').textContent=link.querySelector('.property-name').textContent;
 document.querySelector('#permalink').href=link.href;
 dialog.showModal();
});
document.querySelector('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
show();
