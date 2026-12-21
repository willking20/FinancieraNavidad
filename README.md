# Navidad en equipo — Versión 3.2.0 · Recuerdos reales (2026–2027)

Landing page de una sola página, sin menú, con tres capítulos, nueve tarjetas de mensajes y doce escenas de fotografías ocultas. Los recuerdos se revelan mediante regalos, sobres, esferas, ventanas nevadas, fotografías instantáneas y globos de nieve. La página incluye transiciones reversibles de entrada y salida al desplazarse, separadores animados, nieve, confeti, progreso y fuegos artificiales decorativos de Año Nuevo.

## Ejecutar localmente
1. Descomprime el archivo ZIP.
2. Abre la carpeta `Navidad_En_Equipo`.
3. Abre `index.html` en un navegador moderno o usa Live Server en VS Code. No requiere Internet ni dependencias.

## Colocar fotografías reales
Las doce fotografías reales compartidas por el usuario ya están incluidas en `assets/fotos/`. Fueron ordenadas por temática, conservando el encuadre original, optimizando su tamaño para la web y omitiendo sus metadatos EXIF. Se incluyeron las doce, incluso las tomas similares; los dos videos se omitieron. Si deseas sustituir alguna fotografía, conserva los nombres desde `foto-01.jpg` hasta `foto-12.jpg`.
Para JPG, PNG o WebP con otras extensiones, ajusta la ruta `foto` de la escena en `contenido.js`. La imagen se carga únicamente al descubrir el recuerdo y puede ampliarse sin recortes. Las fotografías no se envían a servidores.

## Cambiar mensajes, fotografías y estructura
Toda la configuración está en `contenido.js`. Cada capítulo incluye un arreglo `elementos`; puedes cambiar, añadir, eliminar o reordenar elementos sin modificar el HTML, el CSS ni el motor de animaciones.

Ejemplo de foto:

```js
{ tipo:"foto", titulo:"Nuestro equipo", texto:"Una tarde especial.", foto:"assets/fotos/foto-13.jpg", pie:"Una tarde juntos", tema:"gold", metodo:"envelope" }
```

- Métodos: `gift` (regalo), `envelope` (sobre), `ornament` (esfera), `window` (ventana nevada), `polaroid` (fotografías instantáneas), `globe` (globo de nieve).
- Temas fotográficos: `red`, `gold`, `green`, `cream`, `night`.

Ejemplo de mensaje:

```js
{ tipo:"mensaje", categoria:"Año Nuevo", titulo:"Un nuevo comienzo", texto:"Que el 2027 sea un gran año.", estilo:"forest", simbolo:"✦" }
```

- Estilos: `cream`, `forest`, `wine`, `night`.

El progreso se ajusta al número de fotografías y cada recuerdo se cuenta una sola vez. Las fotografías se pueden abrir, cerrar y ampliar.

## Archivos
- `index.html`: portada, estructura, cierre y plantillas.
- `styles.css`: tema navideño, diseño responsivo, animaciones, colores y efectos.
- `contenido.js`: capítulos, tarjetas de texto, fotografías y métodos de apertura.
- `app.js`: interactividad, contador, partículas y ampliación de las fotografías.
- `animaciones.css`: keyframes originales del motor local, nieve CSS y reglas de accesibilidad.
- `animaciones.js`: motor independiente de entrada y salida durante el scroll, con detección directa del viewport y reactivación manual.
- `pruebas-animaciones.html` y `diagnostico.js`: diagnóstico real en tu navegador, incluidos eventos animationstart y animationend.
- `.nojekyll`: publicación directa de recursos estáticos en GitHub Pages.
- `assets/navidad-hero.webp`: portada generada para el proyecto original.
- `assets/fotos/`: doce fotografías reales del equipo, optimizadas para web.

## Movimiento y privacidad
Puedes detener los efectos decorativos desde **Pausar efectos**; las interacciones siguen funcionando. También se respeta la preferencia de movimiento reducido del sistema. Las partículas se reducen en móviles y la nieve se pausa al cambiar de pestaña. Los efectos de entrada y salida se disparan con el desplazamiento, mediante clases CSS y keyframes, y se repiten al regresar a una escena. Las preferencias de movimiento reducido se respetan por defecto, pero el botón **Activar animaciones** queda disponible para quien desee activar voluntariamente los efectos.

Esta es una página estática. Ocultar las fotografías hasta hacer clic es un efecto visual, no una medida de seguridad. Para compartir fotos privadas utiliza alojamiento con autenticación y asegúrate de tener autorización de las personas retratadas.

El proyecto no utiliza cuentas de usuario, envío de imágenes, servicios externos ni almacenamiento persistente; el avance se reinicia con la recarga.

## Corrección de animaciones (3.1.0)

En la versión anterior, la preferencia de movimiento reducido del dispositivo deshabilitaba todos los efectos y bloqueaba el botón. En esta versión se separó el motor del código de los regalos, se sustituyeron los cálculos de transformación continuos por keyframes CSS reales, se añadió una detección de scroll independiente de IntersectionObserver y se habilitó el botón de activación incluso cuando el dispositivo prefiere movimiento reducido.

El motor de animaciones conserva la versión 3.1.0; los archivos de la landing y las fotografías utilizan la versión 3.2.0 para evitar reutilizar los recursos y marcadores anteriores en la caché. No se necesita una librería CDN ni conexión a Internet para ejecutar los efectos.

### Cómo comprobar que funcionan
1. Extrae el ZIP **en una carpeta nueva** y abre `pruebas-animaciones.html`.
2. Comprueba que JavaScript, CSS local y motor muestren OK.
3. Si el modo actual está pausado, presiona **Activar y repetir prueba**. La esfera debe moverse y el estado debe indicar que recibió animationstart y animationend.
4. Desplázate por las tres tarjetas de ejemplo y vuelve hacia arriba. Los contadores de entradas y salidas deben aumentar.
5. Abre `index.html`. Si el botón inferior dice **Activar animaciones**, púlsalo voluntariamente para ver los efectos.
6. Si estás usando Live Server, puedes hacer Ctrl+F5 para recargar todos los recursos. Abre la consola F12 si se muestra un error de carga.

No es necesario cambiar la configuración de Windows. Si prefieres activarla a nivel del sistema, en Windows 11 revisa Configuración > Accesibilidad > Efectos visuales > Efectos de animación. En Windows 10 revisa Configuración > Accesibilidad > Pantalla > Mostrar animaciones en Windows.

## Publicar en GitHub Pages

1. Crea un repositorio de GitHub (por ejemplo, `navidad-equipo`).
2. Sube **el contenido** de la carpeta `Navidad_En_Equipo` a la raíz de la rama main, no el ZIP ni una carpeta adicional. Conserva los archivos y la carpeta assets, con sus nombres exactos. Incluye el archivo oculto .nojekyll.
3. Ve a Settings > Pages. En Build and deployment, elige Deploy from a branch, rama main y carpeta /(root). Guarda.
4. Una vez que GitHub confirme el despliegue, abre la URL que indica Pages. Comprueba la página de diagnóstico en esa misma dirección agregando al final `/pruebas-animaciones.html` (sin duplicar la barra).
5. Prueba el sitio desde un teléfono antes de generar el QR. El QR debe apuntar a la URL pública definitiva, no a un archivo local, localhost o al ZIP.

Documentación oficial: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Si ya sustituiste las imágenes en tu computadora, conserva tu propia carpeta `assets/fotos/` y tu archivo `contenido.js` personalizado al actualizar el código. Verifica que las rutas y extensiones coincidan. Las páginas estáticas publicadas en GitHub Pages pueden ser accesibles públicamente: solicita autorización para compartir las fotografías y evita incluir contenido privado.


## Edición 3.2.0: recuerdos reales
Se mantuvo el motor de animaciones (3.1.0). La edición incluye mensajes navideños, de amistad y de bienvenida al 2027 asociados a las doce fotografías del equipo y nueve tarjetas de texto, dentro de tres capítulos. La foto vertical utiliza un marco adaptado. La página de diagnóstico sigue disponible.
