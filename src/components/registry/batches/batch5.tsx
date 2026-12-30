import React, {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleArrowUp,
  Copy,
  CreditCard,
  Ellipsis,
  Gem,
  GitCompare,
  Loader2,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
} from 'lucide-react';

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset?: () => void;
}

type StyleVariant = 'classic' | 'modern';

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function useStyle(
  ref: React.RefObject<HTMLElement | null>,
  variant?: StyleVariant,
): StyleVariant {
  const [resolved, setResolved] = useState<StyleVariant>(variant ?? 'classic');
  useLayoutEffect(() => {
    if (variant) {
      setResolved(variant);
      return;
    }
    const el = ref.current?.closest('[data-style]');
    const attr = el?.getAttribute('data-style');
    setResolved(attr === 'modern' ? 'modern' : 'classic');
  }, [ref, variant]);
  return variant ?? resolved;
}

function useDemoRef(
  opts: { demoRef?: React.Ref<DemoHandle>; onDemoChange?: (playing: boolean) => void },
  playing: boolean,
  controls: DemoHandle,
) {
  const controlsRef = useRef(controls);
  useLayoutEffect(() => {
    controlsRef.current = controls;
  });
  useImperativeHandle(
    opts.demoRef,
    () => ({
      play: () => controlsRef.current.play(),
      pause: () => controlsRef.current.pause(),
      replay: () => controlsRef.current.replay(),
      reset: () => controlsRef.current.reset?.(),
    }),
    [],
  );
  useEffect(() => {
    opts.onDemoChange?.(playing);
  }, [playing, opts.onDemoChange]);
}

function useTooltip(_ref: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  const show = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return;
    const el = target.closest<HTMLElement>('[data-tip]');
    const text = el?.getAttribute('data-tip');
    if (!el || !text) {
      setTip(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setTip({ text, x: rect.left + rect.width / 2, y: rect.top - 6 });
  };

  const hide = () => setTip(null);

  return {
    handlers: {
      onPointerOver: (e: React.PointerEvent) => show(e.target),
      onPointerOut: (e: React.PointerEvent) => {
        if (!e.relatedTarget || !(e.relatedTarget instanceof HTMLElement) || !e.relatedTarget.closest('[data-tip]')) {
          hide();
        }
      },
      onFocusIn: (e: React.FocusEvent) => show(e.target),
      onFocusOut: () => hide(),
    },
    node: tip ? (
      <span
        role="tooltip"
        aria-hidden="true"
        className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background shadow-sm"
        style={{ left: tip.x, top: tip.y }}
      >
        {tip.text}
      </span>
    ) : null,
  };
}

const iconProps = { strokeWidth: 1, absoluteStrokeWidth: true } as const;
const focusRing =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

// ============================================================================
// 1. overview-card-3
// ============================================================================

export interface OverviewCard3Period {
  id: string;
  label: string;
  name?: string;
}

export interface OverviewCard3Metric {
  id: string;
  label: string;
  value: string;
  color: string;
  change?: { label: string; tone: 'up' | 'flat' | 'down' };
  note?: string;
  byPeriod?: Record<
    string,
    {
      value?: string;
      change?: { label: string; tone: 'up' | 'flat' | 'down' };
      note?: string;
    }
  >;
}

export interface OverviewCard3Props {
  metrics: OverviewCard3Metric[];
  periods?: OverviewCard3Period[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: (periodId: string) => Promise<void> | void;
  noteLines?: number;
  label?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const OC3_METRICS: OverviewCard3Metric[] = [
  {
    id: 'companies',
    label: 'Total Companies',
    value: '430',
    color: '#8b5cf6',
    change: { label: '+10.5%', tone: 'up' },
    note: '52 new investments against 11 exits. Most of the growth is seed-stage software, so expect more follow-on requests next year, mostly in the second half.',
    byPeriod: {
      '12m': {
        value: '412',
        change: { label: '+8.1%', tone: 'up' },
        note: "31 new companies this year, led by seed-stage software and two climate funds' co-investments.",
      },
      '3m': { value: '398', change: { label: '+2.4%', tone: 'up' } },
      '30d': {
        value: '391',
        change: { label: '0.0%', tone: 'flat' },
        note: 'No new companies this month; three term sheets are out and due to close next month.',
      },
    },
  },
  {
    id: 'finance',
    label: 'Total Finance Companies',
    value: '312',
    color: '#22c55e',
    change: { label: '-1.3%', tone: 'flat' },
    note: 'Fintech and insurance make up 73% of the portfolio, slightly down as four lending companies were sold. Still well above the 60% target.',
    byPeriod: {
      '12m': { value: '305', change: { label: '-0.6%', tone: 'flat' } },
      '3m': { value: '301', change: { label: '+1.1%', tone: 'up' } },
      '30d': { value: '298', change: { label: '-0.3%', tone: 'flat' } },
    },
  },
  {
    id: 'growth',
    label: 'Average Quarter Growth',
    value: '+2.02%',
    color: '#ef4444',
    change: { label: '+20.1%', tone: 'up' },
    note: 'Companies grew 2.02% a quarter on average, a fifth faster than before. Ten companies drive half of it; the rest are flat, a long tail worth reviewing.',
    byPeriod: {
      '12m': { value: '+1.84%', change: { label: '+12.4%', tone: 'up' } },
      '3m': { value: '+2.31%', change: { label: '+14.3%', tone: 'up' } },
      '30d': {
        value: '+0.72%',
        change: { label: '-4.0%', tone: 'down' },
        note: 'A slow month: holiday trading pulled consumer companies down, while software held steady.',
      },
    },
  },
  {
    id: 'invested',
    label: 'Total Investment',
    value: '$71,920,430',
    color: '#3b82f6',
    change: { label: '-11.6%', tone: 'down' },
    note: 'New deployment is down as the fund keeps reserves for follow-ons. At this pace the remaining capital lasts about two more years of investing.',
    byPeriod: {
      '12m': { value: '$18,402,000', change: { label: '-6.2%', tone: 'down' } },
      '3m': { value: '$4,110,500', change: { label: '-15.0%', tone: 'down' } },
      '30d': { value: '$1,250,000', change: { label: '0.0%', tone: 'flat' } },
    },
  },
];

const OC3_PERIODS: OverviewCard3Period[] = [
  { id: 'all', label: 'All Time' },
  { id: '12m', label: '12m', name: 'Last 12 months' },
  { id: '3m', label: '3m', name: 'Last 3 months' },
  { id: '30d', label: '30d', name: 'Last 30 days' },
];

const oc3RefreshBtn = cn(
  'grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  focusRing,
);

const oc3ToneDot: Record<'up' | 'flat' | 'down', string> = {
  up: 'bg-(--success)',
  flat: 'bg-(--warning)',
  down: 'bg-destructive',
};

const oc3ToneLabel: Record<'up' | 'flat' | 'down', string> = {
  up: 'up',
  flat: 'flat',
  down: 'down',
};

export function OverviewCard3({
  metrics,
  periods = [],
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  noteLines = 2,
  label = 'Overview',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: OverviewCard3Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const [liveMsg, setLiveMsg] = useState('');
  const playingRef = useRef(false);
  const announce = (msg: string) => {
    if (!playingRef.current) setLiveMsg(msg);
  };
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIdx = Math.max(
    periods.findIndex((p) => p.id === period),
    0,
  );
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabRefs.current[activeIdx];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx, periods.length]);

  const choosePeriod = (id: string) => {
    if (id !== period) {
      setPeriod(id);
      onPeriodChange?.(id);
    }
  };

  const [busy, setBusy] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const refresh = async () => {
    if (busy || !onRefresh) return;
    setBusy(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
        );
    try {
      await onRefresh(period);
      announce('Updated.');
    } catch {
      announce("Couldn't refresh. Try again.");
    } finally {
      anim?.cancel();
      setBusy(false);
    }
  };

  const [openNotes, setOpenNotes] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const actionsRef = useRef({ choosePeriod, refresh, setOpenNotes, metrics, periods });
  useLayoutEffect(() => {
    actionsRef.current = { choosePeriod, refresh, setOpenNotes, metrics, periods };
  });

  const stopDemo = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    const pulse = async (target: string) => {
      setSimTarget(target);
      await wait(450);
      setSimTarget(null);
    };
    const get = () => actionsRef.current;
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (const p of [...get().periods.slice(1), get().periods[0]]) {
            if (!p) break;
            get().choosePeriod(p.id);
            await wait(1100);
          }
          await pulse('refresh');
          get().refresh();
          await wait(1800);
          const third = get().metrics[2];
          if (third) {
            await pulse(`card:${third.id}`);
            get().setOpenNotes([third.id]);
            await wait(3200);
            get().setOpenNotes([]);
          }
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setOpenNotes([]);
    setPeriod(defaultPeriod ?? periods[0]?.id ?? '');
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-overview-card-3 @container/oc3 relative flex w-full max-w-[640px] flex-col gap-4 text-left',
        className,
      )}
    >
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {periods.length > 1 ? (
          <div
            role="tablist"
            aria-label="Period"
            onKeyDown={(e) => {
              stopDemo();
              const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              let next = -1;
              if (delta) next = (activeIdx + delta + periods.length) % periods.length;
              else if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = periods.length - 1;
              if (next < 0) return;
              e.preventDefault();
              choosePeriod(periods[next].id);
              tabRefs.current[next]?.focus();
            }}
            className="relative inline-flex max-w-full rounded-lg bg-muted p-[3px]"
          >
            {indicator && (
              <span
                aria-hidden="true"
                className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-3px))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
                style={{ left: indicator.left, width: indicator.width }}
              />
            )}
            {periods.map((p, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={p.name ? `${p.label}, ${p.name}` : undefined}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => {
                    stopDemo();
                    choosePeriod(p.id);
                  }}
                  className={cn(
                    'relative z-10 h-6 cursor-pointer rounded-[max(0px,calc(var(--radius)-3px))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                    selected
                      ? 'text-foreground'
                      : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                    !indicator && selected && 'bg-background shadow-xs',
                    focusRing,
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-2">
          {onRefresh && (
            <button
              type="button"
              aria-label="Refresh"
              data-tip="Refresh"
              aria-busy={busy}
              data-sim={simTarget === 'refresh' ? '' : undefined}
              onClick={() => {
                stopDemo();
                void refresh();
              }}
              className={oc3RefreshBtn}
            >
              <RefreshCw ref={refreshIconRef} {...iconProps} />
            </button>
          )}
        </div>
      </div>

      <ul
        aria-label="Metrics"
        aria-busy={busy}
        className="m-0 grid list-none grid-cols-1 gap-3 p-0 @[480px]/oc3:grid-cols-2"
      >
        {metrics.map((m) => {
          const override = m.byPeriod?.[period];
          const resolved = {
            ...m,
            ...override,
            note: override?.note ?? m.note,
          };
          const expanded = openNotes.includes(m.id);

          const valueRow = (
            <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
              <span
                key={`${period}-${resolved.value}`}
                className="min-w-0 font-mono text-lg leading-5 text-foreground tabular-nums transition-[opacity,filter] duration-(--dur-base) ease-(--ease-out) starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none"
              >
                {resolved.value}
              </span>{' '}
              {resolved.change && (
                <span className="flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
                  <span
                    aria-hidden="true"
                    className={cn('size-1.5 rounded-full', oc3ToneDot[resolved.change.tone])}
                  />
                  {resolved.change.label}
                  <span className="sr-only">, {oc3ToneLabel[resolved.change.tone]}</span>
                </span>
              )}
            </span>
          );

          const noteEl = resolved.note && (
            <span
              key={`${period}-note`}
              data-note="true"
              className="block text-xs leading-5 text-pretty text-muted-foreground transition-opacity duration-(--dur-base) ease-(--ease-out) starting:opacity-0 motion-reduce:transition-none"
              style={
                expanded
                  ? undefined
                  : {
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: noteLines,
                      overflow: 'hidden',
                    }
              }
            >
              {resolved.note}
            </span>
          );

          const headerEl = (
            <span className={cn('flex min-w-0 items-center gap-2', isModern && 'px-2.5 pt-1.5 pb-1.5')}>
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: m.color }}
              />
              <span className="min-w-0 truncate text-[10px] leading-4 font-[440] tracking-wide text-muted-foreground uppercase">
                {m.label}
              </span>
            </span>
          );

          const inner = isModern ? (
            <>
              {headerEl}{' '}
              <span className="flex flex-col gap-4 rounded-lg border-[0.5px] border-border bg-background px-3 py-3 shadow-xs">
                {valueRow} {noteEl}
              </span>
            </>
          ) : (
            <>
              <span className="flex flex-col gap-4">
                {headerEl} {valueRow}
              </span>{' '}
              {noteEl}
            </>
          );

          const cardCls = cn(
            'flex h-full w-full flex-col text-left transition-[background-color,border-color,box-shadow] duration-(--dur-fast)',
            isModern
              ? 'gap-0 rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
              : 'gap-[18px] rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-card px-3.5 py-3 shadow-xs',
          );

          return (
            <li key={m.id} className="min-w-0">
              {resolved.note ? (
                <button
                  type="button"
                  aria-expanded={expanded}
                  data-sim={simTarget === `card:${m.id}` ? '' : undefined}
                  onClick={() => {
                    stopDemo();
                    setOpenNotes((prev) =>
                      prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id],
                    );
                  }}
                  className={cn(
                    cardCls,
                    'cursor-pointer',
                    isModern ? 'hover:bg-muted data-sim:bg-muted' : 'hover:bg-muted/50 data-sim:bg-muted/50',
                    focusRing,
                  )}
                >
                  {inner}
                </button>
              ) : (
                <div className={cardCls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 2. overview-card-4
// ============================================================================

export interface OverviewCard4Metric {
  id: string;
  label: string;
  value: string;
  color: string;
  change?: { label: string; tone: 'up' | 'flat' | 'down' };
  trend?: number[];
  byPeriod?: Record<
    string,
    {
      value?: string;
      change?: { label: string; tone: 'up' | 'flat' | 'down' };
      trend?: number[];
    }
  >;
}

export interface OverviewCard4Props {
  metrics: OverviewCard4Metric[];
  periods?: OverviewCard3Period[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: (periodId: string) => Promise<void> | void;
  label?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const OC4_METRICS: OverviewCard4Metric[] = [
  {
    id: 'growth',
    label: 'Average Quarter Growth',
    value: '+2.02%',
    color: '#ef4444',
    change: { label: '+20.1%', tone: 'up' },
    trend: [1.2, 1.4, 1.9, 1.75, 1.6, 1.3, 0.9, 1.1, 1.5, 1.65, 1.8, 2.02],
    byPeriod: {
      '12m': {
        value: '+1.84%',
        change: { label: '+12.4%', tone: 'up' },
        trend: [1.1, 1.2, 1.4, 1.3, 1.45, 1.55, 1.65, 1.5, 1.7, 1.6, 1.75, 1.84],
      },
      '3m': {
        value: '+2.31%',
        change: { label: '+14.3%', tone: 'up' },
        trend: [1.9, 2, 2.12, 2.02, 1.95, 2.08, 2.2, 2.1, 2.18, 2.26, 2.21, 2.31],
      },
      '30d': {
        value: '+0.72%',
        change: { label: '-4.0%', tone: 'down' },
        trend: [0.9, 0.95, 0.86, 0.8, 0.84, 0.88, 0.78, 0.7, 0.65, 0.69, 0.75, 0.72],
      },
    },
  },
  {
    id: 'invested',
    label: 'Total Investment',
    value: '$71,920,430',
    color: '#3b82f6',
    change: { label: '-11.6%', tone: 'down' },
    trend: [32, 40, 49, 58, 62, 56, 50, 44, 53, 61, 66, 71.9],
    byPeriod: {
      '12m': {
        value: '$18,402,000',
        change: { label: '-6.2%', tone: 'down' },
        trend: [21, 20.4, 19.5, 19.9, 20.3, 19.4, 18.8, 19.2, 18.9, 18.5, 18.8, 18.4],
      },
      '3m': {
        value: '$4,110,500',
        change: { label: '-15.0%', tone: 'down' },
        trend: [4.8, 4.65, 4.72, 4.5, 4.58, 4.4, 4.3, 4.36, 4.2, 4.26, 4.15, 4.11],
      },
      '30d': {
        value: '$1,250,000',
        change: { label: '0.0%', tone: 'flat' },
        trend: [1.2, 1.24, 1.31, 1.27, 1.22, 1.28, 1.21, 1.26, 1.3, 1.23, 1.28, 1.25],
      },
    },
  },
];

function StepSparkline({ points }: { points: number[] }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const len = points.length;
  const yOf = (v: number) => (max === min ? 12 : 2 + (1 - (v - min) / (max - min)) * 20);
  const stepW = 100 / len;
  let d = `M0 ${yOf(points[0])}`;
  for (let i = 1; i < len; i++) {
    d += ` H${i * stepW} V${yOf(points[i])}`;
  }
  d += ' H100';
  const gradId = useId();

  return (
    <span
      aria-hidden="true"
      className="relative block h-6 px-1 transition-[clip-path] duration-(--dur-slow) ease-(--ease-out) [clip-path:inset(-4px_-4px_-4px_-4px)] starting:[clip-path:inset(-4px_100%_-4px_-4px)] motion-reduce:transition-none"
    >
      <svg
        viewBox="0 0 100 24"
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--muted-foreground)" stopOpacity={0.35} />
            <stop offset="1" stopColor="var(--foreground)" stopOpacity={0.8} />
          </linearGradient>
        </defs>
        <path
          d={d}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="absolute left-1 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--muted-foreground)_35%,var(--background))]"
        style={{ top: yOf(points[0]) }}
      />
      <span
        className="absolute right-1 size-[5px] translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--foreground)_75%,var(--background))]"
        style={{ top: yOf(points[len - 1]) }}
      />
    </span>
  );
}

export function OverviewCard4({
  metrics,
  periods = [],
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  label = 'Overview',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: OverviewCard4Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const [liveMsg, setLiveMsg] = useState('');
  const playingRef = useRef(false);
  const announce = (msg: string) => {
    if (!playingRef.current) setLiveMsg(msg);
  };
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIdx = Math.max(
    periods.findIndex((p) => p.id === period),
    0,
  );
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabRefs.current[activeIdx];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx, periods.length]);

  const choosePeriod = (id: string) => {
    if (id !== period) {
      setPeriod(id);
      onPeriodChange?.(id);
    }
  };

  const [busy, setBusy] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const refresh = async () => {
    if (busy || !onRefresh) return;
    setBusy(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
        );
    try {
      await onRefresh(period);
      announce('Updated.');
    } catch {
      announce("Couldn't refresh. Try again.");
    } finally {
      anim?.cancel();
      setBusy(false);
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const actionsRef = useRef({ choosePeriod, refresh, metrics, periods });
  useLayoutEffect(() => {
    actionsRef.current = { choosePeriod, refresh, metrics, periods };
  });

  const stopDemo = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    const pulse = async (target: string) => {
      setSimTarget(target);
      await wait(450);
      setSimTarget(null);
    };
    const get = () => actionsRef.current;
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (const p of [...get().periods.slice(1), get().periods[0]]) {
            if (!p) break;
            get().choosePeriod(p.id);
            await wait(1700);
          }
          await pulse('refresh');
          get().refresh();
          await wait(1800);
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setPeriod(defaultPeriod ?? periods[0]?.id ?? '');
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-overview-card-4 @container/oc4 relative flex w-full max-w-[640px] flex-col gap-4 text-left',
        className,
      )}
    >
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {periods.length > 1 ? (
          <div
            role="tablist"
            aria-label="Period"
            onKeyDown={(e) => {
              stopDemo();
              const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              let next = -1;
              if (delta) next = (activeIdx + delta + periods.length) % periods.length;
              else if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = periods.length - 1;
              if (next < 0) return;
              e.preventDefault();
              choosePeriod(periods[next].id);
              tabRefs.current[next]?.focus();
            }}
            className="relative inline-flex max-w-full rounded-lg bg-muted p-[3px]"
          >
            {indicator && (
              <span
                aria-hidden="true"
                className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-3px))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
                style={{ left: indicator.left, width: indicator.width }}
              />
            )}
            {periods.map((p, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={p.name ? `${p.label}, ${p.name}` : undefined}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => {
                    stopDemo();
                    choosePeriod(p.id);
                  }}
                  className={cn(
                    'relative z-10 h-6 cursor-pointer rounded-[max(0px,calc(var(--radius)-3px))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                    selected
                      ? 'text-foreground'
                      : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                    !indicator && selected && 'bg-background shadow-xs',
                    focusRing,
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-2">
          {onRefresh && (
            <button
              type="button"
              aria-label="Refresh"
              data-tip="Refresh"
              aria-busy={busy}
              data-sim={simTarget === 'refresh' ? '' : undefined}
              onClick={() => {
                stopDemo();
                void refresh();
              }}
              className={oc3RefreshBtn}
            >
              <RefreshCw ref={refreshIconRef} {...iconProps} />
            </button>
          )}
        </div>
      </div>

      <ul
        aria-label="Metrics"
        aria-busy={busy}
        className="m-0 grid list-none grid-cols-1 gap-3 p-0 @[480px]/oc4:grid-cols-2"
      >
        {metrics.map((m) => {
          const override = m.byPeriod?.[period];
          const resolved = {
            ...m,
            ...override,
            trend: override?.trend ?? m.trend,
          };

          return (
            <li key={m.id} className="min-w-0">
              <div
                className={cn(
                  'flex h-full w-full flex-col text-left',
                  isModern
                    ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
                    : 'gap-6 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-card px-3.5 py-3 shadow-xs',
                )}
              >
                <span
                  className={cn(
                    'flex min-w-0 items-center gap-2',
                    isModern ? 'px-2.5 pt-1.5 pb-1.5' : 'pb-0',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: m.color }}
                  />
                  <span className="min-w-0 truncate text-[10px] leading-4 font-[440] tracking-wide text-muted-foreground uppercase">
                    {m.label}
                  </span>
                </span>
                <span
                  className={cn(
                    'flex flex-col gap-6',
                    isModern && 'rounded-lg border-[0.5px] border-border bg-background px-3 py-3 shadow-xs',
                    !isModern && '-mt-2',
                  )}
                >
                  <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <span
                      key={`${period}-${resolved.value}`}
                      className="min-w-0 font-mono text-lg leading-5 text-foreground tabular-nums transition-[opacity,filter] duration-(--dur-base) ease-(--ease-out) starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none"
                    >
                      {resolved.value}
                    </span>{' '}
                    {resolved.change && (
                      <span className="flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
                        <span
                          aria-hidden="true"
                          className={cn('size-1.5 rounded-full', oc3ToneDot[resolved.change.tone])}
                        />
                        {resolved.change.label}
                        <span className="sr-only">, {oc3ToneLabel[resolved.change.tone]}</span>
                      </span>
                    )}
                  </span>
                  {resolved.trend && resolved.trend.length > 1 && (
                    <StepSparkline key={`${period}-line`} points={resolved.trend} />
                  )}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 3. overview-card-5
// ============================================================================

export interface OverviewCard5Metric {
  id: string;
  label: string;
  color: string;
  suffix?: string;
  format?: (value: number) => string;
  data: Record<string, { value: number; change: number; series: number[] }>;
}

export interface OverviewCard5Props {
  periods: OverviewCard3Period[];
  metrics: OverviewCard5Metric[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: () => Promise<void> | void;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const formatNum = (n: number) => new Intl.NumberFormat('en-US').format(n);

const OC5_PERIODS: OverviewCard3Period[] = [
  { id: 'all', label: 'All Time', name: 'All time' },
  { id: '12m', label: '12m', name: 'Last 12 months' },
  { id: '3m', label: '3m', name: 'Last 3 months' },
  { id: '30d', label: '30d', name: 'Last 30 days' },
];

const OC5_METRICS: OverviewCard5Metric[] = [
  {
    id: 'return',
    label: 'Portfolio Return',
    color: '#9333ea',
    suffix: 'return',
    format: (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}%`,
    data: {
      all: { value: 38.4, change: 12.6, series: [4.1, 5.5, -1.5, 6.8, 6.3, 6.1, 6.1] },
      '12m': { value: 9.62, change: 20.1, series: [0.8, 0.7, -0.4, 1.3, 1.2, 0.5, 1.2, 0.7, 1.4, 1.4, 0.8] },
      '3m': { value: 2.02, change: -16.9, series: [0.3, -0.2, 0.5, 0.3, -0.2, 0.5, 0.3, -0.1, 0.4, 0.22] },
      '30d': { value: 0.71, change: 4.4, series: [0.1, -0.15, 0.25, 0.15, -0.05, 0.2, 0.12, 0.09] },
    },
  },
  {
    id: 'invested',
    label: 'Total Invested',
    color: '#3b82f6',
    suffix: 'invested',
    format: (v) =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(v),
    data: {
      all: {
        value: 71920430,
        change: 18.2,
        series: [4800000, 6400000, 7600000, 6200000, 5600000, 6900000, 6500000],
      },
      '12m': {
        value: 11104000,
        change: -11.6,
        series: [900000, 900000, 800000, 900000, 900000, 1000000, 900000, 900000, 1000000, 1000000, 900000, 1000000],
      },
      '3m': {
        value: 2650300,
        change: -4.8,
        series: [250000, 250000, 200000, 300000, 300000, 200000, 300000, 200000, 250000, 200000],
      },
      '30d': {
        value: 918450,
        change: 6.3,
        series: [90000, 60000, 130000, 80000, 110000, 140000, 120000, 140000],
      },
    },
  },
];

function oc5Points(series: number[]): Array<[number, number]> {
  const min = Math.min(...series);
  const span = Math.max(...series) - min || 1;
  return series.map((v, i) => [
    (i / Math.max(1, series.length - 1)) * 306,
    2 + (1 - (v - min) / span) * 20,
  ]);
}

function oc5AreaPath(series: number[]): string {
  const pts = oc5Points(series);
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d}L306 32L0 32Z`;
}

function useAnimatedValue(target: number): number {
  const [val, setVal] = useState(target);
  const currentRef = useRef(target);
  useEffect(() => {
    const start = currentRef.current;
    if (prefersReducedMotion() || start === target) {
      setVal(target);
      currentRef.current = target;
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 650);
      const next = start + (target - start) * (1 - Math.pow(1 - p, 3));
      currentRef.current = next;
      setVal(next);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return val;
}

function OverviewCard5Item({
  m,
  period,
  scrub,
  onScrub,
}: {
  m: OverviewCard5Metric;
  period: string;
  scrub: number | null;
  onScrub: (idx: number | null) => void;
}) {
  const uid = useId().replace(/:/g, '');
  const d = m.data[period];
  const format = m.format ?? formatNum;
  const animated = useAnimatedValue(d?.value ?? 0);
  const areaRef = useRef<HTMLDivElement>(null);

  if (!d) return null;
  const up = d.change >= 0;
  const pts = oc5Points(d.series);
  const activePt = scrub != null ? pts[Math.min(scrub, pts.length - 1)] : null;

  return (
    <li className="flex min-w-0 flex-col gap-[18px] rounded-[var(--radius)] border-[0.5px] border-border bg-background px-3.5 pt-3 pb-3 shadow-xs">
      <div className="flex flex-col gap-3">
        <p className="m-0 truncate text-xs leading-4 font-medium text-muted-foreground">
          {m.label}
        </p>
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-[calc(var(--radius)-6px*var(--radius-grow))]"
            style={{ background: m.color }}
          />
          <p className="m-0 flex min-w-0 flex-1 items-baseline gap-1.5 text-sm leading-5">
            <span className="font-mono whitespace-nowrap text-foreground tabular-nums">
              {format(scrub != null ? d.series[Math.min(scrub, d.series.length - 1)] : animated)}
            </span>
            {m.suffix && <span className="truncate text-muted-foreground">{m.suffix}</span>}
          </p>
          <span className="inline-flex h-[17px] shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
            <span
              aria-hidden="true"
              className={cn('size-1.5 rounded-full', up ? 'bg-(--success)' : 'bg-destructive')}
            />
            <span className="sr-only">{up ? 'Up' : 'Down'} </span>
            {up ? '+' : '−'}
            {Math.abs(d.change)}%
          </span>
        </div>
      </div>

      <div
        ref={areaRef}
        aria-hidden="true"
        onPointerMove={(e) => {
          const el = areaRef.current;
          if (el && e.pointerType !== 'touch') {
            onScrub(
              Math.round((e.nativeEvent.offsetX / Math.max(1, el.offsetWidth)) * (d.series.length - 1)),
            );
          }
        }}
        onPointerLeave={() => onScrub(null)}
        className="relative h-8 w-full"
      >
        <svg
          viewBox="0 0 306 32"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <defs>
            <linearGradient id={`${uid}-g`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={m.color} stopOpacity={0.38} />
              <stop offset="1" stopColor={m.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={oc5AreaPath(d.series)}
            fill={`url(#${uid}-g)`}
            className="transition-[d] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
          />
          {activePt && (
            <line
              x1={activePt[0]}
              x2={activePt[0]}
              y1={0}
              y2={32}
              stroke="var(--foreground)"
              strokeOpacity={0.25}
              vectorEffect="non-scaling-stroke"
              strokeWidth={1}
            />
          )}
        </svg>
        {activePt && scrub != null && (
          <span
            className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-background shadow-xs"
            style={{
              left: `${(activePt[0] / 306) * 100}%`,
              top: `${(activePt[1] / 32) * 100}%`,
              background: m.color,
            }}
          />
        )}
      </div>
    </li>
  );
}

export function OverviewCard5({
  periods,
  metrics,
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: OverviewCard5Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const activeIdx = Math.max(
    0,
    periods.findIndex((p) => p.id === period),
  );
  const [liveMsg, setLiveMsg] = useState('');
  const [scrub, setScrub] = useState<{ id: string; i: number } | null>(null);

  const choosePeriod = (id: string, silent = false) => {
    setPeriod(id);
    const p = periods.find((item) => item.id === id);
    if (silent || !p) return;
    onPeriodChange?.(id);
    const summary = metrics.map((m) => {
      const d = m.data[id];
      return d
        ? `${m.label} ${(m.format ?? formatNum)(d.value)}, ${d.change >= 0 ? 'up' : 'down'} ${Math.abs(d.change)}%`
        : '';
    });
    setLiveMsg(`${p.name ?? p.label}. ${summary.filter(Boolean).join('. ')}.`);
  };

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = tabRefs.current[activeIdx];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx, periods.length]);

  const [busy, setBusy] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const refresh = async (silent = false) => {
    if (busy) return;
    setBusy(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity },
        );
    try {
      await Promise.all([
        onRefresh && !silent ? onRefresh() : undefined,
        new Promise((res) => window.setTimeout(res, 900)),
      ]);
    } finally {
      anim?.cancel();
      setBusy(false);
      if (!silent) setLiveMsg('Metrics refreshed.');
    }
  };

  const [playing, setPlaying] = useState(autoplay);
  const [replayKey, setReplayKey] = useState(0);
  const actionsRef = useRef({ choosePeriod, refresh });
  useLayoutEffect(() => {
    actionsRef.current = { choosePeriod, refresh };
  });

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const seq = [...periods.slice(activeIdx + 1), ...periods.slice(0, activeIdx + 1)];
    let t = 1200;
    for (const p of seq) {
      at(t, () => actionsRef.current.choosePeriod(p.id, true));
      t += 1600;
    }
    const firstMetric = metrics[0];
    const len = firstMetric?.data[seq[seq.length - 1]?.id ?? '']?.series.length ?? 0;
    for (let i = 0; i < len; i++) {
      at(t + 160 * i, () => setScrub({ id: firstMetric.id, i }));
    }
    t += 160 * len + 500;
    at(t, () => setScrub(null));
    at(t + 300, () => void actionsRef.current.refresh(true));
    at(t + 2200, () => setReplayKey((k) => k + 1));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [playing, replayKey]);

  const stopDemo = () => {
    if (playing) {
      setPlaying(false);
      setScrub(null);
    }
  };
  const resetPeriod = () => setPeriod(defaultPeriod ?? periods[0]?.id ?? '');

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => {
        setPlaying(true);
        setReplayKey((k) => k + 1);
      },
      pause: stopDemo,
      replay: () => {
        resetPeriod();
        setPlaying(true);
        setReplayKey((k) => k + 1);
      },
      reset: () => {
        setPlaying(false);
        setScrub(null);
        resetPeriod();
      },
    },
  );

  const activePeriod = periods[activeIdx];
  const list = (
    <ul
      aria-label="Metrics"
      aria-busy={busy}
      className={cn(
        'm-0 grid list-none grid-cols-1 p-0 @[560px]/oc5:grid-cols-2',
        isModern ? 'gap-1' : 'gap-3',
      )}
    >
      {metrics.map((m) => (
        <OverviewCard5Item
          key={m.id}
          m={m}
          period={activePeriod?.id ?? ''}
          scrub={scrub?.id === m.id ? scrub.i : null}
          onScrub={(i) => {
            stopDemo();
            setScrub(i == null ? null : { id: m.id, i });
          }}
        />
      ))}
    </ul>
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-overview-card-5 @container/oc5 relative flex w-full max-w-[680px] flex-col gap-4 text-left',
        className,
      )}
    >
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>

      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Period"
          onKeyDown={(e) => {
            const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? periods.length - 1
                  : delta
                    ? (activeIdx + delta + periods.length) % periods.length
                    : -1;
            if (next < 0) return;
            e.preventDefault();
            stopDemo();
            choosePeriod(periods[next].id);
            tabRefs.current[next]?.focus();
          }}
          className="relative inline-flex max-w-full rounded-[var(--radius)] bg-muted p-[3px]"
        >
          {indicator && (
            <span
              aria-hidden="true"
              className="absolute top-[3px] bottom-[3px] rounded-[calc(var(--radius)-2px*var(--radius-grow))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
              style={{ left: indicator.left, width: indicator.width }}
            />
          )}
          {periods.map((p, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={p.name ? `${p.label}, ${p.name}` : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  stopDemo();
                  choosePeriod(p.id);
                }}
                className={cn(
                  'relative z-10 h-6 cursor-pointer rounded-[calc(var(--radius)-2px*var(--radius-grow))] px-2 text-xs leading-4 whitespace-nowrap transition-colors duration-(--dur-fast)',
                  selected
                    ? 'text-foreground'
                    : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                  focusRing,
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Refresh metrics"
          data-tip="Refresh"
          aria-busy={busy}
          onClick={() => {
            stopDemo();
            void refresh();
          }}
          className={cn(
            'inline-flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
            focusRing,
          )}
        >
          <RefreshCw ref={refreshIconRef} {...iconProps} aria-hidden="true" />
        </button>
      </div>

      {isModern ? (
        <div className="rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs">
          {list}
        </div>
      ) : (
        list
      )}
      {tip.node}
    </div>
  );
}

// ============================================================================
// 4. overview-item-1
// ============================================================================

export interface OverviewItem1Period {
  id: string;
  label: string;
  name?: string;
  value: number;
  change: number;
  note: string;
  series: number[];
}

export interface OverviewItem1Props {
  label: string;
  color?: string;
  periods: OverviewItem1Period[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: () => Promise<void> | void;
  actions?: Array<{ label: string; onSelect: () => void }>;
  format?: (value: number) => string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const OI1_PERIODS: OverviewItem1Period[] = [
  {
    id: 'all',
    label: 'All Time',
    name: 'All time',
    value: 71920430,
    change: 18.2,
    note: 'Every contribution since the fund opened in 2019. Up 18% on a year ago, with most new money coming from two pension clients.',
    series: [4.8, 6.4, 7.6, 6.2, 5.6, 6.9, 6.5],
  },
  {
    id: '12m',
    label: '12m',
    name: 'Last 12 months',
    value: 11104000,
    change: -11.6,
    note: 'Less new money than the year before ($12.6M): one large client paused monthly deposits in the spring.',
    series: [0.9, 0.9, 0.8, 0.9, 0.9, 1, 0.9, 0.9, 1, 1, 0.9, 1],
  },
  {
    id: '3m',
    label: '3m',
    name: 'Last 3 months',
    value: 2650300,
    change: -4.8,
    note: 'A quieter quarter: deposits slowed through the holidays, and two accounts moved funds out at year end.',
    series: [0.25, 0.25, 0.2, 0.3, 0.3, 0.2, 0.3, 0.2, 0.25, 0.2],
  },
  {
    id: '30d',
    label: '30d',
    name: 'Last 30 days',
    value: 918450,
    change: 6.3,
    note: 'Picking up again: January rebalancing brought $310K from existing clients in the first week.',
    series: [0.09, 0.06, 0.13, 0.08, 0.11, 0.14, 0.12, 0.14],
  },
];

const defaultCurrency = (v: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(v);

function oi1AreaPath(series: number[]): string {
  const min = Math.min(...series);
  const span = Math.max(...series) - min || 1;
  const pts = series.map((v, i) => [
    (i / Math.max(1, series.length - 1)) * 254,
    2 + (1 - (v - min) / span) * 18,
  ]);
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d}L254 32L0 32Z`;
}

export function OverviewItem1({
  label,
  color = '#3b82f6',
  periods,
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  actions = [],
  format = defaultCurrency,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: OverviewItem1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId().replace(/:/g, '');
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const activeIdx = Math.max(
    0,
    periods.findIndex((p) => p.id === period),
  );
  const active = periods[activeIdx];
  const [liveMsg, setLiveMsg] = useState('');
  const displayValue = useAnimatedValue(active?.value ?? 0);

  const choosePeriod = (id: string, silent = false) => {
    setPeriod(id);
    const p = periods.find((item) => item.id === id);
    if (!silent && p) {
      onPeriodChange?.(id);
      setLiveMsg(
        `${p.name ?? p.label}: ${format(p.value)}, ${p.change >= 0 ? 'up' : 'down'} ${Math.abs(p.change)}%.`,
      );
    }
  };

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = tabRefs.current[activeIdx];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx, periods.length]);

  const [busy, setBusy] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const refresh = async (silent = false) => {
    if (busy) return;
    setBusy(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity },
        );
    try {
      await Promise.all([
        onRefresh && !silent ? onRefresh() : undefined,
        new Promise((res) => window.setTimeout(res, 900)),
      ]);
    } finally {
      anim?.cancel();
      setBusy(false);
      if (!silent) setLiveMsg(`${label} refreshed.`);
    }
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const closeMenu = (focusTrigger = true) => {
    setMenuOpen(false);
    if (focusTrigger) moreBtnRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !moreBtnRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [menuOpen]);

  const copyValue = async () => {
    if (!active) return;
    const text = format(active.value);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    setLiveMsg(`${text} copied.`);
    window.setTimeout(() => setCopied(false), 1600);
    closeMenu();
  };

  const [playing, setPlaying] = useState(autoplay);
  const [replayKey, setReplayKey] = useState(0);
  const actionsRef = useRef({ choosePeriod, refresh });
  useLayoutEffect(() => {
    actionsRef.current = { choosePeriod, refresh };
  });

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    const seq = [...periods.slice(activeIdx + 1), ...periods.slice(0, activeIdx + 1)];
    seq.forEach((p, idx) =>
      timers.push(window.setTimeout(() => actionsRef.current.choosePeriod(p.id, true), 1300 + 1700 * idx)),
    );
    const endAt = 1300 + 1700 * seq.length;
    timers.push(window.setTimeout(() => void actionsRef.current.refresh(true), endAt));
    timers.push(window.setTimeout(() => setReplayKey((k) => k + 1), endAt + 1800));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [playing, replayKey]);

  const stopDemo = () => playing && setPlaying(false);
  const resetPeriod = () => setPeriod(defaultPeriod ?? periods[0]?.id ?? '');

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => {
        setPlaying(true);
        setReplayKey((k) => k + 1);
      },
      pause: stopDemo,
      replay: () => {
        resetPeriod();
        setPlaying(true);
        setReplayKey((k) => k + 1);
      },
      reset: () => {
        setPlaying(false);
        resetPeriod();
      },
    },
  );

  if (!active) return null;
  const up = active.change >= 0;
  const cardSurface = 'rounded-[var(--radius)] border-[0.5px] border-border bg-background shadow-xs';
  const iconBtnCls = cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted',
    focusRing,
  );

  const cards = (
    <>
      <div className={cn(cardSurface, 'flex flex-col gap-[18px] p-3')}>
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-4 px-0.5">
            <p className="m-0 flex items-center gap-2 text-[10px] leading-4 font-medium text-muted-foreground">
              <span aria-hidden="true" className="size-2.5 shrink-0" style={{ background: color }} />
              <span className="truncate">{label}</span>
            </p>
            <p className="m-0 font-mono text-lg leading-5 text-foreground tabular-nums">
              {format(Math.round(displayValue))}
            </p>
          </div>

          <div className="relative">
            <button
              ref={moreBtnRef}
              type="button"
              aria-label={`More for ${label}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? `${uid}-menu` : undefined}
              data-tip="More"
              onClick={() => {
                stopDemo();
                if (menuOpen) {
                  closeMenu();
                } else {
                  setMenuOpen(true);
                  requestAnimationFrame(() =>
                    menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus(),
                  );
                }
              }}
              className={cn(
                iconBtnCls,
                'size-6 rounded-[calc(var(--radius)-4px*var(--radius-grow))] [&_svg]:size-3.5',
              )}
            >
              {copied ? (
                <Check {...iconProps} aria-hidden="true" />
              ) : (
                <Ellipsis {...iconProps} aria-hidden="true" />
              )}
            </button>

            {menuOpen && (
              <div
                ref={menuRef}
                id={`${uid}-menu`}
                role="menu"
                aria-label={`${label} actions`}
                onKeyDown={(e) => {
                  const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
                  const cur = items.indexOf(document.activeElement as HTMLElement);
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    items[(cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    closeMenu();
                  } else if (e.key === 'Tab') {
                    closeMenu(false);
                  }
                }}
                className="absolute top-full right-0 z-30 mt-1.5 flex w-44 flex-col gap-0.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void copyValue()}
                  className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm leading-5 text-foreground outline-none hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)] [&_svg]:size-4"
                >
                  <Copy {...iconProps} aria-hidden="true" className="text-muted-foreground" />
                  Copy value
                </button>
                {actions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeMenu();
                      act.onSelect();
                    }}
                    className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm leading-5 text-foreground outline-none hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]"
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <p
          key={active.id}
          className="m-0 px-0.5 text-xs leading-5 text-pretty text-muted-foreground transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
        >
          {active.note}
        </p>
      </div>

      <div className={cn(cardSurface, 'flex items-center gap-5 p-3.5')}>
        <svg
          aria-hidden="true"
          viewBox="0 0 254 32"
          preserveAspectRatio="none"
          className="h-8 min-w-0 flex-1 overflow-visible"
        >
          <defs>
            <linearGradient id={`${uid}-g`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.38} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={oi1AreaPath(active.series)}
            fill={`url(#${uid}-g)`}
            className="transition-[d] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
          />
        </svg>

        <span className="inline-flex h-[17px] shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
          <span
            aria-hidden="true"
            className={cn('size-1.5 rounded-full', up ? 'bg-(--success)' : 'bg-destructive')}
          />
          <span className="sr-only">{up ? 'Up' : 'Down'} </span>
          {up ? '+' : '−'}
          {Math.abs(active.change)}%
        </span>
      </div>
    </>
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-overview-item-1 relative flex w-full max-w-[360px] flex-col gap-2.5 text-left', className)}
    >
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>

      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Period"
          onKeyDown={(e) => {
            const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? periods.length - 1
                  : delta
                    ? (activeIdx + delta + periods.length) % periods.length
                    : -1;
            if (next < 0) return;
            e.preventDefault();
            stopDemo();
            choosePeriod(periods[next].id);
            tabRefs.current[next]?.focus();
          }}
          className="relative inline-flex max-w-full rounded-[var(--radius)] bg-muted p-[3px]"
        >
          {indicator && (
            <span
              aria-hidden="true"
              className="absolute top-[3px] bottom-[3px] rounded-[calc(var(--radius)-2px*var(--radius-grow))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
              style={{ left: indicator.left, width: indicator.width }}
            />
          )}
          {periods.map((p, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={p.name ? `${p.label}, ${p.name}` : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  stopDemo();
                  choosePeriod(p.id);
                }}
                className={cn(
                  'relative z-10 h-6 cursor-pointer rounded-[calc(var(--radius)-2px*var(--radius-grow))] px-2 text-xs leading-4 whitespace-nowrap transition-colors duration-(--dur-fast)',
                  selected
                    ? 'text-foreground'
                    : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                  focusRing,
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={`Refresh ${label}`}
          data-tip="Refresh"
          aria-busy={busy}
          onClick={() => {
            stopDemo();
            void refresh();
          }}
          className={cn(iconBtnCls, 'size-[30px] rounded-control [&_svg]:size-3.5')}
        >
          <RefreshCw ref={refreshIconRef} {...iconProps} aria-hidden="true" />
        </button>
      </div>

      {isModern ? (
        <div
          className="flex flex-col gap-1 rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs"
          aria-busy={busy}
        >
          {cards}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5" aria-busy={busy}>
          {cards}
        </div>
      )}
      {tip.node}
    </div>
  );
}

// ============================================================================
// Shared Card Brand SVGs (payment-cards & payment-stack-small)
// ============================================================================

type CardBrand = 'visa' | 'amex' | 'mastercard' | 'jcb' | 'other';

const CARD_BRANDS: Record<Exclude<CardBrand, 'other'>, { bg: string; label: string; svg: string }> = {
  visa: {
    bg: '#ffffff',
    label: 'Visa',
    svg: '<g transform="matrix(1 0 0 1 9 12)"><path fill="#172b85" d="M7.941 10.116L5.192 10.116L3.131 2.206C3.033 1.843 2.825 1.521 2.52 1.369C1.757 0.988 0.917 0.685 0 0.532L0 0.228L4.428 0.228C5.039 0.228 5.498 0.685 5.574 1.216L6.644 6.922L9.391 0.228L12.064 0.228L7.941 10.116ZM13.592 10.116L10.996 10.116L13.133 0.228L15.73 0.228L13.592 10.116ZM19.088 2.967C19.165 2.435 19.623 2.13 20.158 2.13C20.998 2.054 21.914 2.207 22.678 2.586L23.136 0.457C22.372 0.153 21.532 0 20.769 0C18.249 0 16.416 1.37 16.416 3.271C16.416 4.717 17.715 5.476 18.631 5.933C19.623 6.389 20.005 6.694 19.929 7.15C19.929 7.834 19.165 8.139 18.402 8.139C17.486 8.139 16.569 7.911 15.73 7.53L15.271 9.66C16.188 10.04 17.18 10.193 18.097 10.193C20.922 10.268 22.678 8.899 22.678 6.846C22.678 4.259 19.088 4.108 19.088 2.967L19.088 2.967ZM31.764 10.116L29.702 0.228L27.488 0.228C27.03 0.228 26.571 0.532 26.418 0.988L22.601 10.116L25.274 10.116L25.807 8.671L29.091 8.671L29.397 10.116L31.764 10.116ZM27.87 2.891L28.633 6.618L26.495 6.618L27.87 2.891Z"/></g>',
  },
  amex: {
    bg: '#1f72cd',
    label: 'American Express',
    svg: '<g transform="matrix(1 0 0 1 7 12.5)"><path fill="#ffffff" d="M4.124 0L0 9.449L4.937 9.449L5.549 7.943L6.948 7.943L7.56 9.449L12.995 9.449L12.995 8.299L13.479 9.449L16.29 9.449L16.775 8.275L16.775 9.449L28.077 9.449L29.451 7.982L30.738 9.449L36.543 9.461L32.406 4.751L36.543 0L30.828 0L29.49 1.44L28.244 0L15.949 0L14.893 2.439L13.812 0L8.885 0L8.885 1.111L8.337 0L4.124 0ZM21.002 1.342L27.492 1.342L29.477 3.562L31.527 1.342L33.512 1.342L30.496 4.749L33.512 8.118L31.437 8.118L29.451 5.872L27.392 8.118L21.002 8.118L21.002 1.342ZM22.605 3.983L22.605 2.746L22.605 2.744L26.655 2.744L28.422 4.724L26.576 6.714L22.605 6.714L22.605 5.363L26.146 5.363L26.146 3.983L22.605 3.983ZM5.08 1.342L7.486 1.342L10.222 7.749L10.222 1.342L12.858 1.342L14.971 5.936L16.918 1.342L19.542 1.342L19.542 8.122L17.945 8.122L17.932 2.809L15.605 8.122L14.178 8.122L11.837 2.809L11.837 8.122L8.554 8.122L7.931 6.602L4.568 6.602L3.947 8.121L2.187 8.121L5.08 1.342ZM5.142 5.197L6.25 2.489L7.357 5.197L5.142 5.197Z"/></g>',
  },
  mastercard: {
    bg: '#ffffff',
    label: 'Mastercard',
    svg: '<g transform="matrix(1 0 0 1 10 8)"><g transform="matrix(1 0 0 1 0 0)"><path fill="#ed0006" d="M20.323 0C25.209 0 29.171 4.03 29.171 9.001C29.171 13.972 25.209 18.002 20.323 18.002C18.133 18.002 16.13 17.19 14.585 15.849C13.04 17.19 11.037 18.002 8.847 18.002C3.961 18.002 0 13.972 0 9.001C0 4.03 3.961 0 8.847 0C11.037 0 13.04 0.812 14.585 2.153C16.13 0.812 18.133 0 20.323 0Z"/></g><g transform="matrix(1 0 0 1 14.585 0)"><path fill="#f9a000" d="M5.738 0C10.624 0 14.585 4.03 14.585 9.001C14.585 13.972 10.624 18.002 5.738 18.002C3.548 18.002 1.545 17.189 0 15.848C1.901 14.197 3.108 11.743 3.108 9.001C3.108 6.258 1.901 3.804 0 2.153C1.545 0.812 3.548 0 5.738 0Z"/></g><g transform="matrix(1 0 0 1 11.477 2.154)"><path fill="#ff5e00" d="M3.108 0C5.01 1.651 6.217 4.105 6.217 6.848C6.217 9.59 5.009 12.043 3.108 13.694C1.207 12.043 0 9.59 0 6.848C0 4.105 1.207 1.651 3.108 0Z"/></g></g>',
  },
  jcb: {
    bg: '#ffffff',
    label: 'JCB',
    svg: '<defs><linearGradient id="rui-pc-jcb-0" gradientUnits="userSpaceOnUse" x1="-0.05" y1="8.86" x2="7.52" y2="8.86"><stop offset="0.000" stop-color="#58b03a"/><stop offset="1.000" stop-color="#55b330"/></linearGradient><linearGradient id="rui-pc-jcb-1" gradientUnits="userSpaceOnUse" x1="-0.13" y1="9.43" x2="7.48" y2="9.43"><stop offset="0.000" stop-color="#0f6eb6"/><stop offset="1.000" stop-color="#006dba"/></linearGradient><linearGradient id="rui-pc-jcb-2" gradientUnits="userSpaceOnUse" x1="-0.00" y1="9.04" x2="7.57" y2="9.04"><stop offset="0.000" stop-color="#de0d3d"/><stop offset="1.000" stop-color="#e30138"/></linearGradient></defs><g transform="matrix(1 0 0 1 13 7.499)"><g transform="matrix(1 0 0 1 17.009 0)"><path fill="url(#rui-pc-jcb-0)" d="M1.502 9.632C2.168 9.646 2.838 9.602 3.502 9.655C4.173 9.781 4.335 10.804 3.738 11.139C3.331 11.359 2.847 11.221 2.406 11.26L1.502 11.26L1.502 9.632L1.502 9.632ZM3.887 7.789C4.035 8.315 3.531 8.786 3.028 8.714L1.502 8.714C1.513 8.219 1.482 7.681 1.518 7.212C2.129 7.229 2.746 7.176 3.354 7.239C3.615 7.305 3.833 7.521 3.887 7.789L3.887 7.789ZM7.558 0C7.587 1.003 7.562 2.059 7.57 3.083C7.569 7.244 7.574 11.405 7.567 15.566C7.54 17.125 6.166 18.48 4.626 18.511C3.085 18.518 1.544 18.512 0.002 18.514L0.002 12.224C1.682 12.215 3.362 12.241 5.041 12.21C5.82 12.161 6.673 11.644 6.709 10.782C6.801 9.917 5.989 9.318 5.219 9.223C4.923 9.216 4.931 9.136 5.219 9.102C5.954 8.942 6.531 8.177 6.314 7.411C6.13 6.605 5.245 6.294 4.508 6.295C3.006 6.285 1.504 6.294 0.002 6.291C0.012 5.116 -0.018 3.941 0.019 2.767C0.138 1.236 1.546 -0.027 3.064 0C4.563 0 6.06 0 7.558 0L7.558 0Z"/></g><g transform="matrix(1 0 0 1 0 0)"><path fill="url(#rui-pc-jcb-1)" d="M0.04 2.926C0.078 1.369 1.458 0.025 2.996 0.002C4.532 -0.002 6.068 0.002 7.603 0C7.599 5.21 7.611 10.419 7.597 15.628C7.538 17.166 6.173 18.485 4.652 18.512C3.113 18.518 1.574 18.513 0.036 18.514L0.036 12.012C1.53 12.367 3.098 12.518 4.622 12.282C5.533 12.135 6.531 11.685 6.839 10.734C7.066 9.921 6.938 9.065 6.972 8.23L6.972 6.291L4.334 6.291C4.322 7.573 4.358 8.858 4.315 10.138C4.243 10.926 3.468 11.426 2.73 11.399C1.815 11.409 0 10.732 0 10.732C-0.004 8.329 0.027 5.321 0.04 2.926L0.04 2.926Z"/></g><g transform="matrix(1 0 0 1 8.515 0)"><path fill="url(#rui-pc-jcb-2)" d="M0.072 7.073C-0.067 7.103 0.044 6.597 0.009 6.406C0.018 5.193 -0.011 3.98 0.025 2.768C0.143 1.231 1.563 -0.035 3.087 0.001L7.576 0.001C7.572 5.21 7.585 10.42 7.57 15.629C7.511 17.167 6.146 18.485 4.625 18.512C3.086 18.518 1.547 18.513 0.009 18.515L0.009 11.39C1.059 12.257 2.488 12.392 3.797 12.395C4.784 12.394 5.765 12.241 6.723 12.012L6.723 10.707C5.643 11.249 4.374 11.593 3.176 11.282C2.341 11.072 1.735 10.261 1.748 9.394C1.651 8.492 2.177 7.54 3.058 7.272C4.151 6.928 5.343 7.191 6.369 7.639C6.588 7.755 6.811 7.898 6.723 7.529L6.723 6.503C5.009 6.093 3.184 5.942 1.462 6.388C0.963 6.53 0.477 6.744 0.072 7.073L0.072 7.073Z"/></g></g>',
  },
};

// ============================================================================
// 5. payment-cards
// ============================================================================

export interface PaymentCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
}

export interface PaymentCardsProps {
  defaultCards: PaymentCard[];
  defaultPrimaryId?: string;
  onChange?: (cards: PaymentCard[], primaryId: string | null) => void;
  onAdd?: () => void;
  title?: string;
  description?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const PC_DEFAULT_CARDS: PaymentCard[] = [
  { id: 'visa-1083', brand: 'visa', last4: '1083', expiry: '02/2029' },
  { id: 'amex-9028', brand: 'amex', last4: '9028', expiry: '04/2029' },
  { id: 'mc-6244', brand: 'mastercard', last4: '6244', expiry: '04/2029' },
  { id: 'jcb-1233', brand: 'jcb', last4: '1233', expiry: '04/2029' },
];

const PC_ADD_POOL: Array<Omit<PaymentCard, 'id'>> = [
  { brand: 'visa', last4: '4242', expiry: '08/2030' },
  { brand: 'mastercard', last4: '5100', expiry: '11/2031' },
  { brand: 'amex', last4: '0005', expiry: '01/2030' },
];

const pcBtnCls = cn(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control border-[0.5px] border-border bg-background text-sm leading-5 whitespace-nowrap text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-4',
  focusRing,
);

const pcBrandLabel = (c: PaymentCard) =>
  c.brand === 'other' ? 'Card' : CARD_BRANDS[c.brand].label;
const pcCardDesc = (c: PaymentCard) => `${pcBrandLabel(c)} ending ${c.last4}`;

function PaymentCardBadge({ card, uid }: { card: PaymentCard; uid: string }) {
  const brand = card.brand === 'other' ? null : CARD_BRANDS[card.brand];
  return (
    <span
      role="img"
      aria-label={pcBrandLabel(card)}
      className="relative flex h-[34px] w-[50px] shrink-0 items-center justify-center overflow-hidden rounded-control border-[0.5px] border-border shadow-xs [&_svg]:size-5"
      style={{ background: brand?.bg ?? 'var(--background)' }}
    >
      {brand ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 50 34"
          className="absolute inset-0 !size-full"
          dangerouslySetInnerHTML={{ __html: brand.svg.replaceAll('rui-pc-', `${uid}-`) }}
        />
      ) : (
        <CreditCard {...iconProps} aria-hidden="true" className="text-muted-foreground" />
      )}
    </span>
  );
}

export function PaymentCards({
  defaultCards,
  defaultPrimaryId,
  onChange,
  onAdd,
  title = 'Payment methods',
  description = 'Invoiced annually via bank transfer.',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: PaymentCardsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId().replace(/:/g, '');
  const initialPrimary = defaultPrimaryId ?? defaultCards[0]?.id ?? null;
  const sortPrimaryFirst = (list: PaymentCard[], primaryId: string | null) => [
    ...list.filter((c) => c.id === primaryId),
    ...list.filter((c) => c.id !== primaryId),
  ];

  const [cards, setCards] = useState<PaymentCard[]>(() =>
    sortPrimaryFirst(defaultCards, initialPrimary),
  );
  const [primaryId, setPrimaryId] = useState<string | null>(initialPrimary);
  const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null);
  const [liveMsg, setLiveMsg] = useState('');
  const addCounter = useRef(0);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const prevTops = useRef(new Map<string, number>());

  const snapshotTops = () => {
    prevTops.current = new Map([...rowRefs.current].map(([id, el]) => [id, el.offsetTop]));
  };

  useLayoutEffect(() => {
    if (!prevTops.current.size || prefersReducedMotion()) {
      prevTops.current.clear();
      return;
    }
    for (const [id, el] of rowRefs.current) {
      const oldTop = prevTops.current.get(id);
      if (oldTop != null && oldTop !== el.offsetTop) {
        el.animate(
          [{ transform: `translateY(${oldTop - el.offsetTop}px)` }, { transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
      }
    }
    prevTops.current.clear();
  }, [cards]);

  const commit = (nextCards: PaymentCard[], nextPrimary: string | null) => {
    snapshotTops();
    setCards(nextCards);
    setPrimaryId(nextPrimary);
    onChange?.(nextCards, nextPrimary);
  };

  const focusKeyRef = useRef<string | null>(null);
  const makePrimary = (id: string, silent = false) => {
    const found = cards.find((c) => c.id === id);
    if (!found) return;
    if (!silent) focusKeyRef.current = `remove-${id}`;
    commit(sortPrimaryFirst(cards, id), id);
    if (!silent) setLiveMsg(`${pcCardDesc(found)} is now your primary card.`);
  };

  const removeTimerRef = useRef(0);
  const primaryRef = useRef(primaryId);
  const cardsRef = useRef(cards);
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    primaryRef.current = primaryId;
    cardsRef.current = cards;
    onChangeRef.current = onChange;
  });

  const addBtnRef = useRef<HTMLButtonElement>(null);

  const finalizeRemove = (id: string, silent = false) => {
    window.clearTimeout(removeTimerRef.current);
    const el = rowRefs.current.get(id);
    const hadFocus = !!el?.contains(document.activeElement);
    const finish = () => {
      setPendingRemoveId((cur) => (cur === id ? null : cur));
      const next = cardsRef.current.filter((c) => c.id !== id);
      const nextPrimary = primaryRef.current === id ? (next[0]?.id ?? null) : primaryRef.current;
      setCards(next);
      if (nextPrimary !== primaryRef.current) {
        setPrimaryId(nextPrimary);
        if (!silent && next[0]) setLiveMsg(`${pcCardDesc(next[0])} is now your primary card.`);
      }
      onChangeRef.current?.(next, nextPrimary);
      if (hadFocus) requestAnimationFrame(() => addBtnRef.current?.focus({ preventScroll: true }));
    };
    if (!el || prefersReducedMotion()) {
      finish();
      return;
    }
    el.style.overflow = 'hidden';
    el.animate(
      [
        { height: `${el.offsetHeight}px`, opacity: 1 },
        { height: '0px', opacity: 0 },
      ],
      { duration: 220, easing: 'ease-in' },
    ).onfinish = finish;
  };

  const startRemove = (id: string, silent = false) => {
    const found = cards.find((c) => c.id === id);
    if (!found) return;
    if (pendingRemoveId && pendingRemoveId !== id) finalizeRemove(pendingRemoveId, true);
    setPendingRemoveId(id);
    if (!silent) {
      focusKeyRef.current = `undo-${id}`;
      setLiveMsg(`${pcCardDesc(found)} removed. Undo is available for a few seconds.`);
    }
    window.clearTimeout(removeTimerRef.current);
    if (!silent) {
      removeTimerRef.current = window.setTimeout(() => finalizeRemove(id), 5000);
    }
  };

  const undoRemove = (silent = false) => {
    if (!pendingRemoveId) return;
    window.clearTimeout(removeTimerRef.current);
    const found = cards.find((c) => c.id === pendingRemoveId);
    if (!silent) focusKeyRef.current = `remove-${pendingRemoveId}`;
    setPendingRemoveId(null);
    if (!silent && found) setLiveMsg(`${pcCardDesc(found)} restored.`);
  };

  useEffect(() => () => window.clearTimeout(removeTimerRef.current), []);

  useLayoutEffect(() => {
    const key = focusKeyRef.current;
    if (key) {
      focusKeyRef.current = null;
      rootRef.current?.querySelector<HTMLElement>(`[data-focus-key="${key}"]`)?.focus({
        preventScroll: true,
      });
    }
  });

  const [playing, setPlaying] = useState(autoplay);
  const [replayKey, setReplayKey] = useState(0);
  const demoOpsRef = useRef({ makePrimary, remove: startRemove, undo: undoRemove });
  useLayoutEffect(() => {
    demoOpsRef.current = { makePrimary, remove: startRemove, undo: undoRemove };
  });

  const resetDemo = () => {
    window.clearTimeout(removeTimerRef.current);
    snapshotTops();
    setPendingRemoveId(null);
    setCards(sortPrimaryFirst(defaultCards, initialPrimary));
    setPrimaryId(initialPrimary);
  };

  useEffect(() => {
    if (!playing) return;
    const timers = [
      window.setTimeout(() => demoOpsRef.current.makePrimary(defaultCards[2]?.id ?? '', true), 1500),
      window.setTimeout(() => demoOpsRef.current.remove(defaultCards[1]?.id ?? '', true), 4000),
      window.setTimeout(() => demoOpsRef.current.undo(true), 6200),
      window.setTimeout(() => resetDemo(), 8800),
      window.setTimeout(() => setReplayKey((k) => k + 1), 10400),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [playing, replayKey]);

  const stopDemo = () => {
    if (playing) {
      setPlaying(false);
      if (pendingRemoveId) {
        removeTimerRef.current = window.setTimeout(() => finalizeRemove(pendingRemoveId), 5000);
      }
    }
  };

  const replayDemo = () => {
    resetDemo();
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: replayDemo,
      pause: stopDemo,
      replay: replayDemo,
      reset: () => {
        setPlaying(false);
        resetDemo();
      },
    },
  );

  const visibleCount = cards.filter((c) => c.id !== pendingRemoveId).length;

  const header = (
    <div
      className={cn(
        'flex items-center gap-4',
        isModern ? 'px-3.5 pt-3.5 pb-4' : 'border-b-[0.5px] border-border px-4 py-5',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-0.5">
        <p className="m-0 text-sm leading-5 font-medium text-foreground">{title}</p>
        {description && <p className="m-0 text-xs leading-5 text-muted-foreground">{description}</p>}
      </div>
      <button
        ref={addBtnRef}
        type="button"
        onClick={() => {
          stopDemo();
          if (onAdd) {
            onAdd();
            return;
          }
          const tpl = PC_ADD_POOL[addCounter.current % PC_ADD_POOL.length];
          const nextCard: PaymentCard = { ...tpl, id: `added-${++addCounter.current}` };
          commit([...cards, nextCard], primaryId ?? nextCard.id);
          setLiveMsg(`${pcCardDesc(nextCard)} added.`);
        }}
        className={cn(pcBtnCls, 'h-8 pr-2.5 pl-2')}
      >
        <Plus {...iconProps} aria-hidden="true" />
        Add Card
      </button>
    </div>
  );

  const body = (
    <>
      <p
        id={`${uid}-count`}
        className="m-0 border-b-[0.5px] border-border px-[18px] py-2.5 text-xs leading-5 font-medium text-muted-foreground"
      >
        Existing Cards ({visibleCount})
      </p>
      {cards.length === 0 ? (
        <p className="m-0 px-4 py-6 text-sm leading-5 text-muted-foreground">
          No cards yet. Add one to pay by card.
        </p>
      ) : (
        <ul aria-labelledby={`${uid}-count`} className="m-0 list-none p-0">
          {cards.map((card, idx) => {
            const isPrimary = card.id === primaryId;
            const isPending = card.id === pendingRemoveId;
            return (
              <li
                key={card.id}
                ref={(el) => {
                  if (el) rowRefs.current.set(card.id, el);
                  else rowRefs.current.delete(card.id);
                }}
                className={cn(
                  'relative bg-background transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none',
                  idx < cards.length - 1 && 'border-b-[0.5px] border-border',
                )}
              >
                {isPending ? (
                  <div className="flex min-h-[74px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-5">
                    <p className="m-0 min-w-0 flex-1 text-sm leading-5 text-muted-foreground">
                      {pcCardDesc(card)} removed.
                    </p>
                    <button
                      type="button"
                      data-focus-key={`undo-${card.id}`}
                      onClick={() => {
                        stopDemo();
                        undoRemove();
                      }}
                      className={cn(pcBtnCls, 'h-7 px-2.5')}
                    >
                      Undo
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-5">
                    <PaymentCardBadge card={card} uid={uid} />
                    <p className="m-0 flex min-w-[7rem] flex-1 flex-wrap items-baseline gap-x-2 text-sm leading-5">
                      <span className="font-medium whitespace-nowrap text-foreground">
                        Ending *{card.last4}
                      </span>
                      <span className="whitespace-nowrap text-muted-foreground">
                        <span className="sr-only">Expires </span>
                        {card.expiry}
                      </span>
                    </p>
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                      {isPrimary ? (
                        <span className="inline-flex h-[17px] items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs starting:opacity-0 starting:scale-95 transition-[opacity,scale] duration-(--dur-base) motion-reduce:transition-none">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-(--success)" />
                          Primary
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-focus-key={`primary-${card.id}`}
                          aria-label={`Make Primary, ${pcCardDesc(card)}`}
                          onClick={() => {
                            stopDemo();
                            makePrimary(card.id);
                          }}
                          className={cn(pcBtnCls, 'h-7 px-2.5')}
                        >
                          Make Primary
                        </button>
                      )}
                      <button
                        type="button"
                        data-focus-key={`remove-${card.id}`}
                        aria-label={`Remove ${pcCardDesc(card)}`}
                        data-tip="Remove"
                        onClick={() => {
                          stopDemo();
                          startRemove(card.id);
                        }}
                        className={cn(pcBtnCls, 'size-7 text-foreground hover:text-destructive')}
                      >
                        <Trash2 {...iconProps} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={title}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-payment-cards relative w-full max-w-[568px] text-left',
        isModern
          ? 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'overflow-hidden rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-lg',
        className,
      )}
    >
      {header}
      {isModern ? (
        <div className="overflow-hidden rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs">
          {body}
        </div>
      ) : (
        body
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 6. payment-stack-small
// ============================================================================

export interface StackCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expires?: string;
  primary?: boolean;
}

export interface PaymentStackSmallProps {
  cards: StackCard[];
  max?: number;
  label?: string;
  onSelect?: (card: StackCard) => void;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const PSS_CARDS: StackCard[] = [
  { id: 'pm_amex', brand: 'amex', last4: '1005', expires: '03/27' },
  { id: 'pm_jcb', brand: 'jcb', last4: '0213', expires: '11/26' },
  { id: 'pm_mc', brand: 'mastercard', last4: '4417', expires: '08/28' },
  { id: 'pm_visa', brand: 'visa', last4: '1083', expires: '05/29', primary: true },
];

const stackCardDesc = (c: StackCard) =>
  `${c.brand === 'other' ? 'Card' : CARD_BRANDS[c.brand].label} ending ${c.last4}`;

export function PaymentStackSmall({
  cards,
  max = 4,
  label = 'Payment methods',
  onSelect,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: PaymentStackSmallProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';

  const visible = cards.length > max ? cards.slice(0, max) : cards;
  const overflow = cards.slice(visible.length);
  const items: Array<{
    key: string;
    tip: string;
    spoken: string;
    card?: StackCard;
    more?: number;
  }> = visible.map((c) => {
    const parts = [
      stackCardDesc(c),
      c.expires && `expires ${c.expires}`,
      c.primary && 'primary',
    ].filter(Boolean);
    return {
      key: c.id,
      tip: [stackCardDesc(c), c.expires, c.primary && 'Primary'].filter(Boolean).join(' · '),
      spoken: `${parts.join(', ')}.`,
      card: c,
    };
  });

  if (overflow.length) {
    const desc = overflow.map(stackCardDesc).join(', ');
    items.push({
      key: 'more',
      tip: desc,
      spoken: `${overflow.length} more: ${desc}.`,
      more: overflow.length,
    });
  }

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [liveMsg, setLiveMsg] = useState('');
  const focusedRef = useRef(false);
  const [playing, setPlaying] = useState(autoplay);

  useEffect(() => {
    if (!playing) return;
    const seq = [...items.map((_, i) => i), null, null];
    let step = 0;
    const id = window.setInterval(() => setActiveIdx(seq[step++ % seq.length]), 1000);
    return () => window.clearInterval(id);
  }, [playing, items.length]);

  const stopDemo = () => playing && setPlaying(false);

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => setPlaying(true),
      pause: stopDemo,
      replay: () => {
        setActiveIdx(null);
        setPlaying(true);
      },
      reset: () => {
        setPlaying(false);
        setActiveIdx(null);
      },
    },
  );

  const focusItem = (idx: number) => {
    setActiveIdx(idx);
    setLiveMsg(items[idx].spoken);
  };

  const selectItem = (idx: number) => {
    const card = items[idx]?.card;
    if (card && onSelect) onSelect(card);
  };

  return (
    <div
      ref={rootRef}
      role="group"
      tabIndex={0}
      aria-label={`${label}, ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`}
      data-style={style}
      onKeyDown={(e) => {
        const len = items.length;
        const cur = activeIdx ?? -1;
        let next = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % len;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = cur <= 0 ? len - 1 : cur - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = len - 1;
        else if ((e.key === 'Enter' || e.key === ' ') && activeIdx !== null) {
          e.preventDefault();
          selectItem(activeIdx);
          return;
        } else if (e.key === 'Escape' && activeIdx !== null) {
          setActiveIdx(null);
          return;
        }
        if (next < 0) return;
        e.preventDefault();
        stopDemo();
        focusItem(next);
      }}
      onFocus={(e) => {
        focusedRef.current = true;
        if (e.target === e.currentTarget && e.currentTarget.matches(':focus-visible') && activeIdx === null) {
          stopDemo();
          focusItem(0);
        }
      }}
      onBlur={() => {
        focusedRef.current = false;
        setActiveIdx(null);
      }}
      onPointerDown={stopDemo}
      onPointerLeave={() => {
        if (!focusedRef.current) setActiveIdx(null);
      }}
      className={cn(
        'rui-payment-stack-small relative inline-flex items-center rounded-[calc(var(--radius)+2px*var(--radius-grow))] p-1',
        focusRing,
        className,
      )}
      style={{ height: 46 }}
    >
      {items.map((item, idx) => {
        const active = idx === activeIdx;
        const spread = activeIdx !== null && (idx === activeIdx || idx === activeIdx + 1);
        const brand = item.card && item.card.brand !== 'other' ? CARD_BRANDS[item.card.brand] : null;
        return (
          <span
            key={item.key}
            role="img"
            aria-label={item.spoken.slice(0, -1)}
            onPointerEnter={() => {
              stopDemo();
              setActiveIdx(idx);
            }}
            onClick={() => selectItem(idx)}
            className={cn(
              'relative shrink-0',
              'transition-[margin,width,height] duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none',
              onSelect && item.card && 'cursor-pointer',
            )}
            style={{
              width: active ? 56 : 50,
              height: active ? 38 : 34,
              marginLeft: idx === 0 ? 0 : spread ? 6 : -12,
              zIndex: active ? items.length + 1 : idx + 1,
            }}
          >
            <span
              aria-hidden="true"
              className={cn(
                'relative flex size-full items-center justify-center overflow-hidden rounded-[calc(var(--radius)-2px*var(--radius-grow))] border border-border select-none',
                isModern ? 'border-[0.5px]' : 'shadow-xs',
                !brand && 'bg-muted text-[12px] font-[500] text-foreground',
              )}
              style={{ background: brand?.bg }}
            >
              {brand ? (
                <svg
                  viewBox="0 0 50 34"
                  className="absolute inset-0 size-full"
                  dangerouslySetInnerHTML={{
                    __html: brand.svg.replaceAll('rui-pc-', `${uid}-`),
                  }}
                />
              ) : item.more ? (
                `+${item.more}`
              ) : (
                <CreditCard {...iconProps} className="size-5 text-muted-foreground" />
              )}
            </span>

            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-full mb-2 rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background',
                'transition-[opacity,transform,visibility] duration-[140ms,240ms,140ms] ease-[ease,cubic-bezier(.22,1,.36,1),ease] motion-reduce:transition-none',
                idx === 0
                  ? 'left-0 origin-bottom-left'
                  : idx === items.length - 1
                    ? 'right-0 origin-bottom-right'
                    : 'left-1/2 origin-bottom',
                active ? 'visible' : 'invisible',
              )}
              style={{
                opacity: active ? 1 : 0,
                transform: `translate(${idx === 0 || idx === items.length - 1 ? '0' : '-50%'}, ${active ? 0 : 3}px) scale(${active ? 1 : 0.96})`,
              }}
            >
              {item.tip}
            </span>
          </span>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {liveMsg}
      </span>
    </div>
  );
}

// ============================================================================
// 7. paywall-1
// ============================================================================

export interface PaywallPlan {
  name: string;
  href?: string;
  newTab?: boolean;
  price?: string;
  period?: string;
}

export interface Paywall1Props {
  title: string;
  description: string;
  plan: PaywallPlan;
  icon?: React.ReactNode;
  upgradeLabel?: string;
  onUpgrade?: () => Promise<string | void> | string | void;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const PAYWALL1_DEFAULT: Omit<Paywall1Props, 'variant'> = {
  title: 'Get Business to connect your email tools',
  description:
    'Forward emails here by connecting Gmail or Outlook, and your agents will log every thread on the right account. Upgrade to',
  plan: { name: 'Business', href: '#pricing' },
};

export function Paywall1({
  title,
  description,
  plan,
  icon,
  upgradeLabel,
  onUpgrade,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: Paywall1Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const playingRef = useRef(false);

  const upgrade = async (silent = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!silent && !playingRef.current) setLiveMsg(`Upgrading to ${plan.name}…`);
    try {
      const res = await (onUpgrade ? onUpgrade() : new Promise((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw Error(res);
      setStatus('idle');
    } catch (e) {
      setStatus('idle');
      setError(e instanceof Error && e.message ? e.message : "Couldn't upgrade. Please try again.");
      setLiveMsg('');
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const opsRef = useRef({ upgrade });
  useLayoutEffect(() => {
    opsRef.current = { upgrade };
  });

  const stopDemo = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    (async () => {
      try {
        await wait(1400);
        for (;;) {
          setSimTarget('upgrade');
          await wait(420);
          setSimTarget(null);
          opsRef.current.upgrade(true);
          await wait(3800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  const header = (
    <div className="flex flex-col items-center gap-7 pt-3 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-card text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
      >
        {icon ?? <Gem {...iconProps} />}
      </span>
      <div className="flex flex-col gap-4 px-1">
        <h2 id={`${uid}-t`} className="m-0 text-base leading-6 font-[440] text-balance text-foreground">
          {title}
        </h2>
        <p className="relative m-0 text-xs leading-5 text-pretty text-muted-foreground">
          {description}{' '}
          <a
            href={plan.href ?? '/pricing'}
            target={plan.newTab ? '_blank' : undefined}
            rel={plan.newTab ? 'noopener noreferrer' : undefined}
            onClick={stopDemo}
            className={cn(
              'rounded-xs text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid',
              focusRing,
            )}
          >
            {plan.name} Plan
            {plan.newTab && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
          .
        </p>
      </div>
    </div>
  );

  const actions = (
    <div className="flex flex-col items-center gap-2 pt-9 pb-5">
      <button
        type="button"
        aria-busy={status === 'busy'}
        aria-describedby={error ? `${uid}-err` : undefined}
        data-sim={simTarget === 'upgrade' || undefined}
        onClick={() => {
          stopDemo();
          void upgrade();
        }}
        className={cn(
          'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary pr-2.5 pl-2 text-sm leading-5 text-primary-foreground shadow-xs transition-[background-color,scale] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4',
          focusRing,
        )}
      >
        {status === 'busy' ? (
          <Loader2 {...iconProps} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        ) : (
          <CircleArrowUp {...iconProps} aria-hidden="true" />
        )}
        {status === 'busy' ? 'Upgrading…' : (upgradeLabel ?? `Upgrade to ${plan.name}`)}
      </button>
      {error && (
        <p id={`${uid}-err`} role="alert" className="m-0 text-xs leading-4 text-destructive">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn(
        'rui-paywall-1 relative flex w-full max-w-[543px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+10px*var(--radius-grow))] border border-border bg-sidebar p-1'
          : 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 sm:px-11',
        className,
      )}
    >
      {isModern ? (
        <div className="rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 shadow-xs sm:px-11">
          {header}
          {actions}
        </div>
      ) : (
        <>
          {header}
          {actions}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

// ============================================================================
// 8. paywall-2
// ============================================================================

export interface Paywall2PreviewItem {
  name: string;
  avatar?: string;
  labels?: string[];
  text: string;
  status?: { label: string; color: string };
  time?: string;
}

export interface Paywall2Props {
  title: string;
  description: string;
  plan: PaywallPlan;
  icon?: React.ReactNode;
  upgradeLabel?: string;
  onUpgrade?: () => Promise<string | void> | string | void;
  previewItems?: Paywall2PreviewItem[];
  preview?: React.ReactNode;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const P2_AVATARS = [
  'linear-gradient(160deg, #7c3aed, #f472b6 60%, #fbbf24)',
  'linear-gradient(160deg, #f0f, #fb7185 55%, #fde047)',
  'linear-gradient(160deg, #a5f3fc, #f0abfc 55%, #fde68a)',
];

const P2_MASK =
  'linear-gradient(to right, #000 62%, transparent 98%), linear-gradient(to bottom, #000 58%, transparent 96%)';

const PAYWALL2_DEFAULT: Omit<Paywall2Props, 'variant'> = {
  title: 'Get Business to connect your email',
  description: 'Forward emails here by connecting Gmail or Outlook. Please upgrade to',
  plan: { name: 'Business', href: '#pricing' },
  previewItems: [
    {
      name: 'John Bouder',
      labels: ['Inbox', 'Updates'],
      text: 'Introducing FinBot, your personal AI assistant for managing finances. With FinBot you can track expenses, watch your investments and get advice tailored to you, all in one app.',
      status: { label: 'Unread', color: '#ea580c' },
      time: '12:15 PM · Dec 7, 2027',
    },
    {
      name: 'Hannah Liz',
      labels: ['Inbox'],
      text: "Thanks for the quick call. I've attached the revised quote with the volume discount we discussed.",
      status: { label: 'Replied', color: '#2563eb' },
      time: '12:03 PM · Dec 7, 2027',
    },
    {
      name: 'Lisa Kate',
      labels: ['Inbox'],
      text: 'The onboarding checklist is done: SSO is live, seats are assigned and the import finished overnight with no errors.',
      status: { label: 'Completed', color: '#16a34a' },
      time: '12:00 PM · Dec 7, 2027',
    },
  ],
};

function Paywall2PreviewCard({
  item,
  index,
  front,
}: {
  item: Paywall2PreviewItem;
  index: number;
  front: boolean;
}) {
  const bg = item.avatar
    ? /^(url|linear|radial|conic)/.test(item.avatar)
      ? item.avatar
      : `url(${item.avatar})`
    : P2_AVATARS[index % P2_AVATARS.length];

  return (
    <div
      className={cn(
        'relative flex w-full flex-col gap-3 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border p-3.5',
        front
          ? 'z-[2] bg-background shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]'
          : 'bg-card shadow-xs',
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="block size-5 shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
          style={{ backgroundImage: bg }}
        />
        <span className="truncate text-sm leading-5 font-[440] text-foreground">{item.name}</span>
        {item.labels?.map((lbl) => (
          <span
            key={lbl}
            className="shrink-0 rounded-full border-[0.5px] border-border bg-background px-2 py-[3px] text-[10px] leading-[11px] text-muted-foreground shadow-xs"
          >
            {lbl}
          </span>
        ))}
      </div>
      <p className="m-0 line-clamp-2 px-0.5 text-xs leading-5 text-muted-foreground">{item.text}</p>
      {(item.status || item.time) && (
        <div className="flex items-center gap-3">
          {item.status && (
            <span className="inline-flex items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ background: item.status.color }}
              />
              {item.status.label}
            </span>
          )}
          {item.time && (
            <span
              className={cn(
                'text-[10px] leading-4 tracking-wide whitespace-nowrap uppercase',
                front ? 'font-[440] text-foreground' : 'text-muted-foreground',
              )}
            >
              {item.time}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function Paywall2({
  title,
  description,
  plan,
  icon,
  upgradeLabel,
  onUpgrade,
  previewItems = [],
  preview,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: Paywall2Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simPress, setSimPress] = useState(false);
  const playingRef = useRef(false);

  const upgrade = async (silent = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!silent && !playingRef.current) setLiveMsg(`Upgrading to ${plan.name}…`);
    try {
      const res = await (onUpgrade ? onUpgrade() : new Promise((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw Error(res);
      setStatus('idle');
    } catch (e) {
      setStatus('idle');
      setLiveMsg('');
      setError(e instanceof Error && e.message ? e.message : "Couldn't upgrade. Please try again.");
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const opsRef = useRef({ upgrade });
  useLayoutEffect(() => {
    opsRef.current = { upgrade };
  });

  const stopDemo = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimPress(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    (async () => {
      try {
        await wait(1400);
        for (;;) {
          setSimPress(true);
          await wait(420);
          setSimPress(false);
          opsRef.current.upgrade(true);
          await wait(3800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimPress(false);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  const leftCol = (
    <div
      className={cn(
        'relative z-[1] flex min-w-0 flex-col justify-center gap-9',
        isModern
          ? 'p-6 @[680px]:p-9'
          : 'pt-2 @[680px]:w-[384px] @[680px]:shrink-0 @[680px]:pb-6',
      )}
    >
      <div className="flex flex-col gap-7">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-card text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
        >
          {icon ?? <Gem {...iconProps} />}
        </span>
        <div className="flex flex-col gap-3 px-0.5">
          <h2 id={`${uid}-t`} className="m-0 text-base leading-6 font-[440] text-balance text-foreground">
            {title}
          </h2>
          <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
            {description}{' '}
            <a
              href={plan.href ?? '/pricing'}
              target={plan.newTab ? '_blank' : undefined}
              rel={plan.newTab ? 'noopener noreferrer' : undefined}
              onClick={stopDemo}
              className={cn(
                'rounded-xs text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid',
                focusRing,
              )}
            >
              {plan.name} Plan
              {plan.newTab && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
            .
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          aria-busy={status === 'busy'}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simPress || undefined}
          onClick={() => {
            stopDemo();
            void upgrade();
          }}
          className={cn(
            'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap text-primary-foreground shadow-xs transition-[background-color,scale] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4',
            focusRing,
          )}
        >
          {status === 'busy' ? (
            <Loader2 {...iconProps} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <CircleArrowUp {...iconProps} aria-hidden="true" />
          )}
          {status === 'busy' ? 'Upgrading…' : (upgradeLabel ?? `Upgrade to ${plan.name}`)}
        </button>
        {error && (
          <p id={`${uid}-err`} role="alert" className="m-0 text-xs leading-4 text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );

  const rightCol = (
    <div
      className={cn(
        'relative h-[260px] min-w-0 @[680px]:h-auto @[680px]:flex-1 @[680px]:self-stretch',
        isModern
          ? 'mx-2 mb-2 @[680px]:mx-0 @[680px]:mt-6 @[680px]:mb-0'
          : '-mr-6 -mb-7 @[680px]:-mr-8 @[680px]:-mt-px',
      )}
    >
      <div
        aria-hidden="true"
        inert={true}
        className="pointer-events-none absolute inset-0 select-none"
      >
        <div
          className="absolute -top-6 right-0 bottom-0 -left-6"
          style={{
            maskImage: P2_MASK,
            WebkitMaskImage: P2_MASK,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        >
          <div className="absolute top-6 right-0 bottom-0 left-6">
            {preview ?? (
              <div className="absolute top-0 left-0 flex w-[480px] flex-col gap-3 pt-px pl-px">
                {previewItems.map((item, idx) => (
                  <Paywall2PreviewCard key={idx} item={item} index={idx} front={idx === 0} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn('rui-paywall-2 @container relative w-full max-w-[826px] text-left', className)}
    >
      <div
        className={cn(
          'relative flex flex-col overflow-hidden shadow-xs @[680px]:min-h-[371px] @[680px]:flex-row',
          isModern
            ? 'gap-1 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border border-border bg-sidebar p-1 @[680px]:gap-8 @[680px]:pr-0'
            : 'gap-8 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 @[680px]:gap-[60px] @[680px]:px-8',
        )}
      >
        {isModern ? (
          <div className="flex flex-col justify-center rounded-[calc(var(--radius)+2px*var(--radius-grow))] border border-border bg-card shadow-xs @[680px]:w-[420px] @[680px]:shrink-0">
            {leftCol}
          </div>
        ) : (
          leftCol
        )}
        {rightCol}
      </div>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

// ============================================================================
// 9. paywall-3
// ============================================================================

export interface Paywall3Props {
  title: string;
  description: string;
  plan: PaywallPlan;
  icon?: React.ReactNode;
  upgradeLabel?: string;
  compareLabel?: string;
  onUpgrade?: () => Promise<string | void> | string | void;
  onCompare?: () => void;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const PAYWALL3_DEFAULT: Omit<Paywall3Props, 'variant'> = {
  title: 'Get Business to connect your email tools',
  description: 'Forward emails here by connecting Gmail or Outlook. Please upgrade to',
  plan: { name: 'Business', price: '$24', period: 'per seat / month', href: '#pricing' },
};

const p3BtnCls =
  'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap shadow-xs transition-[background-color,scale] duration-(--dur-fast) active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4';

export function Paywall3({
  title,
  description,
  plan,
  icon,
  upgradeLabel,
  compareLabel = 'Compare plans',
  onUpgrade,
  onCompare,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: Paywall3Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const playingRef = useRef(false);

  const upgrade = async (silent = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!silent && !playingRef.current) setLiveMsg(`Upgrading to ${plan.name}…`);
    try {
      const res = await (onUpgrade ? onUpgrade() : new Promise((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw Error(res);
      setStatus('idle');
    } catch (e) {
      setStatus('idle');
      setLiveMsg('');
      setError(e instanceof Error && e.message ? e.message : "Couldn't upgrade. Please try again.");
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const opsRef = useRef({ upgrade });
  useLayoutEffect(() => {
    opsRef.current = { upgrade };
  });

  function stopDemo() {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  }

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    const pulse = async (target: string, fn: () => void) => {
      setSimTarget(target);
      await wait(420);
      setSimTarget(null);
      fn();
    };
    (async () => {
      try {
        await wait(1400);
        for (;;) {
          await pulse('compare', () => {});
          await wait(1400);
          await pulse('upgrade', () => void opsRef.current.upgrade(true));
          await wait(4000);
          setStatus('idle');
          await wait(1400);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  const header = (
    <div className="flex flex-col gap-7 pt-3">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border text-white shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
        style={{
          background:
            'radial-gradient(90% 90% at 0% 0%, #60a5fa 0%, transparent 60%), radial-gradient(80% 80% at 100% 15%, #e879f9 0%, transparent 65%), radial-gradient(90% 80% at 15% 100%, #fde047 0%, transparent 65%), radial-gradient(80% 80% at 100% 100%, #fb7185 0%, transparent 70%), #f9a8d4',
        }}
      >
        <span className="grid place-items-center drop-shadow-[0_1px_1px_rgb(0_0_0/.15)]">
          {icon ?? <Gem {...iconProps} />}
        </span>
      </span>
      <div className="flex flex-col gap-4 px-1">
        <h2 id={`${uid}-t`} className="m-0 text-base leading-6 font-[440] text-balance text-foreground">
          {title}
        </h2>
        <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
          {description}{' '}
          <a
            href={plan.href ?? '/pricing'}
            target={plan.newTab ? '_blank' : undefined}
            rel={plan.newTab ? 'noopener noreferrer' : undefined}
            onClick={stopDemo}
            className={cn(
              'rounded-xs text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid',
              focusRing,
            )}
          >
            {plan.name} Plan
            {plan.newTab && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
          .
        </p>
      </div>
    </div>
  );

  const actions = (
    <div className="flex flex-col items-start gap-2 pt-9 pb-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-busy={status === 'busy'}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simTarget === 'upgrade' || undefined}
          onClick={() => {
            stopDemo();
            void upgrade();
          }}
          className={cn(
            p3BtnCls,
            'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]',
            focusRing,
          )}
        >
          {status === 'busy' ? (
            <Loader2 {...iconProps} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <CircleArrowUp {...iconProps} aria-hidden="true" />
          )}
          {status === 'busy' ? 'Upgrading…' : (upgradeLabel ?? `Upgrade to ${plan.name}`)}
        </button>

        <button
          type="button"
          data-sim={simTarget === 'compare' || undefined}
          onClick={() => {
            stopDemo();
            onCompare?.();
          }}
          className={cn(
            p3BtnCls,
            'border-[0.5px] border-border bg-background text-foreground hover:bg-muted',
            focusRing,
          )}
        >
          <GitCompare {...iconProps} aria-hidden="true" />
          {compareLabel}
        </button>
      </div>
      {error && (
        <p id={`${uid}-err`} role="alert" className="m-0 text-xs leading-4 text-destructive">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn(
        'rui-paywall-3 relative flex w-full max-w-[543px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+10px*var(--radius-grow))] border border-border bg-sidebar p-1'
          : 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 sm:px-11',
        className,
      )}
    >
      {isModern ? (
        <div className="rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 shadow-xs sm:px-11">
          {header}
          {actions}
        </div>
      ) : (
        <>
          {header}
          {actions}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

// ============================================================================
// 10. paywall-4
// ============================================================================

export interface Paywall4Email {
  id: string;
  from: string;
  avatar?: string;
  labels?: string[];
  snippet: string;
  status?: { label: string; color: string };
  time?: string;
}

export interface Paywall4Props {
  title: string;
  description: string;
  plan: PaywallPlan;
  emails?: Paywall4Email[];
  upgradeLabel?: string;
  onUpgrade?: () => Promise<string | void> | string | void;
  demoLabel?: string;
  onPlayDemo?: () => void;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const P4_RADIUS = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const P4_BTN =
  'flex h-9 min-w-0 grow basis-44 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 text-sm leading-5 whitespace-nowrap transition-[background-color,scale] duration-(--dur-fast) active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4 [&_svg]:shrink-0';
const P4_PILL =
  'flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background px-2 py-[3px] text-[10px] leading-[11px] whitespace-nowrap text-muted-foreground shadow-xs';
const P4_AVATARS = [
  'radial-gradient(60% 60% at 30% 20%, #fb923c 0%, transparent 70%), radial-gradient(60% 60% at 80% 40%, #e879f9 0%, transparent 70%), radial-gradient(70% 60% at 40% 100%, #fde047 0%, transparent 70%), #f472b6',
  'radial-gradient(60% 60% at 30% 20%, #f9a8d4 0%, transparent 70%), radial-gradient(60% 60% at 80% 40%, #c084fc 0%, transparent 70%), radial-gradient(70% 60% at 40% 100%, #fde68a 0%, transparent 70%), #f0abfc',
  'radial-gradient(60% 60% at 30% 20%, #60a5fa 0%, transparent 70%), radial-gradient(60% 60% at 80% 40%, #a78bfa 0%, transparent 70%), radial-gradient(70% 60% at 40% 100%, #5eead4 0%, transparent 70%), #93c5fd',
];

const PAYWALL4_DEFAULT: Omit<Paywall4Props, 'variant'> = {
  title: 'Get Business to connect your email tools',
  description:
    'Forward emails here by connecting Gmail or Outlook, and your agents will log every thread on the right account. Please upgrade to',
  plan: { name: 'Business', href: '#pricing' },
  emails: [
    {
      id: 'john',
      from: 'John Bouder',
      labels: ['Inbox', 'Updates'],
      snippet:
        'Thanks for the call today. Attached is the signed order form for 40 seats; could you send the invoice to our finance team and confirm the start date for onboarding?',
      status: { label: 'Unread', color: '#ea580c' },
      time: '12:15 PM - Dec 7, 2027',
    },
    {
      id: 'hannah',
      from: 'Hannah Liz',
      labels: ['Inbox'],
      snippet: 'Quick question about renewing our plan before the end of the quarter.',
      status: { label: 'Replied', color: '#2563eb' },
      time: '12:03 PM - Dec 7, 2027',
    },
    {
      id: 'marco',
      from: 'Marco Reyes',
      labels: ['Inbox', 'Sales'],
      snippet: "Could we move Thursday's demo to Friday morning? Our CTO wants to join and has a conflict.",
      status: { label: 'Unread', color: '#ea580c' },
      time: '11:48 AM - Dec 7, 2027',
    },
  ],
};

function Paywall4EmailCard({
  email,
  k,
  front,
}: {
  email: Paywall4Email;
  k: number;
  front: boolean;
}) {
  return (
    <div
      className={cn(
        'relative flex w-full flex-col gap-3 border-[0.5px] border-border bg-background p-3.5 transition-[opacity,box-shadow,translate] duration-(--dur-slow) ease-(--ease-layout) starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none',
        front
          ? 'z-[2] rounded-lg shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]'
          : cn('z-[1] opacity-50 shadow-xs', P4_RADIUS),
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="size-5 shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
          style={
            email.avatar
              ? { backgroundImage: `url(${email.avatar})` }
              : { background: P4_AVATARS[k % P4_AVATARS.length] }
          }
        />
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="min-w-0 truncate text-sm leading-5 font-[440] text-foreground">
            {email.from}
          </span>
          {email.labels?.length ? (
            <span className="flex min-w-0 gap-1.5 overflow-hidden">
              {email.labels.map((lbl) => (
                <span key={lbl} className={P4_PILL}>
                  {lbl}
                </span>
              ))}
            </span>
          ) : null}
        </span>
        {!front && (
          <span className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5">
            <Ellipsis {...iconProps} />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3.5">
        <p className="m-0 line-clamp-2 px-0.5 text-xs leading-5 text-muted-foreground">
          {email.snippet}
        </p>
        {(email.status || email.time) && (
          <div className="flex min-w-0 items-center gap-3">
            {email.status && (
              <span className={cn(P4_PILL, 'pl-1.5')}>
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: email.status.color }}
                />
                {email.status.label}
              </span>
            )}
            {email.time && (
              <span
                className={cn(
                  'min-w-0 truncate text-[10px] leading-4 font-[440] uppercase',
                  front ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {email.time}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function Paywall4({
  title,
  description,
  plan,
  emails = [],
  upgradeLabel,
  onUpgrade,
  demoLabel = 'Play Demo Video',
  onPlayDemo,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: Paywall4Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const playingRef = useRef(false);

  const upgrade = async (silent = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!silent && !playingRef.current) setLiveMsg(`Upgrading to ${plan.name}…`);
    try {
      const res = await (onUpgrade ? onUpgrade() : new Promise((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw Error(res);
      setStatus('idle');
    } catch (e) {
      setStatus('idle');
      setLiveMsg('');
      setError(e instanceof Error && e.message ? e.message : "Couldn't upgrade. Please try again.");
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const opsRef = useRef({ upgrade, count: emails.length });
  useLayoutEffect(() => {
    opsRef.current = { upgrade, count: emails.length };
  });

  function stopDemo() {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  }

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && playingRef.current ? res() : rej('stop')), ms),
      );
    (async () => {
      try {
        await wait(1600);
        for (;;) {
          const count = opsRef.current.count;
          for (let i = 1; i < Math.max(count, 1); i++) {
            setOffset((prev) => (prev - 1 + count) % count);
            await wait(2200);
          }
          setSimTarget('upgrade');
          await wait(420);
          setSimTarget(null);
          opsRef.current.upgrade(true);
          await wait(3400);
          setStatus('idle');
          setOffset(0);
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, replayKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
    setOffset(0);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo },
  );

  const visibleIndices = emails.length
    ? [0, 1].slice(0, Math.min(2, emails.length)).map((i) => (offset + i) % emails.length)
    : [];

  const stack = visibleIndices.length > 0 && (
    <div aria-hidden="true" className="isolate flex w-full flex-col gap-1">
      {visibleIndices.map((idx, pos) => (
        <Paywall4EmailCard key={emails[idx].id} email={emails[idx]} k={idx} front={pos === 0} />
      ))}
    </div>
  );

  const textBlock = (
    <div className="flex flex-col gap-3.5 px-6 py-1">
      <h2 id={`${uid}-t`} className="m-0 text-base leading-6 font-[440] text-balance text-foreground">
        {title}
      </h2>
      <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
        {description}{' '}
        <a
          href={plan.href ?? '/pricing'}
          target={plan.newTab ? '_blank' : undefined}
          rel={plan.newTab ? 'noopener noreferrer' : undefined}
          onClick={stopDemo}
          className={cn(
            'rounded-xs text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid',
            focusRing,
          )}
        >
          {plan.name} Plan
          {plan.newTab && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
        .
      </p>
    </div>
  );

  const actions = (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          aria-busy={status === 'busy'}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simTarget === 'upgrade' || undefined}
          onClick={() => {
            stopDemo();
            void upgrade();
          }}
          className={cn(
            P4_BTN,
            'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]',
            focusRing,
          )}
        >
          {status === 'busy' && (
            <Loader2 {...iconProps} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          )}
          {status === 'busy' ? 'Upgrading…' : (upgradeLabel ?? `Upgrade to ${plan.name}`)}
        </button>

        {onPlayDemo && (
          <button
            type="button"
            onClick={() => {
              stopDemo();
              onPlayDemo();
            }}
            className={cn(
              P4_BTN,
              'border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted',
              focusRing,
            )}
          >
            {demoLabel}
          </button>
        )}
      </div>
      {error && (
        <p id={`${uid}-err`} role="alert" className="m-0 px-2 pb-1 text-xs leading-4 text-destructive">
          {error}
        </p>
      )}
    </div>
  );

  const content = (
    <div className="flex flex-col gap-7">
      {stack}
      {textBlock}
      {actions}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn(
        'rui-paywall-4 relative flex w-full max-w-[543px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border border-border bg-sidebar p-1'
          : cn('border-[0.5px] border-border bg-card p-1', P4_RADIUS),
        className,
      )}
    >
      {isModern ? (
        <div className={cn('border-[0.5px] border-border bg-card p-1 shadow-xs', P4_RADIUS)}>
          {content}
        </div>
      ) : (
        content
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

// ============================================================================
// 11. testimonial-card-1
// ============================================================================

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role?: string;
  avatar?: string;
  mesh?: number;
  company?: string;
}

export interface TestimonialCard1Props {
  testimonials: TestimonialItem[];
  label?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const TESTIMONIAL_DEFAULT: TestimonialItem[] = [
  {
    id: 'liam',
    quote:
      'We moved our whole pipeline over in a weekend. The follow-ups Northwind drafts are good enough that my team sends most of them as they are.',
    name: 'Liam K. Johnson',
    role: 'Co-founder at Lanterns AI (Washington DC)',
    mesh: 0,
    company: 'lanterns.ai',
  },
  {
    id: 'ava',
    quote:
      'Our reps used to spend Monday mornings updating deals. Now the notes are written before the call ends, and our forecast finally matches what closes.',
    name: 'Ava Martins',
    role: 'Head of Sales at Kestrel Logistics',
    mesh: 1,
    company: 'kestrel.io',
  },
  {
    id: 'kenji',
    quote:
      'Setup took an afternoon. Three months in, response times to new leads are down from two days to under four hours.',
    name: 'Kenji Watanabe',
    role: 'Revenue Operations at Halcyon Bank',
    mesh: 2,
    company: 'halcyon.bank',
  },
];

const T1_MESHES = [
  'radial-gradient(circle at 25% 25%, #a78bfa 0%, transparent 60%), radial-gradient(circle at 80% 30%, #f472b6 0%, transparent 55%), radial-gradient(circle at 40% 90%, #fde047 0%, transparent 60%), #fb7185',
  'radial-gradient(circle at 20% 30%, #93c5fd 0%, transparent 60%), radial-gradient(circle at 80% 70%, #c4b5fd 0%, transparent 55%), radial-gradient(circle at 30% 90%, #a7f3d0 0%, transparent 60%), #60a5fa',
  'radial-gradient(circle at 25% 25%, #fdba74 0%, transparent 60%), radial-gradient(circle at 80% 80%, #f472b6 0%, transparent 55%), radial-gradient(circle at 70% 20%, #fde68a 0%, transparent 60%), #fb923c',
  'radial-gradient(circle at 30% 30%, #5eead4 0%, transparent 60%), radial-gradient(circle at 80% 70%, #93c5fd 0%, transparent 55%), radial-gradient(circle at 30% 90%, #d9f99d 0%, transparent 60%), #2dd4bf',
];

function TestimonialAvatar({ t, size }: { t: TestimonialItem; size: number }) {
  const bg = t.avatar
    ? `center / cover url("${t.avatar}")`
    : T1_MESHES[(t.mesh ?? 0) % T1_MESHES.length];
  return (
    <span
      aria-hidden="true"
      className="relative inline-block shrink-0"
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-x-1 top-1.5 bottom-[-3px] rounded-control opacity-50 blur-[6px]"
        style={{ background: bg }}
      />
      <span
        className="relative block size-full rounded-control border-[0.5px] border-white/60 shadow-xs"
        style={{ background: bg }}
      />
    </span>
  );
}

export function TestimonialCard1({
  testimonials,
  label = 'Testimonials',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: TestimonialCard1Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const multiple = testimonials.length > 1;
  const [index, setIndex] = useState(0);
  const [liveMsg, setLiveMsg] = useState('');
  const current = testimonials[Math.min(index, testimonials.length - 1)];

  const goTo = (next: number, silent = false) => {
    const len = testimonials.length;
    const clamped = ((next % len) + len) % len;
    setIndex(clamped);
    if (!silent) setLiveMsg(`Testimonial ${clamped + 1} of ${len}, from ${testimonials[clamped].name}.`);
  };

  const [playing, setPlaying] = useState(autoplay && multiple);
  const [replayKey, setReplayKey] = useState(0);
  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;
    let step = 0;
    const id = window.setInterval(() => {
      setIndex((step += 1) % testimonials.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [playing, replayKey, testimonials.length]);

  const stopDemo = () => playing && setPlaying(false);
  const replayDemo = () => {
    setIndex(0);
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: replayDemo,
      pause: stopDemo,
      replay: replayDemo,
      reset: () => {
        stopDemo();
        setIndex(0);
      },
    },
  );

  const navBtnCls = cn(
    'grid size-7 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-4',
    focusRing,
  );

  return (
    <figure
      ref={rootRef}
      role={multiple ? 'group' : undefined}
      aria-roledescription={multiple ? 'carousel' : undefined}
      aria-label={multiple ? label : undefined}
      data-style={style}
      onPointerDown={stopDemo}
      onKeyDown={(e) => {
        if (multiple && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          stopDemo();
          goTo(index + (e.key === 'ArrowRight' ? 1 : -1));
        }
      }}
      {...tip.handlers}
      className={cn(
        'rui-testimonial-1 relative m-0 flex w-full max-w-[530px] flex-col text-left',
        'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border',
        isModern ? 'gap-1.5 bg-sidebar p-1.5' : 'gap-6 bg-background p-6 shadow-xs',
        className,
      )}
    >
      <style>{'@keyframes rui-t1-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }'}</style>

      <div
        key={current.id}
        className={cn(
          'flex flex-col gap-9 motion-safe:animate-[rui-t1-in_var(--dur-slow)_var(--ease-out)]',
          isModern &&
            'rounded-[calc(var(--radius)+0px)] border-[0.5px] border-border bg-background p-5 shadow-xs',
        )}
      >
        <TestimonialAvatar t={current} size={36} />
        <blockquote className="m-0 px-0.5 text-sm leading-6 text-foreground">
          <p className="m-0">{current.quote}</p>
        </blockquote>
      </div>

      <div className={cn('flex items-end justify-between gap-4', isModern && 'px-4 pt-3 pb-3')}>
        <div className="flex min-w-0 flex-col gap-2 px-0.5">
          <span className="text-sm leading-[1.2] tracking-[-0.01em] text-foreground">
            {current.name}
          </span>
          {current.role && (
            <span className="text-xs leading-5 text-muted-foreground">{current.role}</span>
          )}
        </div>

        {multiple && (
          <div className="flex shrink-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              className="mr-1 font-mono text-xs text-muted-foreground tabular-nums"
            >
              {index + 1}/{testimonials.length}
            </span>
            <button
              type="button"
              aria-label="Previous testimonial"
              data-tip="Previous"
              onClick={() => {
                stopDemo();
                goTo(index - 1);
              }}
              className={navBtnCls}
            >
              <ChevronLeft {...iconProps} />
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              data-tip="Next"
              onClick={() => {
                stopDemo();
                goTo(index + 1);
              }}
              className={navBtnCls}
            >
              <ChevronRight {...iconProps} />
            </button>
          </div>
        )}
      </div>

      <span className="sr-only" aria-live="polite">
        {liveMsg}
      </span>
      {tip.node}
    </figure>
  );
}

// ============================================================================
// 12. navigation-bar-1
// ============================================================================

export interface NavigationBarItem {
  label: string;
  href: string;
}

export interface NavigationBar1Props {
  items?: NavigationBarItem[];
  current?: string;
  onItemClick?: (item: NavigationBarItem, event: React.MouseEvent<HTMLAnchorElement>) => void;
  avatar?: string;
  label?: string;
  appearance?: 'light' | 'dark';
  defaultAppearance?: 'light' | 'dark';
  onAppearanceChange?: (appearance: 'light' | 'dark') => void;
  hideAppearance?: boolean;
  defaultOpen?: boolean;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const NAV1_ITEMS: NavigationBarItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Clients', href: '#clients' },
  { label: 'About', href: '#about' },
  { label: 'Connect', href: '#connect' },
];

const NAV1_AVATAR =
  'data:image/webp;base64,UklGRpQBAABXRUJQVlA4IIgBAAAQDwCdASpAAFAAPo04l0glLyIhNngNUeARiWYAp02N0j4DftPNjtzaqDwyjC/7HVrDI+5xItu/pksmJmM+3VobNAijsD892UGBI63U1fvQ5fjJb9lPQio9VbZjn8otcx08U4yQbcda+Q4wAyF3Us5RqRfafDFp4ouIzbtXxCAKaDAA665OObqPpbL6gfyv25/Z1AbrgMJYz7qJJrcJAuP/P4O1iF6k2qjIIfeLS6WvFY2tuW+yXV3hokz3MqLdBallsHoXDOFmXAFS8FydBaHSw05gtYUBHu/W1Hxt6URktgDYQxMpkQ46RXX/6RJfNqA9kDrMlecaHqgriFdX+0yUBAfeDSM7kriWfoPdcdDusrs3d0lsz6qjjpgQxjwsVglvBFjkrJ2hnv2Xkdje4b2Okk4p4w2daJZ2oXMXFyBV9NbyBDs4INwckAy9ur1mxUSPH6oOpwY+LFc3Mkkv3BpRoKe7tuS7EkEOao67SbTO68jW4MlXQ/6q6p1RfwznVVjx8QJu56AAAA==';

export function NavigationBar1({
  items = NAV1_ITEMS,
  current,
  onItemClick,
  avatar = NAV1_AVATAR,
  label = 'Main',
  appearance,
  defaultAppearance = 'light',
  onAppearanceChange,
  hideAppearance = false,
  defaultOpen = false,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: NavigationBar1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(defaultOpen);
  const [dismissed, setDismissed] = useState(false);
  const [simState, setSimState] = useState<{ open: boolean; at: number }>({ open: false, at: -1 });
  const isOpen = simState.open || (!dismissed && (hovered || focused || pinnedOpen));

  const [localAppearance, setLocalAppearance] = useState<'light' | 'dark'>(defaultAppearance);
  const activeAppearance = appearance ?? localAppearance;
  const [liveMsg, setLiveMsg] = useState('');

  const setMode = (mode: 'light' | 'dark', silent = false) => {
    if (appearance === undefined) setLocalAppearance(mode);
    onAppearanceChange?.(mode);
    if (!silent) setLiveMsg(mode === 'dark' ? 'Dark mode.' : 'Light mode.');
  };

  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  const [simHref, setSimHref] = useState<string | undefined>(undefined);
  const modeRef = useRef(activeAppearance);
  useEffect(() => {
    modeRef.current = activeAppearance;
  });

  useEffect(() => {
    if (!playing) return;
    const steps: Array<() => void> = [
      () => setSimState({ open: true, at: -1 }),
      ...items.map((_, idx) => () => setSimState({ open: true, at: idx })),
      () => {
        setSimHref(items[Math.min(1, items.length - 1)]?.href);
        setSimState({ open: true, at: -1 });
      },
      () => setSimState({ open: true, at: -2 }),
      () => setMode(modeRef.current === 'dark' ? 'light' : 'dark', true),
      () => setSimState({ open: false, at: -1 }),
      () => setMode(modeRef.current === 'dark' ? 'light' : 'dark', true),
    ];
    const delays = [900, ...items.map(() => 380), 900, 500, 1100, 1300, 1200];
    let step = 0;
    let timer = 0;
    const tick = () => {
      steps[step % steps.length]();
      timer = window.setTimeout(tick, delays[step++ % delays.length]);
    };
    timer = window.setTimeout(tick, 700);
    return () => window.clearTimeout(timer);
  }, [playing, items]);

  const stopDemo = () => {
    if (playing) {
      setPlaying(false);
      setSimState({ open: false, at: -1 });
      setSimHref(undefined);
    }
  };

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => setPlaying(true),
      pause: stopDemo,
      replay: () => {
        setSimState({ open: false, at: -1 });
        setSimHref(undefined);
        setMode(defaultAppearance, true);
        setPlaying(true);
      },
      reset: () => {
        setPlaying(false);
        setSimState({ open: false, at: -1 });
        setSimHref(undefined);
        setMode(defaultAppearance, true);
      },
    },
  );

  const activeHref = simHref ?? current;

  return (
    <div
      ref={rootRef}
      data-style={style}
      className={cn('rui-navigation-bar-1 @container flex w-full justify-center', className)}
      {...tip.handlers}
    >
      <nav
        aria-label={label}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            stopDemo();
            setHovered(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') {
            setHovered(false);
            setDismissed(false);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
            setDismissed(false);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && isOpen) {
            e.preventDefault();
            stopDemo();
            setPinnedOpen(false);
            setDismissed(true);
            rootRef.current?.querySelector<HTMLElement>('[data-nav-avatar]')?.focus();
          }
        }}
        className={cn(
          'flex max-w-full items-center rounded-full p-4 transition-shadow duration-(--dur-base)',
          isModern
            ? 'bg-sidebar p-1.5 ring-[0.5px] ring-border'
            : 'border-[0.5px] border-border bg-background shadow-xs',
        )}
      >
        <div
          className={cn(
            'flex min-w-0 items-center',
            isModern && 'rounded-full bg-background px-2.5 py-2.5 shadow-xs ring-[0.5px] ring-border',
          )}
        >
          <button
            type="button"
            data-nav-avatar="true"
            aria-label="Menu"
            data-tip={isOpen ? 'Close menu' : 'Menu'}
            aria-expanded={isOpen}
            aria-controls={uid}
            onClick={() => {
              stopDemo();
              if (isOpen) {
                setPinnedOpen(false);
                setDismissed(true);
              } else {
                setPinnedOpen(true);
                setDismissed(false);
              }
            }}
            className="relative size-5 shrink-0 cursor-pointer self-start rounded-full outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
          >
            <span
              aria-hidden="true"
              className="block size-full rounded-full bg-cover bg-center shadow-[0_2px_4px_-2px_rgb(0_0_0/.1),0_4px_6px_-1px_rgb(0_0_0/.1)] ring-[0.5px] ring-sidebar"
              style={{ backgroundImage: `url("${avatar}")` }}
            />
          </button>

          <div
            id={uid}
            inert={!isOpen}
            className={cn(
              'grid min-w-0 transition-[grid-template-columns,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
              isOpen ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0',
            )}
          >
            <div className="-my-3 -mr-2 flex min-w-0 items-center overflow-hidden py-3 pr-2">
              <ul
                className={cn(
                  'm-0 flex min-w-0 list-none flex-nowrap items-center justify-center gap-x-5 gap-y-1 px-[54px] py-0 @max-[600px]:px-5 @max-[400px]:gap-x-3 @max-[400px]:px-3',
                  isOpen && '@max-[600px]:flex-wrap',
                )}
              >
                {items.map((item, idx) => {
                  const isCurrent = activeHref === item.href;
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        aria-current={isCurrent ? 'page' : undefined}
                        data-sim={simState.at === idx ? 'hover' : undefined}
                        onClick={(e) => {
                          stopDemo();
                          onItemClick?.(item, e);
                        }}
                        className={cn(
                          'block rounded-[calc(var(--radius)-2px)] text-sm leading-5 whitespace-nowrap no-underline outline-none transition-colors duration-(--dur-fast)',
                          'focus-visible:shadow-[0_0_0_2px_var(--focus)]',
                          isCurrent
                            ? 'text-foreground'
                            : 'text-muted-foreground hover:text-foreground data-[sim=hover]:text-foreground',
                        )}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>

              {!hideAppearance && (
                <button
                  type="button"
                  aria-label={activeAppearance === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  data-tip={activeAppearance === 'dark' ? 'Light mode' : 'Dark mode'}
                  data-sim={simState.at === -2 ? 'hover' : undefined}
                  onClick={() => {
                    stopDemo();
                    setMode(activeAppearance === 'dark' ? 'light' : 'dark');
                  }}
                  className={cn(
                    'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-background text-foreground outline-none [&_svg]:size-3',
                    'shadow-[0_2px_4px_-2px_rgb(0_0_0/.1),0_4px_6px_-1px_rgb(0_0_0/.1)] ring-[0.5px] ring-border',
                    'transition-transform duration-(--dur-fast) hover:scale-110 data-[sim=hover]:scale-110 active:scale-95 motion-reduce:transition-none',
                    focusRing,
                  )}
                >
                  {activeAppearance === 'dark' ? (
                    <Sun {...iconProps} aria-hidden="true" />
                  ) : (
                    <Moon {...iconProps} aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <span className="sr-only" aria-live="polite">
        {liveMsg}
      </span>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 13. gradient-button-1
// ============================================================================

export interface GradientButton1Props
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: React.ReactNode;
  href?: string;
  image?: string;
  glow?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
}

const GB_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 px-2.5 text-[13px]',
  md: 'h-8 px-2.5 text-sm',
  lg: 'h-10 px-4 text-[15px]',
};

export function GradientButton1({
  children,
  href,
  image,
  glow = '#fe71e5',
  size = 'md',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
  style: inlineStyle,
  onPointerDown,
  ...rest
}: GradientButton1Props) {
  const rootRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const styleVariant = useStyle(rootRef, variant);
  const isModern = styleVariant === 'modern';
  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  const [simState, setSimState] = useState('');

  useEffect(() => {
    if (!playing) return;
    const states = ['hover', 'press', 'hover', ''];
    const delays = [900, 1100, 180, 700];
    let step = 0;
    let timer = 0;
    const tick = () => {
      setSimState(states[step % states.length]);
      timer = window.setTimeout(tick, delays[step++ % delays.length]);
    };
    timer = window.setTimeout(tick, 600);
    return () => {
      window.clearTimeout(timer);
      setSimState('');
    };
  }, [playing]);

  const stopDemo = () => playing && setPlaying(false);

  useDemoRef(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => setPlaying(true),
      pause: stopDemo,
      replay: () => {
        setSimState('');
        setPlaying(true);
      },
      reset: () => {
        setPlaying(false);
        setSimState('');
      },
    },
  );

  const cls = cn(
    'rui-gradient-button-1 group/gb relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden font-medium whitespace-nowrap text-white select-none',
    'border-[0.5px] border-white',
    '[transition:box-shadow_var(--dur-slow)_var(--ease-in-out),translate_var(--dur-fast)_var(--ease-out),scale_var(--dur-fast)_var(--ease-out)] motion-reduce:transition-none',
    'active:translate-y-px active:scale-[.98] data-[sim=press]:translate-y-px data-[sim=press]:scale-[.98]',
    'outline-none focus-visible:ring-2 focus-visible:ring-(--focus) focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-50',
    isModern
      ? 'rounded-full shadow-[inset_0_1px_0_0_rgb(255_255_255/.45),0_6px_8px_-4px_var(--gb-glow)]'
      : 'rounded-control shadow-[0_6px_8px_-4px_var(--gb-glow)]',
    'hover:shadow-[0_10px_16px_-6px_var(--gb-glow)] data-[sim=hover]:shadow-[0_10px_16px_-6px_var(--gb-glow)]',
    GB_SIZES[size],
    className,
  );

  const cssVars = {
    '--gb-glow': `color-mix(in oklab, ${glow} 50%, transparent)`,
    ...inlineStyle,
  } as React.CSSProperties;

  const mesh = (
    <span
      aria-hidden="true"
      className="rui-gb-mesh absolute inset-0 -z-10 transition-transform duration-(--dur-slow) ease-(--ease-in-out) group-hover/gb:scale-[1.18] group-data-[sim=hover]/gb:scale-[1.18] group-data-[sim=press]/gb:scale-[1.18] motion-reduce:transition-none"
      style={image ? { background: `center / cover url("${image}")` } : undefined}
    >
      {!image && (
        <>
          <i
            className="rui-gb-blob"
            style={{ background: '#5b6dff', left: '-18%', top: '35%', animationDuration: '7s' }}
          />
          <i
            className="rui-gb-blob"
            style={{
              background: '#ff3dbb',
              left: '62%',
              top: '-45%',
              animationDuration: '9s',
              animationDelay: '-3s',
            }}
          />
          <i
            className="rui-gb-blob"
            style={{
              background: '#f06bd0',
              left: '22%',
              top: '30%',
              animationDuration: '8s',
              animationDelay: '-5s',
            }}
          />
          <i
            className="rui-gb-blob"
            style={{
              background: '#8f6bff',
              left: '78%',
              top: '40%',
              animationDuration: '10s',
              animationDelay: '-1s',
            }}
          />
          <i
            className="rui-gb-blob"
            style={{
              background: '#ff2fa8',
              left: '-10%',
              top: '-55%',
              animationDuration: '11s',
              animationDelay: '-7s',
            }}
          />
        </>
      )}
    </span>
  );

  const meshStyle = (
    <style>{`
      .rui-gb-mesh { background: #f6c6ee; }
      .rui-gb-blob { position: absolute; width: 62%; aspect-ratio: 1; border-radius: 9999px; filter: blur(9px); opacity: .9;
        animation: rui-gb-drift 8s ease-in-out infinite alternate; }
      @keyframes rui-gb-drift {
        0% { translate: 0 0; scale: 1; }
        33% { translate: 22% -18%; scale: 1.15; }
        66% { translate: -16% 14%; scale: .9; }
        100% { translate: 12% 20%; scale: 1.08; }
      }
      @media (prefers-reduced-motion: reduce) { .rui-gb-blob { animation: none; } }
    `}</style>
  );

  const inner = (
    <>
      {mesh}
      <span className="relative [text-shadow:0_1px_2px_rgb(120_20_110/.35)]">{children}</span>
    </>
  );

  if (href) {
    return (
      <>
        {meshStyle}
        <a
          ref={rootRef}
          href={href}
          data-style={styleVariant}
          data-sim={simState || undefined}
          onPointerDown={stopDemo}
          className={cls}
          style={cssVars}
        >
          {inner}
        </a>
      </>
    );
  }

  return (
    <>
      {meshStyle}
      <button
        ref={rootRef}
        type="button"
        data-style={styleVariant}
        data-sim={simState || undefined}
        onPointerDown={(e) => {
          stopDemo();
          onPointerDown?.(e);
        }}
        className={cls}
        style={cssVars}
        {...rest}
      >
        {inner}
      </button>
    </>
  );
}

// ============================================================================
// BATCH_5 Registry Export (all 13 slugs with default demo props)
// ============================================================================

const ocRefreshDemo = () => new Promise<void>((r) => setTimeout(r, 900));

export const BATCH_5: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'overview-card-3': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <OverviewCard3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      metrics={OC3_METRICS}
      periods={OC3_PERIODS}
      onRefresh={ocRefreshDemo}
      variant={variant}
    />
  ),
  'overview-card-4': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <OverviewCard4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      metrics={OC4_METRICS}
      periods={OC3_PERIODS}
      onRefresh={ocRefreshDemo}
      variant={variant}
    />
  ),
  'overview-card-5': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <OverviewCard5 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      periods={OC5_PERIODS}
      metrics={OC5_METRICS}
      defaultPeriod="12m"
      variant={variant}
    />
  ),
  'overview-item-1': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <OverviewItem1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} label="Total Invested" periods={OI1_PERIODS} variant={variant} />
  ),
  'payment-cards': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <PaymentCards autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} defaultCards={PC_DEFAULT_CARDS} variant={variant} />
  ),
  'payment-stack-small': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <PaymentStackSmall autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} cards={PSS_CARDS} variant={variant} />
  ),
  'paywall-1': ({ variant, autoplay, demoRef, onDemoChange }) => <Paywall1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...PAYWALL1_DEFAULT} variant={variant} />,
  'paywall-2': ({ variant, autoplay, demoRef, onDemoChange }) => <Paywall2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...PAYWALL2_DEFAULT} variant={variant} />,
  'paywall-3': ({ variant, autoplay, demoRef, onDemoChange }) => <Paywall3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...PAYWALL3_DEFAULT} variant={variant} />,
  'paywall-4': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <Paywall4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...PAYWALL4_DEFAULT} onPlayDemo={() => {}} variant={variant} />
  ),
  'testimonial-card-1': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <TestimonialCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} testimonials={TESTIMONIAL_DEFAULT} variant={variant} />
  ),
  'navigation-bar-1': ({ variant, autoplay, demoRef, onDemoChange }) => {
    const [current, setCurrent] = useState('#home');
    const [appearance, setAppearance] = useState<'light' | 'dark'>('light');
    return (
      <NavigationBar1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        current={current}
        onItemClick={(item, e) => {
          e.preventDefault();
          setCurrent(item.href);
        }}
        appearance={appearance}
        onAppearanceChange={setAppearance}
        variant={variant}
      />
    );
  },
  'gradient-button-1': ({ variant, autoplay, demoRef, onDemoChange }) => (
    <GradientButton1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} variant={variant}>Get Access</GradientButton1>
  ),
};
