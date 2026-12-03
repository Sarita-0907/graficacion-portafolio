import * as THREE from 'three';
import { areas, grupos } from './areas.js';
import { agregarColision, caja } from './geometria.js';
import { crearMaterial, materiales, texturaMetal } from './materiales.js';
import { escena } from './motor.js';
import { crearLetrero } from './pantallas.js';

export function crearEscenario() {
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
    // Franjas de techo con espacios para la entrada de la luz direccional.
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
}

export function crearAcabados() {
    // Señal de entrada y señalética en el corredor, visible desde ambos sentidos.
    crearLetrero(['NEXLAB 3D', 'TALLER VIRTUAL DE INGENIERÍA'], 7.6, 1.45, 0, 4.35, -23.65);
    // Acabados arquitectónicos: módulos metálicos, luz lineal y señalización por zona.
    for (let i = 0; i < grupos.length; i++) {
        const p = grupos[i], area = areas[i];
        const materialAcento = crearMaterial(new THREE.Color(area.color), { roughness: .52 });
        const revestimiento = crearMaterial(0x9aadb7, {
            map: texturaMetal,
            roughness: .72,
            metalness: .16
        });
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
}
