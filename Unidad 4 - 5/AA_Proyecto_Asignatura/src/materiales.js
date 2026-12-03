import * as THREE from 'three';
import { renderizador } from './motor.js';

function textura(tipo, repeticionX = 1, repeticionY = 1) {
    let c = document.createElement('canvas');
    c.width = c.height = 256;
    let g = c.getContext('2d');
    const colores = {
        piso: '#9ba3a8',
        pared: '#d4d9da',
        metal: '#b0b9bf',
        caucho: '#4c5051',
        madera: '#9c7755',
        tierra: '#70523d'
    };
    g.fillStyle = colores[tipo];
    g.fillRect(0, 0, 256, 256);
    let semilla = 29;
    for (let i = 0; i < 8500; i++) {
        semilla = (semilla * 16807) % 2147483647;
        let x = semilla % 256;
        semilla = (semilla * 16807) % 2147483647;
        let y = semilla % 256;
        g.fillStyle = i % 2 ? '#ffffff17' : '#00000019';
        g.fillRect(x, y, tipo === 'metal' ? 18 : tipo === 'madera' ? 35 : 2, 1);
    }
    if (tipo === 'piso') {
        g.strokeStyle = '#636e76';
        g.lineWidth = 2;
        g.strokeRect(0, 0, 256, 256);
    }
    if (tipo === 'madera') {
        g.strokeStyle = '#573a282e';
        for (let y = 0; y < 256; y += 20) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(256, y + 2);
            g.stroke();
        }
    }
    if (tipo === 'caucho') {
        g.strokeStyle = '#303538';
        for (let y = 0; y < 256; y += 18) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(256, y);
            g.stroke();
        }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeticionX, repeticionY);
    t.anisotropy = Math.min(renderizador.capabilities.getMaxAnisotropy(), 8);
    return t;
}
const crearMaterial = (color, p = {}) => new THREE.MeshStandardMaterial({ color, ...p }), texturaMetal = textura('metal'), texturaPared = textura('pared', 3, 1);
const materiales = {
    piso: crearMaterial(0xffffff, { map: textura('piso', 24, 29), roughness: .87 }),
    pared: crearMaterial(0xe1e7e8, { map: texturaPared, roughness: .85 }),
    acero: crearMaterial(0x9eacb6, {
        map: texturaMetal,
        roughness: .38,
        metalness: .52
    }),
    oscuro: crearMaterial(0x293641, {
        map: texturaMetal,
        roughness: .5,
        metalness: .28
    }),
    amarillo: crearMaterial(0xf6b52d, { roughness: .39, metalness: .18 }),
    negro: crearMaterial(0x18212a, { map: textura('caucho'), roughness: .85 }),
    madera: crearMaterial(0xe1c8a2, { map: textura('madera', 3, 1), roughness: .65 }),
    blanco: crearMaterial(0xf0f1ef, { roughness: .53 }),
    vidrio: crearMaterial(0xaddfeb, {
        transparent: true,
        opacity: .15,
        roughness: .15,
        metalness: .15,
        depthWrite: false
    }),
    verde: crearMaterial(0x2e7952, { roughness: .8 }),
    tierra: crearMaterial(0xa68a72, { map: textura('tierra', 4, 4), roughness: 1 }),
    azul: crearMaterial(0x3477a3, { roughness: .4, metalness: .3 }),
    led: crearMaterial(0x55ed9a, { emissive: 0x39ff86, emissiveIntensity: 2 }),
    rojo: crearMaterial(0xff4f48, { emissive: 0xc52b22, emissiveIntensity: 1.3 }),
    luz: crearMaterial(0xeaf8ff, { emissive: 0xa2e5ff, emissiveIntensity: 2.0 })
};
export { crearMaterial, materiales, textura, texturaMetal };
