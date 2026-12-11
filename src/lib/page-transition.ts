/** Only document pages get a curtain; anchors, filters and assets stay native. */
export function transitionDestination(
  href: string,
  currentHref: string,
): URL | null {
  try {
    const current = new URL(currentHref);
    const next = new URL(href, current);
    if (
      !["http:", "https:"].includes(next.protocol) ||
      next.origin !== current.origin
    )
      return null;
    const pagePath = (path: string) => path.replace(/\/+$/, "") || "/";
    if (pagePath(next.pathname) === pagePath(current.pathname)) return null;
    if (
      /\.[a-z0-9]{2,8}$/i.test(next.pathname) ||
      /^\/(?:api|_next)(?:\/|$)/.test(next.pathname)
    )
      return null;
    return next;
  } catch {
    return null;
  }
}
