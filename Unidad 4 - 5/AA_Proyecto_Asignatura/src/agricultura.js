import * as THREE from 'three';
import { estados, grupos } from './areas.js';
import { agregarColision, barra, caja, cilindro, crearGrupo, crearMalla, esfera, registrarInteraccion } from './geometria.js';
import { crearMaterial, materiales } from './materiales.js';
import { botonFisico, cargarModelo, marcador } from './mobiliario.js';
import { animaciones, vector } from './motor.js';
import { crearMonitor, dibujarMonitor } from './pantallas.js';
// 02 Invernadero con estructura, bandejas de cultivo y riego.

export function crearAgricultura() {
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
            let d = esfera(.044, x, 2.45, 0, crearMaterial(0x5ac9fa, {
                transparent: true,
                opacity: .8,
                roughness: .2
            }), invernadero);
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
        const s = estados[1];
        if (s.activo && s.humedad < 70)
            s.humedad = Math.min(70, s.humedad + deltaTiempo * 3);
        else if (!s.activo)
            s.humedad = Math.max(20, s.humedad - deltaTiempo * .18);
        const riegoActivo = s.activo && s.humedad < 70;
        gotas.forEach(([d, x, k]) => {
            d.visible = riegoActivo;
            d.position.set(x + .045 * Math.sin(t * 6 + k), 2.45 - ((t * 1.8 + k * .5) % 1.6), .12 * Math.cos(k));
        });
        if (t - ultimaActualizacion > .22) {
            ultimaActualizacion = t;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'HUMEDAD', [['Suelo', Math.round(s.humedad) + ' %'], ['Bomba', riegoActivo ? 'ACTIVA' : 'OFF']]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
