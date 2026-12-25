// js/cv-nombres.js — Nombres oficiales de programas y herramientas, para que «Revisión» sugiera cómo se escriben. Solo sugiere: nunca cambia nada solo.
// Pieza PURA. Para añadir un nombre, escríbelo tal como lo escribe su fabricante en la lista que corresponda (separados por «|»).
// No van nombres de una o dos letras (R, C, Go): se confunden con cualquier cosa.

const NOMBRES = [
    // oficina y colaboración
    'Microsoft|Office|Word|Excel|PowerPoint|Outlook|OneNote|OneDrive|SharePoint|Microsoft Teams|Teams|Microsoft Access|Microsoft Project|Visio|Power BI|Power Query|Power Pivot|Power Automate|Power Apps',
    'Google|Google Docs|Google Sheets|Google Slides|Google Drive|Google Forms|Google Meet|Google Analytics|Google Ads|Looker Studio|Zoom|Slack|Discord|Trello|Notion|Jira|Asana|ClickUp|Miro|Confluence|WhatsApp|LibreOffice',
    // diseño, audio y video
    'Adobe|Photoshop|Adobe Illustrator|Illustrator|InDesign|Premiere Pro|After Effects|Lightroom|Adobe Acrobat|Adobe XD|Figma|Canva|CorelDRAW|Blender|GIMP|Inkscape|SketchUp|DaVinci Resolve|CapCut|OBS Studio|Audacity|Final Cut Pro',
    // programación
    'Visual Studio|Visual Studio Code|IntelliJ IDEA|PyCharm|Eclipse|NetBeans|Android Studio|Xcode|Sublime Text|Notepad++|Jupyter Notebook|Google Colab|Git|GitHub|GitLab|Bitbucket|Postman|Docker|Kubernetes|Jenkins|Linux|Ubuntu|Windows|macOS',
    'Python|Java|JavaScript|TypeScript|HTML|CSS|PHP|Kotlin|Swift|Ruby|Rust|Dart|Scala|Django|Flask|FastAPI|Spring Boot|Laravel|React|React Native|Angular|Vue.js|Node.js|Next.js|Express|Bootstrap|Tailwind CSS|jQuery|Flutter|WordPress|Unity|Unreal Engine|Selenium|Cisco Packet Tracer|Wireshark|VirtualBox|VMware|Arduino|Raspberry Pi',
    // datos, bases de datos y nube
    'SQL|SQL Server|MySQL|PostgreSQL|MongoDB|SQLite|MariaDB|Oracle|Redis|Firebase|Supabase|PL/SQL|DBeaver|pgAdmin|MySQL Workbench|Power Designer|ERwin|Tableau|Qlik Sense|SPSS|Stata|Minitab|SAS|RStudio|Anaconda|Pandas|NumPy|TensorFlow|PyTorch|Apache Spark|Hadoop|AWS|Azure|Google Cloud|Salesforce|SAP|Odoo',
    // ingeniería, procesos y simulación
    'AutoCAD|Autodesk|Revit|Civil 3D|Inventor|Fusion 360|SolidWorks|CATIA|Navisworks|ArcGIS|QGIS|ETABS|SAP2000|S10|MATLAB|Simulink|Octave|LabVIEW|Multisim|Proteus|ANSYS|Aspen Plus|Aspen HYSYS|Arena|ProModel|FlexSim|AnyLogic|Vensim|Stella|Bizagi|Bizagi Modeler|LINGO|LINDO|OpenSolver|Solver|Crystal Ball|StarUML|Enterprise Architect|Lucidchart|Draw.io|WinQSB|Primavera P6|SCADA',
    // contabilidad, gestión y otras carreras
    'CONCAR|Siscont|Contasis|SIAF|SIGA-MEF|SEACE|QuickBooks|Mendeley|Zotero|LaTeX|Overleaf|ATLAS.ti|NVivo|EpiInfo|Turnitin|HubSpot|Mailchimp|Meta Business Suite|Hootsuite|Shopify',
].join('|').split('|');

// Palabras que existen por sí mismas y se parecen a un nombre: no se sugiere nada.
const NO_TOCAR = new Set(['canvas', 'redes', 'firma', 'state', 'stack', 'flash', 'words', 'team', 'arenas', 'unit']);
const NIVEL = /^(basico|basica|intermedio|intermedia|avanzado|avanzada|nivel|\(|\))$/;
const MIN_PARECIDO = 5;   // con nombres más cortos, una letra distinta suele ser otra cosa

const plano = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const clave = (s) => plano(s).replace(/[\s\-_.]/g, '');
const POR_CLAVE = new Map();
NOMBRES.forEach((n) => { if (!POR_CLAVE.has(clave(n))) POR_CLAVE.set(clave(n), n); });

// ¿Difieren en una sola letra (cambiada, sobrante, faltante o dos vecinas invertidas)?
function unaLetra(a, b) {
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    const [corto, largo] = a.length < b.length ? [a, b] : [b, a];
    return corto.slice(i) === largo.slice(i + 1);
}

function parecido(k) {
    if (NO_TOCAR.has(k)) return null;
    const hay = [...POR_CLAVE].filter(([c]) => c.length >= MIN_PARECIDO && k.length >= 4 && unaLetra(k, c)).map(([, n]) => n);
    return hay.length === 1 ? hay[0] : null;   // si hay dos candidatos, mejor callar
}

const IDIOMAS = ['Inglés', 'Portugués', 'Francés', 'Alemán', 'Italiano', 'Chino mandarín', 'Japonés', 'Coreano', 'Ruso', 'Árabe', 'Quechua', 'Aimara', 'Neerlandés', 'Catalán', 'Hindi', 'Turco', 'Polaco', 'Sueco', 'Lengua de señas'];
const NIVELES = { basico: 'Básico', basica: 'Básico', intermedio: 'Intermedio', intermedia: 'Intermedio', avanzado: 'Avanzado', avanzada: 'Avanzado', nativo: 'Nativo', nativa: 'Nativo' };
// Fuera de «Software» estos pueden ser otra cosa (la arena de un ensayo, una placa Arduino como equipo): no se propone moverlos.
const DUDOSOS = new Set(['arena', 'stella', 'make', 'office', 'inventor', 'express', 'unity', 'solver', 'rust', 'swift', 'teams', 'arduino', 'raspberrypi']);

// ¿Lo escrito (todo el texto, sin contar el nivel) es un programa o un idioma? Sirve para avisar que está en otro grupo.
export function queEs(texto) {
    const palabras = String(texto ?? '').replace(/[()\-–:,]/g, ' ').trim().split(/\s+/).filter(Boolean);
    let nivel = '';
    while (palabras.length > 1 && (NIVELES[plano(palabras.at(-1))] || plano(palabras.at(-1)) === 'nivel')) nivel = NIVELES[plano(palabras.pop())] || nivel;
    const k = clave(palabras.join(' '));
    const idioma = IDIOMAS.find((n) => clave(n) === k);
    if (idioma) return { tipo: 'idioma', nombre: idioma, nivel };
    const programa = POR_CLAVE.get(k) || parecido(k);
    return programa && !DUDOSOS.has(clave(programa)) ? { tipo: 'programa', nombre: programa, nivel } : null;
}

// Devuelve el texto corregido, o null si no hay nada que sugerir.
export function sugerirNombre(texto) {
    const original = String(texto ?? '').trim().replace(/\s+/g, ' ');
    if (!original) return null;
    const palabras = original.split(' ').map((p) => { const m = p.match(/^([("«]*)(.*?)([)"»,;:.]*)$/); return { a: m[1], c: m[2], z: m[3] }; });
    const salida = [];
    for (let i = 0; i < palabras.length;) {
        let usado = 0;
        for (let n = Math.min(4, palabras.length - i); n > 0 && !usado; n--) {
            const trozo = palabras.slice(i, i + n);
            const oficial = POR_CLAVE.get(clave(trozo.map((p) => p.c).join(' ')));
            if (oficial) { salida.push(trozo[0].a + oficial + trozo[n - 1].z); usado = n; }
        }
        if (!usado) { const p = palabras[i]; salida.push(p.a + p.c + p.z); usado = 1; }
        i += usado;
    }
    let nuevo = salida.join(' ');
    if (nuevo === original) {
        // Una letra mal: solo se compara el nombre completo (sin las palabras de nivel), para no «corregir» palabras sueltas de una frase.
        let fin = palabras.length; while (fin > 1 && NIVEL.test(plano(palabras[fin - 1].c))) fin--;
        const base = palabras.slice(0, fin).map((p) => p.a + p.c + p.z).join(' ');
        const n = parecido(clave(base));
        if (n) nuevo = [n, ...palabras.slice(fin).map((p) => p.a + p.c + p.z)].join(' ');
    }
    return nuevo === original ? null : nuevo;
}
