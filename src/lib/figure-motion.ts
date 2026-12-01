// Motion for the drawn figures (svg.fig), in every browser, from JavaScript:
// when a figure comes into view its ink lines draw on and its "done" label turns
// sage; then, if it has a `data-seq`, a sage highlight walks the figure step by
// step and starts over while the figure stays in view (it stops off screen).
// `data-seq` is steps separated by "|", each step a list of `data-k` keys to
// light. Without JavaScript, or under prefers-reduced-motion, nothing is armed
// and every figure shows its final frame.
const STEP_MS = 850;
const REST_MS = 1800;
const DRAWN_MS = 2300;

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const fig of document.querySelectorAll<SVGSVGElement>('svg.fig')) {
    const steps = (fig.dataset.seq ?? '').split('|').map((s) => s.trim().split(/\s+/).filter(Boolean)).filter((s) => s.length);
    let timer: number | undefined;
    let i = 0;
    let played = false;
    const clear = () => fig.querySelectorAll('.on').forEach((el) => el.classList.remove('on'));
    const tick = () => {
      clear();
      if (i < steps.length) {
        for (const k of steps[i]) fig.querySelectorAll(`[data-k~="${k}"]`).forEach((el) => el.classList.add('on'));
        i++;
        timer = window.setTimeout(tick, STEP_MS);
      } else {
        i = 0;
        timer = window.setTimeout(tick, REST_MS);
      }
    };
    fig.classList.add('armed');
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const first = !played;
        if (first) {
          played = true;
          // two frames, so the armed state is painted before the transition starts
          requestAnimationFrame(() => requestAnimationFrame(() => fig.classList.add('play')));
        }
        if (steps.length && timer === undefined) timer = window.setTimeout(tick, first ? DRAWN_MS : 300);
      } else {
        window.clearTimeout(timer);
        timer = undefined;
        i = 0;
        clear();
      }
    }, { threshold: 0.3 });
    io.observe(fig);
  }
}
