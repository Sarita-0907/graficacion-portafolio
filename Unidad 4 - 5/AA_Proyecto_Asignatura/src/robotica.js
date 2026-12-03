import * as THREE from 'three';
import { estados, grupos } from './areas.js';
import { agregarColision, caja, cilindro, crearGrupo, registrarInteraccion } from './geometria.js';
import { materiales } from './materiales.js';
import { botonFisico, cargarModelo, marcador, mesa, senalSeguridad } from './mobiliario.js';
import { animaciones } from './motor.js';
import { crearMonitor, dibujarMonitor } from './pantallas.js';
// 03 Celda robótica articulada: eslabones, juntas, pinza y pieza transportada.

export function crearRobotica() {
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
        const s = estados[2];
        if (s.activo) {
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
        }
        if (t - actualizar > .3) {
            actualizar = t;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'ROBOT 4 EJES', [['Modo', s.activo ? 'CICLO' : 'ESPERA'], ['Ciclos', String(s.cantidad)]]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
