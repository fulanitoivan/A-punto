const form=document.querySelector('#search-form'), status=document.querySelector('#search-status'), results=document.querySelector('#search-results');
form.onsubmit=async event=>{
  event.preventDefault();
  const button=form.querySelector('button');button.disabled=true;
  results.replaceChildren();status.textContent='Buscando…';
  try{
    const account=await fetch('/api/billing/config').then(r=>r.json());
    if(!account.authenticated){location.href='/registro.html?modo=entrar';return;}
    const r=await fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1','X-Cuenta':String(account.user_id)},body:JSON.stringify({query:form.elements.query.value})});
    const data=await r.json();if(!r.ok)throw Error(data.error);
    status.textContent=data.results.length ? data.results.length+' resultados' : 'No encontramos resultados.';
    for(const item of data.results){
      const card=document.createElement('a');card.href=item.url;card.className='search-result';
      for(const [tag,value] of [['small',item.type],['strong',item.title],['span',item.detail]]){
        const el=document.createElement(tag);el.textContent=value;card.append(el);
      }
      results.append(card);
    }
  }catch(error){status.textContent=error.message;}finally{button.disabled=false;}
};
