// Menyalin three.js (+ loader model GLTF/OBJ untuk objek Editor Peta) dari node_modules ke folder lib/ supaya game jalan tanpa internet
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, '..', 'node_modules', 'three'), L = path.join(__dirname, '..', 'lib');
const F = [['build/three.min.js', 'three.min.js'], ['examples/js/loaders/GLTFLoader.js', 'GLTFLoader.js'], ['examples/js/loaders/OBJLoader.js', 'OBJLoader.js']];
if (fs.existsSync(path.join(T, F[0][0]))) {
  fs.mkdirSync(L, { recursive: true });
  for (const [s, d] of F) if (fs.existsSync(path.join(T, s))) fs.copyFileSync(path.join(T, s), path.join(L, d));
  console.log('three.js + loader disalin ke lib/');
} else console.log('three.js belum terpasang, lewati.');
