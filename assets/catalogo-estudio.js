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
Universidad Europea de Valencia
Universidad Europea de Canarias
Universidad Europea del Atlántico
Universidad Europea Miguel de Cervantes
Universidad Isabel I
Universidad Internacional Menéndez Pelayo
Universidad Internacional de Andalucía
Universidad Internacional de La Empresa
Universidad Internacional Villanueva
Universidad CUNEF
Universidad ESIC
Universidad CEU Fernando III
Universidad Católica de Ávila
Universidad San Dámaso
Universidad EUNEIZ
Universidad de las Hespérides
Universitat Carlemany
Universidade de Lisboa
Universidade do Porto
Universidade de Coimbra
Universidade do Minho
Universidade de Aveiro
Universidade Nova de Lisboa
Universidade do Algarve
Universidade da Madeira
Universidade dos Açores
Universidade de Évora
Universidade Católica Portuguesa
Universidade Lusófona
ISCTE – Instituto Universitário de Lisboa
Universidad Nacional Autónoma de México
Instituto Politécnico Nacional
Universidad Autónoma Metropolitana
Tecnológico de Monterrey
Universidad de Guadalajara
Universidad Autónoma de Nuevo León
Universidad Autónoma de Baja California
Universidad Autónoma de Yucatán
Universidad Autónoma de Chihuahua
Universidad Autónoma de Querétaro
Universidad Autónoma de San Luis Potosí
Universidad Autónoma del Estado de México
Universidad Autónoma del Estado de Morelos
Benemérita Universidad Autónoma de Puebla
Universidad Veracruzana
Universidad de Guanajuato
Universidad de Sonora
Universidad de Colima
Universidad Iberoamericana
Instituto Tecnológico Autónomo de México
Universidad Anáhuac México
Universidad Panamericana
Universidad de las Américas Puebla
Universidad La Salle México
Universidad de Buenos Aires
Universidad Nacional de Córdoba
Universidad Nacional de La Plata
Universidad Nacional de Rosario
Universidad Nacional de Cuyo
Universidad Nacional del Litoral
Universidad Nacional de Tucumán
Universidad Nacional del Sur
Universidad Nacional de Mar del Plata
Universidad Nacional de San Martín
Universidad Nacional de Quilmes
Universidad Nacional de La Matanza
Universidad Nacional de General Sarmiento
Universidad Nacional del Comahue
Universidad Tecnológica Nacional
Universidad Torcuato Di Tella
Universidad de San Andrés
Universidad Austral
Pontificia Universidad Católica Argentina
Universidad de Palermo
Universidad de Chile
Pontificia Universidad Católica de Chile
Universidad de Santiago de Chile
Universidad de Concepción
Universidad Técnica Federico Santa María
Pontificia Universidad Católica de Valparaíso
Universidad de Valparaíso
Universidad Austral de Chile
Universidad de La Frontera
Universidad de Talca
Universidad Católica del Norte
Universidad de Antofagasta
Universidad de Tarapacá
Universidad de La Serena
Universidad del Bío-Bío
Universidad Diego Portales
Universidad Andrés Bello
Universidad Adolfo Ibáñez
Universidad del Desarrollo
Universidad Mayor
Universidad Nacional de Colombia
Universidad de Antioquia
Universidad de los Andes
Pontificia Universidad Javeriana
Universidad del Valle
Universidad Industrial de Santander
Universidad del Rosario
Universidad de La Sabana
Universidad EAFIT
Universidad del Norte
Universidad Externado de Colombia
Universidad Distrital Francisco José de Caldas
Universidad del Cauca
Universidad de Cartagena
Universidad del Atlántico
Universidad Tecnológica de Pereira
Universidad de Caldas
Universidad de Nariño
Universidad Nacional Mayor de San Marcos
Pontificia Universidad Católica del Perú
Universidad Nacional de Ingeniería
Universidad Nacional Agraria La Molina
Universidad Nacional de Trujillo
Universidad Nacional de San Agustín de Arequipa
Universidad Nacional de San Antonio Abad del Cusco
Universidad Peruana Cayetano Heredia
Universidad de Lima
Universidad del Pacífico
Universidad Peruana de Ciencias Aplicadas
Universidad de Piura
Universidad San Ignacio de Loyola
Universidad Ricardo Palma
Universidad de San Martín de Porres
Universidad Central del Ecuador
Escuela Politécnica Nacional
Escuela Superior Politécnica del Litoral
Universidad de Guayaquil
Universidad de Cuenca
Universidad Técnica de Ambato
Universidad Técnica Particular de Loja
Pontificia Universidad Católica del Ecuador
Universidad San Francisco de Quito
Universidad de las Fuerzas Armadas ESPE
Universidad de la República
Universidad ORT Uruguay
Universidad de Montevideo
Universidad Católica del Uruguay
Universidad Tecnológica del Uruguay
Universidad Nacional de Asunción
Universidad Católica Nuestra Señora de la Asunción
Universidad Mayor de San Andrés
Universidad Mayor de San Simón
Universidad Autónoma Gabriel René Moreno
Universidad Católica Boliviana San Pablo
Universidad Central de Venezuela
Universidad de los Andes (Venezuela)
Universidad Simón Bolívar
Universidad Católica Andrés Bello
Universidad del Zulia
Universidad de Carabobo
Universidad de Costa Rica
Tecnológico de Costa Rica
Universidad Nacional de Costa Rica
Universidad Estatal a Distancia de Costa Rica
Universidad de Panamá
Universidad Tecnológica de Panamá
Universidad de San Carlos de Guatemala
Universidad Rafael Landívar
Universidad del Valle de Guatemala
Universidad de El Salvador
Universidad Nacional Autónoma de Honduras
Universidad Nacional Autónoma de Nicaragua, Managua
Universidad de La Habana
Universidad de Oriente (Cuba)
Universidad Autónoma de Santo Domingo
Pontificia Universidad Católica Madre y Maestra
Universidad de Puerto Rico
Universidade de São Paulo
Universidade Estadual de Campinas
Universidade Federal do Rio de Janeiro
Universidade Federal de Minas Gerais
Universidade Federal do Rio Grande do Sul
Universidade de Brasília
Universidade Federal de Santa Catarina
Universidade Federal do Paraná
Universidade Federal de Pernambuco
Universidade Federal da Bahia
Sorbonne Université
Université Paris-Saclay
Université Paris Cité
Université PSL
Université Grenoble Alpes
Université de Strasbourg
Université de Bordeaux
Université de Lille
Université de Montpellier
Université Toulouse III – Paul Sabatier
École Polytechnique
Sciences Po
Université libre de Bruxelles
Université catholique de Louvain
KU Leuven
Universiteit Gent
University of Oxford
University of Cambridge
Imperial College London
University College London
King's College London
London School of Economics and Political Science
University of Edinburgh
University of Manchester
University of Glasgow
University of Warwick
University of Bristol
University of Birmingham
Trinity College Dublin
University College Dublin
Universiteit van Amsterdam
Universiteit Utrecht
Universiteit Leiden
Technische Universiteit Delft
Erasmus Universiteit Rotterdam
Rijksuniversiteit Groningen
Universiteit Maastricht
Ludwig-Maximilians-Universität München
Technische Universität München
Freie Universität Berlin
Humboldt-Universität zu Berlin
Universität Heidelberg
RWTH Aachen University
Universität Hamburg
Universität Freiburg
ETH Zürich
École polytechnique fédérale de Lausanne
Universität Zürich
Université de Genève
Universität Wien
Technische Universität Wien
Sapienza Università di Roma
Università di Bologna
Università degli Studi di Padova
Università degli Studi di Milano
Politecnico di Milano
Politecnico di Torino
Università degli Studi di Napoli Federico II
Università Bocconi
Københavns Universitet
Stockholms universitet
Uppsala universitet
Universitetet i Oslo
University of Helsinki
Harvard University
Massachusetts Institute of Technology
Stanford University
University of California, Berkeley
University of California, Los Angeles
Columbia University
Yale University
Princeton University
Cornell University
University of Michigan
University of Toronto
McGill University
University of British Columbia
University of Waterloo
Université de Montréal
University of Melbourne
University of Sydney
Australian National University
University of Auckland
National University of Singapore
Nanyang Technological University
University of Hong Kong
University of Tokyo
Kyoto University
Seoul National University
Tsinghua University
Peking University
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
