import * as THREE from 'three';
const $ = selector => document.querySelector(selector), vector = (x, y, z) => new THREE.Vector3(x, y, z);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0xd0dce3);
escena.fog = new THREE.Fog(0xb1bec5, 45, 85);
const camara = new THREE.PerspectiveCamera(67, innerWidth / innerHeight, .08, 100);
camara.rotation.order = 'YXZ';
// Canvas principal: Three.js dibuja el entorno 3D mediante WebGL.
const canvas = document.getElementById('MiMundo');
let renderizador;
try {
    renderizador = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        powerPreference: 'high-performance'
    });
}
catch (e) {
    $('#error').hidden = false;
    $('#error').textContent = 'No se pudo iniciar WebGL. Activa la aceleración gráfica del navegador.';
    throw e;
}
renderizador.setSize(innerWidth, innerHeight);
renderizador.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.16;
renderizador.outputColorSpace = THREE.SRGBColorSpace;
escena.add(new THREE.HemisphereLight(0xe9f5ff, 0x535860, 2.05), new THREE.AmbientLight(0xf3f2e7, .34));
const sol = new THREE.DirectionalLight(0xffedcf, 2.8);
sol.position.set(-12, 16, 12);
sol.castShadow = true;
Object.assign(sol.shadow.camera, {
    left: -25,
    right: 25,
    top: 28,
    bottom: -28,
    near: 1,
    far: 65
});
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.normalBias = .04;
sol.shadow.bias = -.0002;
escena.add(sol, sol.target);
const animaciones = [], obstaculos = [], objetosInteractivos = [];
export { $, animaciones, camara, canvas, escena, objetosInteractivos, obstaculos, renderizador, vector };
