# Museo de nosotros — para Jose

Un recorrido 3D por un castillo museo inspirado en las galerías del Louvre. Jose es el oso polar que puedes mover libremente: recorre una galería continua con los 13 recuerdos, abre los cuadros que te interesen y cruza la puerta de madera al fondo para llegar al jardín del castillo. Allí, cada uno de los 14 girasoles guarda una razón por la que Paulina lo ama.

La exposición presenta **13 páginas del álbum**, las de fondo blanco excepto la 1 y la 2: **3–14 y 16**. Están ordenadas a lo largo de una sola galería. La introducción muestra la página 3. Las páginas 1, 2, 15, 17 y 18 no se exponen. Los 18 archivos originales convertidos a WebP permanecen en `public/fotos/`. Nando, el osito de peluche de la página 5, es un recuerdo distinto del oso polar jugable, Jose.

## Ejecutar en local

Requiere Node.js 20.19+ o 22.12+.

```powershell
npm install
npm run dev
```

Abre la dirección local indicada por Vite. Para comprobar la versión de producción:

```powershell
npm run build
npm run preview
```

## Recorrer el museo

1. Pulsa **Entrar al castillo**. La introducción explica el movimiento, los cuadros y las puertas; desaparece al comenzar la visita.
2. Mueve a Jose con **WASD** o las **flechas**. En pantalla táctil, mantén pulsados los controles de dirección.
3. Haz clic o toca cualquier cuadro para abrir su página completa, fecha y cita clásica romántica. Al cerrarlo, Jose comenta el recuerdo en una burbuja sobre su cabeza. Puedes pulsar **Esc** para cerrar la vista.
4. Al terminar la galería, cruza la **puerta de madera** del fondo para entrar al jardín del castillo y cruza el arco del jardín para volver al museo. Jose sale al sendero entre siete girasoles a cada lado; toca cada flor para leer una razón. Al descubrir las catorce, Jose se vuelve hacia ti, aparecen corazones y se revela un mensaje de aniversario.

Desde el jardín puedes volver al inicio de la galería. Las 14 razones se pueden editar desde **Editar razones**; los cambios se guardan solo en el navegador y dispositivo usados. El mensaje final se puede volver a ver después de descubrir todas las flores.

Al entrar, comienza una interpretación instrumental del *Nocturno n.º 2* de Chopin. El control **Pausar música / Activar música** permite detenerla o retomarla; si el navegador bloquea el inicio, pulsa **Activar música**.

## Personalizar

| Archivo | Contenido |
| --- | --- |
| `src/moments.ts` | Selección de cuadros, salas, títulos, fechas, textos, comentarios de Jose y 14 razones iniciales. |
| `public/fotos/` | Las 18 páginas del álbum en WebP; la selección expuesta se define en `src/moments.ts`. |
| `src/Scene.tsx`, `src/PolarBearRig.ts` y `src/MuseumDoor.tsx` | Escenario 3D, disposición de cuadros, rig del oso polar y puertas interactivas. |
| `src/CastleGarden.tsx` | Jardín del castillo y girasoles interactivos. |
| `src/styles.css` | Tipografía, interfaz y adaptación a distintos tamaños de pantalla. |

## Dirección artística y fuentes

La arquitectura es una interpretación original inspirada en el Louvre, no una reconstrucción. Piedra, mármol, madera, marcos dorados, faroles, esculturas, visitantes y plantas acompañan el álbum en blanco y negro. El jardín continúa ese lenguaje como patio exterior del castillo, con muros de piedra, torres, césped, cielo pintado en el proyecto y luz cálida. Al descubrir las 14 razones, Jose se vuelve hacia la cámara, mueve suavemente la cabeza y aparecen corazones. La música de fondo es una grabación CC0 del *Nocturno n.º 2* de Chopin. Las citas clásicas románticas usadas en la experiencia están atribuidas a sus fuentes verificadas.

Los modelos, texturas, audio y fuentes de las citas se documentan en [ASSET_SOURCES.md](./ASSET_SOURCES.md). Las fotografías del álbum fueron aportadas para este proyecto y no son recursos de dominio público.
