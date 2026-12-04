import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getMetadata, normalizePath, siteOrigin } from '../utils/pageMetadata.js';

export default function RouteEffects({ index, idAliases }) {
  const { pathname, hash, key } = useLocation();
  const path = normalizePath(pathname);
  const lastPath = useRef(null);
  useLayoutEffect(() => {
    const pathnameChanged = lastPath.current !== path;
    lastPath.current = path;
    if (path === '/' && hash === '#learning-path') {
      document.getElementById('learning-path')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.querySelector('.adventure-home[data-motion-paused]') ? 'instant' : 'smooth',
      });
    } else if (pathnameChanged && !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [path, hash, key]);

  useEffect(() => {
    const { title, tags } = getMetadata(path, index, siteOrigin(import.meta.env.VITE_SITE_URL), idAliases);
    document.title = title;
    document.head.querySelectorAll('[data-basecamp-meta]').forEach((tag) => tag.remove());
    for (const attrs of tags) {
      const tag = document.createElement(attrs.rel ? 'link' : 'meta');
      tag.setAttribute('data-basecamp-meta', '');
      Object.entries(attrs).forEach(([name, value]) => tag.setAttribute(name, value));
      document.head.append(tag);
    }
  }, [path, index, idAliases]);
  return null;
}
