# NEXLAB 3D

Taller virtual de IoT, Robótica y Sistemas Embebidos. Entorno Virtual Interactivo 3D (EVI 3D), desarrollado como proyecto de la asignatura de Graficación.

## Tecnologías utilizadas

- Three.js
- Vite
- JavaScript
- HTML5
- CSS3
- Canvas
- WebGL
- GLTFLoader

## Instalación y ejecución

### Requisitos

- Node.js 22.12 o superior.
- npm.
- Visual Studio Code.
- Navegador compatible con WebGL 2.
- Conexión a internet durante la instalación de dependencias.

### Instalación

Abrir la carpeta del proyecto en Visual Studio Code y ejecutar el siguiente comando en la terminal para instalar las dependencias necesarias, incluyendo Three.js y Vite:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador la dirección proporcionada por la terminal.

También se puede abrir automáticamente el navegador mediante:

```bash
npm run dev -- --open
```

## Recorrido virtual

NEXLAB 3D permite explorar un taller virtual dedicado a IoT, Robótica y Sistemas Embebidos. El usuario puede seleccionar entre primera y tercera persona, desplazarse libremente por las instalaciones o realizar un recorrido guiado automático.

### Controles

| Tecla o acción | Función |
|---|---|
| WASD | Desplazamiento |
| Flechas del teclado | Desplazamiento |
| Ratón | Cambiar la dirección de la mirada |
| Clic / E | Activar o detener un equipo |
| Doble clic / F | Modificar un parámetro |
| Shift | Aumentar velocidad de desplazamiento |
| V | Cambiar de perspectiva |
| Esc | Detener el recorrido guiado |
| H | Cambiar el LED a rojo |
| 9 | Cambiar el LED a morado |
| 0 | Cambiar el LED a blanco |

Las indicaciones aparecen automáticamente al acercarse a cada área. Los monitores muestran información sobre el funcionamiento y estado de los equipos.

El botón Inicio permite regresar a la recepción. El plano facilita la ubicación de las áreas y el recorrido guiado permite visitarlas automáticamente.

## Áreas del taller

| Área | Demostración | Funcionamiento |
|---|---|---|
| 01. Microcontroladores | ESP32 y protoboard | Encendido del circuito, frecuencia y cambio de color del LED. |
| 02. IoT y agricultura inteligente | Invernadero automatizado | Medición simulada de humedad y activación del sistema de riego. |
| 03. Robótica industrial | Brazo robótico articulado | Movimiento de articulaciones, pinza y ciclos de trabajo. |
| 04. Automatización industrial | Cinta transportadora | Transporte y clasificación de piezas por color. |
| 05. Sistemas embebidos | Control de temperatura | Regulación térmica mediante sensores y ventilación. |

Los equipos y valores presentados forman parte de una representación virtual de su funcionamiento.

## Características del proyecto

### Escenario y modelado 3D

El entorno cuenta con cinco áreas temáticas y una recepción. Las estructuras se construyeron mediante figuras geométricas utilizando Three.js.

También se incorporaron cuatro modelos tridimensionales en formato GLB, importados mediante GLTFLoader:

- ESP32.
- Servomotor.
- Sensor.
- Motor eléctrico.

Los modelos GLB son de elaboración propia y se almacenan como archivos independientes del código principal.

### Navegación

El proyecto dispone de dos modalidades de navegación:

- Exploración libre mediante teclado y ratón.
- Recorrido guiado automático por las cinco áreas.

Además, permite seleccionar entre primera y tercera persona. En tercera persona se incorpora un personaje articulado con animación de desplazamiento y cámara de seguimiento.

Se utilizan colisiones simples, el algoritmo A* para localizar rutas hacia el pasillo y la interpolación smoothstep para suavizar el recorrido automático.

### Iluminación

Para representar las condiciones de iluminación del taller se utilizaron:

- HemisphereLight.
- AmbientLight.
- DirectionalLight.
- SpotLight.
- PCFSoftShadowMap.

Estas herramientas permiten generar iluminación general, iluminación direccional, luces focales y sombras dentro del entorno tridimensional.

### Materiales y texturas

Se utilizaron materiales MeshStandardMaterial y texturas generadas mediante CanvasTexture para representar distintas superficies:

- Concreto.
- Metal.
- Madera.
- Caucho.
- Tierra.
- Vidrio.

Canvas también permite dibujar los monitores informativos y los elementos de señalización.

### Animación e interactividad

Las animaciones se desarrollaron mediante funciones matemáticas, movimientos periódicos y rotaciones.

Entre los elementos animados se encuentran:

- Brazo robótico.
- Cinta transportadora.
- Ventilador.
- Gotas del sistema de riego.
- LED de la protoboard.
- Personaje en tercera persona.

La interacción con los objetos tridimensionales se realiza mediante Raycaster, permitiendo detectar los equipos seleccionados por el usuario.

### Identidad institucional

En la recepción se encuentra una ficha técnica que contiene los datos académicos del proyecto y los logotipos correspondientes:

- Tecnológico Nacional de México.
- Ingeniería en Sistemas Computacionales.
- Instituto Tecnológico Superior de Felipe Carrillo Puerto.

## Estructura del proyecto

```text
NEXLAB3D/
│
├── public/
│   ├── logos/
│   │   ├── tecnm.png
│   │   ├── isc.png
│   │   └── itsfcp.png
│   │
│   └── models/
│       ├── esp32.glb
│       ├── servo.glb
│       ├── sensor.glb
│       └── motor.glb
│
├── src/
│   ├── main.js
│   └── style.css
│
├── tools/
│   └── generate_models.py
│
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── README.md
```

### Descripción de archivos

- **index.html:** estructura principal de la aplicación y elemento Canvas.
- **main.js:** creación del entorno 3D, iluminación, materiales, animaciones, navegación e interactividad.
- **style.css:** diseño de la interfaz y distribución de los elementos visuales.
- **package.json:** dependencias y comandos del proyecto.
- **vite.config.js:** configuración de Vite y compilación para producción.
- **public/models:** modelos tridimensionales en formato GLB.
- **public/logos:** imágenes de los logotipos institucionales.
- **generate_models.py:** script utilizado para generar los archivos GLB.

## Compilación del proyecto

Para generar la versión de producción, ejecutar:

```bash
npm run build
```

Vite generará la carpeta `demo`, que contendrá los archivos necesarios para publicar la aplicación web.

Para comprobar localmente la versión compilada:

```bash
npm run preview
```

## Conclusión

NEXLAB 3D integra los conocimientos adquiridos durante la asignatura de Graficación mediante el desarrollo de un entorno virtual interactivo.

El proyecto aplica modelado tridimensional, iluminación, materiales, texturas, animaciones matemáticas, navegación e interacción con objetos, utilizando Three.js, Vite y Canvas para representar el funcionamiento de diferentes tecnologías relacionadas con IoT, Robótica y Sistemas Embebidos.