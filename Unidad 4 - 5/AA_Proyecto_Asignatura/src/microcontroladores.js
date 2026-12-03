import * as THREE from 'three';
import { estados, grupos } from './areas.js';
import { caja, cilindro, crearGrupo, crearMalla, esfera, registrarInteraccion } from './geometria.js';
import { materiales } from './materiales.js';
import { botonFisico, cargarModelo, gabinete, marcador, mesa } from './mobiliario.js';
import { animaciones, vector } from './motor.js';
import { crearMonitor, dibujarMonitor } from './pantallas.js';
// 01 Banco electrónico con placa ESP32 ampliada, cableado, pantalla y LEDs.

export function crearMicrocontroladores() {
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
        let s = estados[0], encendido = s.activo && Math.sin(t * Math.PI * 2 * s.velocidad) > 0;
        materialLed.emissiveIntensity = encendido ? 3 : 0;
        materialLed.emissive.setHex(s.colorLed);
        materialLed.color.setHex(s.colorLed);
        if (!encendido)
            materialLed.color.multiplyScalar(.18);
        const clave = `${encendido}/${s.velocidad}/${s.colorLed}`;
        if (estadoAnterior !== clave) {
            estadoAnterior = clave;
            dibujarMonitor(monitor.canvas.getContext('2d'), monitor.canvas.width, monitor.canvas.height, 'BANCO ESP32', [['GPIO 23', encendido ? 'ON' : 'OFF'], ['Frecuencia', `${s.velocidad} Hz`], ['Color', s.colorLed === 0xff233c ? 'ROJO' : s.colorLed === 0xb451ff ? 'MORADO' : s.colorLed === 0xffffff ? 'BLANCO' : 'VERDE']]);
            monitor.texturaCanvas.needsUpdate = true;
        }
    });
}
