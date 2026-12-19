import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;
const require = createRequire(import.meta.url);

// satori no soporta woff2: usamos los .woff de @fontsource/inter
const loadFont = (weight: 400 | 700) =>
  readFile(
    require.resolve(
      `@fontsource/inter/files/inter-latin-${weight}-normal.woff`,
    ),
  );

export const getStaticPaths = (async () => {
  const posts = await getCollection('posts');
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

const node = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
) => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

export const GET: APIRoute<{
  post: Awaited<ReturnType<typeof getCollection<'posts'>>>[number];
}> = async ({ props }) => {
  const { title, description, tags } = props.post.data;
  const [regular, bold] = await Promise.all([loadFont(400), loadFont(700)]);

  const card = node(
    'div',
    {
      width: WIDTH,
      height: HEIGHT,
      boxSizing: 'border-box',
      flexDirection: 'column',
      background: '#0d0f14',
      backgroundImage:
        'radial-gradient(circle at 85% 15%, rgba(45, 212, 191, 0.14), transparent 45%), radial-gradient(circle at 12% 88%, rgba(225, 29, 72, 0.18), transparent 45%)',
      color: '#f4f4f5',
      fontFamily: 'Inter',
    },
    [
      node('div', {
        width: '100%',
        height: 8,
        backgroundImage: 'linear-gradient(90deg, #e11d48, #2dd4bf)',
      }),
      node(
        'div',
        {
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px 64px',
        },
        [
          node('div', { alignItems: 'center', gap: 12 }, [
            node('div', {
              width: 12,
              height: 12,
              borderRadius: 999,
              background: '#e11d48',
            }),
            node(
              'div',
              { fontSize: 26, fontWeight: 700, color: '#f4f4f5' },
              'jbalibrea.dev',
            ),
            node('div', { fontSize: 24, color: '#71717a' }, '// blog'),
          ]),
          node('div', { flexDirection: 'column', gap: 24 }, [
            node(
              'div',
              {
                fontSize: title.length > 60 ? 54 : 66,
                fontWeight: 700,
                lineHeight: 1.12,
                color: '#f4f4f5',
              },
              title,
            ),
            node(
              'div',
              { fontSize: 28, color: '#a1a1aa', lineHeight: 1.4 },
              description.length > 150
                ? `${description.slice(0, 147)}…`
                : description,
            ),
          ]),
          node(
            'div',
            { justifyContent: 'space-between', alignItems: 'center' },
            [
              node(
                'div',
                { gap: 12 },
                tags.slice(0, 3).map((tag) =>
                  node(
                    'div',
                    {
                      fontSize: 22,
                      color: '#2dd4bf',
                      background: '#181b23',
                      border: '1px solid #2e3340',
                      borderRadius: 999,
                      padding: '6px 18px',
                    },
                    `#${tag}`,
                  ),
                ),
              ),
              node('div', { fontSize: 26, color: '#a1a1aa' }, 'Jorge Balibrea'),
            ],
          ),
        ],
      ),
    ],
  );

  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Inter', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    ],
  });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
