import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { areas, estados } from './areas.js';
import { agregarColision, caja, crearGrupo, crearMalla, registrarInteraccion } from './geometria.js';
import { crearMaterial, materiales } from './materiales.js';
import { $, animaciones } from './motor.js';

function mesa(p, x, z, w = 4, d = 1.6, h = 1.04) {
    caja(w, .15, d, x, h, z, materiales.madera, p);
    for (const deltaX of [-w / 2 + .15, w / 2 - .15])
        for (const deltaZ of [-d / 2 + .15, d / 2 - .15])
            caja(.13, h, .13, x + deltaX, h / 2, z + deltaZ, materiales.oscuro, p);
    caja(w - .25, .12, d - .16, x, .23, z, materiales.oscuro, p);
    agregarColision(p, x, z, w, d);
}

function gabinete(p, x, z, w = 1.3) {
    caja(w, 1.8, .65, x, .9, z, materiales.oscuro, p);
    for (let i = 0; i < 6; i++) {
        caja(w - .1, .22, .045, x, .22 + i * .27, z + .35, materiales.acero, p);
        caja(.35, .045, .055, x, .25 + i * .27, z + .39, materiales.oscuro, p);
    }
    agregarColision(p, x, z, w, .65);
}

function senalSeguridad(p, x, z, w, d) {
    const linea = crearMaterial(0xf5c238, { roughness: .8 });
    for (let j = -w / 2; j < w / 2; j += .55) {
        const q = caja(.27, .025, .34, x + j, .03, z + d / 2, linea, p, false);
        q.rotation.y = .55;
    }
}

function botonFisico(p, x, y, z, indiceArea) {
    const g = crearGrupo(x, y, z, p);
    caja(.33, .10, .25, 0, 0, 0, materiales.oscuro, g);
    const lampara = caja(.19, .025, .13, 0, .063, 0, materiales.led.clone(), g);
    animaciones.push(() => {
        lampara.material.emissiveIntensity = estados[indiceArea].activo ? 2.2 : .15;
    });
    registrarInteraccion(g, indiceArea);
    return g;
}

function marcador(p, x, z, indiceArea) {
    const g = crearGrupo(x, 0, z, p);
    const m = crearMaterial(new THREE.Color(areas[indiceArea].color), { roughness: .8 });
    const anillo = crearMalla(new THREE.RingGeometry(.44, .49, 40), new THREE.MeshBasicMaterial({ color: m.color, side: THREE.DoubleSide }), 0, .045, 0, g, false);
    anillo.rotation.x = -Math.PI / 2;
}
const cargadorGLTF = new GLTFLoader();
let cargados = 0, fallidos = 0;

function cargarModelo(archivoModelo, p, x, y, z, escala, indiceArea) {
    cargadorGLTF.load(`${import.meta.env.BASE_URL}models/${archivoModelo}.glb`, g => {
        g.scene.position.set(x, y, z);
        g.scene.scale.setScalar(escala);
        p.add(g.scene);
        g.scene.traverse(n => {
            if (n.isMesh) {
                n.castShadow = n.receiveShadow = true;
            }
        });
        registrarInteraccion(g.scene, indiceArea);
        cargados++;
        $('#assets').textContent = `GLB ${cargados}/4 · ${fallidos ? fallidos + ' error(es)' : 'recursos locales'}`;
    }, undefined, e => {
        fallidos++;
        $('#assets').textContent = `GLB ${cargados}/4 · ${fallidos} error(es)`;
        console.error(e);
    });
}
export { botonFisico, cargarModelo, gabinete, marcador, mesa, senalSeguridad };
