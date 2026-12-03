// Sincronizza i file del renderer dentro mobile/www per la build Capacitor.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const www = path.join(root, 'mobile', 'www');
fs.mkdirSync(www, { recursive: true });
fs.mkdirSync(path.join(www, 'vendor'), { recursive: true });

// file del renderer copiati identici
for (const f of ['predict.js', 'app.js', 'styles.css', 'logo.svg']) {
  const src = path.join(root, 'renderer', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(www, f));
}

// libreria classeviva come modulo ES, senza gli import di fs/path (solo Node)
const libDst = path.join(www, 'vendor', 'classevivapi.js');
fs.mkdirSync(path.join(www, 'vendor'), { recursive: true });
let lib = fs.readFileSync(
  path.join(root, 'node_modules', 'classevivapi.js', 'dist', 'index.js'),
  'utf8'
);
lib = lib.replace("import fs from 'fs';", 'const fs = undefined;')
         .replace("import path from 'path';", 'const path = undefined;');
fs.writeFileSync(libDst, lib);

// versione dell'app iniettata nello shim mobile
const version = require(path.join(root, 'package.json')).version;

// librerie vendor (Shoelace, GSAP, ECharts)
fs.cpSync(path.join(root, 'renderer', 'vendor'), path.join(www, 'vendor'), { recursive: true });

// index.html: copia con script adattati per mobile (moduli: shim poi app)
const html = fs.readFileSync(path.join(root, 'renderer', 'index.html'), 'utf8');
const mobileHtml = html
  .replace('<script src="predict.js"></script>', '<script src="predict.js"></script>')
  .replace('<script src="app.js"></script>',
    '<script>window.process = window.process || { env: {} };</script>\n  <script type="module" src="api-shim.js"></script>\n  <script type="module" src="app.js"></script>');
fs.writeFileSync(path.join(www, 'index.html'), mobileHtml);

// shim: versione sostituita al placeholder
const shimDst = path.join(www, 'api-shim.js');
fs.copyFileSync(path.join(root, 'mobile', 'shims', 'api-shim.js'), shimDst);
let shim = fs.readFileSync(shimDst, 'utf8');
shim = shim.replace("'__APP_VERSION__'", `'${version}'`);
fs.writeFileSync(shimDst, shim);

console.log('mobile/www sincronizzato');
