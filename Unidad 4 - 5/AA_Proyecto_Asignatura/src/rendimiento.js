import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Fusiona exclusivamente piezas estáticas, opacas, con el mismo material.
// Las colisiones se conservan por separado y las piezas móviles no se incluyen.
export function agruparPiezasEstaticas(padre, piezas) {
    padre.updateWorldMatrix(true, true);
    const inversa = padre.matrixWorld.clone().invert();
    const lotes = new Map();
    for (const pieza of piezas) {
        if (!pieza.isMesh || pieza.isInstancedMesh || pieza.isSkinnedMesh ||
            !pieza.visible || Array.isArray(pieza.material) || pieza.material.transparent ||
            pieza.geometry.morphAttributes.position || pieza.userData.area !== undefined) continue;
        const atributos = Object.keys(pieza.geometry.attributes).sort().join(',');
        const clave = `${pieza.material.uuid}/${pieza.castShadow}/${pieza.receiveShadow}/${pieza.geometry.index !== null}/${atributos}`;
        if (!lotes.has(clave)) lotes.set(clave, []);
        lotes.get(clave).push(pieza);
    }
    for (const lote of lotes.values()) {
        if (lote.length < 3) continue;
        const geometriaLocal = lote.map(pieza => pieza.geometry.clone().applyMatrix4(
            new THREE.Matrix4().multiplyMatrices(inversa, pieza.matrixWorld)
        ));
        const combinada = mergeGeometries(geometriaLocal, false);
        geometriaLocal.forEach(g => g.dispose());
        if (!combinada) continue;
        combinada.computeBoundingSphere();
        const malla = new THREE.Mesh(combinada, lote[0].material);
        malla.castShadow = lote[0].castShadow;
        malla.receiveShadow = lote[0].receiveShadow;
        malla.name = 'Lote estático';
        padre.add(malla);
        lote.forEach(pieza => pieza.removeFromParent());
    }
}

// Calidad adaptable: conserva todas las luces, materiales y sombras.
export function crearControlRendimiento(renderizador) {
    const maximo = Math.min(window.devicePixelRatio || 1, 1.25);
    const minimo = Math.min(maximo, .65);
    let escala = Math.min(maximo, 1);
    let inicio = performance.now(), cuadros = 0, fps = 0;
    let ultimaSombra = -Infinity, tiempoEstable = 0;
    renderizador.setPixelRatio(escala);
    renderizador.shadowMap.autoUpdate = false;
    renderizador.shadowMap.needsUpdate = true;
    const panel = document.createElement('div');
    panel.id = 'rendimiento';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Estadísticas de rendimiento');
    document.body.append(panel);
    addEventListener('keydown', e => {
        if (e.code === 'KeyP' && !e.repeat) panel.hidden = !panel.hidden;
    });
    document.addEventListener('visibilitychange', () => {
        inicio = performance.now();
        cuadros = 0;
        tiempoEstable = 0;
    });
    return {
        antes(ahora, movimiento) {
            // Las sombras de la luz solar no dependen de la posición de la cámara.
            // Se renuevan más seguido con mecanismos o avatar en movimiento.
            const intervalo = movimiento ? 83 : 650;
            if (ahora - ultimaSombra >= intervalo) {
                renderizador.shadowMap.needsUpdate = true;
                ultimaSombra = ahora;
            }
        },
        despues(ahora) {
            cuadros++;
            const transcurrido = ahora - inicio;
            if (transcurrido < 2000) return;
            fps = Math.round(cuadros * 1000 / transcurrido);
            cuadros = 0;
            inicio = ahora;
            let nueva = escala;
            if (fps < 53) {
                nueva = Math.max(minimo, escala - .10);
                tiempoEstable = 0;
            } else if (fps >= 59) {
                tiempoEstable++;
                if (tiempoEstable >= 3) {
                    nueva = Math.min(maximo, escala + .05);
                    tiempoEstable = 0;
                }
            } else tiempoEstable = 0;
            if (Math.abs(nueva - escala) > .001) {
                escala = nueva;
                renderizador.setPixelRatio(escala);
            }
            if (!panel.hidden) panel.textContent = `${fps} FPS / ${renderizador.info.render.calls} llamadas / escala ${escala.toFixed(2)}x`;
        }
    };
}
