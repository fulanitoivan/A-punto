const form=document.querySelector('#auth-form');
const plan=new URLSearchParams(location.search).get('plan');
const login=new URLSearchParams(location.search).get('modo')==='entrar';
const $=selector=>document.querySelector(selector);
if(login){
  document.title='Iniciar sesión · A Punto';
  $('#auth-title').textContent='Iniciar sesión';
  $('#auth-intro').textContent='Vuelve a tu calendario y a tus conversaciones.';
  $('#auth-submit').textContent='Entrar en mi cuenta';
  $('#password-hint').hidden=true;
  form.elements.password.removeAttribute('minlength');
  form.elements.password.autocomplete='current-password';
  $('#switch-copy').textContent='¿Es tu primera vez?';
  $('#switch-auth').href='registro.html';
  $('#switch-auth').textContent='Crear cuenta';
}
const email=form.elements.email,password=form.elements.password;
function validate(input){
  const valid=input.validity.valid && (input!==email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
  input.setAttribute('aria-invalid',String(!valid));
  if(input===email)$('#email-note').textContent=valid?'':'Revisa tu dirección de correo.';
  else{
    $('#password-hint').hidden=valid;
    $('#password-hint').textContent='Escribe tu contraseña.';
  }
  return valid;
}
form.addEventListener('input',e=>{
  if(e.target.getAttribute('aria-invalid')==='true')validate(e.target);
  $('#auth-error').textContent='';
});
form.onsubmit=async e=>{
  e.preventDefault();
  const invalid=[email,password].filter(input=>!validate(input));
  if(invalid.length){invalid[0].focus();return;}
  $('#auth-submit').disabled=true;
  $('#auth-error').textContent='';
  try{
    const response=await fetch(login?'/api/login':'/api/register',{
      method:'POST',headers:{'Content-Type':'application/json','X-A-Punto':'1'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data=await response.json();
    if(!response.ok){$('#auth-error').textContent=data.error;return;}
    location.replace(login && ['normal','plus'].includes(plan) ? 'planes.html?plan='+plan : 'calendario.html');
  }catch{$('#auth-error').textContent='No se pudo conectar con A Punto. Vuelve a intentarlo.';}
  finally{$('#auth-submit').disabled=false;}
};

const reveal = $('#show-pass');
reveal.onclick = () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  reveal.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
  reveal.classList.toggle('visible', visible);
  password.focus();
};
document.body.classList.toggle('returning', login);
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const stage = $('.studio');
  document.addEventListener('pointermove', event => {
    stage.style.setProperty('--look', (event.clientX / innerWidth - .5) * 8 + 'px');
    stage.style.setProperty('--lift', (event.clientY / innerHeight - .5) * 6 + 'px');
  });
}
