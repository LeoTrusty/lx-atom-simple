/**
 * Preview/live are mounted under /v1/hosting/{preview|live}/… so browser
 * root-absolute URLs like /styles.css 404. Rewrite them onto the mount prefix.
 */
export function rewriteRootAbsoluteUrls(
  content: string,
  mountPrefix: string,
): string {
  const prefix = mountPrefix.replace(/\/+$/, '');
  if (!prefix.startsWith('/')) {
    throw new Error('mountPrefix must be absolute path starting with /');
  }
  return content
    .replace(/\b(href|src|action)=(["'])\/(?!\/)/gi, `$1=$2${prefix}/`)
    .replace(/\burl\(\s*(['"]?)\/(?!\/)/gi, `url($1${prefix}/`);
}

export function hostingMountPath(
  kind: 'preview' | 'live',
  idOrSlug: string,
): string {
  return `/v1/hosting/${kind}/${idOrSlug}`;
}
