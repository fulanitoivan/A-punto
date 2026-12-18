export function printNotes(title, topics) {
  const sheet=document.createElement('article');
  sheet.className='print-notes';
  const heading=document.createElement('h1');heading.textContent=title;
  const brand=document.createElement('p');brand.textContent='A Punto · Apuntes';
  sheet.append(brand,heading);
  for(const topic of topics){
    const section=document.createElement('section');
    for(const [tag,value] of [['h2',topic.title],['p',topic.body],['strong',topic.key]]){
      const el=document.createElement(tag);el.textContent=value||'';section.append(el);
    }
    sheet.append(section);
  }
  document.body.append(sheet);
  const cleanup=()=>sheet.remove();
  window.addEventListener('afterprint',cleanup,{once:true});
  window.print();
}
