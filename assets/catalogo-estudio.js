const lines = text => text.trim().split("\n").map(line => line.trim());

export const universidades = lines(`
Universidade da Coruña
Universidade de Santiago de Compostela
Universidade de Vigo
Universidad de Oviedo
Universidad de Cantabria
Universidad del País Vasco / Euskal Herriko Unibertsitatea
Universidad de Deusto
Mondragon Unibertsitatea
Universidad Pública de Navarra
Universidad de Navarra
Universidad de La Rioja
Universidad Internacional de La Rioja
Universidad de Zaragoza
Universidad San Jorge
Universidad de Burgos
Universidad de León
Universidad de Salamanca
Universidad Pontificia de Salamanca
Universidad de Valladolid
Universidad Miguel de Cervantes
Universidad Complutense de Madrid
Universidad Autónoma de Madrid
Universidad Politécnica de Madrid
Universidad Carlos III de Madrid
Universidad Rey Juan Carlos
Universidad de Alcalá
Universidad Nacional de Educación a Distancia
Universidad Pontificia Comillas
Universidad CEU San Pablo
Universidad Europea de Madrid
Universidad Francisco de Vitoria
Universidad Nebrija
Universidad Alfonso X el Sabio
Universidad Camilo José Cela
Universidad a Distancia de Madrid
IE University
Universitat de Barcelona
Universitat Autònoma de Barcelona
Universitat Politècnica de Catalunya
Universitat Pompeu Fabra
Universitat Ramon Llull
Universitat Oberta de Catalunya
Universitat de Girona
Universitat de Lleida
Universitat Rovira i Virgili
Universitat de Vic – Universitat Central de Catalunya
Universitat Internacional de Catalunya
Universitat Abat Oliba CEU
Universitat de València
Universitat Politècnica de València
Universitat d'Alacant
Universitat Jaume I
Universidad Miguel Hernández de Elche
Universidad Católica de Valencia
Universidad CEU Cardenal Herrera
Universidad Internacional de Valencia
Universitat de les Illes Balears
Universidad de Murcia
Universidad Politécnica de Cartagena
Universidad Católica San Antonio de Murcia
Universidad de Castilla-La Mancha
Universidad de Extremadura
Universidad de Almería
Universidad de Cádiz
Universidad de Córdoba
Universidad de Granada
Universidad de Huelva
Universidad de Jaén
Universidad de Málaga
Universidad de Sevilla
Universidad Pablo de Olavide
Universidad Loyola Andalucía
Universidad de La Laguna
Universidad de Las Palmas de Gran Canaria
Universidad Fernando Pessoa Canarias
Universitat d'Andorra
`);

export const asignaturas = lines(`
Matemáticas
Matemáticas I
Matemáticas II
Matemáticas aplicadas a las Ciencias Sociales I
Matemáticas aplicadas a las Ciencias Sociales II
Física
Química
Física y Química
Biología
Biología y Geología
Geología y Ciencias Ambientales
Ciencias Generales
Lengua Castellana y Literatura
Llengua Catalana i Literatura
Valencià: Llengua i Literatura
Lingua Galega e Literatura
Euskara eta Literatura
Inglés
Francés
Alemán
Latín
Griego
Historia de España
Història d'Espanya
Historia del Mundo Contemporáneo
Geografía
Geografía e Historia
Filosofía
Historia de la Filosofía
Historia del Arte
Literatura Universal
Economía
Empresa y Diseño de Modelos de Negocio
Dibujo Técnico I
Dibujo Técnico II
Dibujo Artístico
Diseño
Cultura Audiovisual
Tecnología y Digitalización
Tecnología e Ingeniería
Educación Física
Música
Artes Escénicas
Cálculo
Cálculo diferencial
Cálculo integral
Álgebra Lineal
Matemática Discreta
Probabilidad
Estadística
Ecuaciones Diferenciales
Métodos Numéricos
Física Cuántica
Mecánica Clásica
Termodinámica
Electromagnetismo
Óptica
Química Orgánica
Química Inorgánica
Química Analítica
Bioquímica
Biología Celular
Biología Molecular
Genética
Ecología
Microbiología
Inmunología
Anatomía Humana
Fisiología Humana
Histología
Farmacología
Nutrición
Epidemiología
Salud Pública
Fundamentos de Enfermería
Psicología del Desarrollo
Psicología Social
Psicología Clínica
Psicobiología
Sociología
Antropología
Pedagogía
Didáctica General
Microeconomía
Macroeconomía
Econometría
Contabilidad Financiera
Contabilidad de Costes
Fundamentos de Marketing
Dirección Financiera
Recursos Humanos
Logística
Derecho Civil
Derecho Penal
Derecho Constitucional
Derecho Administrativo
Derecho Mercantil
Derecho Laboral
Derecho Internacional Público
Derecho Procesal
Derecho Romano
Programación
Programación Orientada a Objetos
Algoritmos y Estructuras de Datos
Bases de Datos
Sistemas Operativos
Redes de Computadores
Arquitectura de Computadores
Ingeniería del Software
Inteligencia Artificial
Aprendizaje Automático
Ciberseguridad
Desarrollo Web
Electrónica Digital
Circuitos Eléctricos
Resistencia de Materiales
Mecánica de Fluidos
Expresión Gráfica
Ciencia de Materiales
`);

export function suggest(input, values, id) {
  const options = document.createElement("datalist");
  options.id = id;
  input.setAttribute("list", id);
  input.after(options);
  for (const value of [...new Set(values)]) options.append(new Option(value));
}
