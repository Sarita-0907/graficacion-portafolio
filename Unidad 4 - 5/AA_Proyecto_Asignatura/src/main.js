import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';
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
    renderizador = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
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
Object.assign(sol.shadow.camera, { left: -25, right: 25, top: 28, bottom: -28, near: 1, far: 65 });
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.normalBias = .04;
sol.shadow.bias = -.0002;
escena.add(sol, sol.target);
const animaciones = [], obstaculos = [], objetosInteractivos = [];
function textura(tipo, repeticionX = 1, repeticionY = 1) {
    let c = document.createElement('canvas'); c.width = c.height = 256; let g = c.getContext('2d'); const colores = { piso: '#9ba3a8', pared: '#d4d9da', metal: '#b0b9bf', caucho: '#4c5051', madera: '#9c7755', tierra: '#70523d' }; g.fillStyle = colores[tipo]; g.fillRect(0, 0, 256, 256); let semilla = 29; for (let i = 0; i < 8500; i++) {
        semilla = (semilla * 16807) % 2147483647;
        let x = semilla % 256;
        semilla = (semilla * 16807) % 2147483647;
        let y = semilla % 256;
        g.fillStyle = i % 2 ? '#ffffff17' : '#00000019';
        g.fillRect(x, y, tipo === 'metal' ? 18 : tipo === 'madera' ? 35 : 2, 1);
    } if (tipo === 'piso') {
        g.strokeStyle = '#636e76';
        g.lineWidth = 2;
        g.strokeRect(0, 0, 256, 256);
    } if (tipo === 'madera') {
        g.strokeStyle = '#573a282e';
        for (let y = 0; y < 256; y += 20) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(256, y + 2);
            g.stroke();
        }
    } if (tipo === 'caucho') {
        g.strokeStyle = '#303538';
        for (let y = 0; y < 256; y += 18) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(256, y);
            g.stroke();
        }
    } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeticionX, repeticionY); t.anisotropy = Math.min(renderizador.capabilities.getMaxAnisotropy(), 8); return t;
}
const crearMaterial = (color, p = {}) => new THREE.MeshStandardMaterial({ color, ...p }), texturaMetal = textura('metal'), texturaPared = textura('pared', 3, 1);
const materiales = { piso: crearMaterial(0xffffff, { map: textura('piso', 24, 29), roughness: .87 }), pared: crearMaterial(0xe1e7e8, { map: texturaPared, roughness: .85 }), acero: crearMaterial(0x9eacb6, { map: texturaMetal, roughness: .38, metalness: .52 }), oscuro: crearMaterial(0x293641, { map: texturaMetal, roughness: .5, metalness: .28 }), amarillo: crearMaterial(0xf6b52d, { roughness: .39, metalness: .18 }), negro: crearMaterial(0x18212a, { map: textura('caucho'), roughness: .85 }), madera: crearMaterial(0xe1c8a2, { map: textura('madera', 3, 1), roughness: .65 }), blanco: crearMaterial(0xf0f1ef, { roughness: .53 }), vidrio: crearMaterial(0xaddfeb, { transparent: true, opacity: .15, roughness: .15, metalness: .15, depthWrite: false }), verde: crearMaterial(0x2e7952, { roughness: .8 }), tierra: crearMaterial(0xa68a72, { map: textura('tierra', 4, 4), roughness: 1 }), azul: crearMaterial(0x3477a3, { roughness: .4, metalness: .3 }), led: crearMaterial(0x55ed9a, { emissive: 0x39ff86, emissiveIntensity: 2 }), rojo: crearMaterial(0xff4f48, { emissive: 0xc52b22, emissiveIntensity: 1.3 }), luz: crearMaterial(0xeaf8ff, { emissive: 0xa2e5ff, emissiveIntensity: 2.0 }) };
const geometrias = new Map();
function geometriaCaja(w, h, d) {
    const k = [w, h, d].join('/'); if (!geometrias.has(k))
        geometrias.set(k, new THREE.BoxGeometry(w, h, d)); return geometrias.get(k);
}
function crearMalla(g, m, x, y, z, p = escena, proyectarSombra = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = proyectarSombra; o.receiveShadow = true; p.add(o); return o; }
function caja(w, h, d, x, y, z, m, p = escena, proyectarSombra = true) { return crearMalla(geometriaCaja(w, h, d), m, x, y, z, p, proyectarSombra); }
function cilindro(r1, r2, h, x, y, z, m, p = escena, segmentos = 18) { return crearMalla(new THREE.CylinderGeometry(r1, r2, h, segmentos), m, x, y, z, p); }
function esfera(r, x, y, z, m, p = escena) { return crearMalla(new THREE.SphereGeometry(r, 16, 12), m, x, y, z, p, false); }
function crearGrupo(x, y, z, p = escena) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
function barra(a, b, r, m, p = escena) { const v = b.clone().sub(a); const o = cilindro(r, r, v.length(), 0, 0, 0, m, p, 10); o.position.copy(a.clone().add(b).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(vector(0, 1, 0), v.normalize()); return o; }
function agregarColision(p, x, z, w, d) { p.updateWorldMatrix(true, false); const v = p.localToWorld(vector(x, 0, z)); const angulo = p.getWorldQuaternion(new THREE.Quaternion()); const a = new THREE.Vector3(1, 0, 0).applyQuaternion(angulo); const c = Math.abs(a.x), s = Math.abs(a.z); obstaculos.push({ x: v.x, z: v.z, w: w * c + d * s, d: w * s + d * c }); }
function registrarInteraccion(o, indiceArea) {
    o.traverse(n => {
        if (n.isMesh) {
            n.userData.area = indiceArea;
            objetosInteractivos.push(n);
        }
    }); return o;
}
function crearTexturaCanvas(w, h, pintar) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); pintar(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { canvas: c, texturaCanvas: t }; }
function crearLetrero(lineas, w, h, x, y, z, p = escena, opciones = {}) { const { texturaCanvas } = crearTexturaCanvas(w, h, (g, W, H) => { g.fillStyle = opciones.bg || '#172733'; g.fillRect(0, 0, W, H); g.fillStyle = opciones.acento || '#ffc247'; g.fillRect(0, 0, 10, H); lineas.forEach((s, i) => { g.fillStyle = i === 0 ? (opciones.acento || '#ffc247') : '#f0f5fa'; g.font = `${i === 0 ? 'bold ' : ''}${Math.floor(Math.min(63, H / (lineas.length + 1) * .68))}px Arial`; g.fillText(s, 27, (i + 1) * H / (lineas.length + 1) + 12, W - 54); }); }); return crearMalla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturaCanvas }), x, y, z, p, false); }
function crearMonitor(p, x, y, z, w, h, dibujar) {
    const datos = crearTexturaCanvas(w, h, dibujar);
    caja(w + .12, h + .12, .13, x, y, z - .08, materiales.oscuro, p);
    const bordeInferior = y - h / 2 - .07;
    caja(.80, .10, .65, x, .05, z - .10, materiales.oscuro, p);
    caja(.16, bordeInferior, .18, x, bordeInferior / 2, z - .12, materiales.acero, p);
    caja(.52, .15, .22, x, bordeInferior - .02, z - .10, materiales.oscuro, p);
    const o = crearMalla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: datos.texturaCanvas }), x, y, z, p, false);
    agregarColision(p, x, z, w + .12, .70);
    return { ...datos, crearMalla: o };
}
// Los monitores son canvas 2D convertidos en texturas de Three.js.
function dibujarMonitor(g, W, H, titulo, obtenerValores, acento = '#55e7a3') {
    g.fillStyle = '#081725';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#132c40';
    g.fillRect(0, 0, W, 102);
    g.fillStyle = acento;
    g.fillRect(0, 0, 10, H);
    g.font = 'bold 48px Arial';
    g.fillText(titulo, 36, 68, W - 72);
    const separacion = (H - 145) / obtenerValores.length;
    let y = 112;
    for (const [k, v] of obtenerValores) {
        g.fillStyle = '#14293b';
        g.fillRect(28, y + 8, W - 56, separacion - 14);
        g.font = 'bold 34px Arial';
        g.fillStyle = '#b9cbd9';
        g.fillText(k, 48, y + separacion * .60, W * .44);
        g.textAlign = 'right';
        g.fillStyle = acento;
        g.font = 'bold 42px Arial';
        g.fillText(v, W - 48, y + separacion * .62, W * .46);
        g.textAlign = 'left';
        y += separacion;
    }
    g.fillStyle = '#a5b9c9';
    g.font = '24px Arial';
    g.fillText('CLIC / DOBLE CLIC  ·  E / F', 36, H - 17, W - 72);
}
// Nave industrial, pasillo central y señalización de seguridad.
caja(40, .2, 48, 0, -.1, 0, materiales.piso);
for (const x of [-20, 20]) {
    caja(.35, 5.4, 48, x, 2.7, 0, materiales.pared);
    agregarColision(escena, x, 0, .35, 48);
}
for (const z of [-24, 24]) {
    caja(40, 5.4, .35, 0, 2.7, z, materiales.pared);
    agregarColision(escena, 0, z, 40, .35);
}
for (const x of [-19.7, 19.7])
    for (let z = -21; z <= 21; z += 7) {
        caja(.4, 5.3, .45, x, 2.65, z, materiales.oscuro);
        caja(.5, .15, 5.3, x, 4.8, z, materiales.acero);
    }
for (const z of [-20, -10, 0, 10, 20]) {
    caja(39.5, .24, .3, 0, 5.2, z, materiales.oscuro, escena, false);
    for (const x of [-13, 0, 13]) {
        caja(5, .11, .45, x, 5.02, z, materiales.blanco, escena, false);
        caja(4.8, .05, .35, x, 4.94, z, materiales.luz, escena, false);
    }
}
// Light-colored ceiling strips leave skylight gaps for the directional light.
for (const x of [-16, -8, 8, 16])
    caja(5, .16, 47, x, 5.55, 0, materiales.pared, escena, false);
for (const x of [-3.3, 3.3])
    caja(.12, .018, 46, x, .012, 0, materiales.amarillo, escena, false);
for (let z = -22; z < 23; z += 3.2)
    caja(.1, .018, 1.35, 0, .013, z, materiales.blanco, escena, false);
for (const z of [-6.5, 6.5])
    for (const lateral of [-1, 1]) {
        const x = lateral * 11.9;
        caja(15.4, .14, .14, x, 1.18, z, materiales.oscuro);
        caja(15.4, .12, .13, x, .13, z, materiales.oscuro);
        for (let j = 0; j < 6; j++) {
            let xx = lateral * (4.4 + j * 3);
            caja(.12, 1.3, .15, xx, .65, z, materiales.oscuro);
            if (j < 5)
                caja(2.85, 1.01, .05, xx + lateral * 1.5, .65, z, materiales.vidrio, escena, false);
        }
        agregarColision(escena, x, z, 15.4, .17);
    }
const areas = [{ nombre: 'Microcontroladores', categoria: 'ELECTRÓNICA', x: -11, z: 14, color: '#42b5ff', descripcion: 'Un microcontrolador ejecuta instrucciones y controla entradas y salidas. El ESP32 integra un procesador, memoria, GPIO y conectividad Wi-Fi y Bluetooth.', accion: 'Encender circuito', detener: 'Apagar circuito', accionSecundaria: 'Cambiar frecuencia LED' }, { nombre: 'IoT y agricultura inteligente', categoria: 'INVERNADERO', x: -11, z: 0, color: '#67df96', descripcion: 'Un sensor mide la humedad del suelo. El controlador compara la lectura con un umbral y activa una bomba cuando el suelo está seco. Los datos pueden enviarse a una plataforma IoT.', accion: 'Activar riego automático', detener: 'Detener riego', accionSecundaria: 'Simular suelo seco' }, { nombre: 'Robótica industrial', categoria: 'CELDA ROBÓTICA', x: 11, z: 0, color: '#ffbd48', descripcion: 'Un brazo articulado usa actuadores para mover sus articulaciones. Su controlador ejecuta una trayectoria programada y la pinza transporta piezas entre posiciones.', accion: 'Iniciar ciclo robótico', detener: 'Detener ciclo', accionSecundaria: 'Cambiar velocidad' }, { nombre: 'Automatización industrial', categoria: 'LÍNEA DE PRODUCCIÓN', x: -11, z: -14, color: '#caa7ff', descripcion: 'Una cinta transportadora mueve productos. Un sensor detecta las piezas y el controlador acciona un desviador para clasificarlas según su tipo.', accion: 'Iniciar producción', detener: 'Detener producción', accionSecundaria: 'Cambiar velocidad' }, { nombre: 'Sistemas embebidos', categoria: 'CONTROL INTELIGENTE', x: 11, z: -14, color: '#56dedf', descripcion: 'Un sistema embebido combina hardware y software para una función específica. Un sensor de temperatura, un controlador y un ventilador forman un sistema de regulación térmica.', accion: 'Activar control automático', detener: 'Desactivar control', accionSecundaria: 'Aumentar temperatura' }];
const estados = areas.map(() => ({ activo: false, velocidad: 1, cantidad: 0, fase: 0, temperatura: 29, humedad: 30, tiempoTranscurrido: 0, colorLed: 0x62e995 }));
const grupos = areas.map((s, i) => { const p = crearGrupo(s.x, 0, s.z); p.rotation.y = s.x < 0 ? Math.PI / 2 : -Math.PI / 2; const color = new THREE.Color(s.color); const acento = crearMaterial(color, { roughness: .5 }); caja(11.5, .025, 10.8, 0, .02, 0, crearMaterial(0x667581, { map: textura('piso', 7, 6), roughness: .8 }), p, false); caja(11.6, .035, .09, 0, .035, 5.35, acento, p, false); caja(11.6, .035, .09, 0, .035, -5.35, acento, p, false); caja(11.6, .035, .09, 0, .035, 5.05, materiales.amarillo, p, false); caja(10.8, .22, .14, 0, 3.55, -5.4, materiales.oscuro, p); caja(9.82, 1.04, .14, 0, 4.1, -5.39, materiales.oscuro, p); for (const x of [-4.4, 4.4]) caja(.12, .85, .18, x, 3.8, -5.39, materiales.acero, p); crearLetrero([s.nombre], 9.7, .92, 0, 4.1, -5.3, p, { acento: s.color }); const foco = new THREE.SpotLight(color.clone().lerp(new THREE.Color(0xffffff), .75), 105, 15, .62, .45, 1.6); foco.position.set(s.x, 4.85, s.z + 2.4); foco.target.position.set(s.x, 1.0, s.z); escena.add(foco, foco.target); return p; });
function mesa(p, x, z, w = 4, d = 1.6, h = 1.04) {
    caja(w, .15, d, x, h, z, materiales.madera, p); for (const deltaX of [-w / 2 + .15, w / 2 - .15])
        for (const deltaZ of [-d / 2 + .15, d / 2 - .15])
            caja(.13, h, .13, x + deltaX, h / 2, z + deltaZ, materiales.oscuro, p); caja(w - .25, .12, d - .16, x, .23, z, materiales.oscuro, p); agregarColision(p, x, z, w, d);
}
function gabinete(p, x, z, w = 1.3) {
    caja(w, 1.8, .65, x, .9, z, materiales.oscuro, p); for (let i = 0; i < 6; i++) {
        caja(w - .1, .22, .045, x, .22 + i * .27, z + .35, materiales.acero, p);
        caja(.35, .045, .055, x, .25 + i * .27, z + .39, materiales.oscuro, p);
    } agregarColision(p, x, z, w, .65);
}
function senalSeguridad(p, x, z, w, d) {
    const linea = crearMaterial(0xf5c238, { roughness: .8 }); for (let j = -w / 2; j < w / 2; j += .55) {
        const q = caja(.27, .025, .34, x + j, .03, z + d / 2, linea, p, false);
        q.rotation.y = .55;
    }
}
function botonFisico(p, x, y, z, indiceArea) { const g = crearGrupo(x, y, z, p); caja(.33, .10, .25, 0, 0, 0, materiales.oscuro, g); const lampara = caja(.19, .025, .13, 0, .063, 0, materiales.led.clone(), g); animaciones.push(() => { lampara.material.emissiveIntensity = estados[indiceArea].activo ? 2.2 : .15; }); registrarInteraccion(g, indiceArea); return g; }
function marcador(p, x, z, indiceArea) { const g = crearGrupo(x, 0, z, p); const m = crearMaterial(new THREE.Color(areas[indiceArea].color), { roughness: .8 }); const anillo = crearMalla(new THREE.RingGeometry(.44, .49, 40), new THREE.MeshBasicMaterial({ color: m.color, side: THREE.DoubleSide }), 0, .045, 0, g, false); anillo.rotation.x = -Math.PI / 2; }
const cargadorGLTF = new GLTFLoader();
let cargados = 0, fallidos = 0;
function cargarModelo(archivoModelo, p, x, y, z, escala, indiceArea) {
    cargadorGLTF.load(`${import.meta.env.BASE_URL}models/${archivoModelo}.glb`, g => {
        g.scene.position.set(x, y, z); g.scene.scale.setScalar(escala); p.add(g.scene); g.scene.traverse(n => {
            if (n.isMesh) {
                n.castShadow = n.receiveShadow = true;
            }
        }); registrarInteraccion(g.scene, indiceArea); cargados++; $('#assets').textContent = `GLB ${cargados}/4 · ${fallidos ? fallidos + ' error(es)' : 'recursos locales'}`;
    }, undefined, e => { fallidos++; $('#assets').textContent = `GLB ${cargados}/4 · ${fallidos} error(es)`; console.error(e); });
}
// 01 Banco electrónico con placa ESP32 ampliada, cableado, pantalla y LEDs.
{
    const p = grupos[0];
    mesa(p, 0, -2.9, 8, 2.5);
    gabinete(p, -4.7, -3.7, 1.2);
    gabinete(p, 4.7, -3.7, 1.2);
    const placa = crearGrupo(-1.9, 1.15, -2.8, p);
    cargarModelo('esp32', placa, 0, 0, 0, 1.65, 0);
    caja(2.6, .08, 1.6, 0, -.03, 0, materiales.verde, placa);
    const protoboard = caja(2.3, .12, 1.4, 1.65, 1.19, -2.7, materiales.blanco, p);
    registrarInteraccion(protoboard, 0);
    for (let i = 0; i < 18; i++)
        for (let j = 0; j < 5; j++)
            caja(.033, .011, .033, .66 + i * .11, 1.257, -3.2 + j * .24, materiales.oscuro, p, false);
    const materialLed = materiales.led.clone();
    const led = esfera(.15, 2.4, 1.57, -2.6, materialLed, p);
    cilindro(.027, .027, .2, 2.34, 1.36, -2.6, materiales.acero, p);
    cilindro(.027, .027, .2, 2.46, 1.36, -2.6, materiales.acero, p);
    registrarInteraccion(led, 0);
    const colores = [materiales.amarillo, materiales.azul, materiales.rojo, materiales.verde];
    for (let i = 0; i < 4; i++) {
        const a = vector(-.9 + i * .13, 1.43, -2.8), b = vector(.8 + i * .16, 1.29, -2.85 + i * .15);
        const curva = new THREE.CatmullRomCurve3([a, vector(-.4 + i * .12, 1.86 + i * .06, -2.8), vector(.4, 1.65, -2.8 + i * .12), b]);
        crearMalla(new THREE.TubeGeometry(curva, 20, .025, 6, false), colores[i], 0, 0, 0, p, false);
    }
    const monitor = crearMonitor(p, -3.65, 1.75, 1.0, 2.65, 1.44, (g, W, H) => dibujarMonitor(g, W, H, 'BANCO ESP32', [['GPIO 23', 'OFF'], ['Frecuencia', '1 Hz'], ['Color', 'VERDE']]));
    registrarInteraccion(monitor.crearMalla, 0);
    botonFisico(p, 3.3, 1.22, -2, 0);
    marcador(p, 0, 3.85, 0);
    let estadoAnterior = '';
    animaciones.push(t => {
        let s = estados[0], encendido = s.activo && Math.sin(t * Math.PI * 2 * s.velocidad) > 0; materialLed.emissiveIntensity = encendido ? 3 : 0; materialLed.emissive.setHex(s.colorLed); materialLed.color.setHex(s.colorLed); if (!encendido)
            materialLed.color.multiplyScalar(.18); const clave = `${encendido}/${s.velocidad}/${s.colorLed}`; if (estadoAnterior !== clave) {
                estadoAnterior = clave;
                dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'BANCO ESP32', [['GPIO 23', encendido ? 'ON' : 'OFF'], ['Frecuencia', `${s.velocidad} Hz`], ['Color', s.colorLed === 0xff233c ? 'ROJO' : s.colorLed === 0xb451ff ? 'MORADO' : s.colorLed === 0xffffff ? 'BLANCO' : 'VERDE']]);
                monitor.texturaCanvas.needsUpdate = true;
            }
    });
}
// 02 Invernadero con estructura, bandejas de cultivo y riego.
{
    const p = grupos[1];
    const invernadero = crearGrupo(-.6, 0, -1.7, p);
    for (const x of [-4.2, 4.2])
        for (const z of [-2.8, 2.8])
            caja(.12, 3.2, .12, x, 1.6, z, materiales.acero, invernadero);
    for (const x of [-4.2, 4.2]) {
        caja(.12, .12, 5.6, x, 3.2, 0, materiales.acero, invernadero);
        caja(.06, 2.9, 5.55, x, 1.6, 0, materiales.vidrio, invernadero, false);
    }
    for (const z of [-2.8, 0, 2.8]) {
        barra(vector(-4.2, 3.2, z), vector(0, 4.05, z), .07, materiales.acero, invernadero);
        barra(vector(0, 4.05, z), vector(4.2, 3.2, z), .07, materiales.acero, invernadero);
    }
    caja(8.4, 3, .06, 0, 1.55, -2.8, materiales.vidrio, invernadero, false);
    const hojas = crearMaterial(0x65a64c, { roughness: 1 }), hojaOscura = crearMaterial(0x347d3b, { roughness: 1 });
    for (const x of [-2.4, 2.4]) {
        caja(3.4, .65, 3.6, x, .4, 0, materiales.madera, invernadero);
        caja(3.15, .08, 3.35, x, .77, 0, materiales.tierra, invernadero);
        agregarColision(invernadero, x, 0, 3.4, 3.6);
        for (let a = 0; a < 3; a++)
            for (let b = 0; b < 3; b++) {
                const xx = x - 1.1 + a * 1.1, zz = -1.1 + b * 1.1;
                cilindro(.028, .04, .46, xx, 1.03, zz, materiales.verde, invernadero, 8);
                for (let k = 0; k < 4; k++) {
                    const angulo = k * Math.PI / 2 + (a + b) * .12;
                    const hoja = crearGrupo(xx, 1.19, zz, invernadero);
                    hoja.rotation.y = angulo;
                    const geometriaHoja = new THREE.BufferGeometry();
                    geometriaHoja.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .15, .07, -.12, .30, .10, -.10, .45, .06, 0, .30, .10, .10, .15, .07, .12, .23, .15, 0], 3));
                    geometriaHoja.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6]);
                    geometriaHoja.computeVertexNormals();
                    const materialHoja = k % 2 ? hojas : hojaOscura;
                    materialHoja.side = THREE.DoubleSide;
                    crearMalla(geometriaHoja, materialHoja, 0, 0, 0, hoja, false);
                    barra(vector(.02, .007, 0), vector(.23, .15, 0), .008, materiales.verde, hoja);
                    barra(vector(.23, .15, 0), vector(.43, .065, 0), .006, materiales.verde, hoja);
                }
            }
    }
    barra(vector(-4, 2.65, 0), vector(4, 2.65, 0), .055, materiales.azul, invernadero);
    const gotas = [];
    for (const x of [-3.6, -2.4, -1.2, 1.2, 2.4, 3.6]) {
        cilindro(.09, .07, .15, x, 2.55, 0, materiales.acero, invernadero);
        for (let k = 0; k < 3; k++) {
            let d = esfera(.044, x, 2.45, 0, crearMaterial(0x5ac9fa, { transparent: true, opacity: .8, roughness: .2 }), invernadero);
            gotas.push([d, x, k]);
        }
    }
    const tanque = cilindro(.65, .65, 1.7, 4.65, .88, -4.15, materiales.azul, p);
    cilindro(.7, .7, .13, 4.65, 1.75, -4.15, materiales.oscuro, p);
    agregarColision(p, 4.65, -4.15, 1.4, 1.4);
    registrarInteraccion(tanque, 1);
    registrarInteraccion(invernadero, 1);
    cargarModelo('sensor', p, -4.8, 1.05, 2.6, 1.2, 1);
    caja(1.2, 1, .8, -4.8, .5, 2.6, materiales.oscuro, p);
    agregarColision(p, -4.8, 2.6, 1.2, .8);
    const monitor = crearMonitor(p, 3.85, 1.75, 1.0, 2.65, 1.44, (g, W, H) => dibujarMonitor(g, W, H, 'HUMEDAD', [['Suelo', '30 %'], ['Bomba', 'OFF']]));
    registrarInteraccion(monitor.crearMalla, 1);
    botonFisico(p, 4.2, 1.13, 2.6, 1);
    marcador(p, 0, 4.1, 1);
    let ultimaActualizacion = 0;
    animaciones.push((t, deltaTiempo) => {
        const s = estados[1]; if (s.activo && s.humedad < 70)
            s.humedad = Math.min(70, s.humedad + deltaTiempo * 3);
        else if (!s.activo)
            s.humedad = Math.max(20, s.humedad - deltaTiempo * .18); const riegoActivo = s.activo && s.humedad < 70; gotas.forEach(([d, x, k]) => { d.visible = riegoActivo; d.position.set(x + .045 * Math.sin(t * 6 + k), 2.45 - ((t * 1.8 + k * .5) % 1.6), .12 * Math.cos(k)); }); if (t - ultimaActualizacion > .22) {
                ultimaActualizacion = t;
                dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'HUMEDAD', [['Suelo', Math.round(s.humedad) + ' %'], ['Bomba', riegoActivo ? 'ACTIVA' : 'OFF']]);
                monitor.texturaCanvas.needsUpdate = true;
            }
    });
}
// 03 Celda robótica articulada: eslabones, juntas, pinza y pieza transportada.
{
    const p = grupos[2];
    const celda = crearGrupo(0, 0, -1.9, p);
    caja(7.5, .13, 5.6, 0, .065, 0, materiales.negro, celda);
    senalSeguridad(celda, 0, 0, 7.3, 5.5);
    for (const x of [-3.8, 3.8])
        for (const z of [-2.9, 2.9])
            caja(.15, 2.25, .15, x, 1.125, z, materiales.amarillo, celda);
    for (const x of [-3.8, 3.8]) {
        caja(.08, .08, 5.7, x, 2.2, 0, materiales.oscuro, celda);
        for (let k = 0; k < 8; k++)
            caja(.035, 2, .035, x, 1.15, -2.7 + k * .77, materiales.oscuro, celda, false);
    }
    caja(7.6, .1, .1, 0, 2.2, -2.9, materiales.oscuro, celda);
    for (let k = 0; k < 14; k++)
        caja(.035, 2, .035, -3.6 + k * .55, 1.15, -2.9, materiales.oscuro, celda, false);
    caja(1.8, .23, 1.8, 0, .24, 0, materiales.acero, celda);
    cilindro(.62, .75, .45, 0, .56, 0, materiales.oscuro, celda);
    const base = crearGrupo(0, .82, 0, celda);
    cilindro(.58, .58, .3, 0, .12, 0, materiales.amarillo, base);
    const hombro = crearGrupo(0, .28, 0, base);
    const articulacion = cilindro(.34, .34, .72, 0, 0, 0, materiales.oscuro, hombro);
    articulacion.rotation.x = Math.PI / 2;
    caja(.43, 1.42, .48, 0, .72, 0, materiales.amarillo, hombro);
    const codo = crearGrupo(0, 1.45, 0, hombro);
    const j = cilindro(.28, .28, .62, 0, 0, 0, materiales.oscuro, codo);
    j.rotation.x = Math.PI / 2;
    caja(.34, 1.15, .39, 0, .57, 0, materiales.amarillo, codo);
    const muneca = crearGrupo(0, 1.15, 0, codo);
    cilindro(.22, .22, .38, 0, 0, 0, materiales.oscuro, muneca);
    const mano = crearGrupo(0, .24, 0, muneca);
    caja(.42, .16, .42, 0, 0, 0, materiales.acero, mano);
    for (const x of [-.17, .17])
        caja(.09, .32, .13, x, .19, 0, materiales.oscuro, mano);
    const piezaSujeta = caja(.24, .24, .24, 0, .3, 0, materiales.azul, mano);
    piezaSujeta.visible = false;
    registrarInteraccion(celda, 2);
    agregarColision(p, 0, -1.9, 7.6, 5.7);
    mesa(p, 0, 2.05, 3.4, 1, 1);
    cargarModelo('servo', p, 1, 1.12, 2.05, 1, 2);
    botonFisico(p, -1.15, 1.15, 2.05, 2);
    marcador(p, 0, 4.1, 2);
    const monitor = crearMonitor(p, -3.85, 1.75, 1.0, 2.65, 1.44, (g, W, H) => dibujarMonitor(g, W, H, 'ROBOT 4 EJES', [['Modo', 'ESPERA'], ['Ciclos', '0']]));
    registrarInteraccion(monitor.crearMalla, 2);
    for (const x of [-2, 2]) {
        caja(.95, .55, .95, x, .4, 0, materiales.acero, celda);
        for (let k = 0; k < 2; k++)
            caja(.3, .23, .3, x - .16 + k * .32, .79, 0, materiales.azul, celda);
    }
    let estadoAnterior = -1, actualizar = 0;
    animaciones.push((t, deltaTiempo) => {
        const s = estados[2]; if (s.activo) {
            s.fase += deltaTiempo * s.velocidad;
            const f = s.fase % 6 / 6;
            const q = (1 - Math.cos(f * Math.PI * 2)) / 2;
            base.rotation.y = -1.0 + 2.0 * q;
            hombro.rotation.z = -.6 - .26 * Math.sin(f * Math.PI * 4);
            codo.rotation.z = -.92 + .4 * Math.cos(f * Math.PI * 4);
            muneca.rotation.z = .8;
            piezaSujeta.visible = f > .16 && f < .68;
            s.cantidad = Math.floor(s.fase / 6);
        }
        else {
            base.rotation.y = THREE.MathUtils.lerp(base.rotation.y, .3, deltaTiempo * 2);
            hombro.rotation.z = THREE.MathUtils.lerp(hombro.rotation.z, -.45, deltaTiempo * 2);
            codo.rotation.z = THREE.MathUtils.lerp(codo.rotation.z, -.8, deltaTiempo * 2);
            piezaSujeta.visible = false;
        } if (t - actualizar > .3) {
            actualizar = t;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'ROBOT 4 EJES', [['Modo', s.activo ? 'CICLO' : 'ESPERA'], ['Ciclos', String(s.cantidad)]]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
// 04 Línea transportadora: rodillos, piezas móviles, sensor y clasificación.
{
    const p = grupos[3];
    const cinta = crearGrupo(0, 0, -1.7, p);
    caja(9.2, .38, 1.9, 0, .85, 0, materiales.oscuro, cinta);
    caja(9, .12, 1.66, 0, 1.08, 0, materiales.negro, cinta);
    for (const x of [-4, -1.7, 1.7, 4])
        for (const z of [-.7, .7])
            caja(.15, .75, .15, x, .375, z, materiales.acero, cinta);
    for (const z of [-.91, .91])
        caja(9.25, .15, .09, 0, 1.18, z, materiales.acero, cinta);
    const rodillos = [];
    for (let x = -4.3; x < 4.5; x += .43) {
        const r = cilindro(.075, .075, 1.59, x, 1.16, 0, materiales.acero, cinta, 12);
        r.rotation.x = Math.PI / 2;
        rodillos.push(r);
    }
    const rojo = crearMaterial(0xc75a43), azul = crearMaterial(0x428dc1);
    const piezas = [];
    for (let i = 0; i < 6; i++) {
        const pieza = crearGrupo(0, 1.37, 0, cinta);
        caja(.47, .38, .58, 0, 0, 0, i % 2 ? azul : rojo, pieza);
        caja(.32, .013, .4, 0, .197, 0, materiales.blanco, pieza, false);
        piezas.push(pieza);
    }
    for (const x of [-1.7, 1.2]) {
        caja(.13, .75, .13, x, 1.5, -.95, materiales.oscuro, cinta);
        caja(.25, .2, .25, x, 1.83, -.95, materiales.azul, cinta);
        barra(vector(x, 1.82, -.8), vector(x, 1.82, .8), .018, materiales.rojo, cinta);
    }
    const desviador = crearGrupo(2.3, 1.3, -.86, cinta);
    caja(.13, .24, 1.45, 0, 0, .67, materiales.amarillo, desviador);
    const contenedores = [];
    for (let i = 0; i < 2; i++) {
        let x = 3.6 + i * 1.3;
        caja(1.15, .7, 1.4, x, .35, 1.55, i ? azul : rojo, cinta);
        caja(1, .06, 1.2, x, .73, 1.55, materiales.oscuro, cinta);
        contenedores.push(x);
    }
    agregarColision(p, 0, -1.7, 9.4, 3.4);
    cargarModelo('motor', p, -4.15, 1.1, -2.5, .6, 3);
    mesa(p, 0, 1.8, 3.4, 1, 1);
    botonFisico(p, -.9, 1.16, 1.8, 3);
    marcador(p, 0, 4.1, 3);
    const monitor = crearMonitor(p, -3.85, 1.75, 1.0, 2.65, 1.44, (g, W, H) => dibujarMonitor(g, W, H, 'CLASIFICADOR', [['Producción', '0'], ['Estado', 'ESPERA']]));
    registrarInteraccion(monitor.crearMalla, 3);
    registrarInteraccion(cinta, 3);
    let ultimaActualizacion = 0;
    animaciones.push((t, deltaTiempo) => {
        const s = estados[3]; if (s.activo)
            s.fase += deltaTiempo * s.velocidad; const n = Math.floor(s.fase * 1.2 / 1.5); s.cantidad = n; piezas.forEach((c, i) => { const f = (s.fase * 1.2 + i * 1.5) % 9; const u = THREE.MathUtils.clamp((f - 7.2) / 1.8, 0, 1); c.position.x = u > 0 ? THREE.MathUtils.lerp(2.9, i % 2 ? 4.9 : 3.6, u) : -4.3 + f; c.position.z = u * 1.55; c.position.y = THREE.MathUtils.lerp(1.37, .95, u); c.rotation.y = u * .35; }); desviador.rotation.y = s.activo ? .65 * Math.sin(s.fase * 2) : 0; if (t - ultimaActualizacion > .25) {
                ultimaActualizacion = t;
                dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'CLASIFICADOR', [['Piezas', String(n)], ['Estado', s.activo ? 'EN MARCHA' : 'ESPERA']]);
                monitor.texturaCanvas.needsUpdate = true;
            }
    });
}
// 05 Armario de control embebido: ventilador con aspas y regulación térmica.
{
    const p = grupos[4];
    const unidad = crearGrupo(0, 0, -2.1, p);
    caja(4.3, 3.1, 1.1, 0, 1.65, 0, materiales.oscuro, unidad);
    caja(4, .1, 1.02, 0, .12, 0, materiales.acero, unidad);
    caja(4.02, 2.85, .06, 0, 1.66, .58, materiales.acero, unidad);
    caja(1.78, 1.78, .1, -.92, 1.85, .65, materiales.negro, unidad);
    const cuadro = crearMalla(new THREE.TorusGeometry(.79, .07, 12, 48), materiales.acero, -.92, 1.85, .73, unidad);
    const ventilador = crearGrupo(-.92, 1.85, .77, unidad);
    for (let i = 0; i < 7; i++) {
        const aspa = crearGrupo(0, 0, 0, ventilador);
        aspa.rotation.z = i * Math.PI * 2 / 7;
        const b = caja(.25, .59, .065, .1, .36, 0, materiales.azul, aspa);
        b.rotation.z = .3;
    }
    cilindro(.15, .15, .12, 0, 0, 0, materiales.acero, ventilador).rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) {
        const y = 1.28 + i * .17;
        caja(.035, .035, .04, -1.68, y, .86, materiales.oscuro, unidad, false);
        caja(1.45, .018, .025, -.92, y, .88, materiales.oscuro, unidad, false);
    }
    for (let j = 0; j < 9; j++)
        caja(.95, .055, .07, 1.09, 1.12 + j * .16, .65, materiales.oscuro, unidad);
    agregarColision(p, 0, -2.1, 4.3, 1.2);
    mesa(p, 0, 1.6, 4, 1.2, 1);
    botonFisico(p, -1.3, 1.16, 1.6, 4);
    marcador(p, 0, 4.1, 4);
    const monitor = crearMonitor(p, 3.85, 1.75, 1.0, 2.65, 1.44, (g, W, H) => dibujarMonitor(g, W, H, 'CONTROL TÉRMICO', [['Temperatura', '29 °C'], ['Ventilador', 'OFF']]));
    registrarInteraccion(monitor.crearMalla, 4);
    registrarInteraccion(unidad, 4);
    const lamparas = [esfera(.11, 1.1, 1.32, 1.6, materiales.led.clone(), p), esfera(.11, 1.4, 1.32, 1.6, materiales.rojo.clone(), p)];
    let ultimaActualizacion = 0;
    animaciones.push((t, deltaTiempo) => {
        const s = estados[4]; const funcionando = s.activo && s.temperatura > 26; if (funcionando) {
            ventilador.rotation.z += deltaTiempo * 12;
            s.temperatura = Math.max(25, s.temperatura - deltaTiempo * .65);
        }
        else
            s.temperatura = Math.min(39, s.temperatura + deltaTiempo * .05); lamparas[0].material.emissiveIntensity = funcionando ? 2 : 0; lamparas[1].material.emissiveIntensity = s.temperatura > 32 ? 2 : 0; if (t - ultimaActualizacion > .25) {
                ultimaActualizacion = t;
                dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'CONTROL TÉRMICO', [['Temperatura', s.temperatura.toFixed(1) + ' °C'], ['Ventilador', funcionando ? 'ACTIVO' : 'OFF']]);
                monitor.texturaCanvas.needsUpdate = true;
            }
    });
}
// Recepción y ficha técnica con los tres logotipos proporcionados.
{
    const p = crearGrupo(11, 0, 14);
    p.rotation.y = -Math.PI / 2;
    caja(10, .025, 10, 0, .02, 0, materiales.piso, p, false);

    caja(6, .95, 1.65, 0, .48, -2.8, materiales.oscuro, p);
    caja(6.2, .14, 1.8, 0, 1.02, -2.8, materiales.madera, p);
    agregarColision(p, 0, -2.8, 6.2, 1.8);
    // Placa institucional: Canvas 2D de alta resolución para texto y logotipos.
    const fichaTecnica = crearTexturaCanvas(6.7, 3.65, () => { });
    fichaTecnica.canvas.width = 2048;
    fichaTecnica.canvas.height = 1116;
    const imagenes = {};
    function dibujar() {
        const contexto = fichaTecnica.canvas.getContext('2d');
        const ancho = 1024, alto = 558;
        contexto.setTransform(2, 0, 0, 2, 0, 0);
        contexto.fillStyle = '#f7f9fa';
        contexto.fillRect(0, 0, ancho, alto);
        contexto.fillStyle = '#102637';
        contexto.fillRect(0, 0, ancho, 91);
        contexto.fillStyle = '#ffd06c';
        contexto.fillRect(0, 91, ancho, 4);
        contexto.textAlign = 'center';
        contexto.fillStyle = '#ffffff';
        contexto.font = 'bold 37px Arial';
        contexto.fillText('NEXLAB 3D', ancho / 2, 44);
        contexto.font = 'bold 21px Arial';
        contexto.fillText('Taller virtual de IoT, Robótica y Sistemas Embebidos', ancho / 2, 74, 950);
        // TecNM a la izquierda, ISC en el centro, ITSFCP a la derecha.
        for (const [indice, clave] of ['tecnm', 'isc', 'itsfcp'].entries()) {
            const imagen = imagenes[clave];
            if (!imagen) continue;
            const anchoMaximo = indice === 0 ? 280 : 220;
            const escala = Math.min(anchoMaximo / imagen.naturalWidth, 124 / imagen.naturalHeight);
            const anchoLogo = imagen.naturalWidth * escala;
            const altoLogo = imagen.naturalHeight * escala;
            contexto.drawImage(imagen, [190, 512, 834][indice] - anchoLogo / 2, 110 + (124 - altoLogo) / 2, anchoLogo, altoLogo);
        }
        contexto.fillStyle = '#d8e0e5';
        contexto.fillRect(55, 248, 914, 2);
        contexto.fillStyle = '#516575';
        contexto.font = 'bold 22px Arial';
        contexto.fillText('FICHA TÉCNICA', ancho / 2, 284);
        contexto.fillStyle = '#102637';
        contexto.font = 'bold 37px Arial';
        contexto.fillText('Milca Sarahí Ek Cauich', ancho / 2, 332);
        contexto.font = '25px Arial';
        contexto.fillText('Asignatura: Graficación / Semestre: 3.º / Grupo: ISC 3A', ancho / 2, 379, 930);
        contexto.fillText('Carrera: Ingeniería en Sistemas Computacionales', ancho / 2, 421, 930);
        contexto.fillText('Docente: MTI. Paloma Gongora Sabido', ancho / 2, 463, 930);
        contexto.fillStyle = '#d8e0e5';
        contexto.fillRect(55, 483, 914, 2);
        contexto.fillStyle = '#405665';
        contexto.font = 'bold 21px Arial';
        contexto.fillText('Instituto Tecnológico Superior de Felipe Carrillo Puerto', ancho / 2, 514, 930);
        contexto.font = '19px Arial';
        contexto.fillText('Tecnológico Nacional de México', ancho / 2, 542, 930);
        fichaTecnica.texturaCanvas.needsUpdate = true;
    }
    dibujar();
    for (const clave of ['isc', 'itsfcp', 'tecnm']) {
        const imagenLogo = new Image();
        imagenLogo.onload = () => { imagenes[clave] = imagenLogo; dibujar(); };
        imagenLogo.onerror = () => console.warn('Logo no cargado: ' + clave);
        imagenLogo.src = `${import.meta.env.BASE_URL}logos/${clave}.png`;
    }
    caja(6.85, 3.78, .13, 0, 2.48, -4.36, materiales.oscuro, p);
    crearMalla(new THREE.PlaneGeometry(6.7, 3.65), new THREE.MeshBasicMaterial({ map: fichaTecnica.texturaCanvas }), 0, 2.48, -4.28, p, false);
    caja(1.1, 1.1, 1.1, -4, .55, -3, materiales.acero, p);
    cilindro(.43, .31, .6, -4, 1.36, -3, materiales.oscuro, p);
    for (let i = 0; i < 5; i++) {
        const l = esfera(.43, -4 + .18 * Math.cos(i * 1.26), 1.83 + .09 * i, -3 + .18 * Math.sin(i * 1.26), materiales.verde, p);
        l.scale.set(.65, 1.3, .65);
    }
    agregarColision(p, -4, -3, 1.1, 1.1);
}
// Señal de entrada y señalética en el corredor, visible desde ambos sentidos.
crearLetrero(['NEXLAB 3D', 'TALLER VIRTUAL DE INGENIERÍA'], 7.6, 1.45, 0, 4.35, -23.65);
// Acabados arquitectónicos: módulos metálicos, luz lineal y señalización por zona.
for (let i = 0; i < grupos.length; i++) {
    const p = grupos[i], area = areas[i];
    const materialAcento = crearMaterial(new THREE.Color(area.color), { roughness: .52 });
    const revestimiento = crearMaterial(0x9aadb7, { map: texturaMetal, roughness: .72, metalness: .16 });
    caja(10.65, 3.3, .16, 0, 1.72, -5.61, revestimiento, p);
    agregarColision(p, 0, -5.61, 10.65, .16);
    for (let x = -5.0; x <= 5.01; x += 2) {
        caja(.065, 3.26, .10, x, 1.72, -5.50, materiales.oscuro, p, false);
    }
    caja(10.6, .19, .11, 0, .19, -5.47, materiales.oscuro, p, false);
    caja(10.6, .085, .09, 0, 3.41, -5.46, materialAcento, p, false);
    for (const x of [-4.9, 4.9]) {
        caja(.12, 3.25, .10, x, 1.75, -5.47, materiales.acero, p, false);
        caja(.055, 1.8, .06, x, 2.05, -5.38, materiales.luz, p, false);
    }
}
// Indicaciones contextuales de cada área.
const indicaciones = [['Encender / apagar circuito', 'Cambiar frecuencia del LED'], ['Activar / detener riego automático', 'Simular suelo seco'], ['Iniciar / detener brazo robótico', 'Cambiar velocidad del brazo'], ['Iniciar / detener cinta transportadora', 'Cambiar velocidad de producción'], ['Activar / detener regulación térmica', 'Aumentar temperatura simulada']];
// Avatar articulado con uniforme de seguridad para la vista en tercera persona.
const avatar = crearGrupo(0, 0, 0);
const uniforme = crearMaterial(0x233a4d, { roughness: .7 }), chaleco = crearMaterial(0xe8a623, { roughness: .6 }), piel = crearMaterial(0xb98563), bota = crearMaterial(0x202a32), reflectante = crearMaterial(0xdce7e5, { roughness: .5 }), visor = crearMaterial(0x405e6d, { metalness: .3, roughness: .25 });
const torso = crearGrupo(0, 1.03, 0, avatar);
caja(.48, .52, .28, 0, .22, 0, uniforme, torso);
caja(.43, .44, .30, 0, .24, 0, chaleco, torso);
for (const x of [-.14, .14])
    caja(.055, .42, .32, x, .24, 0, reflectante, torso);
caja(.44, .065, .32, 0, .11, 0, reflectante, torso);
caja(.33, .12, .28, 0, -.05, 0, uniforme, torso);
const cabeza = crearGrupo(0, 1.65, 0, avatar);
esfera(.145, 0, 0, 0, piel, cabeza).scale.set(.93, 1.1, .91);
const casco = esfera(.177, 0, .075, 0, chaleco, cabeza);
casco.scale.set(1, .72, 1);
caja(.32, .035, .38, 0, .055, -.025, chaleco, cabeza);
caja(.23, .055, .035, 0, -.005, -.133, visor, cabeza);
const brazos = [], piernas = [];
for (const x of [-.30, .30]) {
    const a = crearGrupo(x, 1.45, 0, avatar);
    caja(.15, .34, .16, 0, -.16, 0, uniforme, a);
    caja(.13, .28, .14, 0, -.43, 0, uniforme, a);
    esfera(.075, 0, -.59, 0, piel, a);
    brazos.push(a);
}
for (const x of [-.13, .13]) {
    const l = crearGrupo(x, .96, 0, avatar);
    caja(.19, .46, .23, 0, -.22, 0, uniforme, l);
    caja(.17, .37, .18, 0, -.62, 0, uniforme, l);
    caja(.21, .15, .32, 0, -.88, -.055, bota, l);
    piernas.push(l);
}
avatar.visible = false;
const posJugador = vector(5, 1.72, 14);
let perspectiva = 'first', fasePaso = 0, giroAvatar = -Math.PI / 2;
function sincronizarCamara(deltaTiempo = 0, andando = false) {
    avatar.position.set(posJugador.x, 0, posJugador.z);
    avatar.rotation.y = giroAvatar;
    avatar.visible = perspectiva === 'third';
    if (andando)
        fasePaso += deltaTiempo * 9;
    const balanceo = andando ? Math.sin(fasePaso) * .55 : 0;
    piernas[0].rotation.x = balanceo;
    piernas[1].rotation.x = -balanceo;
    brazos[0].rotation.x = -balanceo * .85;
    brazos[1].rotation.x = balanceo * .85;
    torso.position.y = 1.03 + (andando ? Math.abs(Math.sin(fasePaso)) * .018 : 0);
    cabeza.rotation.x = andando ? Math.sin(fasePaso * 2) * .03 : 0;
    if (perspectiva === 'first') {
        camara.position.copy(posJugador);
        camara.rotation.set(inclinacion, giroHorizontal, 0);
    }
    else {
        const distancia = 3.8, atras = vector(Math.sin(giroHorizontal), 0, Math.cos(giroHorizontal));
        let d = distancia;
        for (let j = .35; j <= distancia; j += .15) {
            if (!posicionValida(posJugador.x + atras.x * j, posJugador.z + atras.z * j)) {
                d = Math.max(.45, j - .22);
                break;
            }
        }
        const lateral = vector(Math.cos(giroHorizontal), 0, -Math.sin(giroHorizontal));
        camara.position.copy(posJugador).addScaledVector(atras, d).addScaledVector(lateral, .55);
        camara.position.y = 2.45 + Math.max(0, -inclinacion) * .55;
        const apuntar = vector(posJugador.x - Math.sin(giroHorizontal) * 1.45, 1.5 + Math.sin(inclinacion) * 1.1, posJugador.z - Math.cos(giroHorizontal) * 1.45);
        camara.lookAt(apuntar);
    }
    camara.updateMatrixWorld(true);
}
function elegirVista(valor) { perspectiva = valor; $('#firstChoice').classList.toggle('selected', valor === 'first'); $('#thirdChoice').classList.toggle('selected', valor === 'third'); $('#firstChoice').setAttribute('aria-pressed', String(valor === 'first')); $('#thirdChoice').setAttribute('aria-pressed', String(valor === 'third')); $('#view').textContent = valor === 'first' ? 'Primera persona' : 'Tercera persona'; sincronizarCamara(); }
function interpolarAngulo(actual, objetivo, factor) { const d = Math.atan2(Math.sin(objetivo - actual), Math.cos(objetivo - actual)); return actual + d * Math.min(1, factor); }
// Interfaz, navegación libre con colisiones y recorrido guiado interpolado.
let areaSeleccionada = -1, modo = 'free', giroHorizontal = 0, inclinacion = 0, arrastrando = false, desplazado = false, ultimoX = 0, ultimoY = 0;
const teclas = new Set();
const velJugador = new THREE.Vector2();
let puntosRecorrido = [], tramo = 0, tiempoTranscurrido = 0;
const alturaOjos = 1.72;
function ubicarJugador(x, z, y = 0) { posJugador.set(x, alturaOjos, z); giroHorizontal = y; giroAvatar = y; inclinacion = 0; velJugador.set(0, 0); sincronizarCamara(); }
ubicarJugador(5, 14, -Math.PI / 2);
function areaActual() { let p = posJugador; return areas.findIndex(s => Math.sign(p.x) === Math.sign(s.x) && Math.abs(p.x) > 4 && Math.abs(p.z - s.z) < 6.5); }
function posicionValida(x, z) { return Math.abs(x) < 19.55 && Math.abs(z) < 23.55 && !obstaculos.some(b => Math.abs(x - b.x) < b.w / 2 + .31 && Math.abs(z - b.z) < b.d / 2 + .31); }
function mostrarInformacion(i) { areaSeleccionada = i; const s = areas[i]; $('#label').textContent = s.categoria; $('#title').textContent = s.nombre; $('#desc').textContent = s.descripcion; $('#singleText').textContent = indicaciones[i][0]; $('#doubleText').textContent = indicaciones[i][1]; $('#result').textContent = 'Interactúa directamente con el equipo o su monitor.'; $('#info').hidden = false; $('#ledHelp').hidden = i !== 0; actualizarInfo(); }
function obtenerValores(i) { let s = estados[i]; return i === 0 ? [['Circuito', s.activo ? 'ON' : 'OFF'], ['Frecuencia', s.velocidad + ' Hz'], ['Color', s.colorLed === 0xff233c ? 'Rojo' : s.colorLed === 0xb451ff ? 'Morado' : s.colorLed === 0xffffff ? 'Blanco' : 'Verde']] : i === 1 ? [['Humedad', Math.round(s.humedad) + ' %'], ['Bomba', s.activo && s.humedad < 70 ? 'ON' : 'OFF']] : i === 2 ? [['Ciclos', String(s.cantidad)], ['Velocidad', s.velocidad + '×']] : i === 3 ? [['Piezas', String(s.cantidad)], ['Velocidad', s.velocidad + '×']] : [['Temperatura', s.temperatura.toFixed(1) + ' °C'], ['Ventilador', s.activo && s.temperatura > 26 ? 'ON' : 'OFF']]; }
function actualizarInfo() {
    if (areaSeleccionada < 0 || $('#info').hidden)
        return; let s = estados[areaSeleccionada]; const v = obtenerValores(areaSeleccionada); $('#metrics').innerHTML = v.map(([k, x]) => `<div class="metric"><small>${k}</small><strong>${x}</strong></div>`).join('');
}
function interactuar(i, tipoInteraccion) {
    if (i < 0)
        return; mostrarInformacion(i); const s = estados[i]; if (tipoInteraccion === 1) {
            s.activo = !s.activo;
            $('#result').textContent = s.activo ? ['Circuito activado: el LED parpadea.', 'Riego automático activado: la bomba funciona si la humedad es menor al 70 %.', 'Ciclo robótico activado.', 'Cinta transportadora activada.', 'Regulación térmica activada.'][i] : 'Simulación detenida.';
        }
    else {
        if (i === 1)
            s.humedad = 25;
        else if (i === 4)
            s.temperatura = Math.min(45, s.temperatura + 5);
        else
            s.velocidad = s.velocidad === 1 ? 2 : s.velocidad === 2 ? 3 : 1;
        $('#result').textContent = i === 1 ? 'Suelo seco simulado: humedad al 25 %.' : i === 4 ? 'Temperatura aumentada 5 °C.' : 'Parámetro de velocidad / frecuencia actualizado.';
    } actualizarInfo();
}
$('#close').onclick = () => $('#info').hidden = true;
const ordenPlano = [3, 4, 1, 2, 0, -1];
for (const i of ordenPlano) {
    const s = document.createElement('span');
    s.textContent = i < 0 ? 'R' : `0${i + 1}`;
    s.dataset.area = i;
    $('#maprooms').append(s);
}
areas.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.nombre; b.dataset.area = i; b.onclick = () => { iniRecorrido([i]); $('#nav').classList.remove('open'); $('#nav').classList.add('collapsed'); }; $('#rooms').append(b); });
$('#navToggle').onclick = () => { const n = $('#nav'); n.classList.toggle('collapsed'); n.classList.toggle('open', !n.classList.contains('collapsed')); };
const rayo = new THREE.Raycaster();
const puntero = new THREE.Vector2();
function apuntar(x, y) {
    puntero.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); rayo.setFromCamera(puntero, camara); const registrarInteraccion = rayo.intersectObjects(objetosInteractivos, false).find(h => {
        let o = h.object; while (o) {
            if (!o.visible)
                return false;
            o = o.parent;
        } return !h.object.material?.transparent;
    }); return registrarInteraccion && registrarInteraccion.distance < 12 ? registrarInteraccion.object.userData.area : -1;
}
let temporizadorClic = null, pendiente = -1;
function procesarClic(i) {
    if (i < 0)
        return; if (temporizadorClic !== null) {
            clearTimeout(temporizadorClic);
            temporizadorClic = null;
            if (pendiente === i) {
                pendiente = -1;
                interactuar(i, 2);
                return;
            }
            interactuar(pendiente, 1);
        } pendiente = i; temporizadorClic = setTimeout(() => { interactuar(pendiente, 1); temporizadorClic = null; pendiente = -1; }, 330);
}
canvas.addEventListener('pointerdown', e => {
    if (modo !== 'free' || !$('#welcome').hidden)
        return; arrastrando = true; desplazado = false; ultimoX = e.clientX; ultimoY = e.clientY; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
    if (arrastrando) {
        const deltaX = e.clientX - ultimoX, deltaY = e.clientY - ultimoY;
        if (Math.abs(deltaX) + Math.abs(deltaY) > 2)
            desplazado = true;
        giroHorizontal -= deltaX * .0036;
        inclinacion = THREE.MathUtils.clamp(inclinacion - deltaY * .0036, -1.25, 1.25);
        ultimoX = e.clientX;
        ultimoY = e.clientY;
    }
    else {
        const i = apuntar(e.clientX, e.clientY);
        canvas.style.cursor = i >= 0 ? 'pointer' : 'grab';
    }
});
canvas.addEventListener('pointerup', e => {
    if (arrastrando && !desplazado) {
        const i = apuntar(e.clientX, e.clientY);
        if (i >= 0)
            procesarClic(i);
    } arrastrando = false;
});
canvas.addEventListener('pointercancel', () => arrastrando = false);
function detenerRecorrido() { modo = 'free'; velJugador.set(0, 0); $('#tour').textContent = 'Recorrido guiado'; }
addEventListener('keydown', e => {
    if (e.repeat && ['KeyE', 'KeyF', 'KeyV'].includes(e.code))
        return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code))
        e.preventDefault(); if (modo === 'tour' && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            detenerRecorrido();
            $('#info').hidden = true;
        } teclas.add(e.code); if (e.code === 'Escape') {
            detenerRecorrido();
            $('#info').hidden = true;
        } if ($('#welcome').hidden && areaActual() === 0 && ['KeyH', 'Digit9', 'Numpad9', 'Digit0', 'Numpad0'].includes(e.code)) {
            estados[0].colorLed = e.code === 'KeyH' ? 0xff233c : e.code.endsWith('9') ? 0xb451ff : 0xffffff;
            estados[0].activo = true;
            mostrarInformacion(0);
            $('#result').textContent = 'Color del LED actualizado.';
        } if (e.code === 'KeyV' && $('#welcome').hidden)
        elegirVista(perspectiva === 'first' ? 'third' : 'first'); if (['KeyE', 'KeyF'].includes(e.code) && $('#welcome').hidden && modo === 'free') {
            const i = apuntar(innerWidth / 2, innerHeight / 2), r = areaActual();
            interactuar(i >= 0 ? i : r, e.code === 'KeyF' ? 2 : 1);
        }
});
addEventListener('keyup', e => teclas.delete(e.code));
addEventListener('blur', () => { teclas.clear(); arrastrando = false; velJugador.set(0, 0); });
document.querySelectorAll('[data-key]').forEach(b => { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); teclas.add(b.dataset.key); }; b.onpointerup = b.onpointercancel = () => teclas.delete(b.dataset.key); });
// A* sobre una cuadrícula de 0.5 m para evitar cruzar mobiliario al volver al pasillo.
function buscarRuta(x, z) {
    const paso = .5, indiceCuadricula = a => Math.round(a / paso), k = (a, b) => `${a},${b}`, inicio = [indiceCuadricula(posJugador.x), indiceCuadricula(posJugador.z)], fin = [indiceCuadricula(x), indiceCuadricula(z)], abiertos = [{ a: inicio[0], b: inicio[1], g: 0, f: 0 }], costo = new Map([[k(...inicio), 0]]), predecesor = new Map(); let contador = 0; while (abiertos.length && contador++ < 18000) {
        abiertos.sort((a, b) => b.f - a.f);
        const actual = abiertos.pop();
        if (actual.a === fin[0] && actual.b === fin[1]) {
            let ruta = [], clave = k(actual.a, actual.b);
            while (clave !== k(...inicio)) {
                const [a, b] = clave.split(',').map(Number);
                ruta.push({ x: a * paso, z: b * paso });
                clave = predecesor.get(clave);
                if (!clave)
                    return [];
            }
            ruta.reverse();
            const rutaCompacta = [];
            for (let i = 0; i < ruta.length; i++) {
                if (i === 0 || i === ruta.length - 1 || (ruta[i].x - ruta[i - 1].x) !== (ruta[i + 1].x - ruta[i].x) || (ruta[i].z - ruta[i - 1].z) !== (ruta[i + 1].z - ruta[i].z))
                    rutaCompacta.push(ruta[i]);
            }
            return rutaCompacta;
        }
        for (const [deltaX, deltaZ] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const a = actual.a + deltaX, b = actual.b + deltaZ, clave = k(a, b), g = actual.g + 1;
            if (!posicionValida(a * paso, b * paso) || g >= (costo.get(clave) ?? Infinity))
                continue;
            costo.set(clave, g);
            predecesor.set(clave, k(actual.a, actual.b));
            abiertos.push({ a, b, g, f: g + Math.abs(a - fin[0]) + Math.abs(b - fin[1]) });
        }
    } return [];
}
function iniRecorrido(indicesAreas) {
    $('#welcome').hidden = true; $('#info').hidden = true; areaSeleccionada = -1; modo = 'tour'; $('#tour').textContent = 'Detener recorrido'; puntosRecorrido = [{ x: posJugador.x, z: posJugador.z, giroHorizontal }]; const salida = buscarRuta(0, Math.round(posJugador.z * 2) / 2); if (salida.length)
        for (const p of salida)
            puntosRecorrido.push(p);
    else if (Math.abs(posJugador.x) > 3.4) {
        ubicarJugador(0, 20, 0);
        puntosRecorrido = [{ x: 0, z: 20, giroHorizontal: 0 }];
    } for (const i of indicesAreas) {
        const s = areas[i], x = s.x < 0 ? -6.5 : 6.5;
        let z = s.z;
        const direccionMirada = s.x < 0 ? Math.PI / 2 : -Math.PI / 2;
        puntosRecorrido.push({ x: 0, z, giroHorizontal: 0 }, { x, z, giroHorizontal: direccionMirada }, { x, z, giroHorizontal: direccionMirada, areaVisita: i, pausa: true });
        if (indicesAreas.length > 1)
            puntosRecorrido.push({ x: 0, z, giroHorizontal: 0 });
    } puntosRecorrido.forEach((p, i) => {
        if (p.giroHorizontal === undefined) {
            const q = puntosRecorrido[Math.min(i + 1, puntosRecorrido.length - 1)];
            p.giroHorizontal = Math.atan2(-(q.x - p.x), -(q.z - p.z));
        }
    }); tramo = 0; tiempoTranscurrido = 0;
}
$('#firstChoice').onclick = () => elegirVista('first');
$('#thirdChoice').onclick = () => elegirVista('third');
$('#view').onclick = () => elegirVista(perspectiva === 'first' ? 'third' : 'first');
$('#start').onclick = () => { $('#welcome').hidden = true; detenerRecorrido(); };
$('#startTour').onclick = () => iniRecorrido([0, 1, 2, 3, 4]);
$('#tour').onclick = () => modo === 'tour' ? detenerRecorrido() : iniRecorrido([0, 1, 2, 3, 4]);
$('#home').onclick = () => { detenerRecorrido(); ubicarJugador(5, 14, -Math.PI / 2); $('#info').hidden = true; };
$('#fullscreen').onclick = () => {
    if (document.fullscreenElement)
        document.exitFullscreen?.();
    else
        document.documentElement.requestFullscreen?.().catch(() => { });
};
let ultimoInstante = performance.now(), tiempo = 0, ultimaInterfaz = 0;
function cuadro(ahora) {
    requestAnimationFrame(cuadro); const deltaTiempo = Math.min((ahora - ultimoInstante) / 1000, .05); ultimoInstante = ahora; tiempo += deltaTiempo; animaciones.forEach(f => f(tiempo, deltaTiempo)); if (modo === 'free' && $('#welcome').hidden) {
        let f = Number(teclas.has('KeyW') || teclas.has('ArrowUp')) - Number(teclas.has('KeyS') || teclas.has('ArrowDown')), s = Number(teclas.has('KeyD') || teclas.has('ArrowRight')) - Number(teclas.has('KeyA') || teclas.has('ArrowLeft')), l = Math.hypot(f, s) || 1;
        const velocidad = teclas.has('ShiftLeft') ? 6 : 3.6;
        velJugador.lerp(new THREE.Vector2((s * Math.cos(giroHorizontal) - f * Math.sin(giroHorizontal)) * velocidad / l, (-f * Math.cos(giroHorizontal) - s * Math.sin(giroHorizontal)) * velocidad / l), 1 - Math.exp(-deltaTiempo * 13));
        const xAnterior = posJugador.x, zAnterior = posJugador.z;
        if (posicionValida(posJugador.x + velJugador.x * deltaTiempo, posJugador.z))
            posJugador.x += velJugador.x * deltaTiempo;
        if (posicionValida(posJugador.x, posJugador.z + velJugador.y * deltaTiempo))
            posJugador.z += velJugador.y * deltaTiempo;
        const caminando = Math.hypot(posJugador.x - xAnterior, posJugador.z - zAnterior) > .15 * deltaTiempo;
        if (caminando) {
            const giroMovimiento = Math.atan2(xAnterior - posJugador.x, zAnterior - posJugador.z);
            giroAvatar = interpolarAngulo(giroAvatar, giroMovimiento, deltaTiempo * 10);
        }
        sincronizarCamara(deltaTiempo, caminando);
    }
    else if (modo === 'tour') {
        let a = puntosRecorrido[tramo], b = puntosRecorrido[tramo + 1];
        if (!b) {
            detenerRecorrido();
        }
        else {
            const duracion = b.pausa ? 5 : Math.max(.75, Math.hypot(b.x - a.x, b.z - a.z) / 3.4);
            tiempoTranscurrido += deltaTiempo;
            const u = Math.min(1, tiempoTranscurrido / duracion), v = u * u * (3 - 2 * u);
            posJugador.set(THREE.MathUtils.lerp(a.x, b.x, v), alturaOjos, THREE.MathUtils.lerp(a.z, b.z, v));
            const angulo = Math.atan2(Math.sin(b.giroHorizontal - a.giroHorizontal), Math.cos(b.giroHorizontal - a.giroHorizontal));
            giroHorizontal = a.giroHorizontal + angulo * v;
            inclinacion = 0;
            giroAvatar = interpolarAngulo(giroAvatar, giroHorizontal, deltaTiempo * 8);
            sincronizarCamara(deltaTiempo, !b.pausa);
            if (b.areaVisita !== undefined && areaSeleccionada !== b.areaVisita)
                mostrarInformacion(b.areaVisita);
            if (u === 1) {
                if (b.pausa && puntosRecorrido[tramo + 2])
                    $('#info').hidden = true;
                tramo++;
                tiempoTranscurrido = 0;
            }
        }
    } if (tiempo - ultimaInterfaz > .16) {
        ultimaInterfaz = tiempo;
        const r = areaActual(), texto = r < 0 ? (posJugador.x > 4 && posJugador.z > 7 ? 'Recepción' : 'Pasillo central') : areas[r].nombre;
        $('#zone').textContent = texto;
        if (modo === 'free' && areaSeleccionada >= 0 && r !== areaSeleccionada) {
            $('#info').hidden = true;
            areaSeleccionada = -1;
        }
        for (const n of document.querySelectorAll('[data-area]'))
            n.classList.toggle('active', Number(n.dataset.area) === r);
        $('#player').style.left = `${(posJugador.x + 20) / 40 * 100}%`;
        $('#player').style.top = `${8 + (posJugador.z + 24) / 48 * 76}%`;
        const i = modo === 'free' ? apuntar(innerWidth / 2, innerHeight / 2) : -1;
        $('#hint').hidden = i < 0 || !$('#welcome').hidden || !$('#info').hidden;
        $('#hint').textContent = i < 0 ? '' : 'Clic / doble clic · ' + areas[i].nombre;
        const cerca = modo === 'free' && $('#welcome').hidden && r >= 0 && $('#info').hidden;
        $('#proximity').hidden = !cerca;
        if (cerca) {
            $('#proxTitle').textContent = areas[r].nombre;
            $('#proxClick').textContent = indicaciones[r][0];
            $('#proxDouble').textContent = indicaciones[r][1];
            $('#proxExtra').hidden = r !== 0;
        }
        actualizarInfo();
    } renderizador.render(escena, camara);
}
requestAnimationFrame(cuadro);
addEventListener('resize', () => { camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix(); renderizador.setSize(innerWidth, innerHeight); });
