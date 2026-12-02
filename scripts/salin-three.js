// Menyalin three.js dari node_modules ke folder lib/ supaya game jalan tanpa internet
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'node_modules', 'three', 'build', 'three.min.js');
const dst = path.join(__dirname, '..', 'lib', 'three.min.js');
if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); console.log('three.js disalin ke lib/'); }
else console.log('three.js belum terpasang, lewati.');
