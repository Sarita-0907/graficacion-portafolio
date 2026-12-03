import * as THREE from 'three';
import { caja, crearGrupo } from './geometria.js';
import { crearMaterial, materiales, textura } from './materiales.js';
import { escena } from './motor.js';
import { crearLetrero } from './pantallas.js';
const areas = [
    {
        nombre: 'Microcontroladores',
        categoria: 'ELECTRÓNICA',
        x: -11,
        z: 14,
        color: '#42b5ff',
        descripcion: 'Un microcontrolador ejecuta instrucciones y controla entradas y salidas. El ESP32 integra un procesador, memoria, GPIO y conectividad Wi-Fi y Bluetooth.',
        accion: 'Encender circuito',
        detener: 'Apagar circuito',
        accionSecundaria: 'Cambiar frecuencia LED'
    },
    {
        nombre: 'IoT y agricultura inteligente',
        categoria: 'INVERNADERO',
        x: -11,
        z: 0,
        color: '#67df96',
        descripcion: 'Un sensor mide la humedad del suelo. El controlador compara la lectura con un umbral y activa una bomba cuando el suelo está seco. Los datos pueden enviarse a una plataforma IoT.',
        accion: 'Activar riego automático',
        detener: 'Detener riego',
        accionSecundaria: 'Simular suelo seco'
    },
    {
        nombre: 'Robótica industrial',
        categoria: 'CELDA ROBÓTICA',
        x: 11,
        z: 0,
        color: '#ffbd48',
        descripcion: 'Un brazo articulado usa actuadores para mover sus articulaciones. Su controlador ejecuta una trayectoria programada y la pinza transporta piezas entre posiciones.',
        accion: 'Iniciar ciclo robótico',
        detener: 'Detener ciclo',
        accionSecundaria: 'Cambiar velocidad'
    },
    {
        nombre: 'Automatización industrial',
        categoria: 'LÍNEA DE PRODUCCIÓN',
        x: -11,
        z: -14,
        color: '#caa7ff',
        descripcion: 'Una cinta transportadora mueve productos. Un sensor detecta las piezas y el controlador acciona un desviador para clasificarlas según su tipo.',
        accion: 'Iniciar producción',
        detener: 'Detener producción',
        accionSecundaria: 'Cambiar velocidad'
    },
    {
        nombre: 'Sistemas embebidos',
        categoria: 'CONTROL INTELIGENTE',
        x: 11,
        z: -14,
        color: '#56dedf',
        descripcion: 'Un sistema embebido combina hardware y software para una función específica. Un sensor de temperatura, un controlador y un ventilador forman un sistema de regulación térmica.',
        accion: 'Activar control automático',
        detener: 'Desactivar control',
        accionSecundaria: 'Aumentar temperatura'
    }
];
const estados = areas.map(() => ({
    activo: false,
    velocidad: 1,
    cantidad: 0,
    fase: 0,
    temperatura: 29,
    humedad: 30,
    tiempoTranscurrido: 0,
    colorLed: 0x62e995
}));
// Indicaciones contextuales de cada área.
const indicaciones = [['Encender / apagar circuito', 'Cambiar frecuencia del LED'], ['Activar / detener riego automático', 'Simular suelo seco'], ['Iniciar / detener brazo robótico', 'Cambiar velocidad del brazo'], ['Iniciar / detener cinta transportadora', 'Cambiar velocidad de producción'], ['Activar / detener regulación térmica', 'Aumentar temperatura simulada']];
const grupos = [];

export function prepararAreas() {
    grupos.push(...areas.map((s, i) => {
        const p = crearGrupo(s.x, 0, s.z);
        p.rotation.y = s.x < 0 ? Math.PI / 2 : -Math.PI / 2;
        const color = new THREE.Color(s.color);
        const acento = crearMaterial(color, { roughness: .5 });
        caja(11.5, .025, 10.8, 0, .02, 0, crearMaterial(0x667581, { map: textura('piso', 7, 6), roughness: .8 }), p, false);
        caja(11.6, .035, .09, 0, .035, 5.35, acento, p, false);
        caja(11.6, .035, .09, 0, .035, -5.35, acento, p, false);
        caja(11.6, .035, .09, 0, .035, 5.05, materiales.amarillo, p, false);
        caja(10.8, .22, .14, 0, 3.55, -5.4, materiales.oscuro, p);
        caja(9.82, 1.04, .14, 0, 4.1, -5.39, materiales.oscuro, p);
        for (const x of [-4.4, 4.4])
            caja(.12, .85, .18, x, 3.8, -5.39, materiales.acero, p);
        crearLetrero([s.nombre], 9.7, .92, 0, 4.1, -5.3, p, { acento: s.color });
        const foco = new THREE.SpotLight(color.clone().lerp(new THREE.Color(0xffffff), .75), 105, 15, .62, .45, 1.6);
        foco.position.set(s.x, 4.85, s.z + 2.4);
        foco.target.position.set(s.x, 1.0, s.z);
        escena.add(foco, foco.target);
        return p;
    }));
}
export { areas, estados, grupos, indicaciones };
