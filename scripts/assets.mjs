export const captures = 'test-results/';
export const assets = {
  'manifest.webmanifest': 'application/manifest+json',
  'favicon.svg': 'image/svg+xml',
  ...Object.fromEntries(
    [
      'favicon-16',
      'favicon-32',
      'apple-touch-icon',
      'icon-192',
      'icon-512',
      'maskable-512',
    ].map((name) => [name + '.png', 'image/png']),
  ),
};
