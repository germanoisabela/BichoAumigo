import { useEffect } from 'react';
import { useLocation } from 'react-router';

// Controla a rolagem da página a cada navegação:
// - link com âncora (ex.: "/#pets"): rola até o elemento com esse id;
// - qualquer outra navegação: volta para o topo da página.
export function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    const behavior = reduceMotion ? 'auto' : 'smooth';

    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ behavior });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior });
  }, [pathname, hash]);

  return null;
}
