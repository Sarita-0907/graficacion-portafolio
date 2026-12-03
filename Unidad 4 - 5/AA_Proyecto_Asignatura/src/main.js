// NEXLAB 3D: punto de entrada de la aplicación.
import { crearAgricultura } from './agricultura.js';
import { prepararAreas } from './areas.js';
import { crearAutomatizacion } from './automatizacion.js';
import { crearEmbebidos } from './embebidos.js';
import { crearAcabados, crearEscenario } from './escenario.js';
import { crearMicrocontroladores } from './microcontroladores.js';
import { iniciarNavegacion } from './navegacion.js';
import { crearRecepcion } from './recepcion.js';
import { crearRobotica } from './robotica.js';
import { escena } from './motor.js';
import { agruparPiezasEstaticas } from './rendimiento.js';
import './style.css';

// 1. Construcción del taller.
crearEscenario();
// La estructura arquitectónica es fija: se agrupa por material.
agruparPiezasEstaticas(escena, escena.children.slice());
prepararAreas();

// 2. Construcción de las cinco prácticas.
crearMicrocontroladores();
crearAgricultura();
crearRobotica();
crearAutomatizacion();
crearEmbebidos();

// 3. Identidad institucional y acabados.
crearRecepcion();
crearAcabados();

// 4. Controles, recorrido y renderizado.
iniciarNavegacion();
