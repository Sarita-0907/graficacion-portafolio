import * as THREE from 'three';
import { areas, estados, indicaciones } from './areas.js';
import { crearAvatar } from './avatar.js';
import { $, animaciones, camara, canvas, escena, objetosInteractivos, obstaculos, renderizador, vector } from './motor.js';
import { buscarRuta } from './rutas.js';

export function iniciarNavegacion() {
    const { avatar, torso, cabeza, brazos, piernas } = crearAvatar();
    const posJugador = vector(5, 1.72, 14);
    let perspectiva = 'first', fasePaso = 0, giroAvatar = -Math.PI / 2;
    // Cámara y animación del personaje.

    function sincronizarCamara(deltaTiempo = 0, andando = false) {
        avatar.position.set(posJugador.x, 0, posJugador.z);
        avatar.rotation.y = giroAvatar;
        avatar.visible = perspectiva === 'third';
        if (andando)
            fasePaso += deltaTiempo * 9;
        const balanceo = andando ? Math.sin(fasePaso) * .55 : 0;
        piernas[0].rotation.x = balanceo;
        piernas[1].rotation.x = -balanceo;
        brazos[0].rotation.x = -balanceo * .85;
        brazos[1].rotation.x = balanceo * .85;
        torso.position.y = 1.03 + (andando ? Math.abs(Math.sin(fasePaso)) * .018 : 0);
        cabeza.rotation.x = andando ? Math.sin(fasePaso * 2) * .03 : 0;
        if (perspectiva === 'first') {
            camara.position.copy(posJugador);
            camara.rotation.set(inclinacion, giroHorizontal, 0);
        }
        else {
            const distancia = 3.8, atras = vector(Math.sin(giroHorizontal), 0, Math.cos(giroHorizontal));
            let d = distancia;
            for (let j = .35; j <= distancia; j += .15) {
                if (!posicionValida(posJugador.x + atras.x * j, posJugador.z + atras.z * j)) {
                    d = Math.max(.45, j - .22);
                    break;
                }
            }
            const lateral = vector(Math.cos(giroHorizontal), 0, -Math.sin(giroHorizontal));
            camara.position.copy(posJugador).addScaledVector(atras, d).addScaledVector(lateral, .55);
            camara.position.y = 2.45 + Math.max(0, -inclinacion) * .55;
            const apuntar = vector(posJugador.x - Math.sin(giroHorizontal) * 1.45, 1.5 + Math.sin(inclinacion) * 1.1, posJugador.z - Math.cos(giroHorizontal) * 1.45);
            camara.lookAt(apuntar);
        }
        camara.updateMatrixWorld(true);
    }

    function elegirVista(valor) {
        perspectiva = valor;
        $('#firstChoice').classList.toggle('selected', valor === 'first');
        $('#thirdChoice').classList.toggle('selected', valor === 'third');
        $('#firstChoice').setAttribute('aria-pressed', String(valor === 'first'));
        $('#thirdChoice').setAttribute('aria-pressed', String(valor === 'third'));
        $('#view').textContent = valor === 'first' ? 'Primera persona' : 'Tercera persona';
        sincronizarCamara();
    }

    function interpolarAngulo(actual, objetivo, factor) {
        const d = Math.atan2(Math.sin(objetivo - actual), Math.cos(objetivo - actual));
        return actual + d * Math.min(1, factor);
    }
    // Interfaz, navegación libre con colisiones y recorrido guiado interpolado.
    let areaSeleccionada = -1, modo = 'free', giroHorizontal = 0, inclinacion = 0, arrastrando = false, desplazado = false, ultimoX = 0, ultimoY = 0;
    const teclas = new Set();
    const velJugador = new THREE.Vector2();
    let puntosRecorrido = [], tramo = 0, tiempoTranscurrido = 0;
    const alturaOjos = 1.72;

    function ubicarJugador(x, z, y = 0) {
        posJugador.set(x, alturaOjos, z);
        giroHorizontal = y;
        giroAvatar = y;
        inclinacion = 0;
        velJugador.set(0, 0);
        sincronizarCamara();
    }
    ubicarJugador(5, 14, -Math.PI / 2);

    function areaActual() {
        let p = posJugador;
        return areas.findIndex(s => Math.sign(p.x) === Math.sign(s.x) && Math.abs(p.x) > 4 && Math.abs(p.z - s.z) < 6.5);
    }

    function posicionValida(x, z) {
        return Math.abs(x) < 19.55 && Math.abs(z) < 23.55 && !obstaculos.some(b => Math.abs(x - b.x) < b.w / 2 + .31 && Math.abs(z - b.z) < b.d / 2 + .31);
    }
    // Información de las prácticas.

    function mostrarInformacion(i) {
        areaSeleccionada = i;
        const s = areas[i];
        $('#label').textContent = s.categoria;
        $('#title').textContent = s.nombre;
        $('#desc').textContent = s.descripcion;
        $('#singleText').textContent = indicaciones[i][0];
        $('#doubleText').textContent = indicaciones[i][1];
        $('#result').textContent = 'Interactúa directamente con el equipo o su monitor.';
        $('#info').hidden = false;
        $('#ledHelp').hidden = i !== 0;
        actualizarInfo();
    }

    function obtenerValores(i) {
        let s = estados[i];
        return i === 0 ? [['Circuito', s.activo ? 'ON' : 'OFF'], ['Frecuencia', s.velocidad + ' Hz'], ['Color', s.colorLed === 0xff233c ? 'Rojo' : s.colorLed === 0xb451ff ? 'Morado' : s.colorLed === 0xffffff ? 'Blanco' : 'Verde']] : i === 1 ? [['Humedad', Math.round(s.humedad) + ' %'], ['Bomba', s.activo && s.humedad < 70 ? 'ON' : 'OFF']] : i === 2 ? [['Ciclos', String(s.cantidad)], ['Velocidad', s.velocidad + '×']] : i === 3 ? [['Piezas', String(s.cantidad)], ['Velocidad', s.velocidad + '×']] : [['Temperatura', s.temperatura.toFixed(1) + ' °C'], ['Ventilador', s.activo && s.temperatura > 26 ? 'ON' : 'OFF']];
    }

    function actualizarInfo() {
        if (areaSeleccionada < 0 || $('#info').hidden)
            return;
        let s = estados[areaSeleccionada];
        const v = obtenerValores(areaSeleccionada);
        $('#metrics').innerHTML = v.map(([k, x]) => `<div class="metric"><small>${k}</small><strong>${x}</strong></div>`).join('');
    }

    function interactuar(i, tipoInteraccion) {
        if (i < 0)
            return;
        mostrarInformacion(i);
        const s = estados[i];
        if (tipoInteraccion === 1) {
            s.activo = !s.activo;
            $('#result').textContent = s.activo ? ['Circuito activado: el LED parpadea.', 'Riego automático activado: la bomba funciona si la humedad es menor al 70 %.', 'Ciclo robótico activado.', 'Cinta transportadora activada.', 'Regulación térmica activada.'][i] : 'Simulación detenida.';
        }
        else {
            if (i === 1)
                s.humedad = 25;
            else if (i === 4)
                s.temperatura = Math.min(45, s.temperatura + 5);
            else
                s.velocidad = s.velocidad === 1 ? 2 : s.velocidad === 2 ? 3 : 1;
            $('#result').textContent = i === 1 ? 'Suelo seco simulado: humedad al 25 %.' : i === 4 ? 'Temperatura aumentada 5 °C.' : 'Parámetro de velocidad / frecuencia actualizado.';
        }
        actualizarInfo();
    }
    $('#close').onclick = () => $('#info').hidden = true;
    // Plano y menú de navegación.
    const ordenPlano = [3, 4, 1, 2, 0, -1];
    for (const i of ordenPlano) {
        const s = document.createElement('span');
        s.textContent = i < 0 ? 'R' : `0${i + 1}`;
        s.dataset.area = i;
        $('#maprooms').append(s);
    }
    areas.forEach((s, i) => {
        const b = document.createElement('button');
        b.textContent = s.nombre;
        b.dataset.area = i;
        b.onclick = () => {
            iniRecorrido([i]);
            $('#nav').classList.remove('open');
            $('#nav').classList.add('collapsed');
        };
        $('#rooms').append(b);
    });
    $('#navToggle').onclick = () => {
        const n = $('#nav');
        n.classList.toggle('collapsed');
        n.classList.toggle('open', !n.classList.contains('collapsed'));
    };
    // Selección de objetos y eventos del ratón.
    const rayo = new THREE.Raycaster();
    const puntero = new THREE.Vector2();

    function apuntar(x, y) {
        puntero.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2);
        rayo.setFromCamera(puntero, camara);
        const registrarInteraccion = rayo.intersectObjects(objetosInteractivos, false).find(h => {
            let o = h.object;
            while (o) {
                if (!o.visible)
                    return false;
                o = o.parent;
            }
            return !h.object.material?.transparent;
        });
        return registrarInteraccion && registrarInteraccion.distance < 12 ? registrarInteraccion.object.userData.area : -1;
    }
    let temporizadorClic = null, pendiente = -1;

    function procesarClic(i) {
        if (i < 0)
            return;
        if (temporizadorClic !== null) {
            clearTimeout(temporizadorClic);
            temporizadorClic = null;
            if (pendiente === i) {
                pendiente = -1;
                interactuar(i, 2);
                return;
            }
            interactuar(pendiente, 1);
        }
        pendiente = i;
        temporizadorClic = setTimeout(() => {
            interactuar(pendiente, 1);
            temporizadorClic = null;
            pendiente = -1;
        }, 330);
    }
    canvas.addEventListener('pointerdown', e => {
        if (modo !== 'free' || !$('#welcome').hidden)
            return;
        arrastrando = true;
        desplazado = false;
        ultimoX = e.clientX;
        ultimoY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
        if (arrastrando) {
            const deltaX = e.clientX - ultimoX, deltaY = e.clientY - ultimoY;
            if (Math.abs(deltaX) + Math.abs(deltaY) > 2)
                desplazado = true;
            giroHorizontal -= deltaX * .0036;
            inclinacion = THREE.MathUtils.clamp(inclinacion - deltaY * .0036, -1.25, 1.25);
            ultimoX = e.clientX;
            ultimoY = e.clientY;
        }
        else {
            const i = apuntar(e.clientX, e.clientY);
            canvas.style.cursor = i >= 0 ? 'pointer' : 'grab';
        }
    });
    canvas.addEventListener('pointerup', e => {
        if (arrastrando && !desplazado) {
            const i = apuntar(e.clientX, e.clientY);
            if (i >= 0)
                procesarClic(i);
        }
        arrastrando = false;
    });
    canvas.addEventListener('pointercancel', () => arrastrando = false);
    // Controles de teclado y movimiento.

    function detenerRecorrido() {
        modo = 'free';
        velJugador.set(0, 0);
        $('#tour').textContent = 'Recorrido guiado';
    }
    addEventListener('keydown', e => {
        if (e.repeat && ['KeyE', 'KeyF', 'KeyV'].includes(e.code))
            return;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code))
            e.preventDefault();
        if (modo === 'tour' && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            detenerRecorrido();
            $('#info').hidden = true;
        }
        teclas.add(e.code);
        if (e.code === 'Escape') {
            detenerRecorrido();
            $('#info').hidden = true;
        }
        if ($('#welcome').hidden && areaActual() === 0 && ['KeyH', 'Digit9', 'Numpad9', 'Digit0', 'Numpad0'].includes(e.code)) {
            estados[0].colorLed = e.code === 'KeyH' ? 0xff233c : e.code.endsWith('9') ? 0xb451ff : 0xffffff;
            estados[0].activo = true;
            mostrarInformacion(0);
            $('#result').textContent = 'Color del LED actualizado.';
        }
        if (e.code === 'KeyV' && $('#welcome').hidden)
            elegirVista(perspectiva === 'first' ? 'third' : 'first');
        if (['KeyE', 'KeyF'].includes(e.code) && $('#welcome').hidden && modo === 'free') {
            const i = apuntar(innerWidth / 2, innerHeight / 2), r = areaActual();
            interactuar(i >= 0 ? i : r, e.code === 'KeyF' ? 2 : 1);
        }
    });
    addEventListener('keyup', e => teclas.delete(e.code));
    addEventListener('blur', () => {
        teclas.clear();
        arrastrando = false;
        velJugador.set(0, 0);
    });
    document.querySelectorAll('[data-key]').forEach(b => {
        b.onpointerdown = e => {
            b.setPointerCapture(e.pointerId);
            teclas.add(b.dataset.key);
        };
        b.onpointerup = b.onpointercancel = () => teclas.delete(b.dataset.key);
    });
    // Recorrido guiado.

    function iniRecorrido(indicesAreas) {
        $('#welcome').hidden = true;
        $('#info').hidden = true;
        areaSeleccionada = -1;
        modo = 'tour';
        $('#tour').textContent = 'Detener recorrido';
        puntosRecorrido = [{
                x: posJugador.x,
                z: posJugador.z,
                giroHorizontal
            }];
        const salida = buscarRuta(0, Math.round(posJugador.z * 2) / 2, posJugador, posicionValida);
        if (salida.length)
            for (const p of salida)
                puntosRecorrido.push(p);
        else if (Math.abs(posJugador.x) > 3.4) {
            ubicarJugador(0, 20, 0);
            puntosRecorrido = [{
                    x: 0,
                    z: 20,
                    giroHorizontal: 0
                }];
        }
        for (const i of indicesAreas) {
            const s = areas[i], x = s.x < 0 ? -6.5 : 6.5;
            let z = s.z;
            const direccionMirada = s.x < 0 ? Math.PI / 2 : -Math.PI / 2;
            puntosRecorrido.push({
                x: 0,
                z,
                giroHorizontal: 0
            }, {
                x,
                z,
                giroHorizontal: direccionMirada
            }, {
                x,
                z,
                giroHorizontal: direccionMirada,
                areaVisita: i,
                pausa: true
            });
            if (indicesAreas.length > 1)
                puntosRecorrido.push({
                    x: 0,
                    z,
                    giroHorizontal: 0
                });
        }
        puntosRecorrido.forEach((p, i) => {
            if (p.giroHorizontal === undefined) {
                const q = puntosRecorrido[Math.min(i + 1, puntosRecorrido.length - 1)];
                p.giroHorizontal = Math.atan2(-(q.x - p.x), -(q.z - p.z));
            }
        });
        tramo = 0;
        tiempoTranscurrido = 0;
    }
    $('#firstChoice').onclick = () => elegirVista('first');
    $('#thirdChoice').onclick = () => elegirVista('third');
    $('#view').onclick = () => elegirVista(perspectiva === 'first' ? 'third' : 'first');
    $('#start').onclick = () => {
        $('#welcome').hidden = true;
        detenerRecorrido();
    };
    $('#startTour').onclick = () => iniRecorrido([0, 1, 2, 3, 4]);
    $('#tour').onclick = () => modo === 'tour' ? detenerRecorrido() : iniRecorrido([0, 1, 2, 3, 4]);
    $('#home').onclick = () => {
        detenerRecorrido();
        ubicarJugador(5, 14, -Math.PI / 2);
        $('#info').hidden = true;
    };
    $('#fullscreen').onclick = () => {
        if (document.fullscreenElement)
            document.exitFullscreen?.();
        else
            document.documentElement.requestFullscreen?.().catch(() => {
            });
    };
    // Bucle principal de animación y renderizado.
    let ultimoInstante = performance.now(), tiempo = 0, ultimaInterfaz = 0;

    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        const deltaTiempo = Math.min((ahora - ultimoInstante) / 1000, .05);
        ultimoInstante = ahora;
        tiempo += deltaTiempo;
        animaciones.forEach(f => f(tiempo, deltaTiempo));
        if (modo === 'free' && $('#welcome').hidden) {
            let f = Number(teclas.has('KeyW') || teclas.has('ArrowUp')) - Number(teclas.has('KeyS') || teclas.has('ArrowDown')), s = Number(teclas.has('KeyD') || teclas.has('ArrowRight')) - Number(teclas.has('KeyA') || teclas.has('ArrowLeft')), l = Math.hypot(f, s) || 1;
            const velocidad = teclas.has('ShiftLeft') ? 6 : 3.6;
            velJugador.lerp(new THREE.Vector2((s * Math.cos(giroHorizontal) - f * Math.sin(giroHorizontal)) * velocidad / l, (-f * Math.cos(giroHorizontal) - s * Math.sin(giroHorizontal)) * velocidad / l), 1 - Math.exp(-deltaTiempo * 13));
            const xAnterior = posJugador.x, zAnterior = posJugador.z;
            if (posicionValida(posJugador.x + velJugador.x * deltaTiempo, posJugador.z))
                posJugador.x += velJugador.x * deltaTiempo;
            if (posicionValida(posJugador.x, posJugador.z + velJugador.y * deltaTiempo))
                posJugador.z += velJugador.y * deltaTiempo;
            const caminando = Math.hypot(posJugador.x - xAnterior, posJugador.z - zAnterior) > .15 * deltaTiempo;
            if (caminando) {
                const giroMovimiento = Math.atan2(xAnterior - posJugador.x, zAnterior - posJugador.z);
                giroAvatar = interpolarAngulo(giroAvatar, giroMovimiento, deltaTiempo * 10);
            }
            sincronizarCamara(deltaTiempo, caminando);
        }
        else if (modo === 'tour') {
            let a = puntosRecorrido[tramo], b = puntosRecorrido[tramo + 1];
            if (!b) {
                detenerRecorrido();
            }
            else {
                const duracion = b.pausa ? 5 : Math.max(.75, Math.hypot(b.x - a.x, b.z - a.z) / 3.4);
                tiempoTranscurrido += deltaTiempo;
                const u = Math.min(1, tiempoTranscurrido / duracion), v = u * u * (3 - 2 * u);
                posJugador.set(THREE.MathUtils.lerp(a.x, b.x, v), alturaOjos, THREE.MathUtils.lerp(a.z, b.z, v));
                const angulo = Math.atan2(Math.sin(b.giroHorizontal - a.giroHorizontal), Math.cos(b.giroHorizontal - a.giroHorizontal));
                giroHorizontal = a.giroHorizontal + angulo * v;
                inclinacion = 0;
                giroAvatar = interpolarAngulo(giroAvatar, giroHorizontal, deltaTiempo * 8);
                sincronizarCamara(deltaTiempo, !b.pausa);
                if (b.areaVisita !== undefined && areaSeleccionada !== b.areaVisita)
                    mostrarInformacion(b.areaVisita);
                if (u === 1) {
                    if (b.pausa && puntosRecorrido[tramo + 2])
                        $('#info').hidden = true;
                    tramo++;
                    tiempoTranscurrido = 0;
                }
            }
        }
        if (tiempo - ultimaInterfaz > .16) {
            ultimaInterfaz = tiempo;
            const r = areaActual(), texto = r < 0 ? (posJugador.x > 4 && posJugador.z > 7 ? 'Recepción' : 'Pasillo central') : areas[r].nombre;
            $('#zone').textContent = texto;
            if (modo === 'free' && areaSeleccionada >= 0 && r !== areaSeleccionada) {
                $('#info').hidden = true;
                areaSeleccionada = -1;
            }
            for (const n of document.querySelectorAll('[data-area]'))
                n.classList.toggle('active', Number(n.dataset.area) === r);
            $('#player').style.left = `${(posJugador.x + 20) / 40 * 100}%`;
            $('#player').style.top = `${8 + (posJugador.z + 24) / 48 * 76}%`;
            const i = modo === 'free' ? apuntar(innerWidth / 2, innerHeight / 2) : -1;
            $('#hint').hidden = i < 0 || !$('#welcome').hidden || !$('#info').hidden;
            $('#hint').textContent = i < 0 ? '' : 'Clic / doble clic · ' + areas[i].nombre;
            const cerca = modo === 'free' && $('#welcome').hidden && r >= 0 && $('#info').hidden;
            $('#proximity').hidden = !cerca;
            if (cerca) {
                $('#proxTitle').textContent = areas[r].nombre;
                $('#proxClick').textContent = indicaciones[r][0];
                $('#proxDouble').textContent = indicaciones[r][1];
                $('#proxExtra').hidden = r !== 0;
            }
            actualizarInfo();
        }
        renderizador.render(escena, camara);
    }
    requestAnimationFrame(cuadro);
    addEventListener('resize', () => {
        camara.aspect = innerWidth / innerHeight;
        camara.updateProjectionMatrix();
        renderizador.setSize(innerWidth, innerHeight);
    });
}
