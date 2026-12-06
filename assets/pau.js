const exercises = [
  ['Matemáticas II','Derivadas','Máximo de área','Un rectángulo tiene perímetro 40 m. Calcula sus lados para que el área sea máxima y justifica el máximo.','Si un lado mide x, el otro mide 20 − x.','A(x)=20x−x². A′(x)=20−2x se anula en x=10 y A″(x)=−2. Los lados miden 10 m y el área máxima es 100 m².'],
  ['Matemáticas II','Integrales','Área entre dos curvas','Calcula el área encerrada entre y=x y y=x².','Encuentra primero sus puntos de corte y resta la curva inferior.','Se cortan en x=0 y x=1. En ese intervalo x ≥ x². La integral de x−x² entre 0 y 1 vale 1/2−1/3=1/6.'],
  ['Lengua Castellana','Tópicos literarios','El paso del tiempo','En «Aprovecha la luz de hoy, que mañana el tiempo habrá borrado tus huellas», identifica dos tópicos y justifícalos con el texto.','Busca una invitación a actuar y una imagen del tiempo.','Carpe diem aparece en «Aprovecha la luz de hoy». Tempus fugit aparece en la imagen del tiempo que borra las huellas.'],
  ['Lengua Castellana','Comentario de texto','Tesis y argumento','Lee «Una biblioteca escolar abierta por la tarde ofrece un lugar tranquilo a quienes no lo tienen en casa. Por eso debería abrir hasta las siete». Identifica tesis y argumento.','La tesis es la propuesta que el texto pretende defender.','Tesis: la biblioteca debería abrir hasta las siete. Argumento: da un lugar tranquilo para estudiar a quienes no lo tienen en casa.'],
  ['Historia de España','Constitucionalismo','La Constitución de 1812','Explica qué significa la soberanía nacional en la Constitución de 1812 y qué cambio supone respecto al absolutismo.','Piensa de dónde procede la autoridad política en cada caso.','La soberanía reside en la nación. Frente al poder absoluto del monarca, la Constitución establece límites al rey y atribuye a las Cortes, junto con el rey, la potestad legislativa.'],
  ['Física','Campo gravitatorio','Órbita circular','Si el radio de una órbita circular se duplica alrededor del mismo planeta, ¿por qué factor cambia la velocidad orbital?','Iguala la aceleración gravitatoria con la centrípeta.','GM/r²=v²/r, así que v=√(GM/r). Al duplicar r, la velocidad se multiplica por 1/√2.']
];

export function setupPractice(openReview) {
  const get = id => document.getElementById('pau-' + id);
  const dialog = get('practice'), subject = get('subject'), topic = get('topic');
  let current;
  function showExercise() {
    current = exercises[Number(topic.value)];
    get('exercise').textContent = current[2];
    get('prompt').textContent = current[3];
    for (const [id, text] of [['hint', current[4]], ['solution', current[5]]]) {
      get(id).open = false;
      get(id).querySelector('p').textContent = text;
    }
    get('answer').value = '';
    get('status').textContent = '';
  }
  function showTopics() {
    topic.replaceChildren();
    exercises.forEach(([matter, theme], index) => {
      if (matter === subject.value) topic.add(new Option(theme, index));
    });
    showExercise();
  }
  for (const matter of new Set(exercises.map(item => item[0]))) subject.add(new Option(matter));
  subject.onchange = showTopics;
  topic.onchange = showExercise;
  showTopics();
  document.querySelector('#rail-pau').onclick = () => dialog.showModal();
  get('review').onclick = async () => {
    const attempt = get('answer').value.trim();
    if (!attempt) {
      get('status').textContent = 'Escribe tu intento para que el tutor pueda revisarlo.';
      get('answer').focus();
      return;
    }
    get('review').disabled = true;
    subject.disabled = topic.disabled = true;
    get('status').textContent = 'Preparando el chat…';
    try {
      const open = await openReview(current[2], current[3], attempt);
      if (open) { dialog.close(); open(); }
      else get('status').textContent = 'No se pudo preparar el chat. Vuelve a intentarlo.';
    } finally {
      get('review').disabled = subject.disabled = topic.disabled = false;
    }
  };
}
