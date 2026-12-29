/** Static export: `npm run build` writes everything to /out.
 *  Upload the CONTENTS of /out to public_html on Shujaa Host. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};
