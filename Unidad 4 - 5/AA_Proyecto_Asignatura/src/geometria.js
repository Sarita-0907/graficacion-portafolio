import * as THREE from 'three';
import { escena, objetosInteractivos, obstaculos, vector } from './motor.js';
const geometrias = new Map();

function geometriaCaja(w, h, d) {
    const k = [w, h, d].join('/');
    if (!geometrias.has(k))
        geometrias.set(k, new THREE.BoxGeometry(w, h, d));
    return geometrias.get(k);
}

function crearMalla(g, m, x, y, z, p = escena, proyectarSombra = true) {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = proyectarSombra;
    o.receiveShadow = true;
    p.add(o);
    return o;
}

function caja(w, h, d, x, y, z, m, p = escena, proyectarSombra = true) {
    return crearMalla(geometriaCaja(w, h, d), m, x, y, z, p, proyectarSombra);
}

function cilindro(r1, r2, h, x, y, z, m, p = escena, segmentos = 18) {
    return crearMalla(new THREE.CylinderGeometry(r1, r2, h, segmentos), m, x, y, z, p);
}

function esfera(r, x, y, z, m, p = escena) {
    return crearMalla(new THREE.SphereGeometry(r, 16, 12), m, x, y, z, p, false);
}

function crearGrupo(x, y, z, p = escena) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
}

function barra(a, b, r, m, p = escena) {
    const v = b.clone().sub(a);
    const o = cilindro(r, r, v.length(), 0, 0, 0, m, p, 10);
    o.position.copy(a.clone().add(b).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(vector(0, 1, 0), v.normalize());
    return o;
}

function agregarColision(p, x, z, w, d) {
    p.updateWorldMatrix(true, false);
    const v = p.localToWorld(vector(x, 0, z));
    const angulo = p.getWorldQuaternion(new THREE.Quaternion());
    const a = new THREE.Vector3(1, 0, 0).applyQuaternion(angulo);
    const c = Math.abs(a.x), s = Math.abs(a.z);
    obstaculos.push({
        x: v.x,
        z: v.z,
        w: w * c + d * s,
        d: w * s + d * c
    });
}

function registrarInteraccion(o, indiceArea) {
    o.traverse(n => {
        if (n.isMesh) {
            n.userData.area = indiceArea;
            objetosInteractivos.push(n);
        }
    });
    return o;
}
export { agregarColision, barra, caja, cilindro, crearGrupo, crearMalla, esfera, registrarInteraccion };
