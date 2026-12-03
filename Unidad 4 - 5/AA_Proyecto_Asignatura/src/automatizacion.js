import * as THREE from 'three';
import { estados, grupos } from './areas.js';
import { agregarColision, barra, caja, cilindro, crearGrupo, registrarInteraccion } from './geometria.js';
import { crearMaterial, materiales } from './materiales.js';
import { botonFisico, cargarModelo, marcador, mesa } from './mobiliario.js';
import { animaciones, vector } from './motor.js';
import { crearMonitor, dibujarMonitor } from './pantallas.js';
// 04 Línea transportadora: rodillos, piezas móviles, sensor y clasificación.

export function crearAutomatizacion() {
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
        const s = estados[3];
        if (s.activo)
            s.fase += deltaTiempo * s.velocidad;
        const n = Math.floor(s.fase * 1.2 / 1.5);
        s.cantidad = n;
        piezas.forEach((c, i) => {
            const f = (s.fase * 1.2 + i * 1.5) % 9;
            const u = THREE.MathUtils.clamp((f - 7.2) / 1.8, 0, 1);
            c.position.x = u > 0 ? THREE.MathUtils.lerp(2.9, i % 2 ? 4.9 : 3.6, u) : -4.3 + f;
            c.position.z = u * 1.55;
            c.position.y = THREE.MathUtils.lerp(1.37, .95, u);
            c.rotation.y = u * .35;
        });
        desviador.rotation.y = s.activo ? .65 * Math.sin(s.fase * 2) : 0;
        if (t - ultimaActualizacion > .25) {
            ultimaActualizacion = t;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'CLASIFICADOR', [['Piezas', String(n)], ['Estado', s.activo ? 'EN MARCHA' : 'ESPERA']]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
