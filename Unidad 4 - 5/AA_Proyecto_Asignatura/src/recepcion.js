import * as THREE from 'three';
import { agregarColision, caja, cilindro, crearGrupo, crearMalla, esfera } from './geometria.js';
import { materiales } from './materiales.js';
import { crearTexturaCanvas } from './pantallas.js';
// Recepción y ficha técnica con los tres logotipos proporcionados.

export function crearRecepcion() {
    const p = crearGrupo(11, 0, 14);
    p.rotation.y = -Math.PI / 2;
    caja(10, .025, 10, 0, .02, 0, materiales.piso, p, false);
    caja(6, .95, 1.65, 0, .48, -2.8, materiales.oscuro, p);
    caja(6.2, .14, 1.8, 0, 1.02, -2.8, materiales.madera, p);
    agregarColision(p, 0, -2.8, 6.2, 1.8);
    // Placa institucional: Canvas 2D de alta resolución para texto y logotipos.
    const fichaTecnica = crearTexturaCanvas(6.7, 3.65, () => {
    });
    fichaTecnica.canvas.width = 2048;
    fichaTecnica.canvas.height = 1116;
    const imagenes = {};
    function dibujar() {
        const contexto = fichaTecnica.canvas.getContext('2d');
        const ancho = 1024, alto = 558;
        contexto.setTransform(2, 0, 0, 2, 0, 0);
        contexto.fillStyle = '#f7f9fa';
        contexto.fillRect(0, 0, ancho, alto);
        contexto.fillStyle = '#102637';
        contexto.fillRect(0, 0, ancho, 91);
        contexto.fillStyle = '#ffd06c';
        contexto.fillRect(0, 91, ancho, 4);
        contexto.textAlign = 'center';
        contexto.fillStyle = '#ffffff';
        contexto.font = 'bold 37px Arial';
        contexto.fillText('NEXLAB 3D', ancho / 2, 44);
        contexto.font = 'bold 21px Arial';
        contexto.fillText('Taller virtual de IoT, Robótica y Sistemas Embebidos', ancho / 2, 74, 950);
        // TecNM a la izquierda, ISC en el centro, ITSFCP a la derecha.
        for (const [indice, clave] of ['tecnm', 'isc', 'itsfcp'].entries()) {
            const imagen = imagenes[clave];
            if (!imagen)
                continue;
            const anchoMaximo = indice === 0 ? 280 : 220;
            const escala = Math.min(anchoMaximo / imagen.naturalWidth, 124 / imagen.naturalHeight);
            const anchoLogo = imagen.naturalWidth * escala;
            const altoLogo = imagen.naturalHeight * escala;
            contexto.drawImage(imagen, [190, 512, 834][indice] - anchoLogo / 2, 110 + (124 - altoLogo) / 2, anchoLogo, altoLogo);
        }
        contexto.fillStyle = '#d8e0e5';
        contexto.fillRect(55, 248, 914, 2);

        // Título de la ficha técnica
        contexto.fillStyle = '#516575';
        contexto.font = 'bold 22px Arial';
        contexto.fillText('FICHA TÉCNICA', ancho / 2, 284);

        // Carrera
        contexto.fillStyle = '#102637';
        contexto.font = 'bold 25px Arial';
        contexto.fillText('Ingeniería en Sistemas Computacionales', ancho / 2, 325, 930);

        // Asignatura
        contexto.font = '25px Arial';
        contexto.fillText('Asignatura: Graficación', ancho / 2, 365, 930);

        // Profesor
        contexto.fillText('Profesora: MTI. Paloma Gongora Sabido', ancho / 2, 405, 930);

        // Alumna
        contexto.fillText('Alumna: Milca Sarahí Ek Cauich', ancho / 2, 445, 930);

        // Semestre y grupo
        contexto.font = 'bold 25px Arial';
        contexto.fillText('ISC-3A', ancho / 2, 485, 930);

        // Línea divisoria
        contexto.fillStyle = '#d8e0e5';
        contexto.fillRect(55, 510, 914, 2);

        // Institución
        contexto.fillStyle = '#405665';
        contexto.font = 'bold 21px Arial';
        contexto.fillText('Tecnológico Nacional de México', ancho / 2, 550, 930);

        fichaTecnica.texturaCanvas.needsUpdate = true;
    }
    dibujar();
    for (const clave of ['isc', 'itsfcp', 'tecnm']) {
        const imagenLogo = new Image();
        imagenLogo.onload = () => {
            imagenes[clave] = imagenLogo;
            dibujar();
        };
        imagenLogo.onerror = () => console.warn('Logo no cargado: ' + clave);
        imagenLogo.src = `${import.meta.env.BASE_URL}logos/${clave}.png`;
    }
    caja(6.85, 3.78, .13, 0, 2.48, -4.36, materiales.oscuro, p);
    crearMalla(new THREE.PlaneGeometry(6.7, 3.65), new THREE.MeshBasicMaterial({ map: fichaTecnica.texturaCanvas }), 0, 2.48, -4.28, p, false);
    caja(1.1, 1.1, 1.1, -4, .55, -3, materiales.acero, p);
    cilindro(.43, .31, .6, -4, 1.36, -3, materiales.oscuro, p);
    for (let i = 0; i < 5; i++) {
        const l = esfera(.43, -4 + .18 * Math.cos(i * 1.26), 1.83 + .09 * i, -3 + .18 * Math.sin(i * 1.26), materiales.verde, p);
        l.scale.set(.65, 1.3, .65);
    }
    agregarColision(p, -4, -3, 1.1, 1.1);
}
