import { caja, crearGrupo, esfera } from './geometria.js';
import { crearMaterial } from './materiales.js';

export function crearAvatar() {
    const avatar = crearGrupo(0, 0, 0);
    const uniforme = crearMaterial(0x233a4d, { roughness: .7 }), chaleco = crearMaterial(0xe8a623, { roughness: .6 }), piel = crearMaterial(0xb98563), bota = crearMaterial(0x202a32), reflectante = crearMaterial(0xdce7e5, { roughness: .5 }), visor = crearMaterial(0x405e6d, { metalness: .3, roughness: .25 });
    const torso = crearGrupo(0, 1.03, 0, avatar);
    caja(.48, .52, .28, 0, .22, 0, uniforme, torso);
    caja(.43, .44, .30, 0, .24, 0, chaleco, torso);
    for (const x of [-.14, .14])
        caja(.055, .42, .32, x, .24, 0, reflectante, torso);
    caja(.44, .065, .32, 0, .11, 0, reflectante, torso);
    caja(.33, .12, .28, 0, -.05, 0, uniforme, torso);
    const cabeza = crearGrupo(0, 1.65, 0, avatar);
    esfera(.145, 0, 0, 0, piel, cabeza).scale.set(.93, 1.1, .91);
    const casco = esfera(.177, 0, .075, 0, chaleco, cabeza);
    casco.scale.set(1, .72, 1);
    caja(.32, .035, .38, 0, .055, -.025, chaleco, cabeza);
    caja(.23, .055, .035, 0, -.005, -.133, visor, cabeza);
    const brazos = [], piernas = [];
    for (const x of [-.30, .30]) {
        const a = crearGrupo(x, 1.45, 0, avatar);
        caja(.15, .34, .16, 0, -.16, 0, uniforme, a);
        caja(.13, .28, .14, 0, -.43, 0, uniforme, a);
        esfera(.075, 0, -.59, 0, piel, a);
        brazos.push(a);
    }
    for (const x of [-.13, .13]) {
        const l = crearGrupo(x, .96, 0, avatar);
        caja(.19, .46, .23, 0, -.22, 0, uniforme, l);
        caja(.17, .37, .18, 0, -.62, 0, uniforme, l);
        caja(.21, .15, .32, 0, -.88, -.055, bota, l);
        piernas.push(l);
    }
    avatar.visible = false;
    return {
        avatar,
        torso,
        cabeza,
        brazos,
        piernas
    };
}
