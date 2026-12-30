import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, RefreshCw, X } from 'lucide-react';
import '../../styles/suggestion-cards.css';

export interface SuggestionText {
  title: string;
  body: string;
}

export interface Suggestion {
  id: string;
  variants: SuggestionText[];
}

export interface Model {
  name: string;
  avatar: string;
}

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
}

export interface SuggestionCardsProps {
  items: Suggestion[];
  variant?: 'classic' | 'modern';
  models?: Model[];
  onAccept?: (item: Suggestion, text: SuggestionText) => void;
  onDismiss?: (item: Suggestion, text: SuggestionText) => void;
  onCopy?: (item: Suggestion, text: SuggestionText) => void;
  onRegenerate?: (item: Suggestion, current: SuggestionText) => Promise<SuggestionText | void>;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export const DEFAULT_MODELS: Model[] = [
  { name: 'Claude', avatar: '/figma/avatar-claude.webp' },
  { name: 'GPT', avatar: '/figma/avatar-gpt.webp' },
  { name: 'Gemini', avatar: '/figma/avatar-gemini.webp' },
];

export const DEFAULT_SUGGESTIONS: Suggestion[] = [
  {
    id: 'churn-thread',
    variants: [
      {
        title: 'Summarize the Q3 churn thread',
        body: '14 replies across Slack and Linear since Monday. I can turn them into five bullets and assign an owner to each follow-up.',
      },
      {
        title: 'Always in your hands.',
        body: 'Claude, GPT, and Gemini, along with the necessary context and tools, are all essential components that enable us to effectively execute the task at hand.',
      },
    ],
  },
  {
    id: 'acme-renewal',
    variants: [
      {
        title: 'Draft a reply to Acme’s renewal',
        body: 'Dana asked about pricing for 40 seats on the annual plan. A draft with the 15% multi-year discount is ready to review.',
      },
      {
        title: 'Send Acme’s updated quote',
        body: 'Includes SOC2 report link, annual billing terms, and a Friday target signature date.',
      },
    ],
  },
  {
    id: 'incident-postmortem',
    variants: [
      {
        title: 'Prepare the EU latency postmortem',
        body: 'Pulls timeline markers from PagerDuty and Grafana between 14:12 and 14:38 UTC into the standard incident template.',
      },
    ],
  },
  {
    id: 'onboarding-checklist',
    variants: [
      {
        title: 'Update enterprise onboarding checklist',
        body: 'Three new SSO steps were added in Notion this week; sync them into the customer kickoff template.',
      },
    ],
  },
];

type DemoAction = 'accept' | 'dismiss' | 'copy' | 'regenerate' | 'prev' | 'next';

const SCRIPTED_STORY: Array<[DemoAction, number]> = [
  ['next', 2200],
  ['copy', 1100],
  ['regenerate', 2600],
  ['accept', 1700],
  ['prev', 1700],
  ['dismiss', 1500],
  ['accept', 1400],
  ['next', 1600],
  ['accept', 1300],
  ['dismiss', 600],
];

const SHADOW_RAISED = '0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)';
const SHADOW_NONE = '0 0 0 0 rgb(0 0 0 / 0), 0 0 0 0 rgb(0 0 0 / 0)';
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_LAYOUT = 'cubic-bezier(0.32, 0.72, 0, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BTN_CLASS =
  'rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0';

function StreamedWords({ text, offset = 0 }: { text: string; offset?: number }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, idx) => (
        <span key={idx}>
          <span className="rui-sc-w" style={{ ['--i' as string]: idx + offset }}>
            {word}
          </span>{' '}
        </span>
      ))}
    </>
  );
}

interface InternalItem extends Suggestion {
  v: number;
  text?: SuggestionText;
}

interface EngineState {
  list: InternalItem[];
  idx: number;
  stats: { accepted: number; dismissed: number };
  busy: boolean;
  last: { item: InternalItem; at: number; kind: 'accept' | 'dismiss' } | null;
}

const getActiveText = (item: InternalItem): SuggestionText =>
  item.text ?? item.variants[item.v % item.variants.length];

export function SuggestionCards({
  items,
  variant = 'classic',
  models = DEFAULT_MODELS,
  onAccept,
  onDismiss,
  onCopy,
  onRegenerate,
  autoplay = false,
  demoRef,
  onDemoChange,
  className = '',
}: SuggestionCardsProps) {
  const createInitialState = useCallback(
    (): EngineState => ({
      list: items.map((it) => ({ ...it, v: 0 })),
      idx: 0,
      stats: { accepted: 0, dismissed: 0 },
      busy: false,
      last: null,
    }),
    [items]
  );

  const engineRef = useRef<EngineState>(createInitialState());
  const [view, setView] = useState<{
    cur: SuggestionText | null;
    idx: number;
    len: number;
    stats: { accepted: number; dismissed: number };
  }>(() => ({
    cur: items[0]?.variants[0] ?? null,
    idx: 0,
    len: items.length,
    stats: { accepted: 0, dismissed: 0 },
  }));

  const [streamGen, setStreamGen] = useState(0);
  const [shouldStream, setShouldStream] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [undoBanner, setUndoBanner] = useState<{ verb: string; title: string } | null>(null);
  const [tip, setTip] = useState<{
    text: string;
    kbd?: string;
    x: number;
    y: number;
    show: boolean;
    instant: boolean;
  }>({ text: '', x: 0, y: 0, show: false, instant: false });
  const [liveMsg, setLiveMsg] = useState('');
  const [stackHeight, setStackHeight] = useState(184);

  const rootRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement>(null);
  const cloneHostRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);
  const timersRef = useRef<{ tip?: number; status?: number; copy?: number; lastHide: number }>({
    lastHide: 0,
  });
  const tipTargetRef = useRef<HTMLElement | null>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const simHoverElRef = useRef<HTMLElement | null>(null);
  const cursorPosRef = useRef<{ x: number; y: number } | null>(null);
  const demoRunIdRef = useRef(0);
  const demoPlayingRef = useRef(false);

  // Sync when items prop changes
  useEffect(() => {
    engineRef.current = createInitialState();
    setView({
      cur: items[0]?.variants[0] ?? null,
      idx: 0,
      len: items.length,
      stats: { accepted: 0, dismissed: 0 },
    });
    setStreamGen((g) => g + 1);
    setShouldStream(true);
    setUndoBanner(null);
  }, [createInitialState, items]);

  // Keep backing stack height matched to front card
  useEffect(() => {
    const el = frontRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStackHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Animate height changes smoothly
  useLayoutEffect(() => {
    const el = frontRef.current;
    const prevH = prevHeightRef.current;
    prevHeightRef.current = null;
    if (!el || prevH === null || prefersReducedMotion()) return;
    const nextH = el.getBoundingClientRect().height;
    if (Math.abs(nextH - prevH) > 0.5) {
      el.animate([{ height: `${prevH}px` }, { height: `${nextH}px` }], {
        duration: 420,
        easing: EASE_LAYOUT,
      });
    }
  });

  const syncView = useCallback((stream = true, prefix = '') => {
    const eng = engineRef.current;
    prevHeightRef.current = frontRef.current?.getBoundingClientRect().height ?? null;
    setShouldStream(stream);
    setStreamGen((g) => g + 1);
    setThinking(false);
    setCopied(false);

    const cur = eng.list.length ? getActiveText(eng.list[eng.idx]) : null;
    const nextView = {
      cur,
      idx: eng.idx,
      len: eng.list.length,
      stats: { ...eng.stats },
    };
    const msg = cur
      ? `Suggestion ${nextView.idx + 1} of ${nextView.len}: ${cur.title}`
      : 'All suggestions reviewed.';
    if (!demoPlayingRef.current) setLiveMsg(prefix ? `${prefix} ${msg}` : msg);
    setView(nextView);
  }, []);

  const lockBusy = (ms = 380) => {
    engineRef.current.busy = true;
    window.setTimeout(() => {
      engineRef.current.busy = false;
    }, ms);
  };

  const animateSafe = (
    el: Element | null,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions
  ) => {
    if (!el) return null;
    if (prefersReducedMotion()) {
      return el.animate(
        [{ opacity: keyframes[0].opacity ?? 1 }, { opacity: keyframes[keyframes.length - 1].opacity ?? 1 }],
        { duration: 160, fill: options.fill }
      );
    }
    return el.animate(keyframes, options);
  };

  const cloneFrontCard = (behind = false) => {
    const front = frontRef.current;
    const host = cloneHostRef.current;
    if (!front || !host) return null;
    const clone = front.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.removeAttribute('tabindex');
    clone.setAttribute('aria-hidden', 'true');
    (clone as HTMLElement & { inert: boolean }).inert = true;
    clone.classList.add('rui-sc-static');
    clone.querySelectorAll('.sim-hover,.sim-press').forEach((n) => {
      n.classList.remove('sim-hover', 'sim-press');
    });
    Object.assign(clone.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      zIndex: behind ? '5' : '20',
      pointerEvents: 'none',
      height: `${front.offsetHeight}px`,
      width: `${front.offsetWidth}px`,
    });
    host.appendChild(clone);
    return clone;
  };

  const animateFrontReveal = () => {
    if (!prefersReducedMotion() && frontRef.current) {
      frontRef.current.querySelectorAll('[data-chrome]').forEach((el) => {
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 280,
          delay: 90,
          easing: EASE_OUT,
          fill: 'backwards',
        });
      });
    }
    animateSafe(
      frontRef.current,
      [
        { transform: 'translateX(8px)', boxShadow: SHADOW_NONE },
        { transform: 'none', boxShadow: SHADOW_RAISED },
      ],
      { duration: 460, easing: EASE_OUT }
    );
  };

  const hideUndo = useCallback(() => {
    window.clearTimeout(timersRef.current.status);
    setUndoBanner(null);
  }, []);

  const stepCard = useCallback(
    (delta: number) => {
      const eng = engineRef.current;
      if (eng.busy || !eng.list.length) return;
      const targetIdx = eng.idx + delta;
      if (targetIdx < 0 || targetIdx >= eng.list.length) return;

      lockBusy();
      if (delta > 0) {
        const clone = cloneFrontCard(false);
        const anim = animateSafe(
          clone,
          [
            { transform: 'none', opacity: 1 },
            { transform: 'translateX(-10px) scale(.99)', opacity: 0, offset: 0.55 },
            { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
          ],
          { duration: 320, easing: EASE_OUT, fill: 'forwards' }
        );
        anim?.finished.then(() => clone?.remove()).catch(() => clone?.remove());
        eng.idx = targetIdx;
        syncView(true);
        requestAnimationFrame(animateFrontReveal);
      } else {
        const clone = cloneFrontCard(true);
        if (clone) {
          Array.from(clone.children).forEach((child) =>
            child.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' })
          );
          const anim = animateSafe(
            clone,
            [
              { transform: 'none', boxShadow: SHADOW_RAISED },
              { transform: 'translateX(8px)', boxShadow: SHADOW_NONE },
            ],
            { duration: 420, easing: EASE_OUT, fill: 'forwards' }
          );
          anim?.finished.then(() => clone.remove()).catch(() => clone.remove());
        }
        eng.idx = targetIdx;
        syncView(true);
        requestAnimationFrame(() =>
          animateSafe(
            frontRef.current,
            [
              { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 440, easing: EASE_OUT, delay: 60, fill: 'backwards' }
          )
        );
      }
    },
    [syncView]
  );

  const commitCard = useCallback(
    (kind: 'accept' | 'dismiss') => {
      const eng = engineRef.current;
      if (eng.busy || !eng.list.length) return;
      lockBusy(420);

      const item = eng.list[eng.idx];
      const text = getActiveText(item);
      const clone = cloneFrontCard(false);

      if (kind === 'accept') {
        const anim = animateSafe(
          clone,
          [
            { transform: 'none', opacity: 1 },
            { transform: 'translateY(2px) scale(.995)', opacity: 1, offset: 0.2 },
            { transform: 'translateY(-12px) scale(.98)', opacity: 0, offset: 0.7 },
            { transform: 'translateY(-18px) scale(.97)', opacity: 0 },
          ],
          { duration: 420, easing: EASE_OUT, fill: 'forwards' }
        );
        anim?.finished.then(() => clone?.remove()).catch(() => clone?.remove());
        eng.stats.accepted++;
        onAccept?.(item, text);
      } else {
        if (clone) clone.style.transformOrigin = '0% 100%';
        const anim = animateSafe(
          clone,
          [
            { transform: 'none', opacity: 1 },
            { transform: 'translateX(-20px) rotate(-2deg)', opacity: 0, offset: 0.65 },
            { transform: 'translateX(-30px) rotate(-3deg)', opacity: 0 },
          ],
          { duration: 340, easing: EASE_OUT, fill: 'forwards' }
        );
        anim?.finished.then(() => clone?.remove()).catch(() => clone?.remove());
        eng.stats.dismissed++;
        onDismiss?.(item, text);
      }

      eng.last = { item, at: eng.idx, kind };
      eng.list.splice(eng.idx, 1);
      if (eng.idx >= eng.list.length) eng.idx = Math.max(0, eng.list.length - 1);

      const verb = kind === 'accept' ? 'Accepted' : 'Dismissed';
      syncView(true, `${verb}: ${text.title.replace(/[.!?…]+$/, '')}.`);
      requestAnimationFrame(animateFrontReveal);

      setUndoBanner({ verb, title: text.title });
      window.clearTimeout(timersRef.current.status);
      timersRef.current.status = window.setTimeout(hideUndo, 4200);
    },
    [hideUndo, onAccept, onDismiss, syncView]
  );

  const handleCopy = useCallback(() => {
    const eng = engineRef.current;
    if (!eng.list.length) return;
    const item = eng.list[eng.idx];
    const text = getActiveText(item);
    navigator.clipboard?.writeText(`${text.title}\n\n${text.body}`).catch(() => {});
    onCopy?.(item, text);
    setCopied(true);
    window.clearTimeout(timersRef.current.copy);
    timersRef.current.copy = window.setTimeout(() => setCopied(false), 1500);
  }, [onCopy]);

  const handleRegenerate = useCallback(async () => {
    const eng = engineRef.current;
    if (eng.busy || !eng.list.length || thinking) return;
    eng.busy = true;
    const item = eng.list[eng.idx];
    const icon = frontRef.current?.querySelector('[data-action="regenerate"] svg');
    if (icon && !prefersReducedMotion()) {
      icon.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 700,
        easing: EASE_IN_OUT,
      });
    }
    setThinking(true);
    setLiveMsg('Regenerating suggestion…');

    const minWait = new Promise((r) => setTimeout(r, prefersReducedMotion() ? 300 : 1100));
    const result = onRegenerate ? await onRegenerate(item, getActiveText(item)) : undefined;
    await minWait;

    eng.busy = false;
    if (engineRef.current.list[engineRef.current.idx] !== item) {
      setThinking(false);
      return;
    }
    if (result) {
      item.text = result;
    } else {
      item.text = undefined;
      item.v = (item.v + 1) % item.variants.length;
    }
    syncView(true);
  }, [onRegenerate, syncView, thinking]);

  const restartQueue = useCallback(
    (animate = true) => {
      engineRef.current = createInitialState();
      hideUndo();
      syncView(true);
      if (animate) {
        requestAnimationFrame(() =>
          animateSafe(
            frontRef.current,
            [
              { transform: 'translateY(8px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 480, easing: EASE_OUT }
          )
        );
      }
    },
    [createInitialState, hideUndo, syncView]
  );

  const handleUndo = useCallback(() => {
    const eng = engineRef.current;
    if (eng.busy || !eng.last) return;
    lockBusy();
    const { item, at, kind } = eng.last;
    eng.last = null;
    eng.stats[kind === 'accept' ? 'accepted' : 'dismissed']--;
    eng.list.splice(at, 0, item);
    eng.idx = at;
    syncView(true, 'Undone.');
    const fromTransform =
      kind === 'accept' ? 'translateY(-18px) scale(.97)' : 'translateX(-30px) rotate(-3deg)';
    requestAnimationFrame(() => {
      const el = frontRef.current;
      if (!el) return;
      el.style.transformOrigin = kind === 'accept' ? '' : '0% 100%';
      const anim = animateSafe(
        el,
        [
          { transform: fromTransform, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 460, easing: EASE_OUT }
      );
      anim?.finished
        .then(() => {
          if (frontRef.current) frontRef.current.style.transformOrigin = '';
        })
        .catch(() => {});
    });
    hideUndo();
  }, [hideUndo, syncView]);

  // Tooltip positioning & hover delay
  const positionTip = useCallback((target: HTMLElement, show: boolean, instant: boolean, labelOverride?: string) => {
    const root = rootRef.current;
    if (!root) return;
    const tRect = target.getBoundingClientRect();
    const rRect = root.getBoundingClientRect();
    const label = labelOverride ?? target.dataset.tip ?? '';
    setTip({
      text: label,
      kbd: label === 'Copied' ? undefined : target.dataset.kbd,
      x: tRect.left - rRect.left + tRect.width / 2,
      y: tRect.top - rRect.top - 8,
      show,
      instant,
    });
  }, []);

  const showTipFor = useCallback(
    (target: HTMLElement, immediate = false) => {
      window.clearTimeout(timersRef.current.tip);
      const recentlyShown = tip.show || performance.now() - timersRef.current.lastHide < 400;
      const openNow = () => {
        const switching = tipTargetRef.current !== null && tipTargetRef.current !== target;
        tipTargetRef.current = target;
        positionTip(target, true, switching);
      };
      if (immediate || recentlyShown) openNow();
      else timersRef.current.tip = window.setTimeout(openNow, 450);
    },
    [positionTip, tip.show]
  );

  const hideTip = useCallback(() => {
    window.clearTimeout(timersRef.current.tip);
    if (tipTargetRef.current) timersRef.current.lastHide = performance.now();
    tipTargetRef.current = null;
    setTip((prev) => ({ ...prev, show: false, instant: false }));
  }, []);

  useEffect(() => {
    const t = tipTargetRef.current;
    if (t?.dataset.action === 'copy') {
      positionTip(t, true, true, copied ? 'Copied' : 'Copy');
    }
  }, [copied, positionTip]);

  const actionsRef = useRef({
    accept: () => commitCard('accept'),
    dismiss: () => commitCard('dismiss'),
    copy: handleCopy,
    regenerate: handleRegenerate,
    prev: () => stepCard(-1),
    next: () => stepCard(1),
    restart: () => restartQueue(true),
  });

  useLayoutEffect(() => {
    actionsRef.current = {
      accept: () => commitCard('accept'),
      dismiss: () => commitCard('dismiss'),
      copy: handleCopy,
      regenerate: handleRegenerate,
      prev: () => stepCard(-1),
      next: () => stepCard(1),
      restart: () => restartQueue(true),
    };
  });

  const stopDemo = useCallback(() => {
    if (demoRunIdRef.current % 2 === 0) return;
    demoRunIdRef.current++;
    demoPlayingRef.current = false;
    if (cursorRef.current) cursorRef.current.style.opacity = '0';
    simHoverElRef.current?.classList.remove('sim-hover', 'sim-press');
    simHoverElRef.current = null;
    cursorPosRef.current = null;
    hideTip();
    onDemoChange?.(false);
  }, [hideTip, onDemoChange]);

  const startDemo = useCallback(async () => {
    const runId = (demoRunIdRef.current =
      demoRunIdRef.current % 2 === 0 ? demoRunIdRef.current + 1 : demoRunIdRef.current + 2);
    demoPlayingRef.current = true;
    onDemoChange?.(true);

    const reduced = prefersReducedMotion();
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        window.setTimeout(() => (runId === demoRunIdRef.current ? resolve() : reject('stop')), ms)
      );

    const cursorEl = cursorRef.current;
    const pointerSvg = cursorEl?.querySelector('svg');
    const moveCursor = async (pos: { x: number; y: number }, duration = 720) => {
      if (!cursorEl) return;
      if (!cursorPosRef.current) cursorPosRef.current = { x: pos.x + 140, y: pos.y + 120 };
      cursorEl.style.opacity = '1';
      const anim = cursorEl.animate(
        [
          { transform: `translate(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px)` },
          { transform: `translate(${pos.x}px, ${pos.y}px)` },
        ],
        { duration: reduced ? 1 : duration, easing: EASE_IN_OUT, fill: 'forwards' }
      );
      cursorPosRef.current = pos;
      await anim.finished;
      if (runId !== demoRunIdRef.current) throw 'stop';
    };

    const getBtn = (action: string) =>
      frontRef.current?.querySelector(`[data-action="${action}"]`) as HTMLElement | null;

    const hoverBtn = async (btn: HTMLElement | null) => {
      if (!btn || !rootRef.current) return;
      const bRect = btn.getBoundingClientRect();
      const rRect = rootRef.current.getBoundingClientRect();
      await moveCursor({
        x: bRect.left - rRect.left + 0.55 * bRect.width,
        y: bRect.top - rRect.top + 0.6 * bRect.height,
      });
      if (simHoverElRef.current && simHoverElRef.current !== btn) {
        simHoverElRef.current.classList.remove('sim-hover');
      }
      simHoverElRef.current = btn;
      btn.classList.add('sim-hover');
      showTipFor(btn, true);
      await wait(380);
    };

    const pressBtn = async (btn: HTMLElement | null) => {
      if (pointerSvg) pointerSvg.style.transform = 'scale(.82)';
      btn?.classList.add('sim-press');
      await wait(130);
      if (pointerSvg) pointerSvg.style.transform = '';
      btn?.classList.remove('sim-press');
    };

    try {
      let firstLoop = true;
      for (;;) {
        restartQueue(!firstLoop);
        firstLoop = false;
        await wait(2400);
        for (const [action, pauseMs] of SCRIPTED_STORY) {
          const btn = getBtn(action);
          await hoverBtn(btn);
          await pressBtn(btn);
          actionsRef.current[action]();
          await wait(pauseMs);
        }
        simHoverElRef.current?.classList.remove('sim-hover');
        simHoverElRef.current = null;
        hideTip();
        if (frontRef.current && rootRef.current) {
          const fRect = frontRef.current.getBoundingClientRect();
          const rRect = rootRef.current.getBoundingClientRect();
          await moveCursor(
            { x: fRect.right - rRect.left + 40, y: fRect.bottom - rRect.top + 50 },
            700
          );
        }
        await wait(2600);
        const restartBtn = getBtn('restart');
        if (restartBtn) {
          await hoverBtn(restartBtn);
          await pressBtn(restartBtn);
        }
      }
    } catch {
      // Stopped by user or unmount
    }
  }, [hideTip, onDemoChange, restartQueue, showTipFor]);

  useImperativeHandle(
    demoRef,
    () => ({
      play: () => void startDemo(),
      pause: () => stopDemo(),
      replay: () => void startDemo(),
    }),
    [startDemo, stopDemo]
  );

  useEffect(() => {
    if (autoplay) {
      void startDemo();
    }
    return () => {
      demoRunIdRef.current++;
      window.clearTimeout(timersRef.current.tip);
      window.clearTimeout(timersRef.current.status);
      window.clearTimeout(timersRef.current.copy);
    };
  }, [autoplay, startDemo]);

  const { idx, len, stats, cur } = view;
  const empty = len === 0;
  const total = items.length;
  const displayTitle = cur ? cur.title : 'You’re all caught up';
  const displayBody = cur
    ? cur.body
    : `You reviewed ${total === 1 ? '1 suggestion' : `${total} suggestions`}: ${stats.accepted} accepted and ${stats.dismissed} dismissed. New ones appear as your agents finish work.`;
  const behindCount = Math.max(0, Math.min(3, len - 1));
  const isModern = variant === 'modern';
  const titleWordCount = displayTitle.split(' ').length;

  return (
    <div
      ref={rootRef}
      data-style={variant}
      className={`rui-sc relative flex flex-col items-center ${className}`}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const target = e.target as HTMLElement;
        const inButton = target.closest('button');
        const keyMap: Record<string, DemoAction> = {
          ArrowRight: 'next',
          ArrowLeft: 'prev',
          Escape: 'dismiss',
          c: 'copy',
          C: 'copy',
          r: 'regenerate',
          R: 'regenerate',
        };
        if (e.key === 'Enter' && !inButton) keyMap.Enter = 'accept';
        const action = keyMap[e.key];
        if (!action) return;
        e.preventDefault();
        e.stopPropagation();
        stopDemo();
        if (!engineRef.current.list.length) {
          restartQueue(true);
          return;
        }
        const btn = frontRef.current?.querySelector(`[data-action="${action}"]`) as HTMLButtonElement | null;
        if (btn?.disabled) return;
        if (btn) {
          btn.classList.add('sim-press');
          window.setTimeout(() => btn.classList.remove('sim-press'), 120);
        }
        actionsRef.current[action]();
      }}
    >
      <div
        className="relative"
        style={{
          width: 'calc(min(367px, 100% - 3 * var(--rui-sc-peek)) + var(--rui-sc-peek) * 3)',
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') stopDemo();
        }}
        onPointerDown={() => stopDemo()}
      >
        {/* Stacked backing cards */}
        {[3, 2, 1].map((layer) => {
          const visible = layer <= behindCount;
          return (
            <div
              key={layer}
              aria-hidden="true"
              className={`absolute top-0 left-0 border-[0.5px] border-border transition-[transform,translate,scale,rotate,opacity,background-color,border-radius] duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
                isModern ? 'rounded-xl bg-sidebar' : 'rounded-lg bg-background'
              }`}
              style={{
                width: 'calc(100% - 3 * var(--rui-sc-peek))',
                height: stackHeight,
                zIndex: 4 - layer,
                opacity: visible ? 1 : 0,
                transform: `translateX(calc(${visible ? layer : layer - 1} * var(--rui-sc-peek)))`,
              }}
            />
          );
        })}

        {/* Cloned exiting card host */}
        <div ref={cloneHostRef} className="contents" />

        {/* Active front card */}
        <article
          ref={frontRef}
          tabIndex={0}
          aria-roledescription="suggestion"
          aria-label={displayTitle}
          onClick={(e) => {
            const btn = (e.target as HTMLElement).closest('[data-action]') as HTMLButtonElement | null;
            if (btn && !btn.disabled) {
              stopDemo();
              const act = btn.dataset.action as DemoAction | 'restart';
              actionsRef.current[act]();
            }
          }}
          onPointerOver={(e) => {
            const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLButtonElement | null;
            if (el && !el.disabled) showTipFor(el);
            else hideTip();
          }}
          onPointerLeave={hideTip}
          onFocus={(e) => {
            const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
            if (el && el.matches(':focus-visible')) showTipFor(el, true);
          }}
          onBlur={hideTip}
          className={`relative z-10 flex flex-col overflow-clip border-[0.5px] border-border shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] outline-none transition-[padding,gap,border-radius,background-color] duration-[var(--dur-slow)] ease-[var(--ease-layout)] focus-visible:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_0_0_2px_var(--sidebar),0_0_0_4px_var(--focus)] ${
            isModern ? 'gap-0.5 rounded-xl bg-sidebar p-1' : 'gap-3 rounded-lg bg-background p-3.5'
          } ${thinking ? 'rui-sc-thinking' : ''} ${!shouldStream ? 'rui-sc-static' : ''}`}
          style={{ width: 'calc(100% - 3 * var(--rui-sc-peek))' }}
        >
          {/* Chrome: Label */}
          <div
            data-chrome="true"
            className={`flex transition-[padding] duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
              isModern ? 'px-3.5 py-3' : ''
            }`}
          >
            <p
              className="rui-sc-label m-0 w-max max-w-full truncate bg-clip-text text-xs leading-4 font-440 text-transparent uppercase"
              style={{
                backgroundImage: 'var(--ai-gradient)',
                backgroundSize: '200% 100%',
              }}
            >
              Suggestions
            </p>
          </div>

          {/* Content panel */}
          <div
            className={`rui-sc-copy flex flex-col gap-2.5 transition-[padding,border-radius,background-color,box-shadow] duration-[var(--dur-slow)] ease-[var(--ease-layout)] [&>*]:transition-[opacity,filter] [&>*]:duration-[var(--dur-base)] ${
              isModern
                ? 'rounded-lg bg-background p-3.5 shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
                : 'rounded-xs p-0'
            }`}
          >
            <div key={`h${streamGen}`} className="flex items-start gap-3">
              <p
                className="m-0 min-w-px flex-1 text-sm leading-5 font-440 text-pretty break-words"
                style={{ ['--rui-sc-c' as string]: 'var(--foreground)', color: 'var(--foreground)' }}
              >
                <StreamedWords text={displayTitle} />
              </p>

              {!empty && models.length > 0 && (
                <div
                  data-chrome="true"
                  data-tip={`Drafted with ${models
                    .map((m) => m.name)
                    .join(', ')
                    .replace(/, ([^,]*)$/, ' and $1')}`}
                  role="img"
                  aria-label={`Drafted with ${models.map((m) => m.name).join(', ')}`}
                  className={`group/avs -mx-0.5 mt-0 -mb-0.5 flex shrink-0 items-center justify-end p-0.5 opacity-80 ${
                    shouldStream ? 'rui-sc-pop' : ''
                  }`}
                >
                  {models.map((m) => (
                    <span
                      key={m.name}
                      className="rui-sc-av -mr-1.5 size-4 rounded-full border border-background bg-cover bg-center transition-[margin] duration-[var(--dur-base)] ease-[var(--ease-layout)] last:mr-0 group-hover/avs:mr-0.5 group-hover/avs:last:mr-0"
                      style={{ backgroundImage: `url(${m.avatar})` }}
                    />
                  ))}
                </div>
              )}
            </div>

            <p
              key={`b${streamGen}`}
              className="m-0 text-xs leading-[18px] text-pretty"
              style={{
                ['--rui-sc-c' as string]: 'var(--muted-foreground)',
                color: 'var(--muted-foreground)',
              }}
            >
              <StreamedWords text={displayBody} offset={titleWordCount + 3} />
            </p>
          </div>

          {/* Chrome: Actions */}
          <div
            data-chrome="true"
            className={`flex items-center gap-2 transition-[padding] duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
              isModern ? 'px-3.5 py-2.5' : 'pt-1.5'
            }`}
          >
            {empty ? (
              <button
                type="button"
                data-action="restart"
                className={`${BTN_CLASS} pr-[9px] pl-[7px] text-xs font-440`}
              >
                <RefreshCw strokeWidth={2} />
                Show again
              </button>
            ) : (
              <>
                <div className="flex min-w-px flex-1 items-center gap-2">
                  <button
                    type="button"
                    data-action="accept"
                    data-tip="Accept"
                    data-kbd="↵"
                    aria-label="Accept suggestion"
                    className={`${BTN_CLASS} rui-sc-primary border-primary bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]`}
                  >
                    <Check strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    data-action="dismiss"
                    data-tip="Dismiss"
                    data-kbd="Esc"
                    aria-label="Dismiss suggestion"
                    className={BTN_CLASS}
                  >
                    <X strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    data-action="copy"
                    data-tip={copied ? 'Copied' : 'Copy'}
                    data-kbd="C"
                    aria-label="Copy suggestion"
                    className={BTN_CLASS}
                  >
                    <span className="relative size-3.5">
                      <Copy
                        strokeWidth={2}
                        className={`absolute inset-0 transition-[opacity,transform,translate,scale,rotate] duration-[var(--dur-base)] ${
                          copied ? 'scale-50 opacity-0' : ''
                        }`}
                      />
                      <Check
                        strokeWidth={2}
                        className={`absolute inset-0 transition-[opacity,transform,translate,scale,rotate] duration-[var(--dur-base)] ${
                          !copied ? 'scale-50 opacity-0' : ''
                        }`}
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    data-action="regenerate"
                    data-tip="Regenerate"
                    data-kbd="R"
                    aria-label="Regenerate suggestion"
                    className={BTN_CLASS}
                  >
                    <RefreshCw strokeWidth={2} className={thinking ? 'animate-spin' : ''} />
                  </button>
                </div>

                <div className="flex min-w-px flex-1 items-center justify-end gap-2">
                  <button
                    type="button"
                    data-action="prev"
                    data-tip="Previous"
                    data-kbd="←"
                    aria-label="Previous suggestion"
                    disabled={idx <= 0}
                    className={BTN_CLASS}
                  >
                    <ChevronLeft strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    data-action="next"
                    data-tip="Next"
                    data-kbd="→"
                    aria-label="Next suggestion"
                    disabled={idx >= len - 1}
                    className={BTN_CLASS}
                  >
                    <ChevronRight strokeWidth={2} />
                  </button>
                </div>
              </>
            )}
          </div>
        </article>

        {/* Undo Pill */}
        <div
          data-undo-pill="true"
          className="pointer-events-none absolute top-[calc(100%+18px)] left-0 flex justify-center"
          style={{ width: 'calc(100% - 3 * var(--rui-sc-peek))' }}
        >
          <div
            className={`flex max-w-full items-center gap-2 rounded-full border-[0.5px] border-border bg-background py-1 pr-1 pl-2.5 text-xs leading-4 text-muted-foreground shadow-[var(--shadow-xs)] transition-[opacity,transform,translate,scale,rotate] duration-[var(--dur-slow)] ease-[var(--ease-out)] ${
              undoBanner
                ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                : '-translate-y-1 scale-[0.98] opacity-0'
            }`}
            onPointerEnter={() => window.clearTimeout(timersRef.current.status)}
            onPointerLeave={() => {
              if (undoBanner) timersRef.current.status = window.setTimeout(hideUndo, 2000);
            }}
          >
            {undoBanner && (
              <span className="truncate">
                <strong className="font-440 text-foreground">{undoBanner.verb}</strong> ·{' '}
                {undoBanner.title}
              </span>
            )}
            <button
              type="button"
              tabIndex={undoBanner ? 0 : -1}
              onClick={() => {
                stopDemo();
                handleUndo();
              }}
              className={`${BTN_CLASS} h-5 rounded-full px-2 text-[11px] font-440`}
            >
              Undo
            </button>
          </div>
        </div>
      </div>

      {/* Floating Tooltip */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 z-50 flex origin-bottom items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-440 whitespace-nowrap text-background ${
          tip.instant
            ? 'transition-none'
            : 'transition-[opacity,transform] duration-150 ease-out'
        }`}
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(-50%, calc(-100% + ${3 * Number(!tip.show)}px)) scale(${
            tip.show ? 1 : 0.96
          })`,
          opacity: tip.show ? 1 : 0,
        }}
      >
        <span>{tip.text}</span>
        {tip.kbd && (
          <kbd className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80">
            {tip.kbd}
          </kbd>
        )}
      </div>

      {/* Demo Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-50 opacity-0 transition-opacity duration-200"
      >
        <svg
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] transition-transform duration-100"
        >
          <path
            d="M2.2 1.6L15.4 9.8L9.2 11.4L6.3 17.2L2.2 1.6Z"
            fill="#171717"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}
