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
Universidad Intercontinental de la Empresa
Universidad de Bergamo
Università degli Studi di Firenze
Università degli Studi di Torino
Università degli Studi di Pisa
Università degli Studi di Siena
Università degli Studi di Trento
Università degli Studi di Pavia
Università degli Studi di Genova
Università degli Studi di Palermo
Università degli Studi di Catania
Università Ca’ Foscari Venezia
Università Iuav di Venezia
Università degli Studi di Milano-Bicocca
Università degli Studi di Roma Tor Vergata
Universität Basel
Universität Bern
Universität Lausanne
Université de Fribourg
Université de Neuchâtel
Université de Luxembourg
Universität Innsbruck
Universität Graz
Universität Salzburg
Johannes Kepler Universität Linz
Universität Leipzig
Technische Universität Dresden
Universität zu Köln
Universität Bonn
Universität Münster
Universität Tübingen
Universität Göttingen
Goethe-Universität Frankfurt am Main
Technische Universität Darmstadt
Technische Universität Berlin
Université de Nantes
Université de Rennes
Université de Bretagne Occidentale
Université de Poitiers
Université de Tours
Université d’Orléans
Université de Lorraine
Université Clermont Auvergne
Aix-Marseille Université
Université Côte d’Azur
Université Lumière Lyon 2
Université Jean Moulin Lyon 3
Université de Namur
Universiteit Antwerpen
Vrije Universiteit Brussel
Universiteit Hasselt
Vrije Universiteit Amsterdam
Tilburg University
Universiteit Twente
Technische Universiteit Eindhoven
University of Bath
University of York
University of Leeds
University of Sheffield
University of Nottingham
University of Southampton
Newcastle University
Durham University
Cardiff University
Queen’s University Belfast
University of St Andrews
University of Aberdeen
Dublin City University
University of Galway
University College Cork
University of Limerick
Universidade de Trás-os-Montes e Alto Douro
Universidade da Beira Interior
Universidade Fernando Pessoa
Universidade Portucalense Infante D. Henrique
Universidade Europeia
Universidad Autónoma de Aguascalientes
Universidad Autónoma de Ciudad Juárez
Universidad Autónoma de Coahuila
Universidad Autónoma de Chiapas
Universidad Autónoma de Sinaloa
Universidad Autónoma de Tamaulipas
Universidad Autónoma de Tlaxcala
Universidad Juárez Autónoma de Tabasco
Universidad Michoacana de San Nicolás de Hidalgo
Universidad Pedagógica Nacional de México
El Colegio de México
Universidad Nacional del Nordeste
Universidad Nacional de Misiones
Universidad Nacional de Salta
Universidad Nacional de Jujuy
Universidad Nacional de San Luis
Universidad Nacional de San Juan
Universidad Nacional de Río Cuarto
Universidad Nacional de Villa María
Universidad Nacional de Tierra del Fuego
Universidad Nacional de Río Negro
Universidad Nacional de Tres de Febrero
Universidad Nacional de Lanús
Universidad Nacional de Moreno
Universidad Nacional de Hurlingham
Universidad Alberto Hurtado
Universidad Finis Terrae
Universidad de O’Higgins
Universidad de Aysén
Universidad de Magallanes
Universidad de Atacama
Universidad Arturo Prat
Universidad Católica del Maule
Universidad Católica de Temuco
Universidad Santo Tomás (Chile)
Universidad de Medellín
Universidad de Córdoba (Colombia)
Universidad de Sucre
Universidad de Pamplona
Universidad de Boyacá
Universidad de Ibagué
Universidad del Tolima
Universidad Surcolombiana
Universidad del Quindío
Universidad Militar Nueva Granada
Universidad Pontificia Bolivariana
Universidad Nacional del Altiplano
Universidad Nacional del Centro del Perú
Universidad Nacional de Piura
Universidad Nacional Pedro Ruiz Gallo
Universidad Nacional de la Amazonía Peruana
Universidad Continental
Universidad Católica de Santa María
Universidad de las Américas (Ecuador)
Universidad Técnica del Norte
Universidad Nacional de Loja
Universidad Estatal de Milagro
Universidad Politécnica Salesiana
Universidad de Especialidades Espíritu Santo
Universidade Federal de São Carlos
Universidade Federal de São Paulo
Universidade Federal Fluminense
Universidade Federal de Goiás
Universidade Federal do Ceará
Universidade Federal do Pará
Universidade Federal do Rio Grande do Norte
Universidade Federal de Santa Maria
Universidade Federal de Viçosa
Universidade Federal de Juiz de Fora
École Normale Supérieure de Lyon
Auckland University of Technology
University of Otago
University of Canterbury
Monash University
University of Queensland
University of New South Wales
University of Western Australia
University of Adelaide
University of Alberta
University of Calgary
Simon Fraser University
University of Ottawa
Université Laval
Queen’s University
McMaster University
University of Chicago
Duke University
Northwestern University
Johns Hopkins University
University of Pennsylvania
Brown University
Dartmouth College
New York University
Carnegie Mellon University
Georgia Institute of Technology
University of Texas at Austin
University of Washington
University of Wisconsin–Madison
University of Illinois Urbana-Champaign
University of California, San Diego
University of California, Davis
University of California, Santa Barbara
Purdue University
Pennsylvania State University
Boston University
University of Southern California
University of North Carolina at Chapel Hill
Universidad de Monterrey
Universidad Autónoma de Zacatecas
Universidad Autónoma de Nayarit
Universidad Autónoma de Guerrero
Universidad Autónoma de Campeche
Universidad Autónoma de Quintana Roo
Universidad Autónoma de Chapingo
Universidad Autónoma Agraria Antonio Narro
Universidad Nacional del Oeste
Universidad Nacional de José C. Paz
Universidad Nacional Arturo Jauretche
Universidad Nacional del Chaco Austral
Universidad Nacional de Formosa
Universidad Nacional de Catamarca
Universidad Nacional de La Rioja (Argentina)
Universidad Nacional de Chilecito
Universidad Nacional de la Patagonia San Juan Bosco
Universidad Nacional de la Patagonia Austral
Universidad de Los Lagos
Universidad de Playa Ancha
Universidad Católica Silva Henríquez
Universidad Academia de Humanismo Cristiano
Universidad Autónoma de Chile
Universidad de Las Américas (Chile)
Universidad El Bosque
Universidad de La Salle (Colombia)
Universidad Autónoma de Bucaramanga
Universidad Autónoma de Occidente
Universidad de Ciencias Aplicadas y Ambientales
Universidad de San Buenaventura
Universidad Tecnológica de Bolívar
Universidad del Magdalena
Universidad de Cundinamarca
Universidad Nacional Federico Villarreal
Universidad Nacional de Educación Enrique Guzmán y Valle
Universidad Nacional del Callao
Universidad Nacional de Cajamarca
Universidad Católica Sedes Sapientiae
Universidad Católica Santo Toribio de Mogrovejo
Universidad Nacional de Chimborazo
Universidad Técnica de Manabí
Universidad Técnica de Machala
Universidad Estatal Península de Santa Elena
Universidad Casa Grande
Universidad del Azuay
Universidad Católica de Santiago de Guayaquil
Universidad del Istmo (Guatemala)
Universidad del Valle de México
`);

export const institutos = lines(`
IES San Isidro (Madrid)
IES Ramiro de Maeztu (Madrid)
IES Cardenal Cisneros (Madrid)
IES Isabel la Católica (Madrid)
IES Lope de Vega (Madrid)
IES Cervantes (Madrid)
IES Barrio de Bilbao (Madrid)
IES Ciudad de los Poetas (Madrid)
IES Beatriz Galindo (Madrid)
IES Príncipe Felipe (Madrid)
IES Ortega y Gasset (Madrid)
IES Juan de la Cierva (Madrid)
IES Las Musas (Madrid)
IES Antonio Domínguez Ortiz (Madrid)
IES Julio Verne (Leganés)
IES La Serna (Fuenlabrada)
IES Arquitecto Peridis (Leganés)
IES Europa (Rivas-Vaciamadrid)
IES Complutense (Alcalá de Henares)
IES Antonio Machado (Alcalá de Henares)
Institut Jaume Balmes (Barcelona)
Institut Milà i Fontanals (Barcelona)
Institut Verdaguer (Barcelona)
Institut Joan Boscà (Barcelona)
Institut Menéndez y Pelayo (Barcelona)
Institut Montserrat (Barcelona)
Institut Poeta Maragall (Barcelona)
Institut Escola del Treball (Barcelona)
Institut Narcís Monturiol (Barcelona)
Institut Salvador Espriu (Barcelona)
Institut Vall d’Hebron (Barcelona)
Institut Barri Besòs (Barcelona)
Institut Quatre Cantons (Barcelona)
Institut Moisès Broggi (Barcelona)
Institut Bernat Metge (Barcelona)
Institut Lluís Vives (Barcelona)
Institut Bellvitge (L’Hospitalet de Llobregat)
Institut Mercè Rodoreda (L’Hospitalet de Llobregat)
Institut La Llauna (Badalona)
Institut Eugeni d’Ors (Badalona)
Institut Pau Vila (Sabadell)
Institut Ferran Casablancas (Sabadell)
Institut Terrassa (Terrassa)
Institut Investigador Blanxart (Terrassa)
Institut Lluís de Peguera (Manresa)
Institut Lluís de Requesens (Molins de Rei)
Institut Vicenç Plantada (Mollet del Vallès)
Institut Celestí Bellera (Granollers)
Institut Antoni Cumella (Granollers)
Institut Alexandre Deulofeu (Figueres)
Institut Ramon Muntaner (Figueres)
Institut Narcís Xifra i Masmitjà (Girona)
Institut Jaume Vicens Vives (Girona)
Institut Santiago Sobrequés i Vidal (Girona)
Institut Montilivi (Girona)
Institut La Garrotxa (Olot)
Institut Bosc de la Coma (Olot)
Institut Martí i Franquès (Tarragona)
Institut Campclar (Tarragona)
Institut Baix Camp (Reus)
Institut Gabriel Ferrater (Reus)
Institut Manuel de Montsuar (Lleida)
Institut Samuel Gili i Gaya (Lleida)
Institut Guindàvols (Lleida)
IES Lluís Vives (València)
IES Benlliure (València)
IES El Clot (València)
IES Abastos (València)
IES Jordi de Sant Jordi (València)
IES Misericòrdia (València)
IES Cid (València)
IES Sorolla (València)
IES Jorge Juan (Alicante)
IES Miguel Hernández (Alicante)
IES Figueras Pacheco (Alicante)
IES Playa San Juan (Alicante)
IES La Torreta (Elche)
IES Carrús (Elche)
IES Ribalta (Castelló de la Plana)
IES Penyagolosa (Castelló de la Plana)
IES Triana (Sevilla)
IES San Isidoro (Sevilla)
IES Velázquez (Sevilla)
IES Miguel Servet (Sevilla)
IES Martínez Montañés (Sevilla)
IES Murillo (Sevilla)
IES Portada Alta (Málaga)
IES Cánovas del Castillo (Málaga)
IES Vicente Espinel (Málaga)
IES Universidad Laboral (Málaga)
IES La Rosaleda (Málaga)
IES Padre Manjón (Granada)
IES Ángel Ganivet (Granada)
IES Mariana Pineda (Granada)
IES Alhambra (Granada)
IES Góngora (Córdoba)
IES Séneca (Córdoba)
IES Averroes (Córdoba)
IES Columela (Cádiz)
IES La Caleta (Cádiz)
IES Padre Luis Coloma (Jerez)
IES La Rábida (Huelva)
IES Fuentepiña (Huelva)
IES Celia Viñas (Almería)
IES Nicolás Salmerón y Alonso (Almería)
IES Virgen del Carmen (Jaén)
IES Jabalcuz (Jaén)
IES Miguel Servet (Zaragoza)
IES Goya (Zaragoza)
IES Pilar Lorengar (Zaragoza)
IES Ramón y Cajal (Huesca)
IES Bajo Aragón (Alcañiz)
IES Alfonso X el Sabio (Murcia)
IES Floridablanca (Murcia)
IES Saavedra Fajardo (Murcia)
IES Jiménez de la Espada (Cartagena)
IES Isaac Peral (Cartagena)
IES El Greco (Toledo)
IES Alfonso X el Sabio (Toledo)
IES Guadalerzas (Los Yébenes)
IES Bachiller Sabuco (Albacete)
IES Jorge Manrique (Ciudad Real)
IES Isabel de Castilla (Ávila)
IES Andrés Laguna (Segovia)
IES Zorrilla (Valladolid)
IES Núñez de Arce (Valladolid)
IES La Merced (Valladolid)
IES Cardenal López de Mendoza (Burgos)
IES Félix Rodríguez de la Fuente (Burgos)
IES Padre Isla (León)
IES Eras de Renueva (León)
IES Lucía de Medrano (Salamanca)
IES Francisco Salinas (Salamanca)
IES Claudio Moyano (Zamora)
IES Castelao (Vigo)
IES Santa Irene (Vigo)
IES do Castro (Vigo)
IES Alexandre Bóveda (Vigo)
IES Eusebio da Guarda (A Coruña)
IES Ramón Menéndez Pidal (A Coruña)
IES Rafael Dieste (A Coruña)
IES Rosalía de Castro (Santiago de Compostela)
IES Xelmírez I (Santiago de Compostela)
IES Lucus Augusti (Lugo)
IES Otero Pedrayo (Ourense)
IES Valle-Inclán (Pontevedra)
IES Sánchez Cantón (Pontevedra)
IES Alfonso II (Oviedo)
IES Aramo (Oviedo)
IES Jovellanos (Gijón)
IES Doña Jimena (Gijón)
IES Carreño Miranda (Avilés)
IES Santa Clara (Santander)
IES José María de Pereda (Santander)
IES Marqués de Santillana (Torrelavega)
IES Miguel de Unamuno (Bilbao)
IES Botikazar (Bilbao)
IES Koldo Mitxelena (Vitoria-Gasteiz)
IES Mendebaldea (Vitoria-Gasteiz)
IES Usandizaga-Peñaflorida-Amara (Donostia)
IES Xabier Zubiri Manteo (Donostia)
IES Plaza de la Cruz (Pamplona)
IES Basoko (Pamplona)
IES Navarro Villoslada (Pamplona)
IES Práxedes Mateo Sagasta (Logroño)
IES Hermanos D’Elhuyar (Logroño)
IES Zurbarán (Badajoz)
IES Bárbara de Braganza (Badajoz)
IES El Brocense (Cáceres)
IES Al-Qázeres (Cáceres)
IES Ramon Llull (Palma)
IES Joan Alcover (Palma)
IES Josep Maria Llompart (Palma)
IES Pasqual Calbó i Caldés (Maó)
IES Santa Maria d’Eivissa (Eivissa)
IES Pérez Galdós (Las Palmas de Gran Canaria)
IES Isabel de España (Las Palmas de Gran Canaria)
IES La Minilla (Las Palmas de Gran Canaria)
IES Andrés Bello (Santa Cruz de Tenerife)
IES Canarias Cabrera Pinto (La Laguna)
IES César Manrique (Arrecife)
IES Siete Colinas (Ceuta)
IES Leopoldo Queipo (Melilla)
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

const normalize = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

export function suggest(input, values, id) {
  const panel = document.createElement("div");
  panel.className = "study-suggestions";
  panel.id = id;
  panel.hidden = true;
  panel.setAttribute("role", "listbox");
  panel.setAttribute("aria-label", "Sugerencias");
  input.parentElement.classList.add("suggest-field");
  input.after(panel);
  input.autocomplete = "off";
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", id);
  const items = [...new Set(values)].map(value => ({ value, key:normalize(value) }));
  let matches = [];
  let active = -1;

  function close() {
    panel.hidden = true;
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function pick(value) {
    input.value = value;
    close();
  }

  function paint() {
    close();
    const words = normalize(input.value.trim()).split(/\s+/);
    if (!words[0]) return;
    matches = items.filter(item => words.every(word => item.key.includes(word))).slice(0, 6);
    panel.replaceChildren();
    matches.forEach(({value}, index) => {
      const row = document.createElement("div");
      row.id = id + "-" + index;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", "false");
      row.style.setProperty("--suggestion-delay", index * 24 + "ms");
      row.textContent = value;
      row.addEventListener("mousedown", event => event.preventDefault());
      row.addEventListener("click", () => pick(value));
      panel.append(row);
    });
    panel.hidden = !matches.length;
    input.setAttribute("aria-expanded", String(!panel.hidden));
  }

  close();
  input.addEventListener("input", paint);
  input.addEventListener("focus", paint);
  input.addEventListener("blur", close);
  input.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") { close(); return; }
    if (panel.hidden) return;
    if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      pick(matches[active].value);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      active = event.key === "ArrowDown"
        ? (active + 1) % matches.length
        : (active <= 0 ? matches.length - 1 : active - 1);
      [...panel.children].forEach((row, i) => row.setAttribute("aria-selected", String(i === active)));
      input.setAttribute("aria-activedescendant", panel.children[active].id);
      panel.children[active].scrollIntoView({block:"nearest"});
    }
  });
}
