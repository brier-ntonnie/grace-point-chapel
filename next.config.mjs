/** Static export: `npm run build` writes everything to /out.
 *  Upload the CONTENTS of /out to public_html on Shujaa Host. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  // PREVIEW_REL=1 builds a copy that works from any folder (used for the shareable preview link)
  ...(process.env.PREVIEW_REL ? { assetPrefix: '.', env: { NEXT_PUBLIC_REL: '1' } } : {}),
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};
