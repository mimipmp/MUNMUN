// A progressive enhancement: normal scrolling and readable HTML are the fallback.
export function initScrollReveal(root) {
  const view = root.defaultView;
  const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !view.IntersectionObserver) return;
  const sections = [...root.querySelectorAll('.section:not(#home):not(#inside-munmun) > .container')];
  let observer;
  function show(section, immediate = false) {
    if (immediate) section.classList.add('reveal-immediate');
    section.classList.remove('is-reveal-pending');
    observer?.unobserve(section);
  }
  function showAll() {
    sections.forEach(section => show(section, true));
    observer?.disconnect();
  }
  try {
    observer = new view.IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) show(entry.target); });
    }, { rootMargin: '0px 0px -64px 0px', threshold: 0 });
    sections.forEach(section => {
      // Never hide content already visible or above the reader's current position.
      if (section.getBoundingClientRect().top < view.innerHeight - 64) return;
      section.classList.add('scroll-reveal', 'is-reveal-pending');
      observer.observe(section);
    });
    root.addEventListener('focusin', event => {
      const section = event.target.closest?.('.is-reveal-pending')
        ?? event.target.querySelector?.(':scope > .is-reveal-pending');
      if (section) show(section, true);
    });
    motion.addEventListener('change', () => { if (motion.matches) showAll(); });
  } catch (error) {
    showAll();
    console.warn('Section animation unavailable; content remains visible.', error);
  }
}
