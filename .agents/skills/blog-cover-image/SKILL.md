---
name: blog-cover-image
description: >-
  Genera y reemplaza portadas (`cover.jpg`) coherentes con la identidad visual
  de los artículos del blog de jbalibrea.dev (cristal 3D isométrico translúcido
  sobre rejilla oscura con iluminación turquesa y coral). Úsala siempre que se
  cree una nueva entrada de blog o se pida cambiar/regenerar la portada de un
  post en `src/content/posts/<slug>/`.
---

# blog-cover-image

Genera portadas 16:9 coherentes con el estilo editorial de **jbalibrea.dev** para `src/content/posts/<slug>/cover.jpg`.

## Identidad visual

- **Fondo**: negro carbón mate profundo (`#0b0d12`) con una **rejilla isométrica muy sutil** que se desvanece suavemente hacia los bordes.
- **Sujeto central**: composición **isométrica 3D en cristal translúcido / esmerilado** flotando en el centro (iconos geométricos, bloques, prismas, placas o paneles abstractos que representen el concepto del post).
- **Iluminación y paleta**: exclusivamente acentos duales en **turquesa / cian (`#2dd4bf` / `#0d9488`)** y **coral / rosa (`#fb7185` / `#e11d48`)**, con líneas finas luminosas tipo trazado de circuito y reflejos nítidos en los biseles del cristal.
- **Proporción**: siempre panorámica **16:9**.

## Qué evitar siempre

- Escritorios, mesas, monitores físicos, portátiles, teclados, ratones o habitaciones reales.
- Fotografía de stock realista o personas/manos.
- Texto legible, letras deformadas, números o marcas de agua.
- Fondos claros, colores fuera de la paleta turquesa/coral o estética cyberpunk recargada.

## Referencias del repositorio

Antes de generar una portada nueva, inspecciona con `read_file` al menos 1 o 2 portadas existentes para mantener el estilo consistente:

- `src/content/posts/agentes-ia-homeserver-proxmox-herdr/cover.jpg` (bloques 3D conectados por líneas de luz)
- `src/content/posts/servidor-casero-proxmox-docker/cover.jpg` (cubos de cristal y símbolo central)
- `src/content/posts/markdown-guia-de-estilos/cover.jpg` (panel de cristal, prisma y acentos de luz)
- `src/content/posts/interceptor-axios/cover.jpg` (emblema central de cristal con haces coral y turquesa)

## Plantilla de prompt para `image-generator`

Adapta `<concepto central>` al tema del artículo manteniendo el resto intacto:

```text
Isometric 3D minimalist editorial illustration in 16:9 widescreen aspect ratio for a developer blog cover.

Visual style:
- Deep matte dark charcoal-black background (#0b0d12) with a very faint isometric perspective grid fading smoothly into darkness at the edges.
- Centered floating composition made of crisp, translucent frosted 3D glassmorphic geometry with clean beveled edges and subtle internal refractions.

Central subject:
- <concepto central: describe 1 emblem/object or 3-4 clean geometric glass elements>.

Lighting & color palette:
- Exclusively dual accent lighting in luminous teal/cyan (#2dd4bf / #0d9488) and coral/rose (#fb7185 / #e11d48).
- Razor-thin glowing light traces/circuit paths connecting the elements, with delicate rim highlights on the glass edges.

Strict negative constraints:
- NO desk, NO monitor, NO laptop, NO keyboard, NO mouse, NO physical computer hardware, NO room photography, NO people, NO readable text, NO letters, NO numbers, NO watermarks, NO mascots, NO cluttered backgrounds.
```

## Conversión y guardado

1. Inspecciona la imagen devuelta por `image-generator` con `read_file` para confirmar que respeta la identidad visual y no contiene texto raro, escritorios ni elementos fuera de paleta. Si falla algún requisito, vuelve a generarla.
2. Convierte y optimiza a JPEG en `src/content/posts/<slug>/cover.jpg` con `sharp`:

```bash
node -e "import('sharp').then(async ({ default: sharp }) => { const info = await sharp('<ruta-imagen-generada>').resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile('src/content/posts/<slug>/cover.jpg'); console.log(info); })"
```

3. Actualiza `image.alt` en el frontmatter de `src/content/posts/<slug>/index.mdx` para describir con precisión la nueva composición.

## Verificación

- Ejecuta `pnpm build` (con `ASTRO_TELEMETRY_DISABLED=1` si el entorno bloquea `~/.config/astro`) para comprobar que Astro optimiza `cover.jpg` y regenera `dist/og/<slug>.png`.
- Ejecuta `pnpm lint` y `pnpm format:check`.
