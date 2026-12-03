import * as THREE from 'three';
import { agregarColision, caja, crearMalla } from './geometria.js';
import { materiales } from './materiales.js';
import { escena } from './motor.js';

function crearTexturaCanvas(w, h, pintar) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round(1024 * h / w);
    pintar(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { canvas: c, texturaCanvas: t };
}

function crearLetrero(lineas, w, h, x, y, z, p = escena, opciones = {}) {
    const { texturaCanvas } = crearTexturaCanvas(w, h, (g, W, H) => {
        g.fillStyle = opciones.bg || '#172733';
        g.fillRect(0, 0, W, H);
        g.fillStyle = opciones.acento || '#ffc247';
        g.fillRect(0, 0, 10, H);
        lineas.forEach((s, i) => {
            g.fillStyle = i === 0 ? (opciones.acento || '#ffc247') : '#f0f5fa';
            g.font = `${i === 0 ? 'bold ' : ''}${Math.floor(Math.min(63, H / (lineas.length + 1) * .68))}px Arial`;
            g.fillText(s, 27, (i + 1) * H / (lineas.length + 1) + 12, W - 54);
        });
    });
    return crearMalla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturaCanvas }), x, y, z, p, false);
}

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
export { crearLetrero, crearMonitor, crearTexturaCanvas, dibujarMonitor };
