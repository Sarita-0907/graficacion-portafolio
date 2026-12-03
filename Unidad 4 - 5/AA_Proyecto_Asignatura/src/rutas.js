// A* sobre una cuadrícula de 0.5 m para evitar cruzar mobiliario al volver al pasillo.

export function buscarRuta(x, z, posJugador, posicionValida) {
    const paso = .5, indiceCuadricula = a => Math.round(a / paso), k = (a, b) => `${a},${b}`, inicio = [indiceCuadricula(posJugador.x), indiceCuadricula(posJugador.z)], fin = [indiceCuadricula(x), indiceCuadricula(z)], abiertos = [{
            a: inicio[0],
            b: inicio[1],
            g: 0,
            f: 0
        }], costo = new Map([[k(...inicio), 0]]), predecesor = new Map();
    let contador = 0;
    while (abiertos.length && contador++ < 18000) {
        abiertos.sort((a, b) => b.f - a.f);
        const actual = abiertos.pop();
        if (actual.a === fin[0] && actual.b === fin[1]) {
            let ruta = [], clave = k(actual.a, actual.b);
            while (clave !== k(...inicio)) {
                const [a, b] = clave.split(',').map(Number);
                ruta.push({ x: a * paso, z: b * paso });
                clave = predecesor.get(clave);
                if (!clave)
                    return [];
            }
            ruta.reverse();
            const rutaCompacta = [];
            for (let i = 0; i < ruta.length; i++) {
                if (i === 0 || i === ruta.length - 1 || (ruta[i].x - ruta[i - 1].x) !== (ruta[i + 1].x - ruta[i].x) || (ruta[i].z - ruta[i - 1].z) !== (ruta[i + 1].z - ruta[i].z))
                    rutaCompacta.push(ruta[i]);
            }
            return rutaCompacta;
        }
        for (const [deltaX, deltaZ] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const a = actual.a + deltaX, b = actual.b + deltaZ, clave = k(a, b), g = actual.g + 1;
            if (!posicionValida(a * paso, b * paso) || g >= (costo.get(clave) ?? Infinity))
                continue;
            costo.set(clave, g);
            predecesor.set(clave, k(actual.a, actual.b));
            abiertos.push({
                a,
                b,
                g,
                f: g + Math.abs(a - fin[0]) + Math.abs(b - fin[1])
            });
        }
    }
    return [];
}
