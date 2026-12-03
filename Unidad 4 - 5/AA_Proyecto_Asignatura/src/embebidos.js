import * as THREE from 'three';
import { estados, grupos } from './areas.js';
import { agregarColision, caja, cilindro, crearGrupo, crearMalla, esfera, registrarInteraccion } from './geometria.js';
import { materiales } from './materiales.js';
import { botonFisico, marcador, mesa } from './mobiliario.js';
import { animaciones } from './motor.js';
import { crearMonitor, dibujarMonitor } from './pantallas.js';
// 05 Armario de control embebido: ventilador con aspas y regulación térmica.

export function crearEmbebidos() {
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
        const s = estados[4];
        const funcionando = s.activo && s.temperatura > 26;
        if (funcionando) {
            ventilador.rotation.z += deltaTiempo * 12;
            s.temperatura = Math.max(25, s.temperatura - deltaTiempo * .65);
        }
        else
            s.temperatura = Math.min(39, s.temperatura + deltaTiempo * .05);
        lamparas[0].material.emissiveIntensity = funcionando ? 2 : 0;
        lamparas[1].material.emissiveIntensity = s.temperatura > 32 ? 2 : 0;
        if (t - ultimaActualizacion > .25) {
            ultimaActualizacion = t;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'CONTROL TÉRMICO', [['Temperatura', s.temperatura.toFixed(1) + ' °C'], ['Ventilador', funcionando ? 'ACTIVO' : 'OFF']]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
