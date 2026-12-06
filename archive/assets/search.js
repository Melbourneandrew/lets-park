const tools = document.querySelector('#search-tools');
const field = document.querySelector('#query');
const clear = document.querySelector('#clear');
const items = [...document.querySelectorAll('#places > li')];
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
tools.hidden = false;
function filter() {
 const query = field.value.trim().toLocaleLowerCase();
 let n = 0;
 for(const item of items){
   item.hidden = !item.querySelector('a').textContent.toLocaleLowerCase().includes(query);
   if(!item.hidden) n++;
 }
 count.textContent=n+' listing'+(n===1?'':'s');
 empty.hidden=n!==0;
}
field.addEventListener('input',filter);
clear.addEventListener('click',()=>{field.value='';filter();field.focus()});
