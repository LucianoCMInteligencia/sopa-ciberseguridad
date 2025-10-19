document.addEventListener('DOMContentLoaded', () => {
  const gameData = [
    { title: 'La Seguridad informática', words: ['Firewall','Antivirus','Malware','Phishing'] },
    { title: 'Medidas de seguridad pasiva', words: ['Backup','Cifrado','Contraseña','UPS'] },
    { title: 'Dispositivos de almacenamiento y copias de seguridad', words: ['NAS','RAID','Cloud','SAN'] },
    { title: 'Aseguramiento de la privacidad', words: ['VPN','Anonimato','Cookies','Token'] },
    { title: 'Medidas de seguridad activa', words: ['Pentesting','Honeypot','IDS','IPS'] },
    { title: 'Cortafuegos en equipos y servidores', words: ['ACL','NAT','DMZ','Proxy'] },
    { title: 'Despliegue de servidores proxy', words: ['Proxy','Caché','Filtrado','Autenticación'] },
    { title: 'Cumplimiento de la legislación y de las normas sobre la seguridad (INCIBE)', words: ['ENS','RGPD','LOPDGDD','INCIBE'] },
    { title: 'Buenas prácticas y concienciación', words: ['MFA','Passphrase', {label:'SocialEngineering', grid:'SOCIALENG'}, 'Updates'] }
  ];

  const dictionary = {
    'ACL':'Access Control List (Lista de Control de Acceso). Conjunto de reglas que define qué usuarios o sistemas pueden acceder a recursos y con qué permisos.',
    'Adware':'Software que muestra anuncios y puede recopilar datos de navegación.',
    'Anonimato':'Capacidad de actuar en la red sin revelar la identidad real del usuario.',
    'Antivirus':'Programa que detecta, bloquea y elimina software malicioso.',
    'Autenticación':'Proceso de verificación de identidad (por ejemplo, usuario + contraseña o MFA).',
    'Backup':'Copia de seguridad de datos para recuperación ante fallos o pérdidas.',
    'Caché':'Almacenamiento temporal que acelera la entrega de contenidos al usuario.',
    'CERT':'Equipo de Respuesta ante Incidentes de Seguridad Informática (Computer Emergency Response Team).',
    'Cifrado':'Transformación de datos a un formato ilegible sin la clave adecuada.',
    'Cloud':'Infraestructura y servicios remotos accesibles por Internet (computación en la nube).',
    'Contraseña':'Secreto que permite la autenticación. Debe ser robusta y única.',
    'Cookies':'Ficheros que un sitio web guarda en el navegador con información de la visita.',
    'DMZ':'Zona desmilitarizada: subred que separa la LAN de Internet para añadir seguridad.',
    'ENS':'Esquema Nacional de Seguridad de España: marco para la seguridad en la administración electrónica.',
    'Filtrado':'Aplicación de reglas para permitir o bloquear tráfico/red o contenidos.',
    'Firewall':'Cortafuegos: sistema que controla el tráfico de red según políticas.',
    'Honeypot':'Recurso señuelo diseñado para atraer atacantes y estudiar sus técnicas.',
    'IDS':'Intrusion Detection System: detecta actividades maliciosas o violaciones de políticas.',
    'INCIBE':'Instituto Nacional de Ciberseguridad de España. Ofrece guías y soporte.',
    'IPS':'Intrusion Prevention System: bloquea o mitiga actividades maliciosas detectadas.',
    'LOPD':'Ley Orgánica de Protección de Datos (histórica). Hoy se aplica LOPDGDD junto al RGPD.',
    'LOPDGDD':'Ley Orgánica de Protección de Datos y garantía de los derechos digitales vigente en España junto al RGPD.',
    'Malware':'Software malicioso (virus, gusanos, troyanos, ransomware, etc.).',
    'MFA':'Autenticación multifactor: combina dos o más factores (algo que sabes/tienes/eres).',
    'NAS':'Network Attached Storage: dispositivo de almacenamiento conectado a la red.',
    'NAT':'Network Address Translation: traducción de direcciones para compartir IP públicas.',
    'Passphrase':'Frase larga y fácil de recordar usada como clave robusta.',
    'Pentesting':'Pruebas de intrusión autorizadas para evaluar la seguridad.',
    'Phishing':'Suplantación de identidad para robar credenciales o datos.',
    'Proxy':'Servidor intermediario entre cliente y recurso final (caché, filtrado, privacidad).',
    'RAID':'Arreglo de discos que mejora rendimiento y/o tolerancia a fallos mediante redundancia.',
    'Ransomware':'Malware que cifra archivos y exige un rescate para su recuperación.',
    'RGPD':'Reglamento General de Protección de Datos de la UE.',
    'SAN':'Storage Area Network: red de alta velocidad para almacenamiento.',
    'SocialEngineering':'Ingeniería social: técnicas de manipulación para que personas revelen información o realicen acciones.',
    'Spyware':'Software espía que recopila información sin consentimiento.',
    'Token':'Elemento (físico o lógico) que participa en la autenticación/ autorización.',
    'Trojan':'Troyano: malware que se disfraza de software legítimo.',
    'UPS':'Sistema de Alimentación Ininterrumpida (SAI) que da energía de respaldo.',
    'Updates':'Actualizaciones de software/sistema para corregir fallos y vulnerabilidades.',
    'VPN':'Red privada virtual que cifra la conexión a través de Internet.'
  };

  const toObj = (w) => (typeof w === 'string' ? { label: w, grid: w.toUpperCase() } : { label: w.label, grid: (w.grid || w.label).toUpperCase() });
  const getWordsObj = (page) => page.words.map(toObj);

  let currentPageIndex = 0;
  const GRID_SIZE = 15;
  let grid = [];
  let pageWords = [];
  let isSelecting = false;
  let startCell = null;
  let selectedCells = [];
  const allWordsFound = {};
  const placements = {};

  const mainContent = document.getElementById('main-content');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const dictBtn = document.getElementById('dict-btn');
  const pageIndicator = document.getElementById('page-indicator');
  const modal = document.getElementById('definition-modal');
  const modalTerm = document.getElementById('modal-term');
  const modalDefinition = document.getElementById('modal-definition');
  const closeBtn = document.querySelector('.close-button');
  const hintBtn = document.getElementById('hint-btn');
  const resetBtn = document.getElementById('reset-btn');
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');

  const STORAGE_KEY = 'sopa_ciberseguridad_progreso_v5';

  function saveProgress(){
    const obj = {};
    Object.keys(allWordsFound).forEach(k => obj[k] = Array.from(allWordsFound[k]));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  }
  function loadProgress(){
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return;
    try{
      const obj = JSON.parse(raw);
      Object.keys(obj).forEach(k => allWordsFound[k] = new Set(obj[k]));
    }catch(e){}
  }
  function clearProgress(){
    localStorage.removeItem(STORAGE_KEY);
    Object.keys(allWordsFound).forEach(k => allWordsFound[k].clear());
  }

  function init(){
    gameData.forEach((_, idx) => { 
      if(!allWordsFound[idx]) allWordsFound[idx] = new Set();
      placements[idx] = {};
    });
    loadProgress();
    createPages();
    bindGlobalEvents();
    showPage(currentPageIndex);
  }

  function bindGlobalEvents(){
    prevBtn.addEventListener('click', () => changePage(-1));
    nextBtn.addEventListener('click', () => changePage(1));
    dictBtn.addEventListener('click', showDictionary);
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeModal(); });
    modal.addEventListener('click', (e) => { if(e.target === modal) closeModal(); });
    hintBtn.addEventListener('click', showHint);
    resetBtn.addEventListener('click', () => {
      if(confirm('¿Seguro que quieres reiniciar el juego y borrar el progreso?')){
        clearProgress();
        showPage(0);
      }
    });
    searchBtn.addEventListener('click', () => runSearch(searchInput.value));
    searchInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') runSearch(searchInput.value); });
  }

  function createPages(){
    mainContent.innerHTML = '';
    gameData.forEach((pageData, index) => {
      const page = document.createElement('div');
      page.className = 'page';
      page.id = `page-${index}`;
      page.innerHTML = `
        <div class="game-area">
          <div id="grid-container-${index}" class="grid-container" aria-label="Sopa de letras"></div>
          <div class="words-list-container">
            <h3>${pageData.title}</h3>
            <ul id="words-list-${index}" class="words-list"></ul>
          </div>
        </div>
      `;
      mainContent.appendChild(page);
    });

    const resultsPage = document.createElement('div');
    resultsPage.className = 'page';
    resultsPage.id = 'page-results';
    resultsPage.innerHTML = `
      <div id="results-page">
        <h2>Resultados y progreso</h2>
        <p>Resumen de palabras encontradas por página.</p>
        <ul id="results-list"></ul>
      </div>
    `;
    mainContent.appendChild(resultsPage);

    const dictPage = document.createElement('div');
    dictPage.className = 'page';
    dictPage.id = 'page-dictionary';
    dictPage.innerHTML = `<div id="dictionary-page"><h2>Diccionario de Ciberseguridad A–Z</h2><dl id="dictionary-list"></dl></div>`;
    mainContent.appendChild(dictPage);
  }

  const directions = [
    {r:0,c:1},{r:0,c:-1},{r:1,c:0},{r:-1,c:0},
    {r:1,c:1},{r:-1,c:-1},{r:1,c:-1},{r:-1,c:1}
  ];

  function generateWordSearch(pageIndex){
    pageWords = getWordsObj(gameData[pageIndex]);
    placements[pageIndex] = {};
    let attempts = 0, success = false;
    while(attempts < 200 && !success){
      attempts++;
      grid = Array.from({length: 15}, () => Array(15).fill(''));
      placements[pageIndex] = {};
      success = placeAllWords(pageIndex);
    }
    if(!success){ alert('No se pudo generar el tablero con todas las palabras. Pulsa "Reiniciar".'); }
    fillGrid();
    renderGrid(pageIndex);
    renderWordsList(pageIndex);
  }

  function placeAllWords(pageIndex){
    for(const {grid:word} of pageWords){
      if(!placeSingleWord(pageIndex, word)) return false;
    }
    const placed = Object.keys(placements[pageIndex]);
    return pageWords.every(w => placed.includes(w.grid));
  }

  function placeSingleWord(pageIndex, word){
    let placed = false, tries = 0;
    while(!placed && tries < 800){
      const dir = directions[Math.floor(Math.random()*directions.length)];
      const row = Math.floor(Math.random()*15);
      const col = Math.floor(Math.random()*15);
      if(canPlaceWord(word, row, col, dir)){
        const coords = [];
        for(let i=0;i<word.length;i++){
          const r = row + i*dir.r;
          const c = col + i*dir.c;
          grid[r][c] = word[i];
          coords.push({row:r,col:c});
        }
        placements[pageIndex][word] = coords;
        placed = true;
      }
      tries++;
    }
    return placed;
  }

  function canPlaceWord(word, r0, c0, dir){
    const r1 = r0 + (word.length-1)*dir.r;
    const c1 = c0 + (word.length-1)*dir.c;
    if(r1<0 || r1>=15 || c1<0 || c1>=15) return false;
    for(let i=0;i<word.length;i++){
      const r = r0 + i*dir.r;
      const c = c0 + i*dir.c;
      const ch = grid[r][c];
      if(ch !== '' && ch !== word[i]) return false;
    }
    return true;
  }

  function fillGrid(){
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(let r=0;r<15;r++){
      for(let c=0;c<15;c++){
        if(grid[r][c] === '') grid[r][c] = letters[Math.floor(Math.random()*letters.length)];
      }
    }
  }

  function renderGrid(pageIndex){
    const container = document.getElementById(`grid-container-${pageIndex}`);
    container.innerHTML = '';
    for(let r=0;r<15;r++){
      for(let c=0;c<15;c++){
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.textContent = grid[r][c];
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.addEventListener('mousedown', handleMouseDown);
        cell.addEventListener('mousemove', handleMouseMove);
        cell.addEventListener('mouseup', handleMouseUp);
        container.appendChild(cell);
      }
    }
  }

  function renderWordsList(pageIndex){
    const list = document.getElementById(`words-list-${pageIndex}`);
    list.innerHTML = '';
    const found = allWordsFound[pageIndex] || new Set();
    pageWords.forEach(({label, grid}) => {
      const li = document.createElement('li');
      li.textContent = label;
      li.dataset.term = label.toUpperCase();
      if(found.has(grid)) li.classList.add('found');
      li.addEventListener('click', () => showModal(label.toUpperCase()));
      list.appendChild(li);
    });
  }

  function showPage(index){
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    if(index < gameData.length){
      document.getElementById(`page-${index}`).classList.add('active');
      pageIndicator.textContent = `Página ${index+1} de ${gameData.length+1} — ${gameData[index].title}`;
      generateWordSearch(index);
    }else if(index === gameData.length){
      pageIndicator.textContent = `Resultados (página ${index+1} de ${gameData.length+1})`;
      showResults();
    }else if(index === gameData.length+1){
      showDictionary(); return;
    }
    currentPageIndex = index;
    updateNavButtons();
  }

  function changePage(delta){
    const newIndex = currentPageIndex + delta;
    if(newIndex < 0 || newIndex > gameData.length) return;
    showPage(newIndex);
  }

  function updateNavButtons(){
    prevBtn.disabled = currentPageIndex === 0;
    if(currentPageIndex === gameData.length - 1){
      nextBtn.textContent = 'Ver resultados';
    }else if(currentPageIndex >= gameData.length){
      nextBtn.textContent = 'Fin'; nextBtn.disabled = true;
    }else{
      nextBtn.textContent = 'Siguiente'; nextBtn.disabled = false;
    }
  }

  function handleMouseDown(e){
    isSelecting = true;
    const cell = e.target;
    startCell = { row: +cell.dataset.row, col: +cell.dataset.col };
    selectedCells = [cell];
    cell.classList.add('selecting');
  }
  function handleMouseMove(e){
    if(!isSelecting) return;
    document.querySelectorAll(`#grid-container-${currentPageIndex} .grid-cell.selecting`).forEach(el => el.classList.remove('selecting'));
    selectedCells = [];
    const end = { row: +e.target.dataset.row, col: +e.target.dataset.col };
    const path = getPath(startCell.row, startCell.col, end.row, end.col);
    path.forEach(({row,col}) => {
      const cell = document.querySelector(`#grid-container-${currentPageIndex} .grid-cell[data-row='${row}'][data-col='${col}']`);
      if(cell){ cell.classList.add('selecting'); selectedCells.push(cell); }
    });
  }
  function handleMouseUp(){
    if(!isSelecting) return;
    isSelecting = false;
    const letters = selectedCells.map(c => c.textContent).join('');
    const rev = letters.split('').reverse().join('');
    const valid = new Set(pageWords.map(w => w.grid));
    const foundSet = allWordsFound[currentPageIndex];
    let match = null;
    if(valid.has(letters)) match = letters; else if(valid.has(rev)) match = rev;
    if(match && !foundSet.has(match)){
      foundSet.add(match);
      selectedCells.forEach(c => c.classList.add('found'));
      const related = pageWords.find(w => w.grid === match);
      if(related){
        const li = document.querySelector(`#words-list-${currentPageIndex} li[data-term='${related.label.toUpperCase()}']`);
        if(li) li.classList.add('found');
      }
      saveProgress();
    }
    document.querySelectorAll(`#grid-container-${currentPageIndex} .grid-cell.selecting`).forEach(el => el.classList.remove('selecting'));
    selectedCells = []; startCell = null;
  }
  function getPath(r1,c1,r2,c2){
    const path = []; const dr = Math.sign(r2 - r1); const dc = Math.sign(c2 - c1);
    if(r1===r2 || c1===c2 || Math.abs(r1-r2)===Math.abs(c1-c2)){
      let r=r1, c=c1; while(true){ path.push({row:r, col:c}); if(r===r2 && c===c2) break; r += dr; c += dc; }
    }
    return path;
  }

  function showModal(term){
    modalTerm.textContent = term;
    modalDefinition.textContent = dictionary[term] || 'Definición no encontrada (añadiremos esta entrada en el diccionario).';
    modal.style.display = 'block'; modal.setAttribute('aria-hidden','false');
  }
  function closeModal(){ modal.style.display = 'none'; modal.setAttribute('aria-hidden','true'); }

  function showDictionary(){
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const dictPage = document.getElementById('page-dictionary');
    const dictList = document.getElementById('dictionary-list'); dictList.innerHTML = '';
    Object.keys(dictionary).sort((a,b)=>a.localeCompare(b, 'es')).forEach(term => {
      const dt = document.createElement('dt'); dt.textContent = term;
      const dd = document.createElement('dd'); dd.textContent = dictionary[term];
      dictList.appendChild(dt); dictList.appendChild(dd);
    });
    dictPage.classList.add('active'); pageIndicator.textContent = 'Diccionario A–Z';
    prevBtn.style.visibility = 'hidden'; nextBtn.style.visibility = 'hidden';
    const restore = () => { prevBtn.style.visibility = 'visible'; nextBtn.style.visibility = 'visible';
      dictBtn.textContent = 'Diccionario A–Z'; dictBtn.onclick = showDictionary; showPage(currentPageIndex); };
    dictBtn.textContent = 'Volver al juego'; dictBtn.onclick = restore;
  }

  function showHint(){
    if(currentPageIndex >= gameData.length) return;
    const found = allWordsFound[currentPageIndex] || new Set();
    const pending = pageWords.filter(w => !found.has(w.grid));
    if(pending.length === 0) return;
    highlightGridWord(pending[Math.floor(Math.random()*pending.length)].grid);
  }

  function runSearch(query){
    if(!query) return;
    const normalized = query.replace(/\s+/g,'').toUpperCase();
    const byLabel = pageWords.find(w => w.label.toUpperCase() === normalized);
    if(byLabel){ highlightGridWord(byLabel.grid); return; }
    const byGrid = pageWords.find(w => w.grid === normalized);
    if(byGrid){ highlightGridWord(byGrid.grid); return; }
    alert(`La palabra "${query}" no está en la lista de esta página.`);
  }

  function highlightGridWord(gridWord){
    const coords = (placements[currentPageIndex] || {})[gridWord];
    if(!coords){ alert('La palabra aún no se ha colocado en el tablero.'); return; }
    document.querySelectorAll(`#grid-container-${currentPageIndex} .grid-cell.hint`).forEach(el => el.classList.remove('hint'));
    coords.forEach(({row,col}) => {
      const cell = document.querySelector(`#grid-container-${currentPageIndex} .grid-cell[data-row='${row}'][data-col='${col}']`);
      if(cell) cell.classList.add('hint');
    });
    setTimeout(() => {
      coords.forEach(({row,col}) => {
        const cell = document.querySelector(`#grid-container-${currentPageIndex} .grid-cell[data-row='${row}'][data-col='${col}']`);
        if(cell) cell.classList.remove('hint');
      });
    }, 2500);
  }

  function showResults(){
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById('page-results');
    const list = document.getElementById('results-list'); list.innerHTML='';
    let globalCount = 0;
    gameData.forEach((p, idx) => {
      const words = getWordsObj(p);
      const found = allWordsFound[idx] || new Set();
      const h3 = document.createElement('h3');
      h3.textContent = `${p.title} — ${found.size}/${words.length}`; list.appendChild(h3);
      words.forEach(w => { if(found.has(w.grid)){ const li = document.createElement('li'); li.textContent = w.label; list.appendChild(li); globalCount++; } });
    });
    if(globalCount === 0){ const li=document.createElement('li'); li.textContent='Aún no has encontrado ninguna palabra. ¡Sigue jugando!'; list.appendChild(li); }
    page.classList.add('active');
  }

  init();
});
