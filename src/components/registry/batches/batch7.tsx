import React, {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Activity,
  Aperture,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  AudioLines,
  AudioWaveform,
  BellRing,
  BookOpenText,
  Brain,
  Cable,
  CalendarDays,
  ChartCandlestick,
  ChartNoAxesColumn,
  ChartPie,
  ChartScatter,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleCheck,
  CircleDashed,
  CircleDollarSign,
  CircleEllipsis,
  CirclePlus,
  CircleUserRound,
  Copy,
  CopyCheck,
  Download,
  Ellipsis,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Globe,
  Goal,
  Home,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  ListOrdered,
  ListTodo,
  LoaderCircle,
  LogOut,
  Mailbox,
  MessageSquare,
  MessageSquareDot,
  MessageSquareText,
  Mic,
  Minus,
  Monitor,
  MonitorDot,
  Moon,
  Newspaper,
  NotebookPen,
  PanelLeft,
  PanelLeftClose,
  PanelLeftDashed,
  PanelLeftOpen,
  PiggyBank,
  Plus,
  Presentation,
  ReceiptText,
  Repeat2,
  Scale,
  ScrollText,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  SlidersVertical,
  Sparkles,
  SquareUser,
  Sun,
  Trash2,
  TreePine,
  UserPlus,
  Users,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';

// ============================================================================
// Shared Helpers & Types
// ============================================================================

export type Variant = 'classic' | 'modern';

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset: () => void;
}

const STROKE = { strokeWidth: 1, absoluteStrokeWidth: true } as const;

function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}

const SPRING_LINEAR =
  'linear(0, 0.015, 0.055, 0.114, 0.186, 0.267, 0.352, 0.438, 0.522, 0.602, 0.677, 0.746, 0.808, 0.862, 0.909, 0.949, 0.982, 1.008, 1.029, 1.045, 1.056, 1.063, 1.067, 1.068, 1.067, 1.064, 1.06, 1.055, 1.05, 1.044, 1.038, 1.032, 1.027, 1.022, 1.017, 1.013, 1.009, 1.006, 1.003, 1.001, 1)';

const DUR = { fast: 140, base: 240, slow: 420, spring: 520 } as const;

const EASE = {
  out: 'cubic-bezier(.22,1,.36,1)',
  layout: 'cubic-bezier(.32,.72,0,1)',
  inOut: 'cubic-bezier(.65,0,.35,1)',
  get spring() {
    return typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', 'linear(0, 1)')
      ? SPRING_LINEAR
      : 'cubic-bezier(.34,1.36,.64,1)';
  },
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getScale(el: HTMLElement | null): number {
  return (el && el.offsetWidth && el.getBoundingClientRect().width / el.offsetWidth) || 1;
}

const subscribeStyleAttr = (cb: () => void) => {
  if (typeof MutationObserver === 'undefined') return () => {};
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-style'],
    subtree: true,
  });
  return () => obs.disconnect();
};

function useVariant(ref: React.RefObject<HTMLElement | null>, variant?: Variant): Variant {
  const getSnapshot = useCallback((): Variant | null => {
    const val = ref.current?.parentElement?.closest('[data-style]')?.getAttribute('data-style');
    return val === 'modern' || val === 'classic' ? val : null;
  }, [ref]);
  const inherited = useSyncExternalStore(subscribeStyleAttr, getSnapshot, () => null);
  return variant ?? inherited ?? 'classic';
}

function useDemo(
  {
    demoRef,
    onDemoChange,
  }: { demoRef?: React.Ref<DemoHandle>; onDemoChange?: (playing: boolean) => void },
  playing: boolean,
  controls: DemoHandle,
) {
  const controlsRef = useRef(controls);
  const cbRef = useRef(onDemoChange);
  useLayoutEffect(() => {
    controlsRef.current = controls;
    cbRef.current = onDemoChange;
  });
  useImperativeHandle(
    demoRef,
    () => ({
      play: () => controlsRef.current.play(),
      pause: () => controlsRef.current.pause(),
      replay: () => controlsRef.current.replay(),
      reset: () => controlsRef.current.reset(),
    }),
    [],
  );
  useEffect(() => {
    cbRef.current?.(playing);
  }, [playing]);
}

function useTooltip(containerRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{
    text: string;
    x: number;
    y: number;
    below: boolean;
    align: 'start' | 'center' | 'end';
    show: boolean;
  }>({ text: '', x: 0, y: 0, below: false, align: 'center', show: false });

  const targetRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef(0);
  const lastHideRef = useRef(0);

  const updatePos = useCallback(
    (el: HTMLElement, show: boolean) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;
      const scale = getScale(containerRef.current);
      const r = el.getBoundingClientRect();
      const rel = {
        left: (r.left - box.left) / scale,
        right: (r.right - box.left) / scale,
        top: (r.top - box.top) / scale,
        bottom: (r.bottom - box.top) / scale,
      };
      const w = box.width / scale;
      const below = rel.top < 36;
      const align: 'start' | 'center' | 'end' =
        w - rel.right < 48 ? 'end' : rel.left < 48 ? 'start' : 'center';
      const x =
        align === 'end' ? rel.right : align === 'start' ? rel.left : (rel.left + rel.right) / 2;
      setTip({
        text: el.dataset.tip ?? '',
        x,
        y: below ? rel.bottom + 8 : rel.top - 8,
        below,
        align,
        show,
      });
    },
    [containerRef],
  );

  const showTip = (el: HTMLElement, immediate = false) => {
    window.clearTimeout(timerRef.current);
    const warm = tip.show || performance.now() - lastHideRef.current < 400;
    const run = () => {
      targetRef.current = el;
      updatePos(el, true);
    };
    if (immediate || warm) run();
    else timerRef.current = window.setTimeout(run, 450);
  };

  const hideTip = () => {
    window.clearTimeout(timerRef.current);
    if (targetRef.current) lastHideRef.current = performance.now();
    targetRef.current = null;
    setTip((prev) => ({ ...prev, show: false }));
  };

  const refresh = useCallback(() => {
    if (targetRef.current) updatePos(targetRef.current, true);
  }, [updatePos]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const tx = tip.align === 'end' ? '-100%' : tip.align === 'start' ? '0' : '-50%';

  return {
    handlers: {
      onPointerOver: (e: React.PointerEvent) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && !(el as HTMLButtonElement).disabled) showTip(el);
        else hideTip();
      },
      onPointerLeave: hideTip,
      onFocus: (e: React.FocusEvent) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && el.matches(':focus-visible')) showTip(el, true);
      },
      onBlur: hideTip,
    },
    node: (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-50 rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform] duration-[140ms,240ms] ease-[ease,cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
        style={{
          left: tip.x,
          top: tip.y,
          transformOrigin: tip.below ? 'top' : 'bottom',
          transform: `translate(${tx}, ${
            tip.below ? `${tip.show ? 0 : -3}px` : `calc(-100% + ${3 * Number(!tip.show)}px)`
          }) scale(${tip.show ? 1 : 0.96})`,
          opacity: Number(!!tip.show),
        }}
      >
        {tip.text}
      </div>
    ),
    refresh,
  };
}

function ResizeHandle({
  width,
  min,
  max,
  defaultWidth,
  onChange,
  onDraggingChange,
  label = 'Resize sidebar',
}: {
  width: number;
  min: number;
  max: number;
  defaultWidth: number;
  onChange: (w: number) => void;
  onDraggingChange: (dragging: boolean) => void;
  label?: string;
}) {
  const dragRef = useRef<{ x: number; w: number } | null>(null);
  const [resizing, setResizing] = useState(false);
  const clamp = (w: number) => Math.round(Math.min(max, Math.max(min, w)));
  const setDrag = (active: boolean) => {
    setResizing(active);
    onDraggingChange(active);
    document.documentElement.style.cursor = active ? 'col-resize' : '';
    document.documentElement.style.userSelect = active ? 'none' : '';
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-resizing={resizing || undefined}
      onPointerDown={(e) => {
        if (e.button === 0) {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { x: e.clientX, w: width };
          setDrag(true);
        }
      }}
      onPointerMove={(e) => {
        if (dragRef.current) onChange(clamp(dragRef.current.w + e.clientX - dragRef.current.x));
      }}
      onPointerUp={() => {
        dragRef.current = null;
        setDrag(false);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        setDrag(false);
      }}
      onDoubleClick={() => onChange(defaultWidth)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 32 : 8;
        const next =
          e.key === 'ArrowRight'
            ? width + step
            : e.key === 'ArrowLeft'
              ? width - step
              : e.key === 'Home'
                ? min
                : e.key === 'End'
                  ? max
                  : null;
        if (next != null) {
          e.preventDefault();
          onChange(clamp(next));
        }
      }}
      className={cn(
        'group/resize absolute top-0 right-0 bottom-0 z-20 w-2 cursor-col-resize touch-none',
        'after:absolute after:inset-y-2 after:right-0 after:w-0.5 after:rounded-full after:bg-transparent after:transition-colors after:duration-(--dur-fast)',
        'hover:after:bg-border data-resizing:after:bg-ring focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--focus)',
      )}
    />
  );
}

// ============================================================================
// 1. promotional-modal-1
// ============================================================================

const PM_FOCUS = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';
const PM_BTN = cn(
  'flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 text-sm leading-5 whitespace-nowrap no-underline shadow-xs transition-[background-color,color,opacity] duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0',
  PM_FOCUS,
);

function PromoLogo({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <span
      aria-hidden={true}
      className={cn(
        'relative block size-[52px] shrink-0 overflow-hidden rounded-xl bg-[#0a0d12] bg-cover bg-center shadow-[0_25px_50px_-12px_rgb(104_37_142/.29)]',
        className,
      )}
      style={{
        backgroundImage:
          'url(data:image/webp;base64,UklGRvwAAABXRUJQVlA4IPAAAADQCQCdASowADAAPn0ykkgkoyGhPGgAkA+JbACdMri6f8ByH/Lz9l50PCRnygIDyNsgf6oiiMFZr//rJZP+mzJ8qRzoMlLhR1p1WKxsMu03Z/O10Ne5QLgA/qFeUxJvMKzIZw32OPQf/6TvGhy/mxu+/bLmzK2OJD376L5Dvd4SiXWcYt9zvIX4Kw+OI9WKN3Hx8HzebwRZN+M6HeK8dX4ZPXMKxKK3iX4Dq0XO/f86zr6IQ2cFOSTIdszOpJEz6y8QswFHtZIxGMMdhKL7L5YiorHi4Cg+YShNSO0kracQ5Cznqf+EfOsSLSTRAeM7oAA=)',
      }}
    >
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_rgb(255_255_255/.1)]" />
      <svg viewBox="0 0 52 52" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <rect
          x="10.7"
          y="19.3"
          width="30.7"
          height="13.3"
          rx="6.65"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="4"
        />
      </svg>
    </span>
  );
}

export interface PromotionalModal1Props {
  variant?: Variant;
  title: string;
  description?: string;
  logo?: React.ReactNode;
  offer?: string;
  code?: string;
  onCopy?: (code: string) => void;
  primaryLabel?: string;
  primaryHref?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delay?: number;
  remember?: string;
  rememberDays?: number;
  contained?: boolean;
  inline?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

function PromotionalModal1({
  variant,
  title,
  description,
  logo,
  offer,
  code,
  onCopy,
  primaryLabel = 'See pricing',
  primaryHref,
  onPrimary,
  secondaryLabel = 'Keep exploring',
  open,
  defaultOpen = true,
  onOpenChange,
  delay = 0,
  remember,
  rememberDays = 7,
  contained = false,
  inline = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: PromotionalModal1Props) {
  const ref = useRef<HTMLDivElement>(null);
  const tip = useTooltip(ref);
  const resolvedVariant = useVariant(ref, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen && !delay && !remember);
  const isOpen = open ?? internalOpen;
  const [mounted, setMounted] = useState(isOpen);
  const [live, setLive] = useState('');
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (open !== undefined || !defaultOpen) return;
    if (remember) {
      try {
        const ts = Number(localStorage.getItem(remember));
        if (ts && Date.now() - ts < 864e5 * rememberDays) return;
      } catch {}
    }
    if (!delay && !remember) return;
    const t = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(t);
  }, []);

  const close = () => {
    const hadFocus = ref.current?.contains(document.activeElement);
    setOpen(false);
    announce('Offer closed.');
    if (remember) {
      try {
        localStorage.setItem(remember, String(Date.now()));
      } catch {}
    }
    if (hadFocus) {
      requestAnimationFrame(() => {
        if (restoreFocusRef.current?.isConnected) {
          restoreFocusRef.current.focus({ preventScroll: true });
        }
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      return;
    }
    const el = ref.current;
    if (!el) {
      setMounted(false);
      return;
    }
    const rm = prefersReducedMotion();
    const anim = el.animate(
      rm
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateY(8px) scale(.98)' },
          ],
      { duration: rm ? DUR.fast : 200, easing: EASE.out, fill: 'forwards' },
    );
    anim.onfinish = () => setMounted(false);
    return () => anim.cancel();
  }, [isOpen]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!mounted || !isOpen || !el) return;
    const rm = prefersReducedMotion();
    el.animate(
      rm
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: 'translateY(16px) scale(.96)' },
            { opacity: 1, transform: 'none' },
          ],
      rm ? { duration: DUR.fast, easing: EASE.out } : { duration: DUR.spring, easing: EASE.spring },
    );
  }, [mounted]);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);
  const showCopied = () => {
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };
  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard?.writeText(code);
    } catch {}
    showCopied();
    onCopy?.(code);
    announce(`Copied ${code}.`);
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ setOpen, showCopied });
  useLayoutEffect(() => {
    demoCtrlRef.current = { setOpen, showCopied };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
    }
  };
  const replayDemo = () => {
    stopDemo();
    setDemoRun((r) => r + 1);
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const ctrl = () => demoCtrlRef.current;
    (async () => {
      try {
        ctrl().setOpen(false);
        await wait(700);
        for (;;) {
          ctrl().setOpen(true);
          await wait(2000);
          ctrl().showCopied();
          await wait(2400);
          ctrl().setOpen(false);
          await wait(1600);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      setCopied(false);
      setOpen(true);
    },
  });

  const liveNode = (
    <p className="sr-only" aria-live="polite">
      {live}
    </p>
  );

  if (!mounted) return liveNode;

  const headerNode = (
    <div className="relative flex flex-col gap-8">
      {logo ?? <PromoLogo />}
      <div className="flex flex-col gap-3.5">
        <h2 id={`${id}-t`} className="m-0 pr-8 text-base leading-[18px] font-medium text-foreground">
          {title}
        </h2>
        {description && (
          <p id={`${id}-d`} className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        aria-label="Close"
        data-tip="Close"
        onClick={close}
        className={cn(
          'absolute -top-1 -right-1 grid size-6 cursor-pointer place-items-center rounded-control text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground [&_svg]:size-4',
          PM_FOCUS,
        )}
      >
        <X {...STROKE} />
      </button>
    </div>
  );

  const codeNode = code && (
    <div className="flex min-h-9 items-center gap-1 rounded-md border-[0.5px] border-border bg-sidebar py-1 pr-1.5 pl-3 shadow-xs">
      <p className="m-0 min-w-0 flex-1 py-1 text-sm leading-5 text-muted-foreground">
        {offer && <>{offer} </>}
        <code className="font-mono text-sm text-foreground">{code}</code>
      </p>
      <button
        type="button"
        aria-label={copied ? `Copied ${code}` : `Copy code ${code}`}
        data-tip={copied ? 'Copied' : 'Copy code'}
        onClick={() => {
          stopDemo();
          handleCopy();
        }}
        className={cn(
          'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
          PM_FOCUS,
        )}
      >
        {copied ? <Check {...STROKE} /> : <Copy {...STROKE} />}
      </button>
    </div>
  );

  const primaryClass = cn(PM_BTN, 'bg-primary text-primary-foreground hover:opacity-90');
  const actionsNode = (
    <div className={cn('flex gap-2', isModern && 'px-2 pt-1 pb-2')}>
      {primaryHref ? (
        <a href={primaryHref} onClick={onPrimary} className={primaryClass}>
          <ArrowRight {...STROKE} />
          {primaryLabel}
        </a>
      ) : (
        <button type="button" onClick={onPrimary} className={primaryClass}>
          <ArrowRight {...STROKE} />
          {primaryLabel}
        </button>
      )}
      <button
        type="button"
        onClick={close}
        className={cn(
          PM_BTN,
          'border-[0.5px] border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        {secondaryLabel}
      </button>
    </div>
  );

  return (
    <>
      {liveNode}
      <div
        ref={ref}
        {...tip.handlers}
        role="dialog"
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        data-style={resolvedVariant}
        onPointerDown={stopDemo}
        onFocus={(e) => {
          stopDemo();
          const rel = e.relatedTarget as HTMLElement | null;
          if (rel && !e.currentTarget.contains(rel)) restoreFocusRef.current = rel;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            close();
          }
        }}
        className={cn(
          'rui-promo z-50 w-[400px] max-w-[calc(100%-2rem)] origin-bottom-right text-left',
          inline
            ? 'relative'
            : contained
              ? 'absolute right-4 bottom-4 @md:right-5 @md:bottom-5'
              : 'fixed right-4 bottom-4 sm:right-5 sm:bottom-5',
          'shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
          isModern
            ? 'flex w-[420px] flex-col gap-2.5 rounded-2xl border border-border bg-sidebar p-1'
            : 'rounded-xl bg-background p-5 dark:ring-[0.5px] dark:ring-border',
          className,
        )}
      >
        {tip.node}
        {isModern ? (
          <>
            <div className="flex flex-col gap-8 rounded-xl border border-border bg-background p-5 shadow-xs">
              {headerNode}
              {codeNode}
            </div>
            {actionsNode}
          </>
        ) : (
          <div className="flex flex-col gap-8">
            {headerNode}
            <div className="flex flex-col gap-5">
              {codeNode}
              {actionsNode}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const PROMOTIONAL_MODAL_1_DATA = {
  title: 'Like this AI-native CRM? Make it yours.',
  description: 'This demo is Refined: the full Next.js codebase behind every screen. Pay once, own the code.',
  offer: 'Launch week: 30% off with',
  code: 'LAUNCH30',
  primaryLabel: 'See pricing',
  primaryHref: '#pricing',
  secondaryLabel: 'Keep exploring',
};

const PromotionalModal1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid h-[560px] w-full place-items-center">
      {!open && (
        <div className="[grid-area:1/1]">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 cursor-pointer rounded-control border-[0.5px] border-border bg-background px-3 text-sm text-foreground shadow-xs hover:bg-muted"
          >
            Show the offer again
          </button>
        </div>
      )}
      <PromotionalModal1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        {...PROMOTIONAL_MODAL_1_DATA}
        inline
        className="[grid-area:1/1]"
        variant={variant}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
};

// ============================================================================
// 2. promotional-modal-2
// ============================================================================

const PM2_DEFAULT_COLORS: [string, string, string, string] = ['#fbe8fd', '#d946ef', '#f0abfc', '#fed7aa'];

function MeshCover({ colors }: { colors: [string, string, string, string] }) {
  const [c0, c1, c2, c3] = colors;
  const blob = 'absolute rounded-full';
  return (
    <span
      aria-hidden={true}
      className="relative block h-[120px] w-full overflow-hidden rounded-lg border-[0.5px] border-background"
      style={{ background: c0 }}
    >
      <span
        className={cn(blob, 'rui-pm2-b1 -bottom-1/2 -left-[10%] h-[150%] w-[55%]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
      <span
        className={cn(blob, 'rui-pm2-b2 -top-[60%] left-[25%] h-[140%] w-[45%]')}
        style={{ background: `radial-gradient(closest-side, ${c2}, transparent)` }}
      />
      <span
        className={cn(blob, 'rui-pm2-b3 -right-[10%] -bottom-[40%] h-[150%] w-[50%]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
      <span
        className={cn(blob, 'rui-pm2-b1 top-[10%] right-[5%] h-[80%] w-[35%] [animation-delay:-6s]')}
        style={{ background: `radial-gradient(closest-side, ${c3}, transparent)` }}
      />
      <span className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgb(255_255_255/.55)_45%,transparent_60%)]" />
      <style>{`
        @keyframes rui-pm2-p1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(18%,-10%) scale(1.12); } }
        @keyframes rui-pm2-p2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-20%,15%) scale(.9); } }
        @keyframes rui-pm2-p3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-15%,-12%) scale(1.1); } }
        .rui-pm2-b1 { animation: rui-pm2-p1 12s ease-in-out infinite; }
        .rui-pm2-b2 { animation: rui-pm2-p2 15s ease-in-out infinite; }
        .rui-pm2-b3 { animation: rui-pm2-p3 10s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-pm2-b1, .rui-pm2-b2, .rui-pm2-b3 { animation: none; } }
      `}</style>
    </span>
  );
}

export interface PromotionalModal2Props {
  variant?: Variant;
  title: string;
  description?: string;
  cover?: React.ReactNode;
  meshColors?: [string, string, string, string];
  primaryLabel?: string;
  primaryHref?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delay?: number;
  remember?: string;
  rememberDays?: number;
  contained?: boolean;
  inline?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

function PromotionalModal2({
  variant,
  title,
  description,
  cover,
  meshColors = PM2_DEFAULT_COLORS,
  primaryLabel = 'See pricing',
  primaryHref,
  onPrimary,
  secondaryLabel = 'Keep exploring',
  open,
  defaultOpen = true,
  onOpenChange,
  delay = 0,
  remember,
  rememberDays = 7,
  contained = false,
  inline = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: PromotionalModal2Props) {
  const ref = useRef<HTMLDivElement>(null);
  const tip = useTooltip(ref);
  const resolvedVariant = useVariant(ref, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen && !delay && !remember);
  const isOpen = open ?? internalOpen;
  const [mounted, setMounted] = useState(isOpen);
  const [live, setLive] = useState('');
  const demoActive = useRef(false);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (open !== undefined || !defaultOpen) return;
    if (remember) {
      try {
        const ts = Number(localStorage.getItem(remember));
        if (ts && Date.now() - ts < 864e5 * rememberDays) return;
      } catch {}
    }
    if (!delay && !remember) return;
    const t = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(t);
  }, []);

  const close = () => {
    const hadFocus = ref.current?.contains(document.activeElement);
    setOpen(false);
    if (!demoActive.current) setLive('Offer closed.');
    if (remember) {
      try {
        localStorage.setItem(remember, String(Date.now()));
      } catch {}
    }
    if (hadFocus) {
      requestAnimationFrame(() => {
        if (restoreFocusRef.current?.isConnected) {
          restoreFocusRef.current.focus({ preventScroll: true });
        }
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      return;
    }
    const el = ref.current;
    if (!el) {
      setMounted(false);
      return;
    }
    const rm = prefersReducedMotion();
    const anim = el.animate(
      rm
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateY(8px) scale(.98)' },
          ],
      { duration: rm ? DUR.fast : 200, easing: EASE.out, fill: 'forwards' },
    );
    anim.onfinish = () => setMounted(false);
    return () => anim.cancel();
  }, [isOpen]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!mounted || !isOpen || !el) return;
    const rm = prefersReducedMotion();
    el.animate(
      rm
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: 'translateY(16px) scale(.96)' },
            { opacity: 1, transform: 'none' },
          ],
      rm ? { duration: DUR.fast, easing: EASE.out } : { duration: DUR.spring, easing: EASE.spring },
    );
  }, [mounted]);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ setOpen });
  useLayoutEffect(() => {
    demoCtrlRef.current = { setOpen };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
    }
  };
  const replayDemo = () => {
    stopDemo();
    setDemoRun((r) => r + 1);
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const ctrl = () => demoCtrlRef.current;
    (async () => {
      try {
        ctrl().setOpen(false);
        await wait(700);
        for (;;) {
          ctrl().setOpen(true);
          await wait(4400);
          ctrl().setOpen(false);
          await wait(1600);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      setOpen(true);
    },
  });

  const liveNode = (
    <p className="sr-only" aria-live="polite">
      {live}
    </p>
  );

  if (!mounted) return liveNode;

  const contentNode = (
    <div className="flex flex-col gap-7">
      {cover ?? <MeshCover colors={meshColors} />}
      <div className={cn('flex flex-col gap-3.5', !isModern && 'p-1')}>
        <h2 id={`${id}-t`} className="m-0 text-base leading-[18px] font-[440] text-foreground">
          {title}
        </h2>
        {description && (
          <p id={`${id}-d`} className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );

  const primaryClass = cn(PM_BTN, 'bg-primary text-primary-foreground hover:opacity-90');
  const actionsNode = (
    <div className={cn('flex gap-2', isModern && 'px-2 pt-1 pb-2')}>
      <button
        type="button"
        onClick={close}
        className={cn(
          PM_BTN,
          'border-[0.5px] border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        {secondaryLabel}
      </button>
      {primaryHref ? (
        <a href={primaryHref} onClick={onPrimary} className={primaryClass}>
          <ArrowRight {...STROKE} />
          {primaryLabel}
        </a>
      ) : (
        <button type="button" onClick={onPrimary} className={primaryClass}>
          <ArrowRight {...STROKE} />
          {primaryLabel}
        </button>
      )}
    </div>
  );

  return (
    <>
      {liveNode}
      <div
        ref={ref}
        {...tip.handlers}
        role="dialog"
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        data-style={resolvedVariant}
        onPointerDown={stopDemo}
        onFocus={(e) => {
          stopDemo();
          const rel = e.relatedTarget as HTMLElement | null;
          if (rel && !e.currentTarget.contains(rel)) restoreFocusRef.current = rel;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            close();
          }
        }}
        className={cn(
          'rui-promo-2 z-50 w-[400px] max-w-[calc(100%-2rem)] origin-bottom-right text-left',
          inline
            ? 'relative'
            : contained
              ? 'absolute right-4 bottom-4 @md:right-5 @md:bottom-5'
              : 'fixed right-4 bottom-4 sm:right-5 sm:bottom-5',
          'shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
          isModern
            ? 'flex w-[420px] flex-col gap-2.5 rounded-2xl border border-border bg-sidebar p-1'
            : 'rounded-xl bg-background p-3.5 dark:ring-[0.5px] dark:ring-border',
          className,
        )}
      >
        {tip.node}
        {isModern ? (
          <>
            <div className="rounded-xl border border-border bg-background p-3.5 pb-5 shadow-xs">
              {contentNode}
            </div>
            {actionsNode}
          </>
        ) : (
          <div className="flex flex-col gap-6">
            {contentNode}
            {actionsNode}
          </div>
        )}
      </div>
    </>
  );
}

const PROMOTIONAL_MODAL_2_DATA = {
  title: 'Like this AI-native CRM? Make it yours.',
  description: 'This demo is Refined: the full Next.js codebase behind every screen. Pay once, own the code.',
  primaryLabel: 'See pricing',
  primaryHref: '#pricing',
  secondaryLabel: 'Keep exploring',
};

const PromotionalModal2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid h-[460px] w-full place-items-center">
      {!open && (
        <div className="[grid-area:1/1]">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 cursor-pointer rounded-control border-[0.5px] border-border bg-background px-3 text-sm text-foreground shadow-xs hover:bg-muted"
          >
            Show the offer again
          </button>
        </div>
      )}
      <PromotionalModal2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        {...PROMOTIONAL_MODAL_2_DATA}
        inline
        className="[grid-area:1/1]"
        variant={variant}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
};

// ============================================================================
// 3. selective-table-1
// ============================================================================

const TABLE_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function extractNodeText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((c) => extractNodeText(c)).join('');
  if (typeof node === 'object' && 'props' in node) {
    return extractNodeText((node as React.ReactElement<{ children?: React.ReactNode }>).props.children);
  }
  return '';
}

function TableCheckbox({
  checked,
  mixed = false,
  label,
  sim,
  onChange,
}: {
  checked: boolean;
  mixed?: boolean;
  label: string;
  sim?: boolean;
  onChange: (e: React.MouseEvent<HTMLInputElement>) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = mixed;
  }, [mixed]);
  const active = checked || mixed;
  return (
    <span
      data-focus-ring={true}
      className="relative grid size-[24px] shrink-0 place-items-center rounded-control has-[input:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
    >
      <input
        ref={inputRef}
        type="checkbox"
        aria-label={label}
        checked={checked}
        data-sim={sim || undefined}
        onChange={() => {}}
        onClick={onChange}
        className="peer absolute inset-0 m-0 size-[24px] cursor-pointer appearance-none rounded-control outline-none"
      />
      <span
        aria-hidden={true}
        className={cn(
          'pointer-events-none grid size-4 place-items-center rounded-[max(0px,calc(var(--radius)-6px))] border-[0.5px] shadow-xs transition-colors duration-(--dur-fast)',
          active
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-input bg-background peer-hover:border-ring peer-data-sim:border-ring',
        )}
      >
        {active && (mixed ? <Minus strokeWidth={2} className="size-3" /> : <Check strokeWidth={2} className="size-3" />)}
      </span>
    </span>
  );
}

interface SelectiveColumn<T> {
  id: string;
  header: string;
  width?: number | string;
  align?: 'start' | 'end';
  mono?: boolean;
  muted?: boolean;
  truncate?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  cell: (row: T) => React.ReactNode;
}

interface SelectiveAction<T> {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  onAction: (rows: T[]) => void;
}

interface SortState {
  column: string;
  dir: 'ascending' | 'descending';
}

function SelectiveTable1<T>({
  columns,
  rows,
  rowKey,
  rowLabel,
  caption,
  showCaption = false,
  selected,
  defaultSelected = [],
  onSelectionChange,
  actions = [],
  selectedLabel = (n) => `${n} selected`,
  copyText,
  onCopy,
  defaultSort,
  onSortChange,
  minWidth = 560,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  columns: SelectiveColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowLabel: (row: T) => string;
  caption: string;
  showCaption?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (keys: string[]) => void;
  actions?: SelectiveAction<T>[];
  selectedLabel?: (n: number) => string;
  copyText?: (row: T) => string;
  onCopy?: (row: T, text: string) => void;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState | null) => void;
  minWidth?: number;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  const rowOffsetsRef = useRef<Map<string, number>>(new Map());

  useLayoutEffect(() => {
    const tbody = tbodyRef.current;
    if (!tbody) return;
    const next = new Map<string, number>();
    const trs = tbody.querySelectorAll<HTMLTableRowElement>(':scope > tr[data-key]');
    trs.forEach((tr) => next.set(tr.dataset.key!, tr.offsetTop));
    if (!prefersReducedMotion()) {
      trs.forEach((tr) => {
        const prevTop = rowOffsetsRef.current.get(tr.dataset.key!);
        const nextTop = next.get(tr.dataset.key!);
        if (prevTop !== undefined && nextTop !== undefined && Math.abs(prevTop - nextTop) > 0.5) {
          tr.animate([{ transform: `translateY(${prevTop - nextTop}px)` }, { transform: 'none' }], {
            duration: DUR.slow,
            easing: EASE.layout,
          });
        }
      });
    }
    rowOffsetsRef.current = next;
  });

  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const tip = useTooltip(rootRef);
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);
  const [live, setLive] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.id === sort.column);
    if (!col) return rows;
    const getVal = col.sortValue ?? ((r: T) => extractNodeText(col.cell(r)));
    const next = [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      return typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : TABLE_COLLATOR.compare(String(va), String(vb));
    });
    return sort.dir === 'descending' ? next.reverse() : next;
  }, [rows, columns, sort]);

  const [internalSel, setInternalSel] = useState<string[]>(defaultSelected);
  const validKeys = useMemo(() => new Set(rows.map(rowKey)), [rows, rowKey]);
  const selKeys = (selected ?? internalSel).filter((k) => validKeys.has(k));
  const lastClickedIdx = useRef<number | null>(null);

  const updateSelection = (next: string[]) => {
    setInternalSel(next);
    onSelectionChange?.(next);
    announce(next.length ? `${selectedLabel(next.length)}.` : 'Selection cleared.');
  };

  const allSelected = sortedRows.length > 0 && selKeys.length === sortedRows.length;
  const someSelected = selKeys.length > 0 && !allSelected;
  const selectedRows = sortedRows.filter((r) => selKeys.includes(rowKey(r)));

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimer = useRef(0);
  const handleCopyRow = async (row: T) => {
    if (!copyText) return;
    const txt = copyText(row);
    try {
      await navigator.clipboard?.writeText(txt);
    } catch {}
    setCopiedKey(rowKey(row));
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1800);
    onCopy?.(row, txt);
    announce(`Copied ${rowLabel(row)}.`);
  };
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  useEffect(() => tip.refresh(), [copiedKey, tip.refresh]);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ sorted: sortedRows, setSelState: setInternalSel, actions });
  useLayoutEffect(() => {
    demoCtrlRef.current = { sorted: sortedRows, setSelState: setInternalSel, actions };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || rows.length < 2) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const pulse = async (target: string, ms = 420) => {
      setSimTarget(target);
      await wait(ms);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          const sorted = demoCtrlRef.current.sorted;
          const picks = [1, 3].filter((i) => i < sorted.length).map((i) => rowKey(sorted[i]));
          const acc: string[] = [];
          for (const k of picks) {
            await pulse(`row:${k}`);
            acc.push(k);
            demoCtrlRef.current.setSelState([...acc]);
            await wait(700);
          }
          await wait(600);
          for (const act of demoCtrlRef.current.actions) {
            await pulse(`act:${act.id}`, 900);
            await wait(250);
          }
          await pulse('clear');
          demoCtrlRef.current.setSelState([]);
          await wait(1200);
          await pulse('all');
          demoCtrlRef.current.setSelState(demoCtrlRef.current.sorted.map(rowKey));
          await wait(1600);
          await pulse('all');
          demoCtrlRef.current.setSelState([]);
          await wait(1400);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, demoRun, rows.length, rowKey]);

  const resetDemo = () => {
    stopDemo();
    setInternalSel(defaultSelected);
    setSort(defaultSort ?? null);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const lastColIdx = columns.length - 1;
  const lastRowIdx = sortedRows.length - 1;
  const copyBtnClass = cn(
    'grid size-6 shrink-0 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
    PM_FOCUS,
  );

  const tableNode = (
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-5" style={{ minWidth }}>
      <caption id={`${id}-c`} className="sr-only">
        {caption}
      </caption>
      <colgroup>
        {columns.map((c) => (
          <col
            key={c.id}
            style={c.width !== undefined ? { width: typeof c.width === 'number' ? `${c.width}px` : c.width } : undefined}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((col, colIdx) => {
            const sortDir = sort?.column === col.id ? sort.dir : undefined;
            const isEnd = col.align === 'end';
            const SortIcon =
              sortDir === 'ascending' ? ChevronUp : sortDir === 'descending' ? ChevronDown : ChevronsUpDown;
            return (
              <th
                key={col.id}
                scope="col"
                aria-sort={col.sortable ? sortDir ?? 'none' : undefined}
                className={cn(
                  'h-10 p-2 align-middle font-[440] text-secondary-foreground',
                  isModern ? 'bg-transparent' : 'border-b-[0.5px] bg-sidebar border-border',
                  colIdx < lastColIdx && !isModern && 'border-r-[0.5px] border-border',
                )}
              >
                <div className="flex items-center gap-2.5">
                  {colIdx === 0 && (
                    <span className="pl-1">
                      <TableCheckbox
                        checked={allSelected}
                        mixed={someSelected}
                        label="Select all rows"
                        sim={simTarget === 'all'}
                        onChange={() => {
                          stopDemo();
                          updateSelection(allSelected ? [] : sortedRows.map(rowKey));
                        }}
                      />
                    </span>
                  )}
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopDemo();
                        const nextSort: SortState | null =
                          sort?.column !== col.id
                            ? { column: col.id, dir: 'ascending' }
                            : sort.dir === 'ascending'
                              ? { column: col.id, dir: 'descending' }
                              : null;
                        setSort(nextSort);
                        onSortChange?.(nextSort);
                        announce(nextSort ? `Sorted by ${col.header}, ${nextSort.dir}.` : 'Sort cleared.');
                      }}
                      className={cn(
                        'flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-control py-1.5 font-[440] transition-colors duration-(--dur-fast) hover:bg-muted',
                        colIdx === 0 ? 'pr-2 pl-0' : 'px-2',
                        PM_FOCUS,
                        isEnd ? 'justify-end text-right' : 'justify-between text-left',
                      )}
                    >
                      <span className="min-w-0 truncate">{col.header}</span>
                      <SortIcon
                        {...STROKE}
                        aria-hidden={true}
                        className={cn('size-3.5 shrink-0', sortDir ? 'text-foreground' : 'text-muted-foreground')}
                      />
                    </button>
                  ) : (
                    <span
                      className={cn(
                        'block min-w-0 flex-1 truncate py-1.5',
                        colIdx === 0 ? 'pr-2' : 'px-2',
                        isEnd ? 'text-right' : 'text-left',
                      )}
                    >
                      {col.header}
                    </span>
                  )}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody ref={tbodyRef}>
        {sortedRows.map((row, rowIdx) => {
          const key = rowKey(row);
          const isSel = selKeys.includes(key);
          const label = rowLabel(row);
          const isLastRow = rowIdx === lastRowIdx;
          return (
            <tr key={key} data-key={key} data-selected={isSel || undefined}>
              {columns.map((col, colIdx) => {
                const cellNode = col.cell(row);
                const trunc = col.truncate ?? true;
                const isMuted = col.muted ?? colIdx > 0;
                const text = extractNodeText(cellNode);
                return (
                  <td
                    key={col.id}
                    className={cn(
                      'h-11 p-2 align-middle transition-colors duration-(--dur-fast)',
                      isSel ? 'bg-sidebar' : isModern && 'bg-background',
                      !isLastRow && 'border-b-[0.5px] border-border',
                      colIdx < lastColIdx && 'border-r-[0.5px] border-border',
                      isModern && rowIdx === 0 && 'border-t-[0.5px] border-t-border',
                      isModern && colIdx === 0 && 'border-l-[0.5px] border-l-border',
                      isModern && colIdx === lastColIdx && 'border-r-[0.5px] border-r-border',
                      isModern && isLastRow && 'border-b-[0.5px] border-b-border',
                      isModern && rowIdx === 0 && colIdx === 0 && 'rounded-tl-lg',
                      isModern && rowIdx === 0 && colIdx === lastColIdx && 'rounded-tr-lg',
                      isModern && isLastRow && colIdx === 0 && 'rounded-bl-lg',
                      isModern && isLastRow && colIdx === lastColIdx && 'rounded-br-lg',
                    )}
                  >
                    <div className={cn('flex min-w-0 items-center', colIdx === 0 ? 'gap-2.5' : 'gap-3')}>
                      {colIdx === 0 && (
                        <span className="pl-1">
                          <TableCheckbox
                            checked={isSel}
                            label={`Select ${label}`}
                            sim={simTarget === `row:${key}`}
                            onChange={(e) => {
                              stopDemo();
                              const k = rowKey(sortedRows[rowIdx]);
                              if (e.shiftKey && lastClickedIdx.current !== null) {
                                const [lo, hi] = [lastClickedIdx.current, rowIdx].sort((a, b) => a - b);
                                const range = sortedRows.slice(lo, hi + 1).map(rowKey);
                                updateSelection(
                                  selKeys.includes(k)
                                    ? selKeys.filter((x) => !range.includes(x))
                                    : [...new Set([...selKeys, ...range])],
                                );
                              } else {
                                updateSelection(
                                  selKeys.includes(k) ? selKeys.filter((x) => x !== k) : [...selKeys, k],
                                );
                              }
                              lastClickedIdx.current = rowIdx;
                            }}
                          />
                        </span>
                      )}
                      <div
                        data-cell-text={trunc || undefined}
                        title={trunc && text ? text : undefined}
                        className={cn(
                          'flex min-w-0 flex-1 items-center gap-2.5 py-1.5',
                          colIdx === 0 ? 'pr-2 pl-0.5' : 'px-2',
                          col.align === 'end' && 'justify-end text-right',
                          isMuted ? 'text-muted-foreground' : 'text-foreground',
                          col.mono && 'font-mono tabular-nums',
                          trunc ? '[&>span:last-child]:truncate' : 'flex-wrap',
                        )}
                      >
                        {typeof cellNode === 'string' || typeof cellNode === 'number' ? (
                          <span>{cellNode}</span>
                        ) : (
                          cellNode
                        )}
                      </div>
                      {colIdx === lastColIdx && copyText && (
                        <button
                          type="button"
                          aria-label={copiedKey === key ? `Copied ${label}` : `Copy ${label}`}
                          data-tip={copiedKey === key ? 'Copied' : 'Copy'}
                          onClick={() => {
                            stopDemo();
                            handleCopyRow(row);
                          }}
                          className={copyBtnClass}
                        >
                          {copiedKey === key ? (
                            <Check {...STROKE} aria-hidden={true} />
                          ) : (
                            <Copy {...STROKE} aria-hidden={true} />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  const selCount = selKeys.length;
  const toolbarNode = (
    <div className="flex min-h-12 items-start justify-center">
      <div
        role="toolbar"
        aria-label="Selection actions"
        inert={selCount === 0 || undefined}
        aria-hidden={selCount === 0 || undefined}
        className={cn(
          'flex max-w-full flex-wrap items-center justify-center gap-2.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-card p-2.5 shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
          'transition-[opacity,translate,scale] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
          selCount
            ? 'translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-1.5 scale-[.98] opacity-0',
        )}
      >
        <div className="flex h-7 shrink-0 items-center gap-2 pr-2.5 pl-0.5">
          <TableCheckbox
            checked={selCount > 0}
            label="Clear selection"
            sim={simTarget === 'clear'}
            onChange={() => {
              stopDemo();
              updateSelection([]);
            }}
          />
          <span className="text-sm leading-5 whitespace-nowrap text-primary tabular-nums">
            {selectedLabel(Math.max(selCount, 1))}
          </span>
        </div>
        {actions.length > 0 && <span aria-hidden={true} className="h-[18px] w-[0.5px] shrink-0 bg-border" />}
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-2">
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              data-sim={simTarget === `act:${act.id}` || undefined}
              onClick={() => {
                stopDemo();
                act.onAction(selectedRows);
              }}
              className={cn(
                'flex h-7 cursor-pointer items-center gap-2 rounded-md border-[0.5px] border-border bg-background pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted [&_svg]:size-4',
                act.danger ? 'text-destructive' : 'text-muted-foreground hover:text-foreground data-sim:text-foreground',
                PM_FOCUS,
              )}
            >
              {act.icon && (
                <span aria-hidden={true} className="grid shrink-0 place-items-center">
                  {act.icon}
                </span>
              )}
              {act.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      {...tip.handlers}
      onFocus={(e) => {
        stopDemo();
        tip.handlers.onFocus(e);
      }}
      className={cn('rui-selective relative flex w-full flex-col gap-3', className)}
    >
      {showCaption && (
        <p aria-hidden={true} className="m-0 text-sm leading-5 font-[440] text-foreground">
          {caption}
        </p>
      )}
      <div
        className={cn(
          'relative w-full',
          isModern
            ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-lg border-[0.5px] border-border bg-background shadow-xs',
        )}
      >
        <div role="region" aria-labelledby={`${id}-c`} tabIndex={0} className={cn('overflow-x-auto rounded-lg', PM_FOCUS)}>
          {tableNode}
        </div>
      </div>
      {toolbarNode}
      <div aria-live="polite" className="sr-only">
        {live}
      </div>
      {tip.node}
    </div>
  );
}

interface CompanyRow {
  id: string;
  name: string;
  colors: [string, string];
  revenue: number;
}

const SEL_FMT = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SELECTIVE_ROWS: CompanyRow[] = [
  { id: 'northwind', name: 'Northwind Analytics', colors: ['#f472b6', '#f59e0b'], revenue: 130450.75 },
  { id: 'kestrel', name: 'Kestrel Logistics', colors: ['#8b5cf6', '#ec4899'], revenue: 120800.9 },
  { id: 'halcyon', name: 'Halcyon Bank', colors: ['#06b6d4', '#3b82f6'], revenue: 98210.4 },
  { id: 'orchard', name: 'Orchard Labs', colors: ['#22c55e', '#0ea5e9'], revenue: 45120 },
  { id: 'brightline', name: 'Brightline Health', colors: ['#f97316', '#ef4444'], revenue: 210300.5 },
  { id: 'meridian', name: 'Meridian Freight', colors: ['#a855f7', '#6366f1'], revenue: 76540.25 },
];

const SELECTIVE_COLUMNS: SelectiveColumn<CompanyRow>[] = [
  {
    id: 'company',
    header: 'Company',
    width: '55%',
    sortable: true,
    sortValue: (r) => r.name,
    cell: (r) => (
      <>
        <span
          aria-hidden={true}
          className="inline-block size-[18px] shrink-0 rounded-full border-[0.5px] border-background shadow-xs"
          style={{ background: `linear-gradient(160deg, ${r.colors[0]}, ${r.colors[1]})` }}
        />
        <span>{r.name}</span>
      </>
    ),
  },
  {
    id: 'revenue',
    header: 'Revenue (USD)',
    align: 'end',
    mono: true,
    sortable: true,
    sortValue: (r) => r.revenue,
    cell: (r) => SEL_FMT.format(r.revenue),
  },
];

const SelectiveTable1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [rows, setRows] = useState(SELECTIVE_ROWS);
  const [deleted, setDeleted] = useState<CompanyRow[] | null>(null);
  return (
    <div className="mx-auto w-full max-w-[688px] px-4 py-10">
      <div className="flex flex-col gap-1">
        <SelectiveTable1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
          columns={SELECTIVE_COLUMNS}
          rows={rows}
          rowKey={(r) => r.id}
          rowLabel={(r) => r.name}
          caption="Companies"
          copyText={(r) => `${r.name}\t${r.revenue}`}
          actions={[
            { id: 'export', label: 'Export data', icon: <Download {...STROKE} />, onAction: () => {} },
            {
              id: 'delete',
              label: 'Delete companies',
              icon: <Trash2 {...STROKE} />,
              danger: true,
              onAction: (sel) => {
                setDeleted(sel);
                setRows((prev) => prev.filter((r) => !sel.includes(r)));
              },
            },
          ]}
          variant={variant}
        />
        {deleted && (
          <p role="status" className="m-0 flex items-center justify-center gap-2 text-xs leading-5 text-muted-foreground">
            Deleted {deleted.length} {deleted.length === 1 ? 'company' : 'companies'}.
            <button
              type="button"
              onClick={() => {
                setRows(SELECTIVE_ROWS);
                setDeleted(null);
              }}
              className="cursor-pointer rounded-control text-foreground underline underline-offset-2 outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
            >
              Undo
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 4. setup-progress-trail
// ============================================================================

interface SetupStep {
  id: string;
  title: string;
  description?: string;
}

function SetupProgressTrail({
  steps,
  current,
  defaultCurrent = 0,
  onStepClick,
  label = 'Setup progress',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  steps: SetupStep[];
  current?: number;
  defaultCurrent?: number;
  onStepClick?: (step: SetupStep, index: number) => void;
  label?: string;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(ref, variant);
  const isModern = resolvedVariant === 'modern';
  const [demoPlaying, setDemoPlaying] = useState(autoplay);
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [demoRun, setDemoRun] = useState(0);
  const baseStep = Math.min(defaultCurrent, steps.length);

  useEffect(() => {
    if (!demoPlaying) return;
    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    setDemoStep(baseStep);
    let elapsed = 0;
    for (let i = baseStep + 1; i <= steps.length; i++) {
      elapsed += 1800;
      schedule(elapsed, () => setDemoStep(i));
    }
    schedule(elapsed + 2600, () => setDemoRun((r) => r + 1));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [demoPlaying, demoRun, baseStep, steps.length]);

  const stopDemo = () => {
    if (demoPlaying) {
      setDemoPlaying(false);
      setDemoStep(null);
    }
  };
  const replayDemo = () => {
    setDemoPlaying(true);
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: stopDemo,
  });

  const activeStep = demoStep ?? current ?? baseStep;
  const [live, setLive] = useState('');
  const prevStepRef = useRef(activeStep);

  useEffect(() => {
    const prev = prevStepRef.current;
    prevStepRef.current = activeStep;
    if (prev === activeStep || demoStep != null) return;
    setLive(
      activeStep >= steps.length
        ? 'Setup complete.'
        : activeStep > prev
          ? `${steps[activeStep - 1]?.title} done. ${steps[activeStep].title} in progress.`
          : `${steps[activeStep].title} in progress.`,
    );
  }, [activeStep, demoStep, steps]);

  const listNode = (
    <ol aria-label={label} className="m-0 flex list-none flex-col p-0">
      {steps.map((step, idx) => {
        const done = idx < activeStep;
        const inProgress = idx === activeStep;
        const isLast = idx === steps.length - 1;
        const inner = (
          <>
            <span aria-hidden={true} className="flex w-5 shrink-0 flex-col items-center self-stretch">
              <span
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded-[calc(var(--radius)-4px*var(--radius-grow))] [&_svg]:size-3',
                  'transition-[background-color,border-color,color] duration-(--dur-base) motion-reduce:transition-none',
                  done
                    ? 'rui-spt-done border-[0.5px] border-[color-mix(in_oklab,var(--foreground)_80%,transparent)] text-background'
                    : 'border-[0.5px] border-border bg-background shadow-xs',
                  inProgress && 'text-foreground',
                  !done && !inProgress && 'text-muted-foreground',
                )}
              >
                {done ? (
                  <CircleCheck
                    {...STROKE}
                    className="transition-[scale] duration-(--dur-base) ease-(--ease-spring) starting:scale-50 motion-reduce:transition-none"
                  />
                ) : inProgress ? (
                  <LoaderCircle {...STROKE} className="rui-spt-spin" />
                ) : (
                  <CircleDashed {...STROKE} />
                )}
              </span>
              {!isLast && <span className="w-[0.5px] flex-1 bg-muted-foreground" />}
            </span>
            <span
              className={cn(
                'flex min-w-0 flex-1 flex-col pl-3 transition-opacity duration-(--dur-base) motion-reduce:transition-none',
                done && 'opacity-50 group-hover:opacity-100 group-focus-visible:opacity-100',
                isLast ? 'pb-1' : 'pb-6',
              )}
            >
              <span className="flex h-5 min-w-0 items-center gap-2">
                <span className="truncate text-xs leading-[14px] font-medium text-foreground">{step.title}</span>
                {onStepClick && (
                  <ArrowRight
                    {...STROKE}
                    aria-hidden={true}
                    className="size-3 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-[opacity,translate] duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                  />
                )}
                <span className="sr-only">, {done ? 'done' : inProgress ? 'in progress' : 'not started'}</span>
              </span>
              {step.description && (
                <span className="pt-2 text-xs leading-4 text-pretty text-muted-foreground">{step.description}</span>
              )}
            </span>
          </>
        );

        return (
          <li key={step.id} aria-current={inProgress ? 'step' : undefined}>
            {onStepClick ? (
              <button
                type="button"
                onClick={() => {
                  stopDemo();
                  onStepClick(step, idx);
                }}
                className="group flex w-full cursor-pointer rounded-control text-left outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
              >
                {inner}
              </button>
            ) : (
              <div className="group flex w-full">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );

  return (
    <div
      ref={ref}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      className={cn(
        'rui-setup-progress-trail w-full max-w-[360px] text-left',
        isModern &&
          'max-w-[369px] rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-background p-1 shadow-xs',
        className,
      )}
    >
      <style>{`
        @keyframes rui-spt-rotate { to { transform: rotate(360deg); } }
        .rui-spt-spin { animation: rui-spt-rotate 1s linear infinite; }
        .rui-spt-done {
          background: linear-gradient(180deg, color-mix(in oklab, var(--foreground) 40%, var(--background)), color-mix(in oklab, var(--foreground) 75%, var(--background)));
          box-shadow: inset 0 -0.5px 0 0 color-mix(in oklab, var(--background) 60%, transparent), 0 1px 2px 0 rgb(0 0 0 / .05);
        }
        @media (prefers-reduced-motion: reduce) { .rui-spt-spin { animation: none; } }
      `}</style>
      <div
        className={cn(
          'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background px-7 py-6 shadow-xs',
          !isModern && 'w-full',
        )}
      >
        {listNode}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

const SETUP_STEPS: SetupStep[] = [
  { id: 'company', title: 'Company Profile', description: 'Set up your company infos' },
  { id: 'domain', title: 'Tracking Domain', description: 'Connect your tracking domain' },
  { id: 'dns', title: 'DNS Records', description: 'Setup your domain provider' },
  { id: 'script', title: 'Tracking Script', description: 'Place tracking scripts on your websites' },
  { id: 'integrations', title: 'Integrations', description: 'Connect your tools and integrations' },
  { id: 'summary', title: 'Summary', description: 'Finalize the setup process' },
];

const SetupProgressTrailDemo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[560px] w-full items-center justify-center px-4 py-12">
    <SetupProgressTrail autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      steps={SETUP_STEPS}
      defaultCurrent={3}
      onStepClick={() => {}}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ============================================================================
// Shared Sidebar Graphics & Helpers
// ============================================================================

const AI_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14"><path fill-rule="evenodd" d="M5.55021 0.0931814C5.91366 0.0318554 6.2867 0 6.66667 0C7.04663 0 7.41967 0.0318554 7.78312 0.0931813C8.14618 0.154441 8.39083 0.498418 8.32957 0.861476C8.26831 1.22453 7.92434 1.46919 7.56128 1.40793C7.27083 1.35892 6.97199 1.33333 6.66667 1.33333C6.36134 1.33333 6.06251 1.35892 5.77205 1.40793C5.409 1.46919 5.06502 1.22453 5.00376 0.861476C4.9425 0.498418 5.18716 0.154441 5.55021 0.0931814ZM9.59555 1.38664C9.80886 1.08654 10.2251 1.01618 10.5252 1.2295C11.1357 1.66347 11.6699 2.19764 12.1038 2.80816C12.3171 3.10826 12.2468 3.52447 11.9467 3.73778C11.6466 3.9511 11.2304 3.88074 11.0171 3.58064C10.6695 3.09172 10.2416 2.66379 9.75269 2.31626C9.45259 2.10295 9.38223 1.68674 9.59555 1.38664ZM3.73778 1.38664C3.9511 1.68674 3.88074 2.10295 3.58064 2.31626C3.09172 2.66379 2.66379 3.09172 2.31626 3.58064C2.10295 3.88075 1.68674 3.9511 1.38664 3.73779C1.08654 3.52447 1.01618 3.10827 1.2295 2.80816C1.66347 2.19764 2.19764 1.66347 2.80816 1.2295C3.10826 1.01618 3.52447 1.08654 3.73778 1.38664ZM12.4719 5.00376C12.8349 4.9425 13.1789 5.18716 13.2402 5.55021C13.3015 5.91366 13.3333 6.2867 13.3333 6.66667C13.3333 7.04663 13.3015 7.41967 13.2402 7.78312C13.1789 8.14618 12.8349 8.39083 12.4719 8.32957C12.1088 8.26831 11.8641 7.92434 11.9254 7.56128C11.9744 7.27083 12 6.97199 12 6.66667C12 6.36134 11.9744 6.06251 11.9254 5.77205C11.8641 5.409 12.1088 5.06502 12.4719 5.00376ZM0.861476 5.00376C1.22453 5.06502 1.46919 5.409 1.40793 5.77206C1.35892 6.06251 1.33333 6.36134 1.33333 6.66667C1.33333 6.97199 1.35892 7.27083 1.40793 7.56128C1.46919 7.92434 1.22453 8.26831 0.861476 8.32957C0.498418 8.39083 0.154441 8.14618 0.0931814 7.78312C0.0318554 7.41967 0 7.04663 0 6.66667C0 6.2867 0.0318554 5.91367 0.0931813 5.55022C0.154441 5.18716 0.498418 4.9425 0.861476 5.00376ZM11.9467 9.59555C12.2468 9.80886 12.3171 10.2251 12.1038 10.5252C11.6699 11.1357 11.1357 11.6699 10.5252 12.1038C10.2251 12.3171 9.80886 12.2468 9.59555 11.9467C9.38223 11.6466 9.45259 11.2304 9.75269 11.0171C10.2416 10.6695 10.6695 10.2416 11.0171 9.75269C11.2304 9.45259 11.6466 9.38223 11.9467 9.59555ZM1.38664 9.59555C1.68674 9.38223 2.10295 9.45259 2.31626 9.75269C2.66379 10.2416 3.09172 10.6695 3.58064 11.0171C3.88075 11.2304 3.9511 11.6466 3.73779 11.9467C3.52447 12.2468 3.10827 12.3171 2.80816 12.1038C2.19764 11.6699 1.66347 11.1357 1.2295 10.5252C1.01618 10.2251 1.08654 9.80886 1.38664 9.59555ZM5.00376 12.4719C5.06502 12.1088 5.409 11.8641 5.77206 11.9254C6.06251 11.9744 6.36134 12 6.66667 12C6.97199 12 7.27083 11.9744 7.56128 11.9254C7.92434 11.8641 8.26831 12.1088 8.32957 12.4719C8.39083 12.8349 8.14618 13.1789 7.78312 13.2402C7.41967 13.3015 7.04663 13.3333 6.66667 13.3333C6.2867 13.3333 5.91367 13.3015 5.55022 13.2402C5.18716 13.1789 4.9425 12.8349 5.00376 12.4719Z"/><path d="M10.6667 6.66667C10.6667 8.87581 8.87581 10.6667 6.66667 10.6667C4.45753 10.6667 2.66667 8.87581 2.66667 6.66667C2.66667 4.45753 4.45753 2.66667 6.66667 2.66667C8.87581 2.66667 10.6667 4.45753 10.6667 6.66667Z"/></svg>')}")`;

function AiOrbIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden={true}
      className={cn('block size-4 shrink-0 bg-no-repeat', className)}
      style={{
        backgroundImage:
          'url(data:image/webp;base64,UklGRtQAAABXRUJQVlA4IMgAAABwBwCdASogACAAPl0kkEUjoiGYBgA4BcS2AE6ZQjqD0b8YOTMcnqx+ID/AEb85HCGojABe6o7wYoxOAsok0eiAuLhDkAD+9x4RlO08XGFln1y/sAA8M1EFebvr/6L6F0bvuTBpI5SOC+GkIf9vR+onOoPCUivEfO7G7znqlL2q8hXXL/NWefn+OxKDsIH/3vCS70drJcvIbnIT7zbOVf53HNn/lP87VcnAd+ecONk7MZ9QTQmJeFEV1IQAftOVM7N+NpMvlgAAAA==)',
        backgroundSize: '95.24% 95.24%',
        maskImage: AI_MASK_URL,
        WebkitMaskImage: AI_MASK_URL,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
      }}
    />
  );
}

const BRAND_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><path d="M8 9.40625H20C22.5371 9.40625 24.5938 11.4629 24.5938 14C24.5937 16.5371 22.5371 18.5937 20 18.5938H8C5.46294 18.5938 3.40625 16.5371 3.40625 14C3.40625 11.4629 5.46294 9.40625 8 9.40625Z" fill="none" stroke="#000" stroke-width="2.8125"/></svg>')}")`;

function BrandMark() {
  return (
    <span
      aria-hidden={true}
      className="block size-7 shrink-0 bg-no-repeat"
      style={{
        backgroundImage:
          'url(data:image/webp;base64,UklGRkgBAABXRUJQVlA4IDwBAACwCwCdASpAACQAPmEojkWkIqEarf4AQAYEtQBakKCqjvc+3/jH7GNW6wsaqHFmOnrxgPMu5qPMPffqvocrbcrKpq6EGnwI0P7Aq868u57wZXHdZOcuT/aquQtvKAqTgkUJwXUxLSAA9i/np8V+A8mSFR0yuBbeHyHYDBm78JwixoaQrH9DTFC/cFC9skDIk5yBSSd+nTW435dB0HgWbGSzHSpzPi7N8C98+fnoKun26gY2m55Jrm0tIUxl8DF+XNa0K89Mvj48zYcnzHIkbg82jHHENQfMG+mNkEx8PwgH4qeOmmxYWaGuMtpjSYCueZHpGHFlfW+xTmtHgfvry0qlDHplvdzZqOyZDDF7XH0BdjSKeqghsNqXWmjU4PZca9AbJS3FD/sfH/tqC/kVw+mvtoas4n2kW7W416AA)',
        backgroundSize: '24px 12px',
        backgroundPosition: '2px 8px',
        maskImage: BRAND_MASK_URL,
        WebkitMaskImage: BRAND_MASK_URL,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
      }}
    />
  );
}

const AVATAR_GRADIENTS_1 = {
  workspace:
    'radial-gradient(60% 70% at 55% 8%, #e3628a 0%, transparent 70%), radial-gradient(55% 60% at 40% 78%, #a7b6c2 0%, transparent 70%), radial-gradient(50% 60% at 92% 45%, #f4b19f 0%, transparent 70%), radial-gradient(45% 50% at 85% 100%, #c45a93 0%, transparent 70%), linear-gradient(90deg, #fbf4ec 0%, #f3e4dc 40%, #f1c9bf 100%)',
  person:
    'radial-gradient(60% 60% at 45% 8%, #2a9fdc 0%, transparent 70%), radial-gradient(45% 55% at 70% 55%, #ecebf3 0%, transparent 70%), radial-gradient(55% 60% at 0% 95%, #e96a45 0%, transparent 70%), radial-gradient(50% 60% at 0% 12%, #5578c6 0%, transparent 70%), radial-gradient(50% 50% at 100% 100%, #b79ab7 0%, transparent 70%), linear-gradient(135deg, #6f97d6, #b9d6ee)',
};

function AvatarSwatch({ person, round }: { person: { name: string; avatar?: string }; round?: boolean }) {
  return (
    <span
      aria-hidden={true}
      className={cn(
        'block size-4 shrink-0 overflow-hidden bg-cover bg-center shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)]',
        round ? 'rounded-full' : 'rounded-xs',
      )}
      style={{
        backgroundImage: person.avatar ? `url(${person.avatar})` : AVATAR_GRADIENTS_1[round ? 'person' : 'workspace'],
      }}
    />
  );
}

const handleSidebarNavKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
    (el) => el.offsetParent !== null && !el.closest('[inert]'),
  );
  const idx = items.indexOf(document.activeElement as HTMLElement);
  if (idx < 0) return;
  e.preventDefault();
  const nextIdx =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? items.length - 1
        : (idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items[nextIdx]?.focus();
};

// ============================================================================
// 5. sidebar-1
// ============================================================================

interface Sidebar1Link {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  soon?: boolean;
}

interface Sidebar1Section {
  title: string;
  links: Sidebar1Link[];
}

interface Sidebar1Area {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  shortcut?: string[];
  soon?: boolean;
  sections?: Sidebar1Section[];
}

const SB_FOCUS = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--focus)]';
const SB1_ICON_BTN = cn(
  'grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-foreground transition-colors duration-(--dur-fast) [&_svg]:size-4 [&.sim-hover]:bg-muted',
  SB_FOCUS,
);

function Sidebar1({
  areas,
  bottomAreas = [],
  assistant = { label: 'AI Assistant' },
  workspace,
  user,
  suggestion,
  variant,
  defaultArea,
  defaultLink,
  defaultCollapsed = false,
  label = 'Main',
  logo,
  onNavigate,
  onAreaSelect,
  onSearch,
  onAssistant,
  onWorkspace,
  onUserMenu,
  onInvite,
  onSuggestionReview,
  onCollapsedChange,
  resizable = true,
  defaultWidth = 220,
  minWidth = 200,
  maxWidth = 360,
  onWidthChange,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  areas: Sidebar1Area[];
  bottomAreas?: Sidebar1Area[];
  assistant?: { label: string; shortcut?: string[] };
  workspace: { name: string; avatar?: string };
  user: { name: string; avatar?: string };
  suggestion?: { title: string; body: string; action?: string };
  variant?: Variant;
  defaultArea?: string;
  defaultLink?: string;
  defaultCollapsed?: boolean;
  label?: string;
  logo?: React.ReactNode;
  onNavigate?: (link: Sidebar1Link, area: Sidebar1Area) => void;
  onAreaSelect?: (area: Sidebar1Area) => void;
  onSearch?: () => void;
  onAssistant?: () => void;
  onWorkspace?: () => void;
  onUserMenu?: () => void;
  onInvite?: () => void;
  onSuggestionReview?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  resizable?: boolean;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (w: number) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const initialArea = defaultArea ?? areas.find((a) => a.sections?.length)?.id ?? areas[0]?.id;
  const firstLinkInArea = (areaId: string | undefined) =>
    areas
      .find((a) => a.id === areaId)
      ?.sections?.flatMap((s) => s.links)
      .find((l) => !l.soon)?.id;

  const [activeAreaId, setActiveAreaId] = useState(initialArea);
  const [activeLinkId, setActiveLinkId] = useState(defaultLink ?? firstLinkInArea(initialArea));
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [width, setWidth] = useState(defaultWidth);
  const [dragging, setDragging] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [live, setLive] = useState('');
  const [tip, setTip] = useState<{
    text: string;
    keys?: string[];
    x: number;
    y: number;
    show: boolean;
  }>({ text: '', x: 0, y: 0, show: false });
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };

  const activeArea = areas.find((a) => a.id === activeAreaId);
  const sections = activeArea?.sections ?? [];

  const chooseArea = (area: Sidebar1Area) => {
    if (area.soon) return;
    if (!area.sections?.length) {
      onAreaSelect?.(area);
      return;
    }
    if (area.id !== activeAreaId) {
      setActiveAreaId(area.id);
      setActiveLinkId(firstLinkInArea(area.id));
      announce(`${area.label} menu.`);
      if (!prefersReducedMotion()) {
        requestAnimationFrame(() =>
          panelRef.current?.querySelector('[data-menu]')?.animate(
            [
              { opacity: 0, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 260, easing: EASE.out },
          ),
        );
      }
    }
    onAreaSelect?.(area);
  };

  const chooseLink = (link: Sidebar1Link) => {
    if (!link.soon && activeArea) {
      setActiveLinkId(link.id);
      onNavigate?.(link, activeArea);
    }
  };

  const showTipFor = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !rootRef.current) return;
    const r = el.getBoundingClientRect();
    const box = rootRef.current.getBoundingClientRect();
    const scale = getScale(rootRef.current);
    setTip({
      text,
      keys: el.dataset.keys?.split(' ').filter(Boolean),
      x: (r.right - box.left) / scale + 8,
      y: (r.top - box.top + r.height / 2) / scale,
      show: true,
    });
  };
  const hideTip = () => setTip((prev) => ({ ...prev, show: false }));

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({
    chooseArea,
    chooseLink,
    setCollapsed,
    setDismissed,
    showTipFor,
    hideTip,
    areas,
    sections,
  });
  useLayoutEffect(() => {
    demoCtrlRef.current = {
      chooseArea,
      chooseLink,
      setCollapsed,
      setDismissed,
      showTipFor,
      hideTip,
      areas,
      sections,
    };
  });

  const resetDemo = () => {
    setActiveAreaId(initialArea);
    setActiveLinkId(defaultLink ?? firstLinkInArea(initialArea));
    setCollapsed(defaultCollapsed);
    setDismissed(false);
    hideTip();
  };
  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      rootRef.current?.querySelectorAll('.sim-hover').forEach((el) => el.classList.remove('sim-hover'));
      hideTip();
    }
  };
  const replayDemo = () => {
    stopDemo();
    resetDemo();
    setDemoRun((r) => r + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      resetDemo();
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const q = (sel: string) => rootRef.current?.querySelector<HTMLElement>(sel) ?? null;
    const hoverTip = async (el: HTMLElement | null, ms = 900) => {
      if (!el) return;
      el.classList.add('sim-hover');
      demoCtrlRef.current.showTipFor(el);
      await wait(ms);
      el.classList.remove('sim-hover');
      demoCtrlRef.current.hideTip();
    };
    const findLink = (linkId: string) =>
      demoCtrlRef.current.sections.flatMap((s) => s.links).find((l) => l.id === linkId);
    const findArea = (areaId: string) => demoCtrlRef.current.areas.find((a) => a.id === areaId);

    (async () => {
      try {
        await wait(1400);
        for (;;) {
          for (const linkId of ['performance', 'allocation', 'holdings']) {
            const l = findLink(linkId);
            if (l) demoCtrlRef.current.chooseLink(l);
            await wait(1100);
          }
          await hoverTip(q('[data-assistant]'), 1200);
          const home = findArea('home');
          if (home) demoCtrlRef.current.chooseArea(home);
          await wait(1600);
          const init = findArea(initialArea ?? '');
          if (init) demoCtrlRef.current.chooseArea(init);
          await wait(1300);
          demoCtrlRef.current.setCollapsed(true);
          await wait(1000);
          await hoverTip(q('[data-link="performance"]'), 1200);
          demoCtrlRef.current.setCollapsed(false);
          await wait(1400);
          demoCtrlRef.current.setDismissed(true);
          await wait(1400);
          demoCtrlRef.current.setDismissed(false);
          const first = findLink(firstLinkInArea(initialArea ?? '') ?? '');
          if (first) demoCtrlRef.current.chooseLink(first);
          await wait(1800);
        }
      } catch {}
    })();

    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  const renderAreaBtn = (area: Sidebar1Area) => {
    const active = area.id === activeAreaId && !!area.sections?.length;
    return (
      <button
        key={area.id}
        type="button"
        aria-label={area.soon ? `${area.label}, coming soon` : area.label}
        aria-current={active ? 'true' : undefined}
        aria-disabled={area.soon || undefined}
        aria-keyshortcuts={area.shortcut?.join('+')}
        data-tip={area.soon ? `${area.label} · Soon` : area.label}
        data-keys={area.shortcut?.join(' ')}
        onClick={() => chooseArea(area)}
        className={cn(
          SB1_ICON_BTN,
          active ? 'bg-muted' : 'hover:bg-sidebar-accent',
          area.soon && 'cursor-default opacity-50 hover:bg-transparent',
        )}
      >
        {area.icon}
      </button>
    );
  };

  const transClass =
    'transition-[width,padding,border-radius,background-color,box-shadow] duration-(--dur-slow) ease-(--ease-layout)';

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      onKeyDown={stopDemo}
      onPointerOver={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el) showTipFor(el);
        else hideTip();
      }}
      onPointerLeave={hideTip}
      onFocus={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && el.matches(':focus-visible')) showTipFor(el);
      }}
      onBlur={hideTip}
      className={cn(
        'rui-sb relative flex h-full min-h-0 w-max max-w-full text-sm leading-5',
        transClass,
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'rounded-lg border-[0.5px] border-border bg-background',
        className,
      )}
      style={{ '--rui-w': `${width}px` } as React.CSSProperties}
    >
      <nav
        aria-label={label}
        onKeyDown={handleSidebarNavKeyDown}
        className={cn(
          'flex w-11 shrink-0 flex-col',
          transClass,
          isModern ? '' : 'rounded-l-[inherit] border-r-[0.5px] border-border bg-sidebar',
        )}
      >
        <div className="flex h-11 shrink-0 items-center justify-center">{logo ?? <BrandMark />}</div>
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-5 overflow-y-auto px-2 pt-3 pb-2">
          <div className="flex flex-col items-center gap-5">
            <button
              type="button"
              aria-label="Search"
              aria-keyshortcuts="Meta+K"
              data-tip="Search"
              data-keys="⌘ K"
              onClick={onSearch}
              className={cn(SB1_ICON_BTN, 'border-[0.5px] border-border bg-background hover:bg-sidebar-accent')}
            >
              <Search {...STROKE} />
            </button>
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                aria-label={assistant.label}
                aria-keyshortcuts={assistant.shortcut?.join('+')}
                data-assistant={true}
                data-tip={assistant.label}
                data-keys={assistant.shortcut?.join(' ')}
                onClick={onAssistant}
                className={cn(SB1_ICON_BTN, 'hover:bg-sidebar-accent')}
              >
                <AiOrbIcon />
              </button>
              {areas.map(renderAreaBtn)}
            </div>
          </div>
          {bottomAreas.length > 0 && (
            <div className="flex flex-col items-center gap-1.5">{bottomAreas.map(renderAreaBtn)}</div>
          )}
        </div>
        <div className="flex h-11 shrink-0 items-center justify-center">
          <button
            type="button"
            aria-label="Invite people"
            data-tip="Invite people"
            onClick={onInvite}
            className={cn(SB1_ICON_BTN, 'hover:bg-sidebar-accent')}
          >
            <UserPlus {...STROKE} />
          </button>
        </div>
      </nav>

      <div
        ref={panelRef}
        className={cn(
          'flex min-h-0 shrink-0 flex-col overflow-hidden',
          transClass,
          collapsed ? 'w-11' : 'w-(--rui-w)',
          dragging && 'transition-none',
          isModern
            ? 'rounded-lg bg-background shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
            : 'rounded-r-[inherit]',
        )}
      >
        <div className="flex h-11 shrink-0 items-center gap-2 border-b-[0.5px] border-border p-2">
          {!collapsed && (
            <button
              type="button"
              onClick={onWorkspace}
              className={cn(
                'flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control px-1.5 text-foreground hover:bg-sidebar-accent',
                SB_FOCUS,
              )}
            >
              <AvatarSwatch person={workspace} />
              <span className="min-w-0 flex-1 truncate text-left">{workspace.name}</span>
              <ChevronsUpDown {...STROKE} aria-hidden={true} className="size-3 shrink-0 text-muted-foreground" />
              <span className="sr-only">, switch workspace</span>
            </button>
          )}
          <button
            type="button"
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
            aria-expanded={!collapsed}
            data-tip={collapsed ? 'Expand menu' : 'Collapse menu'}
            onClick={() => {
              setCollapsed((c) => {
                onCollapsedChange?.(!c);
                return !c;
              });
              hideTip();
            }}
            className={cn(SB1_ICON_BTN, 'hover:bg-sidebar-accent')}
          >
            <PanelLeft {...STROKE} />
          </button>
        </div>

        <nav
          aria-label={label === 'Main' ? activeArea?.label ?? 'Menu' : `${label}: ${activeArea?.label ?? 'Menu'}`}
          onKeyDown={handleSidebarNavKeyDown}
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-2 pt-5 pb-2"
        >
          <div data-menu={true} className="flex flex-col gap-6">
            {sections.map((sec, sIdx) => (
              <div key={sec.title + sIdx} className="flex flex-col gap-2.5">
                {!collapsed && (
                  <p id={`${id}-s${sIdx}`} className="m-0 truncate px-1.5 text-xs leading-4 text-muted-foreground">
                    {sec.title}
                  </p>
                )}
                <ul
                  aria-labelledby={collapsed ? undefined : `${id}-s${sIdx}`}
                  className="m-0 flex list-none flex-col gap-1 p-0"
                >
                  {sec.links.map((link) => {
                    const active = link.id === activeLinkId;
                    const linkClass = cn(
                      'flex h-7 w-full min-w-0 cursor-pointer items-center gap-2 rounded-control px-1.5 text-left transition-colors duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0 [&.sim-hover]:bg-sidebar-accent',
                      SB_FOCUS,
                      active
                        ? 'bg-sidebar font-[440] text-foreground'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                      link.soon && 'cursor-default opacity-50 hover:bg-transparent hover:text-muted-foreground',
                    );
                    const content = (
                      <>
                        {link.icon}
                        {!collapsed && <span className="min-w-0 flex-1 truncate">{link.label}</span>}
                        {!collapsed && link.soon && (
                          <span className="rounded-xs border-[0.5px] border-border bg-background px-1 text-[10px] leading-[15px] text-muted-foreground">
                            Soon
                          </span>
                        )}
                      </>
                    );
                    const sharedProps = {
                      'data-link': link.id,
                      'data-tip': collapsed ? (link.soon ? `${link.label} · Soon` : link.label) : undefined,
                      'aria-current': active ? ('page' as const) : undefined,
                      'aria-label': collapsed ? (link.soon ? `${link.label}, coming soon` : link.label) : undefined,
                      className: linkClass,
                    };
                    return (
                      <li key={link.id}>
                        {link.href && !link.soon ? (
                          <a href={link.href} {...sharedProps} onClick={() => chooseLink(link)}>
                            {content}
                          </a>
                        ) : (
                          <button
                            type="button"
                            aria-disabled={link.soon || undefined}
                            {...sharedProps}
                            onClick={() => chooseLink(link)}
                          >
                            {content}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {suggestion && !collapsed && (
          <div
            className={cn(
              'grid shrink-0 transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout)',
              dismissed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
            )}
            inert={dismissed || undefined}
          >
            <div className="min-h-0 overflow-hidden px-2 pb-2">
              <div
                role="group"
                aria-labelledby={`${id}-ai`}
                className="flex flex-col gap-3.5 rounded-lg border-[0.5px] border-border bg-background p-3 shadow-xs"
              >
                <div className="flex flex-col gap-2.5">
                  <p id={`${id}-ai`} className="m-0 flex items-center gap-2 text-sm leading-5 text-foreground">
                    <AiOrbIcon className="size-4 shrink-0" />
                    {suggestion.title}
                  </p>
                  <p className="m-0 text-xs leading-4 text-pretty text-muted-foreground">{suggestion.body}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={onSuggestionReview}
                    className={cn(
                      'flex h-7 flex-1 cursor-pointer items-center justify-center gap-2 rounded-control bg-primary px-2.5 text-xs leading-4 text-primary-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]',
                      SB_FOCUS,
                    )}
                  >
                    <Sparkles {...STROKE} aria-hidden={true} className="size-3.5" />
                    {suggestion.action ?? 'Review'}
                  </button>
                  <button
                    type="button"
                    aria-label="Dismiss suggestion"
                    data-tip="Dismiss"
                    onClick={() => {
                      if (panelRef.current?.contains(document.activeElement)) {
                        userBtnRef.current?.focus({ preventScroll: true });
                      }
                      setDismissed(true);
                      announce('Suggestion dismissed.');
                    }}
                    className={cn(
                      'grid size-7 shrink-0 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground hover:bg-sidebar-accent',
                      SB_FOCUS,
                    )}
                  >
                    <Minus {...STROKE} className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex h-11 shrink-0 items-center gap-2 border-t-[0.5px] border-border p-2">
          <button
            ref={userBtnRef}
            type="button"
            onClick={onUserMenu}
            aria-label={collapsed ? `${user.name}, account` : undefined}
            data-tip={collapsed ? user.name : undefined}
            className={cn(
              'flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control px-1.5 text-foreground hover:bg-sidebar-accent',
              SB_FOCUS,
            )}
          >
            <AvatarSwatch person={user} round />
            {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{user.name}</span>}
          </button>
          {!collapsed && (
            <button
              type="button"
              aria-label="Account options"
              data-tip="Account options"
              onClick={onUserMenu}
              className={cn(SB1_ICON_BTN, 'hover:bg-sidebar-accent')}
            >
              <Ellipsis {...STROKE} />
            </button>
          )}
        </div>
      </div>

      <div
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-0 z-50 flex items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform,translate] duration-[120ms]"
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(${tip.show ? 0 : -3}px, -50%)`,
          opacity: Number(!!tip.show),
        }}
      >
        {tip.text}
        {tip.keys?.map((k) => (
          <kbd
            key={k}
            className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80"
          >
            {k}
          </kbd>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {resizable && !collapsed && (
        <ResizeHandle
          width={width}
          min={minWidth}
          max={maxWidth}
          defaultWidth={defaultWidth}
          onChange={(w) => {
            setWidth(w);
            onWidthChange?.(w);
          }}
          onDraggingChange={setDragging}
          label="Resize menu"
        />
      )}
    </div>
  );
}

const SB1_PORTFOLIO_SECTIONS: Sidebar1Section[] = [
  {
    title: 'Portfolio',
    links: [
      { id: 'dashboard', label: 'Dashboard', icon: <ChartNoAxesColumn {...STROKE} /> },
      { id: 'companies', label: 'Companies', icon: <ListTodo {...STROKE} /> },
      { id: 'performance', label: 'Performance', icon: <Activity {...STROKE} /> },
      { id: 'allocation', label: 'Asset Allocation', icon: <ChartPie {...STROKE} /> },
      { id: 'holdings', label: 'Live Holdings', icon: <PiggyBank {...STROKE} /> },
      { id: 'forecast', label: 'Forecast', icon: <ChartScatter {...STROKE} />, soon: true },
      { id: 'esg', label: 'ESG Scoring', icon: <TreePine {...STROKE} />, soon: true },
    ],
  },
  {
    title: 'Operations',
    links: [
      { id: 'tax', label: 'Tax Harvesting', icon: <Repeat2 {...STROKE} /> },
      { id: 'reporting', label: 'Reporting', icon: <FolderOpen {...STROKE} /> },
      { id: 'fees', label: 'Fee & Cost', icon: <ReceiptText {...STROKE} /> },
      { id: 'statements', label: 'Statements', icon: <ScrollText {...STROKE} />, soon: true },
      { id: 'rebalancer', label: 'Rebalancer', icon: <Scale {...STROKE} />, soon: true },
    ],
  },
  {
    title: 'Execution Queue',
    links: [{ id: 'blotter', label: 'Order Blotter', icon: <ListOrdered {...STROKE} /> }],
  },
];

const SB1_HOME_SECTIONS: Sidebar1Section[] = [
  {
    title: 'Home',
    links: [
      { id: 'overview', label: 'Overview', icon: <Home {...STROKE} /> },
      { id: 'watchlist', label: 'Watchlist', icon: <ChartCandlestick {...STROKE} /> },
      { id: 'alerts', label: 'Alerts', icon: <Inbox {...STROKE} /> },
      { id: 'dashboards', label: 'Dashboards', icon: <LayoutDashboard {...STROKE} /> },
    ],
  },
  {
    title: 'Research',
    links: [
      { id: 'brief', label: 'Market Brief', icon: <Newspaper {...STROKE} /> },
      { id: 'earnings', label: 'Earnings Calendar', icon: <CalendarDays {...STROKE} /> },
      { id: 'price-alerts', label: 'Price Alerts', icon: <BellRing {...STROKE} /> },
      { id: 'ideas', label: 'Ideas', icon: <Lightbulb {...STROKE} /> },
      { id: 'notes', label: 'Research Notes', icon: <NotebookPen {...STROKE} />, soon: true },
      { id: 'analyst', label: 'Analyst Reports', icon: <BookOpenText {...STROKE} />, soon: true },
    ],
  },
];

const SB1_MARKETS_SECTIONS: Sidebar1Section[] = [
  {
    title: 'Markets',
    links: [
      { id: 'equities', label: 'Equities', icon: <ChartCandlestick {...STROKE} /> },
      { id: 'fixed-income', label: 'Fixed Income', icon: <Scale {...STROKE} /> },
      { id: 'fx', label: 'FX & Currencies', icon: <Globe {...STROKE} /> },
    ],
  },
];

const SB1_AREAS: Sidebar1Area[] = [
  { id: 'home', label: 'Home', icon: <Home {...STROKE} />, sections: SB1_HOME_SECTIONS },
  { id: 'inbox', label: 'Inbox', icon: <Inbox {...STROKE} /> },
  { id: 'messages', label: 'Messages', icon: <MessageSquareText {...STROKE} /> },
  { id: 'portfolio', label: 'Portfolio', icon: <ChartPie {...STROKE} />, sections: SB1_PORTFOLIO_SECTIONS },
  { id: 'trading', label: 'Trading', icon: <ChartCandlestick {...STROKE} /> },
  { id: 'markets', label: 'Markets', icon: <Globe {...STROKE} />, sections: SB1_MARKETS_SECTIONS },
  { id: 'compliance', label: 'Compliance', icon: <ShieldCheck {...STROKE} /> },
  { id: 'transfers', label: 'Transfers', icon: <ArrowLeftRight {...STROKE} /> },
  { id: 'documents', label: 'Documents', icon: <FolderOpen {...STROKE} />, soon: true },
];

const SB1_BOTTOM_AREAS: Sidebar1Area[] = [
  { id: 'apps', label: 'Apps', icon: <LayoutGrid {...STROKE} /> },
  { id: 'more', label: 'More', icon: <CircleEllipsis {...STROKE} /> },
  { id: 'settings', label: 'Settings', icon: <SlidersVertical {...STROKE} /> },
  { id: 'theme', label: 'Dark mode', icon: <Moon {...STROKE} /> },
];

const Sidebar1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [dark, setDark] = useState<boolean | null>(null);
  return (
    <div
      className="flex h-[880px] justify-center"
      data-theme={dark === null ? undefined : dark ? 'dark' : 'light'}
    >
      <Sidebar1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        areas={SB1_AREAS}
        bottomAreas={SB1_BOTTOM_AREAS}
        assistant={{ label: 'AI Assistant', shortcut: ['⌘', 'Y'] }}
        workspace={{ name: 'Locally inc.' }}
        user={{ name: 'Jane Moore' }}
        suggestion={{
          title: 'AI Rebalancer',
          body: 'Your target asset allocation for fixed-income has drifted by 4.2% (High).',
          action: 'Review',
        }}
        defaultArea="portfolio"
        variant={variant}
        onAreaSelect={(a) => {
          if (a.id === 'theme') {
            setDark((d) => !(d ?? document.documentElement.dataset.theme === 'dark'));
          }
        }}
      />
    </div>
  );
};

// ============================================================================
// 6. sidebar-2 (+ WorkspaceSwitcher)
// ============================================================================

const WS_AVATARS = [
  'radial-gradient(at 20% 20%, #a78bfa, transparent 60%), radial-gradient(at 80% 80%, #f472b6, transparent 60%), #c4b5fd',
  'radial-gradient(at 20% 80%, #fbbf24, transparent 60%), radial-gradient(at 80% 20%, #34d399, transparent 60%), #fde68a',
  'radial-gradient(at 30% 30%, #60a5fa, transparent 60%), radial-gradient(at 80% 70%, #e879f9, transparent 60%), #bfdbfe',
];

interface WorkspaceOption {
  id: string;
  name: string;
  avatar?: string;
}

interface WorkspaceAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
}

const POP_FOCUS = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';
const POP_ROW =
  'group/row flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm leading-5 text-foreground no-underline outline-none transition-colors duration-(--dur-fast) data-active:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]';

function WorkspaceSwatch({ workspace, className }: { workspace: WorkspaceOption; className?: string }) {
  const idx = [...workspace.name].reduce((acc, ch) => ((31 * acc + ch.charCodeAt(0)) >>> 0), 7) % WS_AVATARS.length;
  return (
    <span
      aria-hidden={true}
      className={cn(
        'block size-4 shrink-0 rounded-xs bg-cover bg-center shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)]',
        className,
      )}
      style={{
        background: workspace.avatar ? `url(${workspace.avatar}) center / cover` : WS_AVATARS[idx],
      }}
    />
  );
}

function WorkspaceSwitcher({
  workspaces,
  value,
  defaultValue,
  onChange,
  actions = [],
  onAction,
  title = 'Switch Workspace:',
  onCollapse,
  variant,
  size = 'default',
  defaultOpen = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  workspaces: WorkspaceOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (ws: WorkspaceOption) => void;
  actions?: WorkspaceAction[];
  onAction?: (action: WorkspaceAction) => void;
  title?: string;
  onCollapse?: () => void;
  variant?: Variant;
  size?: 'default' | 'compact';
  defaultOpen?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tip = useTooltip(rootRef);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const isCompact = size === 'compact';
  const [internalVal, setInternalVal] = useState(defaultValue ?? workspaces[0]?.id);
  const activeId = value ?? internalVal;
  const activeWs = workspaces.find((w) => w.id === activeId) ?? workspaces[0];
  const [live, setLive] = useState('');
  const demoActive = useRef(false);

  const [open, setOpenState] = useState(defaultOpen);
  const [mounted, setMounted] = useState(defaultOpen);
  const closeTimer = useRef(0);
  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    window.clearTimeout(closeTimer.current);
    if (next) setMounted(true);
    else closeTimer.current = window.setTimeout(() => setMounted(false), 160);
  }, []);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listBodyRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workspaces.filter((w) => !q || w.name.toLowerCase().includes(q));
  }, [workspaces, query]);

  const flatItems = [
    ...filtered.map((w) => ({ kind: 'ws' as const, w })),
    ...actions.map((a) => ({ kind: 'action' as const, a })),
  ];
  const clampedIdx = Math.min(activeIdx, Math.max(flatItems.length - 1, 0));

  useEffect(() => {
    const el = listBodyRef.current?.querySelector<HTMLElement>(`[data-index="${clampedIdx}"]`);
    const container = listBodyRef.current;
    if (!el || !container || container.scrollHeight <= container.clientHeight) return;
    const er = el.getBoundingClientRect();
    const cr = container.getBoundingClientRect();
    const s = getScale(container);
    if (er.top < cr.top) container.scrollTop -= (cr.top - er.top) / s;
    else if (er.bottom > cr.bottom) container.scrollTop += (er.bottom - cr.bottom) / s;
  }, [clampedIdx]);

  const optId = (i: number) => `${id}-o${i}`;
  const closeMenu = (focusTrigger: boolean) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true });
  };
  const openMenu = (pos: 'current' | 'last' = 'current') => {
    setQuery('');
    setActiveIdx(
      pos === 'last'
        ? workspaces.length + actions.length - 1
        : Math.max(
            workspaces.findIndex((w) => w.id === activeId),
            0,
          ),
    );
    setOpen(true);
    if (!demoActive.current) requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, setOpen]);

  const chooseWorkspace = (ws: WorkspaceOption, focusTrigger = true) => {
    const changed = ws.id !== activeId;
    if (changed) {
      setInternalVal(ws.id);
      onChange?.(ws);
    }
    closeMenu(focusTrigger);
    const msg = changed ? `Switched to ${ws.name}.` : `${ws.name} is already open.`;
    if (!demoActive.current) setLive(msg);
  };

  const selectIndex = (idx: number) => {
    const item = flatItems[idx];
    if (!item) return;
    if (item.kind === 'ws') chooseWorkspace(item.w);
    else {
      closeMenu(!item.a.href);
      onAction?.(item.a);
      if (item.a.href) window.location.assign(item.a.href);
    }
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ openMenu, setActive: setActiveIdx, choose: chooseWorkspace, workspaces });
  useLayoutEffect(() => {
    demoCtrlRef.current = { openMenu, setActive: setActiveIdx, choose: chooseWorkspace, workspaces };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
    }
  };
  const replayDemo = () => {
    stopDemo();
    setInternalVal(defaultValue ?? workspaces[0]?.id);
    setDemoRun((r) => r + 1);
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || workspaces.length < 2) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const ctrl = () => demoCtrlRef.current;
    (async () => {
      try {
        await wait(1000);
        for (;;) {
          for (const target of [1, 0]) {
            ctrl().openMenu();
            await wait(700);
            const start = Number(target !== 1);
            for (let i = start; target === 1 ? i <= 2 : i >= 0; i += target === 1 ? 1 : -1) {
              ctrl().setActive(i);
              await wait(380);
            }
            ctrl().setActive(target);
            await wait(500);
            ctrl().choose(ctrl().workspaces[target], false);
            await wait(2400);
          }
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun, workspaces.length]);

  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      setOpen(defaultOpen);
      setInternalVal(defaultValue ?? workspaces[0]?.id);
    },
  });

  if (!activeWs) return null;

  const renderOpt = (idx: number, content: React.ReactNode) => (
    <div
      key={optId(idx)}
      id={optId(idx)}
      role="option"
      aria-selected={idx === clampedIdx}
      data-index={idx}
      data-active={idx === clampedIdx || undefined}
      onPointerMove={() => setActiveIdx(idx)}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        stopDemo();
        selectIndex(idx);
      }}
      className={cn(POP_ROW, 'h-8')}
    >
      {content}
    </div>
  );

  return (
    <div
      ref={rootRef}
      {...tip.handlers}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      className={cn('rui-ws relative flex min-w-0 items-center gap-1', !isCompact && 'w-full', className)}
    >
      {tip.node}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={mounted ? `${id}-m` : undefined}
        onClick={() => {
          stopDemo();
          if (open) closeMenu(false);
          else openMenu();
        }}
        onKeyDown={(e) => {
          stopDemo();
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openMenu(e.key === 'ArrowUp' ? 'last' : 'current');
          }
        }}
        className={cn(
          'flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm leading-5 font-medium text-foreground transition-colors duration-(--dur-fast)',
          isCompact
            ? 'h-8 rounded-control px-1.5 font-normal hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent'
            : isModern
              ? 'h-9 rounded-md border-[0.5px] border-border bg-background p-2 shadow-xs hover:bg-muted'
              : 'h-9 rounded-md bg-muted p-2 hover:bg-sidebar-accent',
          POP_FOCUS,
        )}
      >
        <WorkspaceSwatch workspace={activeWs} />
        <span data-name={true} className="min-w-0 flex-1 truncate">
          {activeWs.name}
        </span>
        <ChevronsUpDown {...STROKE} aria-hidden={true} className="size-3 shrink-0 text-muted-foreground" />
        <span className="sr-only">, switch workspace</span>
      </button>
      {onCollapse && (
        <button
          type="button"
          aria-label="Collapse sidebar"
          data-tip="Collapse sidebar"
          onClick={onCollapse}
          className={cn(
            'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-foreground transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-4',
            POP_FOCUS,
          )}
        >
          <PanelLeftClose {...STROKE} />
        </button>
      )}
      {mounted && (
        <div id={`${id}-m`} inert={!open || undefined} className="absolute top-[calc(100%+8px)] left-0 z-40 w-full min-w-60">
          <div
            data-style={resolvedVariant}
            data-closing={!open || undefined}
            role="dialog"
            aria-label="Switch workspace"
            className={cn(
              'flex max-h-[400px] w-full max-w-full origin-top-left flex-col text-sm leading-5',
              'shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
              'transition-[opacity,translate,scale] duration-(--dur-base) ease-(--ease-out) starting:-translate-y-1 starting:scale-[.98] starting:opacity-0',
              'data-closing:pointer-events-none data-closing:-translate-y-1 data-closing:scale-[.98] data-closing:opacity-0 data-closing:duration-(--dur-fast) motion-reduce:transition-none',
              isModern
                ? 'gap-1 rounded-xl border border-border bg-sidebar p-1'
                : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-background',
            )}
          >
            <div className={cn('shrink-0', isModern ? 'px-2.5 py-1.5' : 'border-b-[0.5px] border-border px-3 py-2.5')}>
              <div className="flex h-6 items-center gap-2">
                <span aria-hidden={true} className="grid shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">
                  <Search {...STROKE} />
                </span>
                <input
                  ref={searchRef}
                  data-focus-caret={true}
                  autoComplete="off"
                  spellCheck={false}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${id}-l`}
                  aria-autocomplete="list"
                  aria-activedescendant={flatItems.length ? optId(clampedIdx) : undefined}
                  aria-label="Search workspaces"
                  placeholder="Search workspaces…"
                  value={query}
                  onChange={(e) => {
                    stopDemo();
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={(e) => {
                    stopDemo();
                    const n = flatItems.length;
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      if (n) setActiveIdx((clampedIdx + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      selectIndex(clampedIdx);
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      e.stopPropagation();
                      closeMenu(true);
                    } else if (e.key === 'Tab') {
                      setOpen(false);
                    }
                  }}
                  className="min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>
            <div
              ref={listBodyRef}
              tabIndex={0}
              className={cn(
                'min-h-0 flex-1 overflow-y-auto p-1 outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]',
                isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs',
              )}
            >
              <div id={`${id}-l`} role="listbox" aria-label="Workspaces and actions">
                <div role="group" aria-labelledby={`${id}-t`} className="flex flex-col gap-0.5">
                  <p id={`${id}-t`} className="m-0 px-2 pt-2 pb-1.5 text-xs leading-4 font-[440] text-muted-foreground first:pt-1.5">
                    {title}
                  </p>
                  {filtered.map((w, i) => {
                    const isCurr = w.id === activeWs.id;
                    return renderOpt(
                      i,
                      <>
                        <WorkspaceSwatch workspace={w} />
                        <span className="min-w-0 flex-1 truncate">{w.name}</span>
                        {isCurr && <Check {...STROKE} aria-hidden={true} className="size-4 shrink-0" />}
                        {isCurr && <span className="sr-only"> (current)</span>}
                      </>,
                    );
                  })}
                  {filtered.length === 0 && (
                    <p className="m-0 px-2 py-3 text-sm text-muted-foreground">No workspace called “{query}”.</p>
                  )}
                </div>
                {actions.length > 0 && (
                  <div
                    role="group"
                    aria-label="Workspace actions"
                    className="-mx-1 mt-1 flex flex-col gap-0.5 border-t-[0.5px] border-border px-1 pt-1"
                  >
                    {actions.map((a, i) =>
                      renderOpt(
                        filtered.length + i,
                        <>
                          <span
                            aria-hidden={true}
                            className="grid size-4 shrink-0 place-items-center text-muted-foreground group-data-active/row:text-foreground [&_svg]:size-4"
                          >
                            {a.icon}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{a.label}</span>
                        </>,
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface Sidebar2Item {
  id: string;
  label: string;
  icon: React.ReactNode;
  ai?: boolean;
  href?: string;
  shortcut?: string[];
  soon?: boolean;
  disabled?: boolean;
}

interface Sidebar2Group {
  title?: string;
  items: Sidebar2Item[];
}

const SB2_ICON_BTN = cn(
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-control text-foreground transition-colors duration-(--dur-fast) hover:bg-sidebar-accent [&_svg]:size-4 [&.sim-hover]:bg-sidebar-accent',
  SB_FOCUS,
);
const SB2_KBD =
  'inline-flex h-4 min-w-4 items-center justify-center rounded-xs bg-sidebar px-1 font-sans text-[10px] leading-4 font-[440] text-muted-foreground';

function Sidebar2({
  groups,
  bottomGroup,
  workspace,
  user,
  variant,
  item,
  defaultItem,
  defaultCollapsed = false,
  label = 'Main',
  onNavigate,
  onSearch,
  onWorkspace,
  workspaces,
  workspaceActions,
  onWorkspaceChange,
  onWorkspaceAction,
  onUserMenu,
  onCollapsedChange,
  resizable = true,
  defaultWidth = 208,
  minWidth = 180,
  maxWidth = 320,
  onWidthChange,
  embedded = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  groups: Sidebar2Group[];
  bottomGroup?: Sidebar2Group;
  workspace: { name: string; avatar?: string };
  user: { name: string; avatar?: string };
  variant?: Variant;
  item?: string;
  defaultItem?: string;
  defaultCollapsed?: boolean;
  label?: string;
  onNavigate?: (item: Sidebar2Item) => void;
  onSearch?: () => void;
  onWorkspace?: () => void;
  workspaces?: WorkspaceOption[];
  workspaceActions?: WorkspaceAction[];
  onWorkspaceChange?: (ws: WorkspaceOption) => void;
  onWorkspaceAction?: (action: WorkspaceAction) => void;
  onUserMenu?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  resizable?: boolean;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (w: number) => void;
  embedded?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const allItems = [...groups, ...(bottomGroup ? [bottomGroup] : [])].flatMap((g) => g.items);
  const initialItem = defaultItem ?? allItems.find((i) => !i.soon && !i.disabled)?.id;
  const [internalItem, setInternalItem] = useState(initialItem);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [width, setWidth] = useState(defaultWidth);
  const [dragging, setDragging] = useState(false);
  const [tip, setTip] = useState<{
    text: string;
    keys?: string[];
    x: number;
    y: number;
    show: boolean;
  }>({ text: '', x: 0, y: 0, show: false });

  const choose = (it: Sidebar2Item) => {
    if (!it.soon && !it.disabled) {
      setInternalItem(it.id);
      onNavigate?.(it);
    }
  };
  const showTipFor = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !rootRef.current) return;
    const r = el.getBoundingClientRect();
    const box = rootRef.current.getBoundingClientRect();
    const scale = getScale(rootRef.current);
    setTip({
      text,
      keys: el.dataset.keys?.split(' ').filter(Boolean),
      x: (r.right - box.left) / scale + 8,
      y: (r.top - box.top + r.height / 2) / scale,
      show: true,
    });
  };
  const hideTip = () => setTip((prev) => ({ ...prev, show: false }));

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoActive = useRef(false);
  const demoCtrlRef = useRef({ choose, setCollapsed, showTipFor, hideTip, all: allItems });
  useLayoutEffect(() => {
    demoCtrlRef.current = { choose, setCollapsed, showTipFor, hideTip, all: allItems };
  });

  const resetDemo = () => {
    setInternalItem(initialItem);
    setCollapsed(defaultCollapsed);
    hideTip();
  };
  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      rootRef.current?.querySelectorAll('.sim-hover').forEach((el) => el.classList.remove('sim-hover'));
      hideTip();
    }
  };
  const replayDemo = () => {
    stopDemo();
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      resetDemo();
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const find = (itemId: string) => demoCtrlRef.current.all.find((i) => i.id === itemId);
    const hoverTip = async (itemId: string, ms = 1000) => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-item="${itemId}"]`);
      if (el) {
        el.classList.add('sim-hover');
        demoCtrlRef.current.showTipFor(el);
        await wait(ms);
        el.classList.remove('sim-hover');
        demoCtrlRef.current.hideTip();
      }
    };
    (async () => {
      try {
        await wait(1400);
        for (;;) {
          for (const itemId of ['inbox', 'customers', 'transactions', 'contracts']) {
            const it = find(itemId);
            if (it) demoCtrlRef.current.choose(it);
            await wait(1100);
          }
          demoCtrlRef.current.setCollapsed(true);
          await wait(900);
          await hoverTip('customers', 1100);
          await hoverTip('agents', 1100);
          demoCtrlRef.current.setCollapsed(false);
          await wait(900);
          const init = find(initialItem ?? '');
          if (init) demoCtrlRef.current.choose(init);
          await wait(2000);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  const renderItem = (it: Sidebar2Item) => {
    const active = it.id === (item ?? internalItem);
    const tipLabel = it.soon ? `${it.label} · Soon` : it.label;
    const itemClass = cn(
      'flex h-7 w-full min-w-0 cursor-pointer items-center gap-2 rounded-control text-left font-[440] transition-[background-color,color,padding] duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0 [&.sim-hover]:bg-sidebar-accent',
      collapsed ? 'justify-center px-0' : 'px-1.5',
      SB_FOCUS,
      active ? 'bg-sidebar text-foreground' : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
      it.soon && 'cursor-default opacity-50 hover:bg-transparent hover:text-muted-foreground',
    );
    const content = (
      <>
        {it.ai ? <AiOrbIcon className="size-4 shrink-0" /> : it.icon}
        {!collapsed && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
        {!collapsed && it.shortcut && !it.soon && (
          <span aria-hidden={true} className="flex shrink-0 gap-0.5">
            {it.shortcut.map((k) => (
              <kbd key={k} className={SB2_KBD}>
                {k}
              </kbd>
            ))}
          </span>
        )}
        {!collapsed && it.soon && (
          <span className="rounded-xs border-[0.5px] border-border bg-background px-1 text-[10px] leading-[15px] font-normal text-muted-foreground">
            Soon
          </span>
        )}
      </>
    );
    const sharedProps = {
      'data-item': it.id,
      'data-tip': collapsed ? tipLabel : undefined,
      'data-keys': collapsed ? it.shortcut?.join(' ') : undefined,
      'aria-current': active ? ('page' as const) : undefined,
      'aria-label': collapsed ? (it.soon ? `${it.label}, coming soon` : it.label) : undefined,
      'aria-keyshortcuts': it.shortcut?.join('+'),
      className: itemClass,
    };
    return (
      <li key={it.id}>
        {!it.href || it.soon || it.disabled ? (
          <button
            type="button"
            aria-disabled={it.soon || it.disabled || undefined}
            {...sharedProps}
            onClick={() => choose(it)}
          >
            {content}
          </button>
        ) : (
          <a href={it.href} {...sharedProps} onClick={() => choose(it)}>
            {content}
          </a>
        )}
      </li>
    );
  };

  const renderGroup = (grp: Sidebar2Group, key: React.Key) => (
    <div key={key} className="flex flex-col gap-2">
      {grp.title && !collapsed && (
        <p id={`${id}-g${key}`} className="m-0 truncate px-1.5 pb-0.5 text-xs leading-4 font-[440] text-muted-foreground">
          {grp.title}
        </p>
      )}
      <ul
        aria-labelledby={grp.title && !collapsed ? `${id}-g${key}` : undefined}
        className="m-0 flex list-none flex-col gap-1 p-0"
      >
        {grp.items.map(renderItem)}
      </ul>
    </div>
  );

  const transClass =
    'transition-[width,padding,border-radius,background-color,box-shadow] duration-(--dur-slow) ease-(--ease-layout)';

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      onKeyDown={stopDemo}
      onPointerOver={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el) showTipFor(el);
        else hideTip();
      }}
      onPointerLeave={hideTip}
      onFocus={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && el.matches(':focus-visible')) showTipFor(el);
      }}
      onBlur={hideTip}
      className={cn(
        'rui-sb2 relative flex h-full min-h-0 max-w-full text-sm leading-5',
        transClass,
        isModern && !embedded && 'rounded-xl border border-border bg-sidebar p-1',
        className,
      )}
      style={{ '--rui-w': `${width}px` } as React.CSSProperties}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col bg-background',
          embedded && !isModern ? 'rounded-none border-r-[0.5px] border-border' : 'rounded-lg border-[0.5px] border-border',
          transClass,
          collapsed ? 'w-11' : 'w-(--rui-w)',
          dragging && 'transition-none',
          isModern && 'shadow-xs',
        )}
      >
        <div className={cn('flex h-12 shrink-0 items-center gap-1 p-2', collapsed && 'justify-center px-0')}>
          {!collapsed && workspaces?.length ? (
            <WorkspaceSwitcher
              size="compact"
              variant={resolvedVariant}
              workspaces={workspaces}
              defaultValue={workspaces.find((w) => w.name === workspace.name)?.id}
              actions={workspaceActions}
              onChange={onWorkspaceChange}
              onAction={onWorkspaceAction}
              className="flex-1"
            />
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onWorkspace}
                className={cn(
                  'flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control px-1.5 text-foreground hover:bg-sidebar-accent',
                  SB_FOCUS,
                )}
              >
                <AvatarSwatch person={workspace} />
                <span data-name={true} className="min-w-0 flex-1 truncate text-left">
                  {workspace.name}
                </span>
                <ChevronsUpDown {...STROKE} aria-hidden={true} className="size-3 shrink-0 text-muted-foreground" />
                <span className="sr-only">, switch workspace</span>
              </button>
            )
          )}
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            data-tip={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => {
              setCollapsed((c) => {
                onCollapsedChange?.(!c);
                return !c;
              });
              hideTip();
            }}
            className={cn(SB2_ICON_BTN, collapsed && 'size-7')}
          >
            {collapsed ? <PanelLeftOpen {...STROKE} /> : <PanelLeftClose {...STROKE} />}
          </button>
        </div>

        <nav
          aria-label={label}
          onKeyDown={handleSidebarNavKeyDown}
          className="flex min-h-0 flex-1 flex-col justify-between gap-5 overflow-y-auto px-2 pt-3 pb-2"
        >
          <div className="flex flex-col gap-5">
            <button
              type="button"
              onClick={onSearch}
              aria-label={collapsed ? 'Search' : undefined}
              aria-keyshortcuts="Meta+K"
              data-tip={collapsed ? 'Search' : undefined}
              data-keys={collapsed ? '⌘ K' : undefined}
              className={cn(
                'flex h-7 w-full cursor-pointer items-center gap-2 rounded-control border-[0.5px] border-border bg-background text-muted-foreground transition-colors hover:bg-sidebar-accent [&_svg]:size-4',
                collapsed ? 'justify-center px-0' : 'pr-2 pl-1.5',
                SB_FOCUS,
              )}
            >
              <Search {...STROKE} className="shrink-0 text-foreground" />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">Search</span>
                  <span aria-hidden={true} className="flex gap-0.5">
                    <kbd className={SB2_KBD}>⌘</kbd>
                    <kbd className={SB2_KBD}>K</kbd>
                  </span>
                </>
              )}
            </button>
            {groups.map((g, i) => renderGroup(g, i))}
          </div>
          {bottomGroup && renderGroup(bottomGroup, 'b')}
        </nav>

        <div className={cn('flex h-11 shrink-0 items-center gap-1 p-2', collapsed && 'justify-center px-0')}>
          <button
            type="button"
            onClick={onUserMenu}
            aria-label={collapsed ? `${user.name}, account` : undefined}
            data-tip={collapsed ? user.name : undefined}
            className={cn(
              'flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-control text-foreground hover:bg-sidebar-accent',
              collapsed ? 'size-7 justify-center' : 'flex-1 px-1.5',
              SB_FOCUS,
            )}
          >
            <AvatarSwatch person={user} round />
            {!collapsed && (
              <span data-name={true} className="min-w-0 flex-1 truncate text-left font-[440]">
                {user.name}
              </span>
            )}
          </button>
          {!collapsed && (
            <button
              type="button"
              aria-label="Account options"
              data-tip="Account options"
              onClick={onUserMenu}
              className={SB2_ICON_BTN}
            >
              <Ellipsis {...STROKE} />
            </button>
          )}
        </div>
      </div>

      <div
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-0 z-50 flex items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform,translate] duration-[120ms]"
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(${tip.show ? 0 : -3}px, -50%)`,
          opacity: Number(!!tip.show),
        }}
      >
        {tip.text}
        {tip.keys?.map((k) => (
          <kbd
            key={k}
            className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80"
          >
            {k}
          </kbd>
        ))}
      </div>

      {resizable && !collapsed && (
        <ResizeHandle
          width={width}
          min={minWidth}
          max={maxWidth}
          defaultWidth={defaultWidth}
          onChange={(w) => {
            setWidth(w);
            onWidthChange?.(w);
          }}
          onDraggingChange={setDragging}
          label="Resize sidebar"
        />
      )}
    </div>
  );
}

const SB2_GROUPS: Sidebar2Group[] = [
  {
    items: [
      { id: 'agents', label: 'Agents', icon: null, ai: true, shortcut: ['⌘', 'Y'] },
      { id: 'home', label: 'Home', icon: <Home {...STROKE} /> },
      { id: 'inbox', label: 'Inbox', icon: <Inbox {...STROKE} /> },
      { id: 'messages', label: 'Messages', icon: <MessageSquareText {...STROKE} /> },
      { id: 'tasks', label: 'Tasks', icon: <CircleCheck {...STROKE} /> },
    ],
  },
  {
    title: 'Company',
    items: [
      { id: 'balances', label: 'Balances', icon: <Wallet {...STROKE} /> },
      { id: 'customers', label: 'Customers', icon: <Users {...STROKE} /> },
      { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRight {...STROKE} /> },
      { id: 'contracts', label: 'Contracts', icon: <FolderOpen {...STROKE} /> },
      { id: 'workflows', label: 'Workflows', icon: <Workflow {...STROKE} />, soon: true },
      { id: 'playbooks', label: 'Playbooks', icon: <ListTodo {...STROKE} />, soon: true },
    ],
  },
];

const SB2_BOTTOM_GROUP: Sidebar2Group = {
  title: 'Workspace',
  items: [
    { id: 'apps', label: 'App Library', icon: <LayoutGrid {...STROKE} /> },
    { id: 'appearance', label: 'Appearance', icon: <Sun {...STROKE} /> },
    { id: 'more', label: 'More', icon: <CircleEllipsis {...STROKE} /> },
  ],
};

const SB2_WORKSPACES: WorkspaceOption[] = [
  {
    id: 'locally',
    name: 'Locally inc.',
    avatar:
      'data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAAAwBwCdASogACAAPp08mkiloyKhMBgMALATiWwAnTKEdJeV8PTp22GcCDgAE4fu7I8Ag1SC4Uk+cu4QYPJuvKU9vAAA/qCR+ng+p6LF1fMDCAf/5mNdl2zXY5tDJvXAgtqBVGC0dL8Jrzn0JhWgAC7uIidYPcquICX8O+sEeVWK9bwgWKb+4jBRQAXjwbwT7mzpJtyZQDh61CNT2H6VG68LAy2C8pB8tJspm/2qkmgAAA==',
  },
  {
    id: 'horizon',
    name: 'Horizon Sol.',
    avatar:
      'data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAwBQCdASogACAAPo06l0glI6IhN/qoAKARiWIAnS9QAc7s0pmeUj+JZVRqGJzW7KnkAAD++LS9WbyYtCj/CAaJ9rO+ZxBVupQJxi6TN6E4YyMwS5fF2RkWgBzQbO10NKoK9CdWjPRTMqUsAAA=',
  },
  {
    id: 'innovative',
    name: 'Innovative Tech',
    avatar:
      'data:image/webp;base64,UklGRrIAAABXRUJQVlA4IKYAAACQBgCdASogACAAPp1CmkilpCKhMAgAsBOJaACdMoR6f6rw5rhvGQK5XM9lcAL6Gs1enhCqBzs3CAYWEsNAAP74FJBYPGLituQPdyXnbEAkLLuAsyZ7/nj8qM1/zeZgkm3k+OpAs5reP0wC2m5C3tKg6FF7VscvZU5EDTb9BChhE87hbQQRQmfmrXFAdp4kM57MG8Kn98ihahcNmbkSqK10gR3CAAAA',
  },
  {
    id: 'pinnacle',
    name: 'Pinnacle',
    avatar:
      'data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAADwBQCdASogACAAPpE8mkglo6KhMAwAsBIJagCdMoR6f6rc3nNgGBwAWjMp/i2vSDtF+f/AacGUMAD+1JzXWRCffHryQou/6ti+OG0dR9ecdzA13Y9IufzLL/yq+BIx1JWKkpkpTi0Eyl/KCDhOmlJkyrCRlrAU1peJsvkLOI+rDMOFYvgAAA==',
  },
  {
    id: 'frontier',
    name: 'Frontier Corp.',
    avatar:
      'data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAwBQCdASogACAAPok0lEglIyIhN+gAoBEJbACdOUFUHhn9mAR/Er7vqx4aJKXHlT3qAAD+8mQQQo54cy5nLZF4GszDaOq5d1jAOB4XrxiCdV2x0fax3PtzYE22emL1Y9RbxlBsEraYgwcL3b34WtqyEfeBZqpAHmh8Rbyb2wwvcwAA',
  },
];

const SB2_WORKSPACE_ACTIONS: WorkspaceAction[] = [
  { id: 'new', label: 'New Workspace', icon: <CirclePlus {...STROKE} /> },
  { id: 'settings', label: 'Quick Settings', icon: <SlidersHorizontal {...STROKE} /> },
  { id: 'sign-out', label: 'Sign Out', icon: <LogOut {...STROKE} /> },
];

const Sidebar2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [dark, setDark] = useState<boolean | null>(null);
  return (
    <div
      className="flex h-[880px] justify-center"
      data-theme={dark === null ? undefined : dark ? 'dark' : 'light'}
    >
      <Sidebar2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        groups={SB2_GROUPS}
        bottomGroup={SB2_BOTTOM_GROUP}
        workspace={{ name: 'Locally inc.' }}
        workspaces={SB2_WORKSPACES}
        workspaceActions={SB2_WORKSPACE_ACTIONS}
        user={{ name: 'Jane Moore' }}
        variant={variant}
        onNavigate={(it) => {
          if (it.id === 'appearance') {
            setDark((d) => !(d ?? document.documentElement.dataset.theme === 'dark'));
          }
        }}
      />
    </div>
  );
};

// ============================================================================
// 7. sidebar-3
// ============================================================================

interface Sidebar3Area {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  shortcut?: string[];
  soon?: boolean;
}

const SB3_ICON_BTN = cn(
  'grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-foreground no-underline transition-[background-color,box-shadow] duration-(--dur-fast) [&_svg]:size-4 [&.sim-hover]:bg-sidebar-accent',
  SB_FOCUS,
);

function Sidebar3({
  areas,
  bottomAreas = [],
  assistant = { label: 'AI Assistant' },
  user,
  variant,
  area,
  defaultArea,
  label = 'Main',
  logo,
  onAreaSelect,
  onSearch,
  onAssistant,
  onUserMenu,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  areas: Sidebar3Area[];
  bottomAreas?: Sidebar3Area[];
  assistant?: { label: string; shortcut?: string[] } | null;
  user: { name: string; avatar?: string };
  variant?: Variant;
  area?: string;
  defaultArea?: string;
  label?: string;
  logo?: React.ReactNode;
  onAreaSelect?: (area: Sidebar3Area) => void;
  onSearch?: () => void;
  onAssistant?: () => void;
  onUserMenu?: () => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const initialArea = defaultArea ?? areas.find((a) => !a.soon)?.id;
  const [internalArea, setInternalArea] = useState(initialArea);
  const activeAreaId = area ?? internalArea;
  const [live, setLive] = useState('');
  const [tip, setTip] = useState<{
    text: string;
    keys?: string[];
    x: number;
    y: number;
    show: boolean;
  }>({ text: '', x: 0, y: 0, show: false });
  const demoActive = useRef(false);

  const choose = (a: Sidebar3Area, silent = false) => {
    if (a.soon) return;
    if (areas.includes(a)) {
      setInternalArea(a.id);
      if (!silent && !demoActive.current) setLive(`${a.label}.`);
    }
    onAreaSelect?.(a);
  };

  const showTipFor = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !rootRef.current) return;
    const r = el.getBoundingClientRect();
    const box = rootRef.current.getBoundingClientRect();
    const scale = getScale(rootRef.current);
    setTip({
      text,
      keys: el.dataset.keys?.split(' ').filter(Boolean),
      x: (r.right - box.left) / scale + 8,
      y: (r.top - box.top + r.height / 2) / scale,
      show: true,
    });
  };
  const hideTip = () => setTip((prev) => ({ ...prev, show: false }));

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ choose, showTipFor, hideTip, areas });
  useLayoutEffect(() => {
    demoCtrlRef.current = { choose, showTipFor, hideTip, areas };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      rootRef.current?.querySelectorAll('.sim-hover').forEach((el) => el.classList.remove('sim-hover'));
      hideTip();
    }
  };
  const resetDemo = () => {
    stopDemo();
    setInternalArea(initialArea);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const q = (sel: string) => rootRef.current?.querySelector<HTMLElement>(sel) ?? null;
    const hoverTip = async (el: HTMLElement | null, ms = 900) => {
      if (!el) return;
      el.classList.add('sim-hover');
      demoCtrlRef.current.showTipFor(el);
      await wait(ms);
      el.classList.remove('sim-hover');
      demoCtrlRef.current.hideTip();
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          await hoverTip(q('[data-search]'), 1100);
          await wait(300);
          await hoverTip(q('[data-assistant]'), 1100);
          const enabled = demoCtrlRef.current.areas.filter((a) => !a.soon);
          for (const a of [enabled[1], enabled[3], enabled[5], enabled[0]].filter(Boolean)) {
            const el = q(`[data-area="${a.id}"]`);
            if (el) {
              el.classList.add('sim-hover');
              demoCtrlRef.current.showTipFor(el);
            }
            await wait(500);
            demoCtrlRef.current.choose(a, true);
            await wait(900);
            el?.classList.remove('sim-hover');
            demoCtrlRef.current.hideTip();
            await wait(500);
          }
          await hoverTip(q('[data-soon]'), 1100);
          await wait(1400);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  const renderArea = (a: Sidebar3Area, selectable: boolean) => {
    const active = selectable && a.id === activeAreaId;
    const props = {
      'aria-label': a.soon ? `${a.label}, coming soon` : a.label,
      'aria-current': active ? ('page' as const) : undefined,
      'aria-keyshortcuts': a.shortcut?.join('+'),
      'data-tip': a.soon ? `${a.label} · Soon` : a.label,
      'data-keys': a.shortcut?.join(' '),
      'data-area': a.id,
      'data-soon': a.soon || undefined,
      onClick: () => choose(a),
      className: cn(
        SB3_ICON_BTN,
        active
          ? isModern
            ? 'bg-background shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
            : 'bg-sidebar-accent'
          : 'hover:bg-sidebar-accent',
        a.soon && 'cursor-default opacity-50 hover:bg-transparent',
      ),
    };
    return a.href && !a.soon ? (
      <a key={a.id} href={a.href} {...props}>
        {a.icon}
      </a>
    ) : (
      <button key={a.id} type="button" aria-disabled={a.soon || undefined} {...props}>
        {a.icon}
      </button>
    );
  };

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      onKeyDown={stopDemo}
      onPointerOver={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el) showTipFor(el);
        else hideTip();
      }}
      onPointerLeave={hideTip}
      onFocus={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && el.matches(':focus-visible')) showTipFor(el);
      }}
      onBlur={hideTip}
      className={cn(
        'rui-sb3 relative flex h-full min-h-0 w-11 shrink-0 text-sm leading-5',
        isModern ? 'w-[46px] rounded-xl border-[0.5px] border-border bg-sidebar' : 'rounded-lg border-[0.5px] border-border bg-background',
        className,
      )}
    >
      <nav aria-label={label} onKeyDown={handleSidebarNavKeyDown} className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center justify-center">{logo ?? <BrandMark />}</div>
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-5 overflow-y-auto px-2 pt-3 pb-2">
          <div className="flex flex-col items-center gap-5">
            <button
              type="button"
              aria-label="Search"
              aria-keyshortcuts="Meta+K"
              data-search={true}
              data-tip="Search"
              data-keys="⌘ K"
              onClick={onSearch}
              className={cn(
                SB3_ICON_BTN,
                'border-[0.5px] border-border hover:bg-sidebar-accent',
                isModern ? 'bg-background shadow-xs' : 'bg-sidebar',
              )}
            >
              <Search {...STROKE} />
            </button>
            <div className="flex flex-col items-center gap-1.5">
              {assistant && (
                <button
                  type="button"
                  aria-label={assistant.label}
                  aria-keyshortcuts={assistant.shortcut?.join('+')}
                  data-assistant={true}
                  data-tip={assistant.label}
                  data-keys={assistant.shortcut?.join(' ')}
                  onClick={onAssistant}
                  className={cn(SB3_ICON_BTN, 'hover:bg-sidebar-accent')}
                >
                  <AiOrbIcon />
                </button>
              )}
              {areas.map((a) => renderArea(a, true))}
            </div>
          </div>
          {bottomAreas.length > 0 && (
            <div className="flex flex-col items-center gap-1.5">{bottomAreas.map((a) => renderArea(a, false))}</div>
          )}
        </div>
        <div className="flex h-11 shrink-0 items-center justify-center border-t-[0.5px] border-border">
          <button
            type="button"
            aria-label={`${user.name}, account`}
            data-tip={user.name}
            onClick={onUserMenu}
            className={cn(SB3_ICON_BTN, 'hover:bg-sidebar-accent')}
          >
            <AvatarSwatch person={user} round />
          </button>
        </div>
      </nav>
      <div
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-0 z-50 flex items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform,translate] duration-[120ms]"
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(${tip.show ? 0 : -3}px, -50%)`,
          opacity: Number(!!tip.show),
        }}
      >
        {tip.text}
        {tip.keys?.map((k) => (
          <kbd
            key={k}
            className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80"
          >
            {k}
          </kbd>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

const SB3_AREAS: Sidebar3Area[] = [
  { id: 'home', label: 'Home', icon: <Home {...STROKE} />, shortcut: ['G', 'H'] },
  { id: 'inbox', label: 'Inbox', icon: <Inbox {...STROKE} />, shortcut: ['G', 'I'] },
  { id: 'messages', label: 'Messages', icon: <MessageSquareText {...STROKE} /> },
  { id: 'portfolio', label: 'Portfolio', icon: <ChartPie {...STROKE} /> },
  { id: 'reports', label: 'Reports', icon: <Presentation {...STROKE} /> },
  { id: 'markets', label: 'Markets', icon: <Globe {...STROKE} /> },
  { id: 'compliance', label: 'Compliance', icon: <ShieldCheck {...STROKE} /> },
  { id: 'transfers', label: 'Transfers', icon: <ArrowLeftRight {...STROKE} /> },
  { id: 'documents', label: 'Documents', icon: <FolderOpen {...STROKE} />, soon: true },
];

const SB3_BOTTOM_AREAS: Sidebar3Area[] = [
  { id: 'apps', label: 'Apps', icon: <LayoutGrid {...STROKE} /> },
  { id: 'more', label: 'More', icon: <CircleEllipsis {...STROKE} /> },
  { id: 'settings', label: 'Settings', icon: <SlidersVertical {...STROKE} /> },
  { id: 'theme', label: 'Dark mode', icon: <Moon {...STROKE} /> },
];

const Sidebar3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [dark, setDark] = useState<boolean | null>(null);
  return (
    <div
      className="flex h-[780px] justify-center py-6"
      data-theme={dark === null ? undefined : dark ? 'dark' : 'light'}
    >
      <Sidebar3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        areas={SB3_AREAS}
        bottomAreas={SB3_BOTTOM_AREAS}
        assistant={{ label: 'AI Assistant', shortcut: ['⌘', 'Y'] }}
        user={{ name: 'Jane Moore' }}
        defaultArea="portfolio"
        variant={variant}
        onAreaSelect={(a) => {
          if (a.id === 'theme') {
            setDark((d) => !(d ?? document.documentElement.dataset.theme === 'dark'));
          }
        }}
      />
    </div>
  );
};

// ============================================================================
// 8. sidebar-4
// ============================================================================

const SB4_ICON_BTN = (bordered: boolean) =>
  cn(
    'relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-foreground transition-colors duration-(--dur-fast) [&_svg]:size-4',
    bordered
      ? 'border-[0.5px] border-border bg-background shadow-xs hover:bg-sidebar-accent [&.sim-hover]:bg-sidebar-accent'
      : 'hover:bg-sidebar-accent [&.sim-hover]:bg-sidebar-accent',
    SB_FOCUS,
  );
const SB4_BADGE =
  'inline-flex h-4 min-w-5 shrink-0 items-center justify-center rounded-xs px-1 font-sans text-[10px] leading-3 font-[440] text-muted-foreground';

const SB4_AVATAR_GRADIENTS = {
  workspace:
    'radial-gradient(60% 70% at 30% 20%, #ff8a3d 0%, transparent 70%), radial-gradient(55% 60% at 80% 80%, #e8344e 0%, transparent 70%), radial-gradient(50% 60% at 90% 10%, #ffb36b 0%, transparent 70%), linear-gradient(135deg, #f76b3c, #d93a5a)',
  person:
    'radial-gradient(55% 55% at 30% 25%, #ffb36b 0%, transparent 70%), radial-gradient(55% 60% at 75% 30%, #e85bd0 0%, transparent 70%), radial-gradient(60% 60% at 40% 90%, #6a6cf6 0%, transparent 70%), linear-gradient(135deg, #f58ab0, #8b7bf2)',
};

function Sb4AvatarSwatch({ person, round }: { person: { name: string; avatar?: string }; round?: boolean }) {
  return (
    <span
      aria-hidden={true}
      className={cn(
        'block size-4 shrink-0 overflow-hidden bg-cover bg-center shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)]',
        round ? 'rounded-full' : 'rounded-xs',
      )}
      style={{
        backgroundImage: person.avatar ? `url(${person.avatar})` : SB4_AVATAR_GRADIENTS[round ? 'person' : 'workspace'],
      }}
    />
  );
}

function Sb4BrandMark() {
  return (
    <span
      aria-hidden={true}
      className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-control bg-foreground shadow-[inset_0_0_0_1px_rgb(255_255_255/.16)]"
    >
      <span className="absolute inset-0 bg-linear-to-b from-white/0 to-white/12" />
      <span className="relative h-[9.5px] w-[18.5px] rounded-full border-2 border-background" />
    </span>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const circ = 2 * Math.PI * 4.5;
  const pct = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  return (
    <svg aria-hidden={true} viewBox="0 0 12 12" className="size-3 shrink-0 -rotate-90">
      <circle cx="6" cy="6" r={4.5} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={1.25} />
      <circle
        cx="6"
        cy="6"
        r={4.5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeDasharray={`${Math.max(pct * circ, 0.01)} ${circ}`}
        className="transition-[stroke-dasharray] duration-(--dur-slow) ease-(--ease-out)"
      />
    </svg>
  );
}

type ThemeOptionValue = 'light' | 'dark' | 'system';

const THEME_OPTIONS: Array<{ value: ThemeOptionValue; label: string; icon: React.ReactNode }> = [
  { value: 'light', label: 'Light', icon: <Sun {...STROKE} /> },
  { value: 'dark', label: 'Dark', icon: <Moon {...STROKE} /> },
  { value: 'system', label: 'System', icon: <Monitor {...STROKE} /> },
];

interface Sidebar4Item {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: number | string;
  soon?: boolean;
}

interface Sidebar4Group {
  title?: string;
  items: Sidebar4Item[];
}

function Sidebar4({
  groups,
  bottomGroup,
  workspace,
  user,
  variant,
  item,
  defaultItem,
  defaultCollapsed = false,
  logo,
  searchLabel = 'Search or ask...',
  messages = { label: 'Messages', dot: true },
  progress = { label: 'Getting Started', done: 1, total: 5 },
  appearance = true,
  theme,
  defaultTheme = 'system',
  onThemeChange,
  label = 'Main',
  onNavigate,
  onSearch,
  onMessages,
  onProgress,
  onWorkspace,
  onUserMenu,
  onMore,
  onCollapsedChange,
  resizable = true,
  defaultWidth = 220,
  minWidth = 200,
  maxWidth = 320,
  onWidthChange,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  groups: Sidebar4Group[];
  bottomGroup?: Sidebar4Group;
  workspace: { name: string; avatar?: string };
  user: { name: string; avatar?: string };
  variant?: Variant;
  item?: string;
  defaultItem?: string;
  defaultCollapsed?: boolean;
  logo?: React.ReactNode;
  searchLabel?: string;
  messages?: { label: string; dot?: boolean } | null;
  progress?: { label: string; done: number; total: number } | null;
  appearance?: boolean;
  theme?: ThemeOptionValue;
  defaultTheme?: ThemeOptionValue;
  onThemeChange?: (t: ThemeOptionValue) => void;
  label?: string;
  onNavigate?: (item: Sidebar4Item) => void;
  onSearch?: () => void;
  onMessages?: () => void;
  onProgress?: () => void;
  onWorkspace?: () => void;
  onUserMenu?: () => void;
  onMore?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  resizable?: boolean;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (w: number) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const allItems = [...groups, ...(bottomGroup ? [bottomGroup] : [])].flatMap((g) => g.items);
  const initialItem = defaultItem ?? allItems.find((i) => !i.soon)?.id;
  const [internalItem, setInternalItem] = useState(initialItem);
  const activeItemId = item ?? internalItem;
  const [internalTheme, setInternalTheme] = useState<ThemeOptionValue>(defaultTheme);
  const activeTheme = theme ?? internalTheme;
  const [themesOpen, setThemesOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [width, setWidth] = useState(defaultWidth);
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState('');
  const [tip, setTip] = useState<{ text: string; x: number; y: number; show: boolean }>({
    text: '',
    x: 0,
    y: 0,
    show: false,
  });
  const demoActive = useRef(false);

  const choose = (it: Sidebar4Item) => {
    if (!it.soon) {
      setInternalItem(it.id);
      onNavigate?.(it);
      if (!demoActive.current) setLive(`${it.label}.`);
    }
  };
  const toggleCollapsed = (next: boolean) => {
    setCollapsed(next);
    onCollapsedChange?.(next);
    hideTip();
  };
  const showTipFor = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !rootRef.current) return;
    const r = el.getBoundingClientRect();
    const box = rootRef.current.getBoundingClientRect();
    const scale = getScale(rootRef.current);
    setTip({ text, x: (r.right - box.left) / scale + 8, y: (r.top - box.top + r.height / 2) / scale, show: true });
  };
  const hideTip = () => setTip((prev) => ({ ...prev, show: false }));

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ choose, setCollapsed, setThemesOpen, showTipFor, hideTip, all: allItems });
  useLayoutEffect(() => {
    demoCtrlRef.current = { choose, setCollapsed, setThemesOpen, showTipFor, hideTip, all: allItems };
  });

  const resetDemo = () => {
    setInternalItem(initialItem);
    setCollapsed(defaultCollapsed);
    setThemesOpen(false);
    hideTip();
  };
  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      rootRef.current?.querySelectorAll('.sim-hover').forEach((el) => el.classList.remove('sim-hover'));
      hideTip();
    }
  };
  const replayDemo = () => {
    stopDemo();
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      resetDemo();
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const chooseById = (itemId: string) => {
      const it = demoCtrlRef.current.all.find((i) => i.id === itemId);
      if (it) demoCtrlRef.current.choose(it);
    };
    const hoverEl = async (sel: string, ms = 1000, withTip = false) => {
      const el = rootRef.current?.querySelector<HTMLElement>(sel);
      if (el) {
        el.classList.add('sim-hover');
        if (withTip) demoCtrlRef.current.showTipFor(el);
        await wait(ms);
        el.classList.remove('sim-hover');
        demoCtrlRef.current.hideTip();
      }
    };
    (async () => {
      try {
        await wait(1400);
        for (;;) {
          for (const itemId of ['leads', 'clients', 'inbox', 'tasks']) {
            chooseById(itemId);
            await wait(1000);
          }
          demoCtrlRef.current.setThemesOpen(true);
          await wait(700);
          await hoverEl('[data-theme-option="dark"]', 1100);
          demoCtrlRef.current.setThemesOpen(false);
          await wait(800);
          demoCtrlRef.current.setCollapsed(true);
          await wait(900);
          await hoverEl('[data-item="inbox"]', 1100, true);
          await hoverEl('[data-item="projects"]', 1000, true);
          demoCtrlRef.current.setCollapsed(false);
          await wait(900);
          if (initialItem) chooseById(initialItem);
          await wait(2000);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRun]);

  const rowClass = (active: boolean) =>
    cn(
      'flex h-7 w-full min-w-0 cursor-pointer items-center gap-2 rounded-control text-left transition-[background-color,color,padding] duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0 [&.sim-hover]:bg-sidebar-accent [&.sim-hover]:text-foreground',
      collapsed ? 'justify-center px-0' : 'px-1.5',
      SB_FOCUS,
      active
        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
    );

  const renderItem = (it: Sidebar4Item) => {
    const active = it.id === activeItemId;
    const tipLabel = it.badge != null ? `${it.label}, ${it.badge}` : it.label;
    const content = (
      <>
        <span className="relative grid shrink-0 place-items-center">
          {it.icon}
          {collapsed && it.badge != null && (
            <span aria-hidden={true} className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-foreground ring-2 ring-sidebar" />
          )}
        </span>
        {!collapsed && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
        {!collapsed && it.badge != null && !it.soon && (
          <span aria-hidden={true} className={cn(SB4_BADGE, 'border-[0.5px] border-border bg-background px-[3px] font-medium')}>
            {it.badge}
          </span>
        )}
        {!collapsed && it.soon && (
          <span className={cn(SB4_BADGE, 'border-[0.5px] border-border bg-background')}>Soon</span>
        )}
        {!collapsed && it.badge != null && <span className="sr-only">, {it.badge}</span>}
      </>
    );
    const sharedProps = {
      'data-item': it.id,
      'data-tip': collapsed ? (it.soon ? `${it.label} · Soon` : tipLabel) : undefined,
      'aria-current': active ? ('page' as const) : undefined,
      'aria-label': collapsed ? (it.soon ? `${it.label}, coming soon` : tipLabel) : undefined,
      className: cn(rowClass(active), it.soon && 'cursor-default opacity-50 hover:bg-transparent hover:text-muted-foreground'),
    };
    return (
      <li key={it.id}>
        {it.href && !it.soon ? (
          <a href={it.href} {...sharedProps} onClick={() => choose(it)}>
            {content}
          </a>
        ) : (
          <button type="button" aria-disabled={it.soon || undefined} {...sharedProps} onClick={() => choose(it)}>
            {content}
          </button>
        )}
      </li>
    );
  };

  const renderGroup = (grp: Sidebar4Group, key: React.Key, extra?: React.ReactNode) => (
    <div key={key} className="flex flex-col gap-1">
      {grp.title && !collapsed && (
        <p id={`${id}-g${key}`} className="m-0 flex h-7 items-center truncate px-1.5 text-[10px] leading-3 font-medium text-sidebar-foreground opacity-70">
          {grp.title}
        </p>
      )}
      {grp.title && collapsed && <span aria-hidden={true} className="mx-auto my-[13.5px] block h-px w-4 bg-border" />}
      <ul
        aria-labelledby={grp.title && !collapsed ? `${id}-g${key}` : undefined}
        aria-label={grp.title && collapsed ? grp.title : undefined}
        className="m-0 flex list-none flex-col gap-1 p-0"
      >
        {grp.items.map(renderItem)}
        {extra}
      </ul>
    </div>
  );

  const activeThemeLabel = THEME_OPTIONS.find((t) => t.value === activeTheme)?.label ?? '';
  const appearanceNode = appearance && (
    <li>
      <button
        type="button"
        data-item="appearance"
        aria-expanded={collapsed ? undefined : themesOpen}
        aria-controls={collapsed ? undefined : `${id}-themes`}
        aria-label={collapsed ? `Appearance: ${activeThemeLabel}` : undefined}
        data-tip={collapsed ? `Appearance · ${activeThemeLabel}` : undefined}
        onClick={() => {
          if (collapsed) {
            toggleCollapsed(false);
            setThemesOpen(true);
          } else {
            setThemesOpen((o) => !o);
          }
        }}
        className={rowClass(false)}
      >
        <Sun {...STROKE} aria-hidden={true} />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 truncate">Appearance</span>
            <ChevronRight
              {...STROKE}
              aria-hidden={true}
              className={cn(
                'transition-transform duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
                themesOpen && 'rotate-90',
              )}
            />
          </>
        )}
      </button>
      {!collapsed && (
        <div
          id={`${id}-themes`}
          inert={!themesOpen || undefined}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
            themesOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <ul role="group" aria-label="Appearance" className="m-0 flex min-h-0 list-none flex-col gap-1 overflow-hidden p-0 pt-1">
            {THEME_OPTIONS.map((opt) => {
              const sel = opt.value === activeTheme;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    aria-pressed={sel}
                    data-theme-option={opt.value}
                    onClick={() => {
                      setInternalTheme(opt.value);
                      onThemeChange?.(opt.value);
                      setLive(`${opt.label} appearance.`);
                    }}
                    className={cn(rowClass(false), 'pl-[30px]', sel && 'text-foreground')}
                  >
                    <span aria-hidden={true} className="contents">
                      {opt.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                    {sel && <Check {...STROKE} aria-hidden={true} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );

  const transClass =
    'transition-[width,padding,border-radius,background-color,box-shadow] duration-(--dur-slow) ease-(--ease-layout)';

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      onKeyDown={stopDemo}
      onPointerOver={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el) showTipFor(el);
        else hideTip();
      }}
      onPointerLeave={hideTip}
      onFocus={(e) => {
        const el = (e.target as HTMLElement).closest('[data-tip]') as HTMLElement | null;
        if (el && el.matches(':focus-visible')) showTipFor(el);
      }}
      onBlur={hideTip}
      className={cn(
        'rui-sb4 relative flex h-full min-h-0 max-w-full text-sm leading-5 font-[440] text-foreground',
        transClass,
        isModern && 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1',
        className,
      )}
      style={{ '--rui-w': `${width}px` } as React.CSSProperties}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border-[0.5px] border-border',
          transClass,
          collapsed ? 'w-12' : 'w-(--rui-w)',
          dragging && 'transition-none',
          isModern ? 'bg-background shadow-xs' : 'bg-sidebar',
        )}
      >
        <div className={cn('flex shrink-0 items-center justify-between p-2.5', collapsed && 'flex-col gap-2 px-0')}>
          <div className="flex shrink-0 items-center">{logo ?? <Sb4BrandMark />}</div>
          <div className={cn('flex items-center gap-2', collapsed && 'flex-col')}>
            {messages && (
              <button
                type="button"
                aria-label={messages.dot ? `${messages.label}, unread` : messages.label}
                data-tip={messages.label}
                onClick={onMessages}
                className={SB4_ICON_BTN(false)}
              >
                {messages.dot ? (
                  <MessageSquareDot {...STROKE} aria-hidden={true} />
                ) : (
                  <MessageSquare {...STROKE} aria-hidden={true} />
                )}
              </button>
            )}
            <button
              type="button"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              data-tip={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => toggleCollapsed(!collapsed)}
              className={SB4_ICON_BTN(true)}
            >
              <PanelLeftDashed {...STROKE} aria-hidden={true} />
            </button>
          </div>
        </div>

        <nav aria-label={label} onKeyDown={handleSidebarNavKeyDown} className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-2.5">
            <button
              type="button"
              onClick={onSearch}
              aria-label={collapsed ? 'Search' : undefined}
              aria-keyshortcuts="Meta+K"
              data-tip={collapsed ? 'Search · ⌘K' : undefined}
              className={cn(
                'flex h-7 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-control border-[0.5px] border-border bg-card text-xs leading-4 text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-sidebar-accent [&_svg]:size-4',
                collapsed ? 'justify-center px-0' : 'pr-2 pl-2.5',
                SB_FOCUS,
              )}
            >
              {collapsed ? (
                <Search {...STROKE} aria-hidden={true} className="text-foreground" />
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate text-left">{searchLabel}</span>
                  <kbd aria-hidden={true} className={cn(SB4_BADGE, 'bg-sidebar')}>
                    ⌘K
                  </kbd>
                </>
              )}
            </button>
            <div className="flex flex-col gap-3">{groups.map((g, i) => renderGroup(g, i))}</div>
          </div>
          {(bottomGroup || appearance) && (
            <div className="shrink-0 px-2.5 pt-2.5">
              {renderGroup(bottomGroup ?? { title: undefined, items: [] }, 'b', appearanceNode)}
            </div>
          )}
        </nav>

        <div className={cn('flex shrink-0 flex-col gap-4 p-2.5', collapsed && 'items-center')}>
          {progress && (
            <button
              type="button"
              onClick={onProgress}
              aria-label={collapsed ? `${progress.label}, ${progress.done} of ${progress.total} done` : undefined}
              data-tip={collapsed ? `${progress.label} · ${progress.done}/${progress.total}` : undefined}
              className={cn(
                'flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-control border-[0.5px] border-border text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-sidebar-accent hover:text-foreground',
                isModern ? 'bg-background' : 'bg-sidebar',
                collapsed ? 'w-7 justify-center px-0' : 'w-full px-2',
                SB_FOCUS,
              )}
            >
              <span className="text-foreground">
                <ProgressRing done={progress.done} total={progress.total} />
              </span>
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1 truncate text-left">{progress.label}</span>
                  <span aria-hidden={true} className={cn(SB4_BADGE, 'bg-muted text-foreground/70')}>
                    {progress.done}/{progress.total}
                  </span>
                  <span className="sr-only">
                    , {progress.done} of {progress.total} done
                  </span>
                </>
              )}
            </button>
          )}
          <div className={cn('flex items-center justify-between', collapsed ? 'flex-col gap-2' : 'w-full')}>
            <div className={cn('flex items-center gap-2', collapsed && 'flex-col')}>
              <button
                type="button"
                aria-label={`${workspace.name}, switch workspace`}
                data-tip={workspace.name}
                onClick={onWorkspace}
                className={SB4_ICON_BTN(true)}
              >
                <Sb4AvatarSwatch person={workspace} />
              </button>
              <button
                type="button"
                aria-label={`${user.name}, account`}
                data-tip={user.name}
                onClick={onUserMenu}
                className={SB4_ICON_BTN(true)}
              >
                <Sb4AvatarSwatch person={user} round />
              </button>
            </div>
            <button
              type="button"
              aria-label="More"
              data-tip="More"
              onClick={onMore}
              className={cn(SB4_ICON_BTN(true), '[&_svg]:size-3')}
            >
              <Ellipsis {...STROKE} aria-hidden={true} />
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-0 z-50 rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform,translate] duration-[120ms]"
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(${tip.show ? 0 : -3}px, -50%)`,
          opacity: Number(!!tip.show),
        }}
      >
        {tip.text}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {resizable && !collapsed && (
        <ResizeHandle
          width={width}
          min={minWidth}
          max={maxWidth}
          defaultWidth={defaultWidth}
          onChange={(w) => {
            setWidth(w);
            onWidthChange?.(w);
          }}
          onDraggingChange={setDragging}
          label="Resize sidebar"
        />
      )}
    </div>
  );
}

const SB4_GROUPS: Sidebar4Group[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <Monitor {...STROKE} /> },
      { id: 'projects', label: 'Project List', icon: <Folder {...STROKE} /> },
      { id: 'leads', label: 'Leads', icon: <Goal {...STROKE} /> },
      { id: 'clients', label: 'Clients', icon: <CircleUserRound {...STROKE} /> },
      { id: 'contacts', label: 'Contacts', icon: <Users {...STROKE} /> },
      { id: 'invoices', label: 'Invoices', icon: <CircleDollarSign {...STROKE} /> },
      { id: 'workflows', label: 'Workflows', icon: <Cable {...STROKE} /> },
    ],
  },
  {
    title: 'Your Desk',
    items: [
      { id: 'inbox', label: 'Inbox', icon: <Mailbox {...STROKE} />, badge: 23 },
      { id: 'tasks', label: 'Tasks', icon: <CopyCheck {...STROKE} /> },
      { id: 'updates', label: 'Updates', icon: <MonitorDot {...STROKE} /> },
      { id: 'documents', label: 'Documents', icon: <FileSpreadsheet {...STROKE} /> },
    ],
  },
];

const SB4_BOTTOM_GROUP: Sidebar4Group = {
  title: 'Manage',
  items: [
    { id: 'settings', label: 'Settings', icon: <SlidersVertical {...STROKE} /> },
    { id: 'profile', label: 'Profile', icon: <SquareUser {...STROKE} /> },
  ],
};

const Sidebar4Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [theme, setTheme] = useState<ThemeOptionValue>('system');
  return (
    <div
      className="flex h-[940px] justify-center py-5"
      data-theme={theme === 'system' ? undefined : theme}
    >
      <Sidebar4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        groups={SB4_GROUPS}
        bottomGroup={SB4_BOTTOM_GROUP}
        workspace={{ name: 'Northwind Studio' }}
        user={{ name: 'Jane Moore' }}
        defaultItem="projects"
        variant={variant}
        theme={theme}
        onThemeChange={setTheme}
      />
    </div>
  );
};

// ============================================================================
// Shared Simple Composer Constants & Helpers
// ============================================================================

const DEMO_PROMPTS = [
  'Summarise my latest customer contract with James Wick',
  'Draft a renewal email for Northwind: thank them for a great year, mention the new AI inbox, and offer 10% off if they renew before March',
  'Which deals slipped this quarter, and why?',
];

interface EffortOption {
  id: string;
  label: string;
  hint?: string;
  level: number;
}

const DEFAULT_EFFORTS: EffortOption[] = [
  { id: 'auto', label: 'Auto', hint: 'Decides for each message', level: 0 },
  { id: 'low', label: 'Low', hint: 'Quick answers', level: 1 },
  { id: 'medium', label: 'Medium', hint: 'Thinks it through', level: 2 },
  { id: 'high', label: 'High', hint: 'Thinks longest, for hard questions', level: 3 },
];

function EffortBars({ level }: { level: number }) {
  return (
    <svg aria-hidden={true} viewBox="0 0 16 16" className="size-4 shrink-0">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={3 + 4 * i}
          y={11 - 3 * i}
          width="2"
          height={3 + 3 * i}
          rx="0.5"
          fill="currentColor"
          opacity={level === 0 ? 0.55 : i < level ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}

const SC_ICON_BTN = cn(
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted aria-pressed:bg-muted aria-pressed:text-foreground [&_svg]:size-4',
  PM_FOCUS,
);

// ============================================================================
// 9. simple-composer-1
// ============================================================================

function SimpleComposer1({
  onSend,
  onVoiceMode,
  onDictateChange,
  placeholder = 'Ask anything…',
  label = 'Message',
  accept,
  demoPrompts = DEMO_PROMPTS,
  autoplay = false,
  demoRef,
  onDemoChange,
  variant,
  className,
}: {
  onSend?: (text: string, files: File[]) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  placeholder?: string;
  label?: string;
  accept?: string;
  demoPrompts?: string[];
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  variant?: Variant;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const tip = useTooltip(rootRef);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [stacked, setStacked] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [live, setLive] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };
  const empty = !text.trim() && files.length === 0;

  useLayoutEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
    }
  }, [text, stacked]);

  const rowRef = useRef<HTMLDivElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  const checkStack = useCallback(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    const ta = textareaRef.current;
    if (!row || !measure || !ta) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const pad = parseFloat(getComputedStyle(ta).paddingLeft) + parseFloat(getComputedStyle(ta).paddingRight);
    const avail = row.clientWidth - (plusRef.current?.offsetWidth ?? 0) - (toolsRef.current?.offsetWidth ?? 0) - 2 * gap - pad;
    measure.textContent = ta.value;
    setStacked(ta.value.includes('\n') || measure.scrollWidth > avail - 2);
  }, []);

  useLayoutEffect(checkStack, [text, files.length, checkStack]);
  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => checkStack());
    obs.observe(row);
    return () => obs.disconnect();
  }, [checkStack]);

  const submit = () => {
    if (empty) return;
    onSend?.(text.trim(), files);
    setText('');
    setFiles([]);
    announce(files.length ? `Message sent with ${files.length} ${files.length === 1 ? 'file' : 'files'}.` : 'Message sent.');
  };

  const attachFiles = (list: FileList | null) => {
    const added = [...(list ?? [])];
    if (!added.length) return;
    setFiles((prev) => [...prev, ...added]);
    announce(added.length === 1 ? `${added[0].name} attached.` : `${added.length} files attached.`);
  };

  const [listening, setListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const dictPrefixRef = useRef('');
  useEffect(() => () => recRef.current?.stop(), []);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const promptsRef = useRef(demoPrompts);
  useLayoutEffect(() => {
    promptsRef.current = demoPrompts;
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    }
  };
  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    (async () => {
      try {
        await wait(1000);
        for (let idx = 0; ; idx = (idx + 1) % Math.max(promptsRef.current.length, 1)) {
          const prompt = promptsRef.current[idx] ?? '';
          for (let i = 1; i <= prompt.length; i++) {
            setText(prompt.slice(0, i));
            await wait(28 + 40 * Math.random());
          }
          await wait(900);
          setSimTarget('send');
          await wait(450);
          setSimTarget(null);
          setText('');
          await wait(1400);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, demoRun]);

  const resetDemo = () => {
    stopDemo();
    setText('');
    setFiles([]);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });
  useEffect(() => tip.refresh(), [listening, tip.refresh]);

  const filesNode = files.length > 0 && (
    <ul aria-label="Attached files" className="m-0 flex list-none flex-wrap gap-1.5 p-0 pb-2.5">
      {files.map((f, idx) => (
        <li
          key={`${f.name}-${idx}`}
          className="flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md border-[0.5px] border-border bg-background py-0.5 pr-0.5 pl-2 text-xs leading-4 text-foreground shadow-xs"
        >
          <FileText {...STROKE} aria-hidden={true} className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{f.name}</span>
          <button
            type="button"
            aria-label={`Remove ${f.name}`}
            data-tip="Remove"
            onClick={() => {
              setFiles((prev) => prev.filter((_, i) => i !== idx));
              announce(`${f.name} removed.`);
              textareaRef.current?.focus();
            }}
            className={cn(
              'grid size-[24px] shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-3.5',
              PM_FOCUS,
            )}
          >
            <X {...STROKE} />
          </button>
        </li>
      ))}
    </ul>
  );

  const rowNode = (
    <div
      ref={rowRef}
      data-stacked={stacked || undefined}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-2 [grid-template-areas:'plus_text_tools'] data-stacked:gap-y-1.5 data-stacked:[grid-template-areas:'text_text_text'_'plus_._tools']"
    >
      <button
        ref={plusRef}
        type="button"
        aria-label="Attach files"
        data-tip="Attach files"
        onClick={() => {
          stopDemo();
          fileInputRef.current?.click();
        }}
        className={cn(
          'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-muted-foreground [grid-area:plus] transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground [&_svg]:size-4',
          PM_FOCUS,
        )}
      >
        <Plus {...STROKE} />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          attachFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <textarea
        ref={textareaRef}
        id={`${id}-box`}
        rows={1}
        value={text}
        aria-label={label}
        placeholder={listening ? 'Listening…' : placeholder}
        onChange={(e) => {
          stopDemo();
          setText(e.target.value);
        }}
        onPointerDown={stopDemo}
        onKeyDown={(e) => {
          stopDemo();
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="min-h-8 w-full min-w-0 resize-none self-center bg-transparent px-2 py-1.5 [grid-area:text] in-data-stacked:px-1.5 text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div ref={toolsRef} className="flex shrink-0 items-center [grid-area:tools]">
        <div className="flex shrink-0 items-center gap-1">
          {onVoiceMode && (
            <button
              type="button"
              aria-label="Voice mode"
              data-tip="Voice mode"
              onClick={() => {
                stopDemo();
                onVoiceMode();
              }}
              className={SC_ICON_BTN}
            >
              <AudioWaveform {...STROKE} />
            </button>
          )}
          <button
            type="button"
            aria-label="Dictate"
            aria-pressed={listening}
            data-tip={listening ? 'Stop dictating' : 'Dictate'}
            onClick={() => {
              stopDemo();
              if (listening) {
                recRef.current?.stop();
                recRef.current = null;
                setListening(false);
                onDictateChange?.(false);
                announce('Stopped listening.');
                textareaRef.current?.focus();
                return;
              }
              setListening(true);
              onDictateChange?.(true);
              announce('Listening. Speak your message.');
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const w = window as any;
              const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
              const rec = SR ? new SR() : null;
              if (rec) {
                dictPrefixRef.current = text ? `${text.trimEnd()} ` : '';
                rec.lang = document.documentElement.lang || 'en-US';
                rec.interimResults = true;
                rec.continuous = true;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                rec.onresult = (ev: any) => {
                  const transcript = Array.from(ev.results, (r: any) => r[0]?.transcript ?? '').join('');
                  setText(dictPrefixRef.current + transcript);
                };
                rec.onend = () => {
                  recRef.current = null;
                  setListening(false);
                  onDictateChange?.(false);
                };
                recRef.current = rec;
                try {
                  rec.start();
                } catch {}
              }
            }}
            className={cn(SC_ICON_BTN, listening && 'rui-sc-listen')}
          >
            <Mic {...STROKE} />
          </button>
        </div>
        <button
          type="button"
          aria-label="Send"
          aria-disabled={empty || undefined}
          aria-controls={`${id}-box`}
          data-tip="Send"
          data-sim={simTarget === 'send' ? '' : undefined}
          onClick={() => {
            stopDemo();
            submit();
          }}
          className={cn(
            'relative ml-1 grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-md text-white shadow-xs transition-[opacity,filter,scale] duration-(--dur-fast) hover:brightness-105 active:scale-95 data-sim:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:brightness-100 [&_svg]:size-4',
            PM_FOCUS,
          )}
          style={{ backgroundImage: 'linear-gradient(135deg, #ff4fd8 0%, #b45cff 45%, #5b8cff 100%)' }}
        >
          <Send {...STROKE} className="relative -translate-x-px translate-y-px" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      data-focus-ring={true}
      {...tip.handlers}
      onPointerDown={stopDemo}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        stopDemo();
        attachFiles(e.dataTransfer.files);
      }}
      className={cn(
        'rui-simple-composer relative w-full max-w-[802px] text-left transition-[border-color,box-shadow] duration-(--dur-fast) has-[textarea:focus]:border-(--focus) has-[textarea:focus]:shadow-[0_0_0_1px_var(--focus)]',
        isModern
          ? 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'rounded-2xl border-[0.5px] border-border bg-background p-3.5 shadow-xs',
        className,
      )}
    >
      <style>{`
        @keyframes rui-sc-pulse { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--destructive) 35%, transparent); } 50% { box-shadow: 0 0 0 4px color-mix(in oklab, var(--destructive) 0%, transparent); } }
        .rui-sc-listen { color: var(--destructive) !important; animation: rui-sc-pulse 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-sc-listen { animation: none; } }
      `}</style>
      <div className={cn(isModern && 'rounded-xl border-[0.5px] border-border bg-background p-2.5 shadow-xs')}>
        {filesNode}
        {rowNode}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <span ref={measureRef} aria-hidden={true} className="pointer-events-none invisible absolute top-0 left-0 px-0 text-sm leading-5 whitespace-pre" />
      {tip.node}
    </div>
  );
}

const SimpleComposer1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full items-center justify-center px-4 py-12">
    <SimpleComposer1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} variant={variant === 'modern' ? 'modern' : 'classic'} onVoiceMode={() => {}} />
  </div>
);

// ============================================================================
// 10. simple-composer-2
// ============================================================================

function SimpleComposer2({
  onSend,
  onVoiceMode,
  onDictateChange,
  efforts = DEFAULT_EFFORTS,
  defaultEffort,
  onEffortChange,
  placeholder = 'Ask anything…',
  label = 'Message',
  accept,
  demoPrompts = DEMO_PROMPTS,
  autoplay = false,
  demoRef,
  onDemoChange,
  variant,
  className,
}: {
  onSend?: (text: string, effortId: string, files: File[]) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  efforts?: EffortOption[];
  defaultEffort?: string;
  onEffortChange?: (effortId: string) => void;
  placeholder?: string;
  label?: string;
  accept?: string;
  demoPrompts?: string[];
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  variant?: Variant;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const tip = useTooltip(rootRef);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [stacked, setStacked] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [live, setLive] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };
  const empty = !text.trim() && files.length === 0;

  useLayoutEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
    }
  }, [text, stacked]);

  const rowRef = useRef<HTMLDivElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  const checkStack = useCallback(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    const ta = textareaRef.current;
    if (!row || !measure || !ta) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const pad = parseFloat(getComputedStyle(ta).paddingLeft) + parseFloat(getComputedStyle(ta).paddingRight);
    const avail = row.clientWidth - (plusRef.current?.offsetWidth ?? 0) - (toolsRef.current?.offsetWidth ?? 0) - 2 * gap - pad;
    measure.textContent = ta.value;
    setStacked(ta.value.includes('\n') || measure.scrollWidth > avail - 2);
  }, []);

  useLayoutEffect(checkStack, [text, files.length, checkStack]);
  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => checkStack());
    obs.observe(row);
    return () => obs.disconnect();
  }, [checkStack]);

  const [listening, setListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const dictPrefixRef = useRef('');
  useEffect(() => () => recRef.current?.stop(), []);

  const [effortId, setEffortId] = useState(defaultEffort ?? efforts[0]?.id ?? 'auto');
  const activeEffort = efforts.find((e) => e.id === effortId) ?? efforts[0] ?? { id: 'auto', label: 'Auto', level: 0 };
  const [effortOpen, setEffortOpen] = useState(false);
  const [effortHiIdx, setEffortHiIdx] = useState(0);
  const effortBtnRef = useRef<HTMLButtonElement>(null);
  const effortMenuRef = useRef<HTMLDivElement>(null);

  const closeEffort = (focusBtn = true) => {
    setEffortOpen(false);
    if (focusBtn) effortBtnRef.current?.focus({ preventScroll: true });
  };
  const chooseEffort = (nextId: string, silent = false) => {
    setEffortId(nextId);
    onEffortChange?.(nextId);
    const found = efforts.find((e) => e.id === nextId);
    if (found && !silent) announce(`Effort: ${found.label}.`);
  };

  useEffect(() => {
    if (!effortOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!effortMenuRef.current?.contains(e.target as Node) && !effortBtnRef.current?.contains(e.target as Node)) {
        setEffortOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [effortOpen]);

  const submit = () => {
    if (empty) return;
    onSend?.(text.trim(), activeEffort.id, files);
    setText('');
    setFiles([]);
    announce(files.length ? `Message sent with ${files.length} ${files.length === 1 ? 'file' : 'files'}.` : 'Message sent.');
  };

  const attachFiles = (list: FileList | null) => {
    const added = [...(list ?? [])];
    if (!added.length) return;
    setFiles((prev) => [...prev, ...added]);
    announce(added.length === 1 ? `${added[0].name} attached.` : `${added.length} files attached.`);
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const promptsRef = useRef(demoPrompts);
  const effortCtrlRef = useRef({ efforts, choose: chooseEffort });
  useLayoutEffect(() => {
    promptsRef.current = demoPrompts;
    effortCtrlRef.current = { efforts, choose: chooseEffort };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    (async () => {
      try {
        await wait(1000);
        for (let idx = 0; ; idx = (idx + 1) % Math.max(promptsRef.current.length, 1)) {
          const prompt = promptsRef.current[idx] ?? '';
          const effs = effortCtrlRef.current.efforts;
          const nextEff = effs[(idx + 1) % effs.length];
          if (nextEff) {
            setSimTarget('effort');
            await wait(400);
            setSimTarget(null);
            setEffortOpen(true);
            setEffortHiIdx(effs.indexOf(nextEff));
            await wait(1000);
            effortCtrlRef.current.choose(nextEff.id, true);
            setEffortOpen(false);
            await wait(600);
          }
          for (let i = 1; i <= prompt.length; i++) {
            setText(prompt.slice(0, i));
            await wait(28 + 40 * Math.random());
          }
          await wait(900);
          setSimTarget('send');
          await wait(450);
          setSimTarget(null);
          setText('');
          await wait(1400);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
      setEffortOpen(false);
    };
  }, [autoplay, demoRun]);

  const resetDemo = () => {
    stopDemo();
    setText('');
    setFiles([]);
    setEffortOpen(false);
    setEffortId(defaultEffort ?? efforts[0]?.id ?? 'auto');
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });
  useEffect(() => tip.refresh(), [listening, empty, effortOpen, tip.refresh]);

  const showVoice = empty && !!onVoiceMode;

  const filesNode = files.length > 0 && (
    <ul aria-label="Attached files" className="m-0 flex list-none flex-wrap gap-1.5 p-0 pb-2.5">
      {files.map((f, idx) => (
        <li
          key={`${f.name}-${idx}`}
          className="flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md border-[0.5px] border-border bg-background py-0.5 pr-0.5 pl-2 text-xs leading-4 text-foreground shadow-xs"
        >
          <FileText {...STROKE} aria-hidden={true} className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{f.name}</span>
          <button
            type="button"
            aria-label={`Remove ${f.name}`}
            data-tip="Remove"
            onClick={() => {
              setFiles((prev) => prev.filter((_, i) => i !== idx));
              announce(`${f.name} removed.`);
              textareaRef.current?.focus();
            }}
            className={cn(
              'grid size-[24px] shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-3.5',
              PM_FOCUS,
            )}
          >
            <X {...STROKE} />
          </button>
        </li>
      ))}
    </ul>
  );

  const rowNode = (
    <div
      ref={rowRef}
      data-stacked={stacked || undefined}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-1 [grid-template-areas:'plus_text_tools'] data-stacked:gap-y-1.5 data-stacked:[grid-template-areas:'text_text_text'_'plus_._tools']"
    >
      <button
        ref={plusRef}
        type="button"
        aria-label="Attach files"
        data-tip="Attach files"
        onClick={() => {
          stopDemo();
          fileInputRef.current?.click();
        }}
        className={cn(
          'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-muted-foreground [grid-area:plus] shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground [&_svg]:size-4',
          PM_FOCUS,
        )}
      >
        <Plus {...STROKE} />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          attachFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <textarea
        ref={textareaRef}
        id={`${id}-box`}
        rows={1}
        value={text}
        aria-label={label}
        placeholder={listening ? 'Listening…' : placeholder}
        onChange={(e) => {
          stopDemo();
          setText(e.target.value);
        }}
        onPointerDown={stopDemo}
        onKeyDown={(e) => {
          stopDemo();
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="min-h-8 w-full min-w-0 resize-none self-center bg-transparent px-2 py-1.5 [grid-area:text] in-data-stacked:px-1.5 text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div ref={toolsRef} className="flex shrink-0 items-center [grid-area:tools]">
        <div className="flex shrink-0 items-center gap-1">
          <div className="relative">
            <button
              ref={effortBtnRef}
              type="button"
              aria-label={`Effort: ${activeEffort.label}`}
              aria-haspopup="menu"
              aria-expanded={effortOpen}
              aria-controls={effortOpen ? `${id}-menu` : undefined}
              data-tip="Effort"
              data-sim={simTarget === 'effort' ? '' : undefined}
              onClick={() => {
                stopDemo();
                if (effortOpen) closeEffort();
                else {
                  const idx = Math.max(
                    efforts.findIndex((e) => e.id === effortId),
                    0,
                  );
                  setEffortOpen(true);
                  setEffortHiIdx(idx);
                  requestAnimationFrame(() =>
                    effortMenuRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]')[idx]?.focus(),
                  );
                }
              }}
              className={cn(
                'flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 text-sm leading-5 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground [&_svg]:size-4',
                PM_FOCUS,
              )}
            >
              <Brain {...STROKE} aria-hidden={true} className="max-[420px]:hidden" />
              <EffortBars level={activeEffort.level} />
              <span className="max-[360px]:sr-only">{activeEffort.label}</span>
            </button>
            {effortOpen && (
              <div
                ref={effortMenuRef}
                id={`${id}-menu`}
                role="menu"
                aria-label="Effort"
                onKeyDown={(e) => {
                  const items = [...(effortMenuRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]') ?? [])];
                  let next = -1;
                  if (e.key === 'ArrowDown') next = (effortHiIdx + 1) % items.length;
                  else if (e.key === 'ArrowUp') next = (effortHiIdx - 1 + items.length) % items.length;
                  else if (e.key === 'Home') next = 0;
                  else if (e.key === 'End') next = items.length - 1;
                  else if (e.key === 'Escape' || e.key === 'Tab') {
                    if (e.key === 'Escape') e.preventDefault();
                    closeEffort(e.key === 'Escape');
                    return;
                  }
                  if (next >= 0) {
                    e.preventDefault();
                    setEffortHiIdx(next);
                    items[next]?.focus();
                  }
                }}
                className="absolute right-0 bottom-full z-30 mb-2 flex w-64 max-w-[calc(100vw-48px)] flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                {efforts.map((eff, idx) => {
                  const sel = eff.id === activeEffort.id;
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={sel}
                      tabIndex={idx === effortHiIdx ? 0 : -1}
                      data-hi={idx === effortHiIdx || undefined}
                      onPointerEnter={() => setEffortHiIdx(idx)}
                      onClick={() => {
                        stopDemo();
                        chooseEffort(eff.id);
                        closeEffort();
                      }}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-popover-foreground outline-none data-hi:bg-muted"
                    >
                      <span className="mt-0.5 text-muted-foreground">
                        <EffortBars level={eff.level} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm leading-5">{eff.label}</span>
                        {eff.hint && <span className="text-xs leading-4 text-muted-foreground">{eff.hint}</span>}
                      </span>
                      {sel && <Check {...STROKE} aria-hidden={true} className="mt-0.5 size-4 shrink-0 text-foreground" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label="Dictate"
            aria-pressed={listening}
            data-tip={listening ? 'Stop dictating' : 'Dictate'}
            onClick={() => {
              stopDemo();
              if (listening) {
                recRef.current?.stop();
                recRef.current = null;
                setListening(false);
                onDictateChange?.(false);
                announce('Stopped listening.');
                textareaRef.current?.focus();
                return;
              }
              setListening(true);
              onDictateChange?.(true);
              announce('Listening. Speak your message.');
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const w = window as any;
              const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
              const rec = SR ? new SR() : null;
              if (rec) {
                dictPrefixRef.current = text ? `${text.trimEnd()} ` : '';
                rec.lang = document.documentElement.lang || 'en-US';
                rec.interimResults = true;
                rec.continuous = true;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                rec.onresult = (ev: any) => {
                  const transcript = Array.from(ev.results, (r: any) => r[0]?.transcript ?? '').join('');
                  setText(dictPrefixRef.current + transcript);
                };
                rec.onend = () => {
                  recRef.current = null;
                  setListening(false);
                  onDictateChange?.(false);
                };
                recRef.current = rec;
                try {
                  rec.start();
                } catch {}
              }
            }}
            className={cn(SC_ICON_BTN, listening && 'rui-sc2-listen')}
          >
            <Mic {...STROKE} />
          </button>
        </div>
        <button
          type="button"
          aria-label={showVoice ? 'Voice mode' : 'Send'}
          aria-disabled={(!showVoice && empty) || undefined}
          data-tip={showVoice ? 'Voice mode' : 'Send'}
          data-sim={simTarget === 'send' ? '' : undefined}
          onClick={() => {
            stopDemo();
            if (showVoice) onVoiceMode?.();
            else submit();
          }}
          className={cn(
            'relative ml-1 grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-md text-white shadow-xs transition-[opacity,filter,scale] duration-(--dur-fast) hover:brightness-105 active:scale-95 data-sim:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:brightness-100 [&_svg]:size-4',
            PM_FOCUS,
          )}
          style={{ backgroundImage: 'linear-gradient(135deg, #ff4fd8 0%, #b45cff 45%, #5b8cff 100%)' }}
        >
          <span
            key={showVoice ? 'v' : 's'}
            className="grid place-items-center transition-[opacity,scale] duration-(--dur-fast) starting:scale-75 starting:opacity-0 motion-reduce:transition-none"
          >
            {showVoice ? (
              <AudioWaveform {...STROKE} />
            ) : (
              <Send {...STROKE} className="-translate-x-px translate-y-px" />
            )}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      data-focus-ring={true}
      {...tip.handlers}
      onPointerDown={stopDemo}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        stopDemo();
        attachFiles(e.dataTransfer.files);
      }}
      className={cn(
        'rui-simple-composer-2 relative w-full max-w-[802px] text-left transition-[border-color,box-shadow] duration-(--dur-fast) has-[textarea:focus]:border-(--focus) has-[textarea:focus]:shadow-[0_0_0_1px_var(--focus)]',
        isModern
          ? 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'rounded-2xl border-[0.5px] border-border bg-background p-3.5 shadow-xs',
        className,
      )}
    >
      <style>{`
        @keyframes rui-sc2-pulse { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--destructive) 35%, transparent); } 50% { box-shadow: 0 0 0 4px color-mix(in oklab, var(--destructive) 0%, transparent); } }
        .rui-sc2-listen { color: var(--destructive) !important; animation: rui-sc2-pulse 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-sc2-listen { animation: none; } }
      `}</style>
      <div className={cn(isModern && 'rounded-xl border-[0.5px] border-border bg-background p-2.5 shadow-xs')}>
        {filesNode}
        {rowNode}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <span ref={measureRef} aria-hidden={true} className="pointer-events-none invisible absolute top-0 left-0 px-0 text-sm leading-5 whitespace-pre" />
      {tip.node}
    </div>
  );
}

const SimpleComposer2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full items-end justify-center px-4 pt-[230px] pb-12">
    <SimpleComposer2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} variant={variant === 'modern' ? 'modern' : 'classic'} onVoiceMode={() => {}} />
  </div>
);

// ============================================================================
// 11. simple-composer-3
// ============================================================================

function SimpleComposer3({
  onSend,
  onVoiceMode,
  onDictateChange,
  agent,
  onCapture,
  efforts = DEFAULT_EFFORTS,
  defaultEffort,
  onEffortChange,
  placeholder = 'Ask me anything…',
  label = 'Message',
  accept,
  demoPrompts = DEMO_PROMPTS,
  autoplay = false,
  demoRef,
  onDemoChange,
  variant,
  className,
}: {
  onSend?: (text: string, effortId: string, files: File[]) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  agent?: { name: string; avatar?: string };
  onCapture?: () => void;
  efforts?: EffortOption[];
  defaultEffort?: string;
  onEffortChange?: (effortId: string) => void;
  placeholder?: string;
  label?: string;
  accept?: string;
  demoPrompts?: string[];
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  variant?: Variant;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const tip = useTooltip(rootRef);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const captureInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [stacked, setStacked] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [live, setLive] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };
  const empty = !text.trim() && files.length === 0;

  useLayoutEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
    }
  }, [text, stacked]);

  const rowRef = useRef<HTMLDivElement>(null);
  const plusRef = useRef<HTMLSpanElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  const checkStack = useCallback(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    const ta = textareaRef.current;
    if (!row || !measure || !ta) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const pad = parseFloat(getComputedStyle(ta).paddingLeft) + parseFloat(getComputedStyle(ta).paddingRight);
    const avail = row.clientWidth - (plusRef.current?.offsetWidth ?? 0) - (toolsRef.current?.offsetWidth ?? 0) - 2 * gap - pad;
    measure.textContent = ta.value;
    setStacked(ta.value.includes('\n') || measure.scrollWidth > avail - 2);
  }, []);

  useLayoutEffect(checkStack, [text, files.length, checkStack]);
  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => checkStack());
    obs.observe(row);
    return () => obs.disconnect();
  }, [checkStack]);

  const [listening, setListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const dictPrefixRef = useRef('');
  useEffect(() => () => recRef.current?.stop(), []);

  const [effortId, setEffortId] = useState(defaultEffort ?? efforts[0]?.id ?? 'auto');
  const activeEffort = efforts.find((e) => e.id === effortId) ?? efforts[0] ?? { id: 'auto', label: 'Auto', level: 0 };
  const [effortOpen, setEffortOpen] = useState(false);
  const [effortHiIdx, setEffortHiIdx] = useState(0);
  const effortBtnRef = useRef<HTMLButtonElement>(null);
  const effortMenuRef = useRef<HTMLDivElement>(null);

  const closeEffort = (focusBtn = true) => {
    setEffortOpen(false);
    if (focusBtn) effortBtnRef.current?.focus({ preventScroll: true });
  };
  const chooseEffort = (nextId: string, silent = false) => {
    setEffortId(nextId);
    onEffortChange?.(nextId);
    const found = efforts.find((e) => e.id === nextId);
    if (found && !silent) announce(`Effort: ${found.label}.`);
  };

  useEffect(() => {
    if (!effortOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!effortMenuRef.current?.contains(e.target as Node) && !effortBtnRef.current?.contains(e.target as Node)) {
        setEffortOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [effortOpen]);

  const submit = () => {
    if (empty) return;
    onSend?.(text.trim(), activeEffort.id, files);
    setText('');
    setFiles([]);
    announce(files.length ? `Message sent with ${files.length} ${files.length === 1 ? 'file' : 'files'}.` : 'Message sent.');
  };

  const attachFiles = (list: FileList | null) => {
    const added = [...(list ?? [])];
    if (!added.length) return;
    setFiles((prev) => [...prev, ...added]);
    announce(added.length === 1 ? `${added[0].name} attached.` : `${added.length} files attached.`);
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const promptsRef = useRef(demoPrompts);
  const effortCtrlRef = useRef({ efforts, choose: chooseEffort });
  useLayoutEffect(() => {
    promptsRef.current = demoPrompts;
    effortCtrlRef.current = { efforts, choose: chooseEffort };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    (async () => {
      try {
        await wait(1000);
        for (let idx = 0; ; idx = (idx + 1) % Math.max(promptsRef.current.length, 1)) {
          const prompt = promptsRef.current[idx] ?? '';
          const effs = effortCtrlRef.current.efforts;
          const nextEff = effs[(idx + 1) % effs.length];
          if (nextEff) {
            setSimTarget('effort');
            await wait(400);
            setSimTarget(null);
            setEffortOpen(true);
            setEffortHiIdx(effs.indexOf(nextEff));
            await wait(1000);
            effortCtrlRef.current.choose(nextEff.id, true);
            setEffortOpen(false);
            await wait(600);
          }
          for (let i = 1; i <= prompt.length; i++) {
            setText(prompt.slice(0, i));
            await wait(28 + 40 * Math.random());
          }
          await wait(900);
          setSimTarget('send');
          await wait(450);
          setSimTarget(null);
          setText('');
          await wait(1400);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
      setEffortOpen(false);
    };
  }, [autoplay, demoRun]);

  const resetDemo = () => {
    stopDemo();
    setText('');
    setFiles([]);
    setEffortOpen(false);
    setEffortId(defaultEffort ?? efforts[0]?.id ?? 'auto');
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });
  useEffect(() => tip.refresh(), [listening, empty, effortOpen, tip.refresh]);

  const showVoice = empty && !!onVoiceMode;

  const filesNode = files.length > 0 && (
    <ul aria-label="Attached files" className="m-0 flex list-none flex-wrap gap-1.5 p-0 pb-2.5">
      {files.map((f, idx) => (
        <li
          key={`${f.name}-${idx}`}
          className="flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md border-[0.5px] border-border bg-background py-0.5 pr-0.5 pl-2 text-xs leading-4 text-foreground shadow-xs"
        >
          <FileText {...STROKE} aria-hidden={true} className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{f.name}</span>
          <button
            type="button"
            aria-label={`Remove ${f.name}`}
            data-tip="Remove"
            onClick={() => {
              setFiles((prev) => prev.filter((_, i) => i !== idx));
              announce(`${f.name} removed.`);
              textareaRef.current?.focus();
            }}
            className={cn(
              'grid size-[24px] shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-3.5',
              PM_FOCUS,
            )}
          >
            <X {...STROKE} />
          </button>
        </li>
      ))}
    </ul>
  );

  const rowNode = (
    <div
      ref={rowRef}
      data-stacked={stacked || undefined}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-1 [grid-template-areas:'plus_text_tools'] data-stacked:gap-y-1.5 data-stacked:[grid-template-areas:'text_text_text'_'plus_._tools']"
    >
      <span ref={plusRef} className="flex items-center gap-1.5 pr-1 [grid-area:plus]">
        <button
          type="button"
          aria-label="Attach files"
          data-tip="Attach files"
          onClick={() => {
            stopDemo();
            fileInputRef.current?.click();
          }}
          className={cn(
            'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground [&_svg]:size-4',
            PM_FOCUS,
          )}
        >
          <Plus {...STROKE} />
        </button>
        <span
          aria-hidden={true}
          className="block size-[18px] shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
          style={{
            backgroundImage: agent?.avatar
              ? `url(${agent.avatar})`
              : 'radial-gradient(circle at 28% 30%, #6d28d9 0%, transparent 62%), radial-gradient(circle at 75% 75%, #93c5fd 0%, transparent 60%), linear-gradient(135deg, #a78bfa, #eef2ff)',
          }}
        />
      </span>
      <input
        ref={captureInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        tabIndex={-1}
        onChange={(e) => {
          attachFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          attachFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <textarea
        ref={textareaRef}
        id={`${id}-box`}
        rows={1}
        value={text}
        aria-label={agent && label === 'Message' ? `Message ${agent.name}` : label}
        placeholder={listening ? 'Listening…' : placeholder}
        onChange={(e) => {
          stopDemo();
          setText(e.target.value);
        }}
        onPointerDown={stopDemo}
        onKeyDown={(e) => {
          stopDemo();
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="min-h-8 w-full min-w-0 resize-none self-center bg-transparent px-2 py-1.5 [grid-area:text] in-data-stacked:px-1.5 text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div ref={toolsRef} className="flex shrink-0 items-center [grid-area:tools]">
        <div className="flex shrink-0 items-center gap-1">
          <div className="relative">
            <button
              ref={effortBtnRef}
              type="button"
              aria-label={`Effort: ${activeEffort.label}`}
              aria-haspopup="menu"
              aria-expanded={effortOpen}
              aria-controls={effortOpen ? `${id}-menu` : undefined}
              data-tip="Effort"
              data-sim={simTarget === 'effort' ? '' : undefined}
              onClick={() => {
                stopDemo();
                if (effortOpen) closeEffort();
                else {
                  const idx = Math.max(
                    efforts.findIndex((e) => e.id === effortId),
                    0,
                  );
                  setEffortOpen(true);
                  setEffortHiIdx(idx);
                  requestAnimationFrame(() =>
                    effortMenuRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]')[idx]?.focus(),
                  );
                }
              }}
              className={cn(
                'flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 text-sm leading-5 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground [&_svg]:size-4',
                PM_FOCUS,
              )}
            >
              <Brain {...STROKE} aria-hidden={true} className="max-[420px]:hidden" />
              <EffortBars level={activeEffort.level} />
              <span className="max-[360px]:sr-only">{activeEffort.label}</span>
            </button>
            {effortOpen && (
              <div
                ref={effortMenuRef}
                id={`${id}-menu`}
                role="menu"
                aria-label="Effort"
                onKeyDown={(e) => {
                  const items = [...(effortMenuRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]') ?? [])];
                  let next = -1;
                  if (e.key === 'ArrowDown') next = (effortHiIdx + 1) % items.length;
                  else if (e.key === 'ArrowUp') next = (effortHiIdx - 1 + items.length) % items.length;
                  else if (e.key === 'Home') next = 0;
                  else if (e.key === 'End') next = items.length - 1;
                  else if (e.key === 'Escape' || e.key === 'Tab') {
                    if (e.key === 'Escape') e.preventDefault();
                    closeEffort(e.key === 'Escape');
                    return;
                  }
                  if (next >= 0) {
                    e.preventDefault();
                    setEffortHiIdx(next);
                    items[next]?.focus();
                  }
                }}
                className="absolute right-0 bottom-full z-30 mb-2 flex w-64 max-w-[calc(100vw-48px)] flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                {efforts.map((eff, idx) => {
                  const sel = eff.id === activeEffort.id;
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={sel}
                      tabIndex={idx === effortHiIdx ? 0 : -1}
                      data-hi={idx === effortHiIdx || undefined}
                      onPointerEnter={() => setEffortHiIdx(idx)}
                      onClick={() => {
                        stopDemo();
                        chooseEffort(eff.id);
                        closeEffort();
                      }}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-popover-foreground outline-none data-hi:bg-muted"
                    >
                      <span className="mt-0.5 text-muted-foreground">
                        <EffortBars level={eff.level} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm leading-5">{eff.label}</span>
                        {eff.hint && <span className="text-xs leading-4 text-muted-foreground">{eff.hint}</span>}
                      </span>
                      {sel && <Check {...STROKE} aria-hidden={true} className="mt-0.5 size-4 shrink-0 text-foreground" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label="Dictate"
            aria-pressed={listening}
            data-tip={listening ? 'Stop dictating' : 'Dictate'}
            onClick={() => {
              stopDemo();
              if (listening) {
                recRef.current?.stop();
                recRef.current = null;
                setListening(false);
                onDictateChange?.(false);
                announce('Stopped listening.');
                textareaRef.current?.focus();
                return;
              }
              setListening(true);
              onDictateChange?.(true);
              announce('Listening. Speak your message.');
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const w = window as any;
              const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
              const rec = SR ? new SR() : null;
              if (rec) {
                dictPrefixRef.current = text ? `${text.trimEnd()} ` : '';
                rec.lang = document.documentElement.lang || 'en-US';
                rec.interimResults = true;
                rec.continuous = true;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                rec.onresult = (ev: any) => {
                  const transcript = Array.from(ev.results, (r: any) => r[0]?.transcript ?? '').join('');
                  setText(dictPrefixRef.current + transcript);
                };
                rec.onend = () => {
                  recRef.current = null;
                  setListening(false);
                  onDictateChange?.(false);
                };
                recRef.current = rec;
                try {
                  rec.start();
                } catch {}
              }
            }}
            className={cn(SC_ICON_BTN, listening && 'rui-sc3-listen')}
          >
            <Mic {...STROKE} />
          </button>
          <button
            type="button"
            aria-label="Add a photo or screenshot"
            data-tip="Photo or screenshot"
            onClick={() => {
              stopDemo();
              if (onCapture) onCapture();
              else captureInputRef.current?.click();
            }}
            className={SC_ICON_BTN}
          >
            <Aperture {...STROKE} />
          </button>
        </div>
      </div>
    </div>
  );

  const sendOrb = (
    <div className={cn('shrink-0', isModern && 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs')}>
      <button
        type="button"
        aria-label={showVoice ? 'Voice mode' : 'Send'}
        aria-disabled={(!showVoice && empty) || undefined}
        data-tip={showVoice ? 'Voice mode' : 'Send'}
        data-sim={simTarget === 'send' ? '' : undefined}
        onClick={() => {
          stopDemo();
          if (showVoice) onVoiceMode?.();
          else submit();
        }}
        className={cn(
          'grid cursor-pointer place-items-center border-[0.5px] transition-[background-color,color,border-color,scale] duration-(--dur-base) ease-(--ease-out) active:scale-95 data-sim:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:size-5',
          isModern ? 'size-[45px] rounded-xl' : 'size-[53px] rounded-xl shadow-xs',
          showVoice || empty
            ? 'border-border bg-background text-foreground hover:bg-muted'
            : 'border-transparent bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]',
          PM_FOCUS,
        )}
      >
        <span
          key={showVoice ? 'v' : 's'}
          className="grid place-items-center transition-[opacity,scale] duration-(--dur-fast) starting:scale-75 starting:opacity-0 motion-reduce:transition-none"
        >
          {showVoice ? <AudioLines {...STROKE} /> : <ArrowUp {...STROKE} />}
        </span>
      </button>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      {...tip.handlers}
      onPointerDown={stopDemo}
      className={cn('rui-simple-composer-3 relative flex w-full max-w-[640px] items-end gap-2 text-left', className)}
    >
      <div
        data-focus-ring={true}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          stopDemo();
          attachFiles(e.dataTransfer.files);
        }}
        className={cn(
          'relative min-w-0 flex-1 transition-[border-color,box-shadow] duration-(--dur-fast) has-[textarea:focus]:border-(--focus) has-[textarea:focus]:shadow-[0_0_0_1px_var(--focus)]',
          isModern
            ? 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-xl border-[0.5px] border-border bg-background p-2.5 shadow-xs',
        )}
      >
        <style>{`
          @keyframes rui-sc3-pulse { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--destructive) 35%, transparent); } 50% { box-shadow: 0 0 0 4px color-mix(in oklab, var(--destructive) 0%, transparent); } }
          .rui-sc3-listen { color: var(--destructive) !important; animation: rui-sc3-pulse 1.4s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) { .rui-sc3-listen { animation: none; } }
        `}</style>
        <div className={cn(isModern && 'rounded-xl border-[0.5px] border-border bg-background p-2.5 shadow-xs')}>
          {filesNode}
          {rowNode}
        </div>
        <p className="sr-only" aria-live="polite">
          {live}
        </p>
      </div>
      {sendOrb}
      <span ref={measureRef} aria-hidden={true} className="pointer-events-none invisible absolute top-0 left-0 px-0 text-sm leading-5 whitespace-pre" />
      {tip.node}
    </div>
  );
}

const SimpleComposer3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full items-end justify-center px-4 pt-[230px] pb-12">
    <SimpleComposer3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      agent={{ name: 'Aether' }}
      variant={variant === 'modern' ? 'modern' : 'classic'}
      onVoiceMode={() => {}}
    />
  </div>
);

// ============================================================================
// 12. simple-table-1
// ============================================================================

interface SimpleTable1Column<T> {
  id: string;
  header: string;
  width?: number | string;
  align?: 'start' | 'end';
  mono?: boolean;
  muted?: boolean;
  truncate?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  cell: (row: T) => React.ReactNode;
}

function SimpleTable1<T>({
  columns,
  rows,
  rowKey,
  caption,
  showCaption = false,
  defaultSort,
  onSortChange,
  minWidth = 640,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  columns: SimpleTable1Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  showCaption?: boolean;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState | null) => void;
  minWidth?: number;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  const rowOffsetsRef = useRef<Map<string, number>>(new Map());

  useLayoutEffect(() => {
    const tbody = tbodyRef.current;
    if (!tbody) return;
    const next = new Map<string, number>();
    const trs = tbody.querySelectorAll<HTMLTableRowElement>(':scope > tr[data-key]');
    trs.forEach((tr) => next.set(tr.dataset.key!, tr.offsetTop));
    if (!prefersReducedMotion()) {
      trs.forEach((tr) => {
        const prevTop = rowOffsetsRef.current.get(tr.dataset.key!);
        const nextTop = next.get(tr.dataset.key!);
        if (prevTop !== undefined && nextTop !== undefined && Math.abs(prevTop - nextTop) > 0.5) {
          tr.animate([{ transform: `translateY(${prevTop - nextTop}px)` }, { transform: 'none' }], {
            duration: DUR.slow,
            easing: EASE.layout,
          });
        }
      });
    }
    rowOffsetsRef.current = next;
  });

  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const id = useId();
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);
  const [live, setLive] = useState('');
  const [simCol, setSimCol] = useState<string | null>(null);
  const demoActive = useRef(false);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.id === sort.column);
    if (!col) return rows;
    const getVal = col.sortValue ?? ((r: T) => extractNodeText(col.cell(r)));
    const next = [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      return typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : TABLE_COLLATOR.compare(String(va), String(vb));
    });
    return sort.dir === 'descending' ? next.reverse() : next;
  }, [rows, columns, sort]);

  const applySort = (next: SortState | null, header?: string) => {
    setSort(next);
    onSortChange?.(next);
    if (!demoActive.current) {
      setLive(next ? `Sorted by ${header}, ${next.dir}.` : 'Sort cleared.');
    }
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({ columns, apply: applySort });
  useLayoutEffect(() => {
    demoCtrlRef.current = { columns, apply: applySort };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimCol(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || !columns.some((c) => c.sortable)) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const pulse = async (colId: string, next: SortState) => {
      setSimCol(colId);
      await wait(450);
      demoCtrlRef.current.apply(next);
      await wait(250);
      setSimCol(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (const col of demoCtrlRef.current.columns.filter((c) => c.sortable)) {
            await pulse(col.id, { column: col.id, dir: 'ascending' });
            await wait(1500);
            await pulse(col.id, { column: col.id, dir: 'descending' });
            await wait(1500);
          }
          demoCtrlRef.current.apply(null);
          await wait(1600);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimCol(null);
    };
  }, [autoplay, demoRun, columns]);

  const resetDemo = () => {
    stopDemo();
    setSort(defaultSort ?? null);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const lastRowIdx = sortedRows.length - 1;
  const tableNode = (
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-5" style={{ minWidth }}>
      <caption id={`${id}-c`} className="sr-only">
        {caption}
      </caption>
      <colgroup>
        {columns.map((c) => (
          <col
            key={c.id}
            style={c.width !== undefined ? { width: typeof c.width === 'number' ? `${c.width}px` : c.width } : undefined}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((col, colIdx) => {
            const sortDir = sort?.column === col.id ? sort.dir : undefined;
            const isEnd = col.align === 'end';
            const SortIcon =
              sortDir === 'ascending' ? ChevronUp : sortDir === 'descending' ? ChevronDown : ChevronsUpDown;
            return (
              <th
                key={col.id}
                scope="col"
                aria-sort={col.sortable ? sortDir ?? 'none' : undefined}
                className={cn(
                  'h-10 p-2 align-middle font-[440] text-secondary-foreground',
                  isModern ? 'bg-transparent' : 'border-b-[0.5px] bg-sidebar border-border',
                  colIdx < columns.length - 1 && !isModern && 'border-r-[0.5px] border-border',
                )}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    data-sim={simCol === col.id || undefined}
                    onClick={() => {
                      stopDemo();
                      applySort(
                        sort?.column !== col.id
                          ? { column: col.id, dir: 'ascending' }
                          : sort.dir === 'ascending'
                            ? { column: col.id, dir: 'descending' }
                            : null,
                        col.header,
                      );
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 font-[440] transition-colors duration-(--dur-fast) outline-none hover:bg-muted data-sim:bg-muted',
                      PM_FOCUS,
                      isEnd ? 'flex-row-reverse text-right' : 'justify-between text-left',
                    )}
                  >
                    <span className="min-w-0 truncate">{col.header}</span>
                    <SortIcon
                      {...STROKE}
                      aria-hidden={true}
                      className={cn('size-3.5 shrink-0', sortDir ? 'text-foreground' : 'text-muted-foreground')}
                    />
                  </button>
                ) : (
                  <span className={cn('block truncate px-2 py-1.5', isEnd ? 'text-right' : 'text-left')}>
                    {col.header}
                  </span>
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody ref={tbodyRef}>
        {sortedRows.map((row, rowIdx) => (
          <tr key={rowKey(row)} data-key={rowKey(row)}>
            {columns.map((col, colIdx) => {
              const cellNode = col.cell(row);
              const trunc = col.truncate ?? true;
              const isMuted = col.muted ?? colIdx > 0;
              const text = extractNodeText(cellNode);
              return (
                <td
                  key={col.id}
                  className={cn(
                    'h-11 p-2 align-middle',
                    rowIdx < lastRowIdx && 'border-b-[0.5px] border-border',
                    colIdx < columns.length - 1 && 'border-r-[0.5px] border-border',
                    isModern && 'bg-background',
                    isModern && rowIdx === 0 && 'border-t-[0.5px] border-t-border',
                    isModern && colIdx === 0 && 'border-l-[0.5px] border-l-border',
                    isModern && colIdx === columns.length - 1 && 'border-r-[0.5px] border-r-border',
                    isModern && rowIdx === lastRowIdx && 'border-b-[0.5px] border-b-border',
                    isModern && rowIdx === 0 && colIdx === 0 && 'rounded-tl-lg',
                    isModern && rowIdx === 0 && colIdx === columns.length - 1 && 'rounded-tr-lg',
                    isModern && rowIdx === lastRowIdx && colIdx === 0 && 'rounded-bl-lg',
                    isModern && rowIdx === lastRowIdx && colIdx === columns.length - 1 && 'rounded-br-lg',
                  )}
                >
                  <div
                    data-cell-text={trunc || undefined}
                    title={trunc && text ? text : undefined}
                    className={cn(
                      'flex min-w-0 items-center gap-2 px-2 py-1.5',
                      col.align === 'end' && 'justify-end text-right',
                      isMuted ? 'text-muted-foreground' : 'text-foreground',
                      col.mono && 'font-mono tabular-nums',
                      trunc ? '[&>span:last-child]:truncate' : 'flex-wrap',
                    )}
                  >
                    {typeof cellNode === 'string' || typeof cellNode === 'number' ? (
                      <span>{cellNode}</span>
                    ) : (
                      cellNode
                    )}
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn('rui-table flex w-full flex-col gap-3', className)}
    >
      {showCaption && (
        <p aria-hidden={true} className="m-0 text-sm leading-5 font-[440] text-foreground">
          {caption}
        </p>
      )}
      <div
        className={cn(
          'relative w-full',
          isModern
            ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-lg border-[0.5px] border-border bg-background shadow-xs',
        )}
      >
        <div role="region" aria-labelledby={`${id}-c`} tabIndex={0} className={cn('overflow-x-auto rounded-lg', PM_FOCUS)}>
          {tableNode}
        </div>
      </div>
      <div aria-live="polite" className="sr-only">
        {live}
      </div>
    </div>
  );
}

interface CustomerRow {
  id: string;
  name: string;
  colors: [string, string];
  revenue: number;
  notes: string;
}

const ST1_ROWS: CustomerRow[] = [
  {
    id: 'northwind',
    name: 'Northwind Analytics',
    colors: ['#f472b6', '#f59e0b'],
    revenue: 120800.9,
    notes: 'Expanded to 40 seats after the November pilot; renewal talks start in March.',
  },
  {
    id: 'kestrel',
    name: 'Kestrel Logistics',
    colors: ['#8b5cf6', '#ec4899'],
    revenue: 130450.75,
    notes: 'Uses the agent to reconcile freight invoices every night.',
  },
  {
    id: 'halcyon',
    name: 'Halcyon Bank',
    colors: ['#06b6d4', '#3b82f6'],
    revenue: 98210.4,
    notes: 'Security review passed; waiting on procurement to sign the order form.',
  },
  {
    id: 'orchard',
    name: 'Orchard Labs',
    colors: ['#22c55e', '#0ea5e9'],
    revenue: 45120,
    notes: 'Small team, heavy usage: 1,200 suggestions accepted last month.',
  },
  {
    id: 'brightline',
    name: 'Brightline Health',
    colors: ['#f97316', '#ef4444'],
    revenue: 210300.5,
    notes: 'Largest account; asked for SSO and audit log exports before Q2.',
  },
];

const ST1_COLUMNS: SimpleTable1Column<CustomerRow>[] = [
  {
    id: 'customer',
    header: 'Customer',
    width: 222,
    sortable: true,
    sortValue: (r) => r.name,
    cell: (r) => (
      <>
        <span
          aria-hidden={true}
          className="inline-block size-4 shrink-0 rounded-xs border-[0.5px] border-background shadow-xs"
          style={{ background: `linear-gradient(160deg, ${r.colors[0]}, ${r.colors[1]})` }}
        />
        <span>{r.name}</span>
      </>
    ),
  },
  {
    id: 'revenue',
    header: 'Revenue (USD)',
    width: 176,
    align: 'end',
    mono: true,
    sortable: true,
    sortValue: (r) => r.revenue,
    cell: (r) => SEL_FMT.format(r.revenue),
  },
  {
    id: 'notes',
    header: 'Notes',
    cell: (r) => r.notes,
  },
];

const SimpleTable1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto w-full max-w-[688px] px-4 py-10">
    <SimpleTable1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      columns={ST1_COLUMNS}
      rows={ST1_ROWS.slice(0, 4)}
      rowKey={(r) => r.id}
      caption="Customers"
      variant={variant}
    />
  </div>
);

// ============================================================================
// 13. simple-table-2
// ============================================================================

const ST2_PAGE_BTN = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background [&_svg]:size-3.5',
  PM_FOCUS,
);

type BadgeTone = 'good' | 'warning' | 'bad' | 'info' | 'neutral';

function StatusBadge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span className="inline-flex max-w-full items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] whitespace-nowrap text-muted-foreground shadow-xs">
      <span
        aria-hidden={true}
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          {
            good: 'bg-success',
            warning: 'bg-warning',
            bad: 'bg-destructive',
            info: 'bg-(--ai)',
            neutral: 'bg-muted-foreground',
          }[tone],
        )}
      />
      {label}
    </span>
  );
}

interface SimpleTable2Column<T> {
  id: string;
  header: string;
  width?: number | string;
  align?: 'start' | 'end';
  mono?: boolean;
  muted?: boolean;
  truncate?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  copy?: boolean | ((row: T) => string);
  cell: (row: T) => React.ReactNode;
}

function getPageItems(current: number, total: number): Array<number | '…'> {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(1, Math.min(current - 1, total - 3));
  const pages: Array<number | '…'> = [start, start + 1, start + 2];
  if (start + 2 < total - 1) pages.push('…');
  if (start + 2 < total) pages.push(total);
  if (start > 1) pages.unshift(...(start > 2 ? ([1, '…'] as const) : ([1] as const)));
  return pages;
}

function SimpleTable2<T>({
  columns,
  rows,
  rowKey,
  caption,
  pageSize = 4,
  total,
  totalLabel = (n) => `Total: ${n} Entries`,
  page,
  defaultPage = 1,
  onPageChange,
  defaultSort,
  onSortChange,
  onCopy,
  minWidth = 600,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  columns: SimpleTable2Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  pageSize?: number;
  total?: number;
  totalLabel?: (n: number) => string;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState | null) => void;
  onCopy?: (text: string) => void;
  minWidth?: number;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  const rowOffsetsRef = useRef<Map<string, number>>(new Map());

  useLayoutEffect(() => {
    const tbody = tbodyRef.current;
    if (!tbody) return;
    const next = new Map<string, number>();
    const trs = tbody.querySelectorAll<HTMLTableRowElement>(':scope > tr[data-key]');
    trs.forEach((tr) => next.set(tr.dataset.key!, tr.offsetTop));
    if (!prefersReducedMotion()) {
      trs.forEach((tr) => {
        const prevTop = rowOffsetsRef.current.get(tr.dataset.key!);
        const nextTop = next.get(tr.dataset.key!);
        if (prevTop !== undefined && nextTop !== undefined && Math.abs(prevTop - nextTop) > 0.5) {
          tr.animate([{ transform: `translateY(${prevTop - nextTop}px)` }, { transform: 'none' }], {
            duration: DUR.slow,
            easing: EASE.layout,
          });
        }
      });
    }
    rowOffsetsRef.current = next;
  });

  const resolvedVariant = useVariant(rootRef, variant);
  const isModern = resolvedVariant === 'modern';
  const tip = useTooltip(rootRef);
  const id = useId();
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [live, setLive] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const demoActive = useRef(false);
  const announce = (msg: string) => {
    if (!demoActive.current) setLive(msg);
  };

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.id === sort.column);
    if (!col) return rows;
    const getVal = col.sortValue ?? ((r: T) => extractNodeText(col.cell(r)));
    const next = [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      return typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : TABLE_COLLATOR.compare(String(va), String(vb));
    });
    return sort.dir === 'descending' ? next.reverse() : next;
  }, [rows, columns, sort]);

  const applySort = (next: SortState | null, header?: string) => {
    setSort(next);
    onSortChange?.(next);
    announce(next ? `Sorted by ${header}, ${next.dir}.` : 'Sort cleared.');
  };

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(Math.max(page ?? internalPage, 1), totalPages);
  const shownRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const goTo = (p: number) => {
    const clamped = Math.min(Math.max(p, 1), totalPages);
    if (clamped !== currentPage) {
      setInternalPage(clamped);
      onPageChange?.(clamped);
      announce(`Page ${clamped} of ${totalPages}.`);
    }
  };

  const copyTimer = useRef(0);
  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {}
    setCopiedKey(key);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1600);
    onCopy?.(text);
    announce('Copied.');
  };
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  useEffect(() => tip.refresh(), [copiedKey, currentPage, tip.refresh]);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const demoCtrlRef = useRef({
    columns,
    applySort,
    goTo,
    pages: totalPages,
    shown: shownRows,
    copied: copiedKey,
  });
  useLayoutEffect(() => {
    demoCtrlRef.current = {
      columns,
      applySort,
      goTo,
      pages: totalPages,
      shown: shownRows,
      copied: copiedKey,
    };
  });

  const stopDemo = () => {
    if (demoActive.current) {
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActive.current = true;
    setDemoPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (alive && demoActive.current ? res() : rej('stop')), ms));
    const pulse = async (target: string, fn: () => void) => {
      setSimTarget(target);
      await wait(420);
      fn();
      await wait(220);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          const ctrl = () => demoCtrlRef.current;
          const sortCol = ctrl().columns.find((c) => c.sortable);
          if (sortCol) {
            await pulse(`sort:${sortCol.id}`, () => ctrl().applySort({ column: sortCol.id, dir: 'ascending' }));
            await wait(1500);
          }
          for (const p of [2, 3]) {
            if (p > ctrl().pages) break;
            await pulse(`page:${p}`, () => ctrl().goTo(p));
            await wait(1400);
          }
          const copyCol = ctrl().columns.find((c) => c.copy);
          const firstRow = ctrl().shown[0];
          if (copyCol && firstRow) {
            const key = `${rowKey(firstRow)}:${copyCol.id}`;
            await pulse(`copy:${key}`, () => setCopiedKey(key));
            await wait(1400);
            setCopiedKey(null);
          }
          await pulse('prev', () => ctrl().goTo(1));
          if (sortCol) ctrl().applySort(null);
          await wait(1800);
        }
      } catch {}
    })();
    return () => {
      alive = false;
      demoActive.current = false;
      setDemoPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, demoRun, rowKey]);

  const resetDemo = () => {
    stopDemo();
    setSort(defaultSort ?? null);
    setInternalPage(defaultPage);
    setCopiedKey(null);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoRun((r) => r + 1);
  };
  useDemo({ demoRef, onDemoChange }, demoPlaying, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const lastRowIdx = shownRows.length - 1;
  const tableNode = (
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-5" style={{ minWidth }}>
      <caption id={`${id}-c`} className="sr-only">
        {caption}, page {currentPage} of {totalPages}
      </caption>
      <colgroup>
        {columns.map((c) => (
          <col
            key={c.id}
            style={c.width !== undefined ? { width: typeof c.width === 'number' ? `${c.width}px` : c.width } : undefined}
          />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((col, colIdx) => {
            const sortDir = sort?.column === col.id ? sort.dir : undefined;
            const isEnd = col.align === 'end';
            const SortIcon =
              sortDir === 'ascending' ? ChevronUp : sortDir === 'descending' ? ChevronDown : ChevronsUpDown;
            return (
              <th
                key={col.id}
                scope="col"
                aria-sort={col.sortable ? sortDir ?? 'none' : undefined}
                className={cn(
                  'h-10 p-2 align-middle text-xs font-[440] text-secondary-foreground uppercase',
                  isModern ? 'bg-transparent' : 'border-b-[0.5px] bg-background border-border',
                  colIdx < columns.length - 1 && !isModern && 'border-r-[0.5px] border-border',
                )}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    data-sim={simTarget === `sort:${col.id}` || undefined}
                    onClick={() => {
                      stopDemo();
                      applySort(
                        sort?.column !== col.id
                          ? { column: col.id, dir: 'ascending' }
                          : sort.dir === 'ascending'
                            ? { column: col.id, dir: 'descending' }
                            : null,
                        col.header,
                      );
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 font-[440] uppercase transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted',
                      PM_FOCUS,
                      isEnd ? 'flex-row-reverse text-right' : 'justify-between text-left',
                    )}
                  >
                    <span className="min-w-0 truncate">{col.header}</span>
                    <SortIcon
                      {...STROKE}
                      aria-hidden={true}
                      className={cn('size-3.5 shrink-0', sortDir ? 'text-foreground' : 'text-muted-foreground')}
                    />
                  </button>
                ) : (
                  <span className={cn('block truncate px-2 py-1.5', isEnd ? 'text-right' : 'text-left')}>
                    {col.header}
                  </span>
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody ref={tbodyRef}>
        {shownRows.map((row, rowIdx) => {
          const key = rowKey(row);
          const firstCellText = extractNodeText(columns[0]?.cell(row));
          return (
            <tr
              key={key}
              data-key={key}
              className="transition-opacity duration-(--dur-base) ease-(--ease-out) starting:opacity-0 motion-reduce:transition-none"
            >
              {columns.map((col, colIdx) => {
                const cellNode = col.cell(row);
                const trunc = col.truncate ?? true;
                const isMuted = col.muted ?? colIdx > 0;
                const text = extractNodeText(cellNode);
                const copyVal = col.copy
                  ? typeof col.copy === 'function'
                    ? col.copy(row)
                    : text
                  : null;
                const cellCopyKey = `${key}:${col.id}`;
                const isCopied = copiedKey === cellCopyKey;
                return (
                  <td
                    key={col.id}
                    className={cn(
                      'h-11 p-2 align-middle',
                      rowIdx < lastRowIdx && 'border-b-[0.5px] border-border',
                      colIdx < columns.length - 1 && 'border-r-[0.5px] border-border',
                      isModern && 'bg-background',
                      isModern && rowIdx === 0 && 'border-t-[0.5px] border-t-border',
                      isModern && colIdx === 0 && 'border-l-[0.5px] border-l-border',
                      isModern && colIdx === columns.length - 1 && 'border-r-[0.5px] border-r-border',
                      isModern && rowIdx === lastRowIdx && 'border-b-[0.5px] border-b-border',
                      isModern && rowIdx === 0 && colIdx === 0 && 'rounded-tl-lg',
                      isModern && rowIdx === 0 && colIdx === columns.length - 1 && 'rounded-tr-lg',
                      isModern && rowIdx === lastRowIdx && colIdx === 0 && 'rounded-bl-lg',
                      isModern && rowIdx === lastRowIdx && colIdx === columns.length - 1 && 'rounded-br-lg',
                    )}
                  >
                    <div className={cn('flex min-w-0 items-center gap-2.5', copyVal !== null ? 'py-1 pr-0.5 pl-2' : 'px-2 py-1.5')}>
                      <div
                        data-cell-text={trunc || undefined}
                        title={trunc && text ? text : undefined}
                        className={cn(
                          'flex min-w-0 flex-1 items-center gap-2.5',
                          col.align === 'end' && 'justify-end text-right',
                          isMuted ? 'text-muted-foreground' : 'text-foreground',
                          col.mono && 'font-mono tabular-nums',
                          trunc ? '[&>span:last-child]:truncate' : 'flex-wrap',
                        )}
                      >
                        {typeof cellNode === 'string' || typeof cellNode === 'number' ? (
                          <span>{cellNode}</span>
                        ) : (
                          cellNode
                        )}
                      </div>
                      {copyVal !== null && (
                        <button
                          type="button"
                          aria-label={
                            isCopied
                              ? `Copied ${col.header.toLowerCase()}`
                              : `Copy ${col.header.toLowerCase()} for ${firstCellText}`
                          }
                          data-tip={isCopied ? 'Copied' : 'Copy'}
                          data-sim={simTarget === `copy:${cellCopyKey}` || undefined}
                          onClick={() => {
                            stopDemo();
                            handleCopy(cellCopyKey, copyVal);
                          }}
                          className={ST2_PAGE_BTN}
                        >
                          {isCopied ? <Check {...STROKE} /> : <Copy {...STROKE} />}
                        </button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  const footerNode = (
    <div
      className={cn(
        'flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2',
        !isModern && 'rounded-b-[inherit] border-t-[0.5px] border-border bg-sidebar',
      )}
    >
      <p className="m-0 min-w-0 text-xs leading-5 text-muted-foreground">{totalLabel(total ?? rows.length)}</p>
      {totalPages > 1 && (
        <nav aria-label={`${caption} pages`} className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            data-tip="Previous page"
            data-sim={simTarget === 'prev' || undefined}
            disabled={currentPage === 1}
            onClick={() => {
              stopDemo();
              goTo(currentPage - 1);
            }}
            className={ST2_PAGE_BTN}
          >
            <ChevronLeft {...STROKE} />
          </button>
          <ul className="m-0 flex list-none items-center gap-1 p-0">
            {getPageItems(currentPage, totalPages).map((item, idx) =>
              item === '…' ? (
                <li key={`gap-${idx}`} aria-hidden={true} className="grid size-6 place-items-center text-xs text-muted-foreground">
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    aria-label={`Page ${item}`}
                    aria-current={item === currentPage ? 'page' : undefined}
                    data-sim={simTarget === `page:${item}` || undefined}
                    onClick={() => {
                      stopDemo();
                      goTo(item);
                    }}
                    className={cn(
                      'grid h-6 min-w-6 cursor-pointer place-items-center rounded-sm border-[0.5px] px-1.5 text-xs leading-5 tabular-nums transition-colors duration-(--dur-fast)',
                      item === currentPage
                        ? 'border-border bg-background text-foreground shadow-xs'
                        : 'border-transparent text-muted-foreground hover:bg-background hover:text-foreground data-sim:bg-background',
                      PM_FOCUS,
                    )}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ul>
          <button
            type="button"
            aria-label="Next page"
            data-tip="Next page"
            data-sim={simTarget === 'next' || undefined}
            disabled={currentPage === totalPages}
            onClick={() => {
              stopDemo();
              goTo(currentPage + 1);
            }}
            className={ST2_PAGE_BTN}
          >
            <ChevronRight {...STROKE} />
          </button>
        </nav>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedVariant}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-table-2 relative flex w-full flex-col', className)}
    >
      <div
        className={cn(
          'relative flex w-full flex-col',
          isModern
            ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs',
        )}
      >
        <div
          role="region"
          aria-labelledby={`${id}-c`}
          tabIndex={0}
          className={cn(
            'overflow-x-auto outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
            isModern ? 'rounded-lg' : 'rounded-t-[inherit]',
          )}
        >
          {tableNode}
        </div>
        {footerNode}
      </div>
      <div aria-live="polite" className="sr-only">
        {live}
      </div>
      {tip.node}
    </div>
  );
}

interface IntegrationRow {
  id: string;
  name: string;
  status: 'Connected' | 'Disconnected' | 'Syncing';
  description: string;
  gradient: [string, string];
}

const ST2_STATUS_TONE: Record<IntegrationRow['status'], BadgeTone> = {
  Connected: 'good',
  Disconnected: 'warning',
  Syncing: 'info',
};

const ST2_ROWS: IntegrationRow[] = [
  {
    id: 'global-dynamics',
    name: 'Global Dynamics Corp',
    status: 'Connected',
    description: 'Salesforce sync every 15 minutes: accounts, contacts and open deals.',
    gradient: ['#ff3ea5', '#ffb347'],
  },
  {
    id: 'innovatech',
    name: 'Innovatech Industries',
    status: 'Disconnected',
    description: 'HubSpot token expired on 2 Dec; reconnect to resume contact sync.',
    gradient: ['#8b5cf6', '#f472b6'],
  },
  {
    id: 'northwind',
    name: 'Northwind Traders',
    status: 'Connected',
    description: 'Stripe invoices and subscriptions, matched to accounts by email domain.',
    gradient: ['#22d3ee', '#a78bfa'],
  },
  {
    id: 'vertex',
    name: 'Vertex Financial',
    status: 'Syncing',
    description: 'First import in progress: 18,240 of 42,000 records copied.',
    gradient: ['#f97316', '#facc15'],
  },
  {
    id: 'lumen',
    name: 'Lumen Health',
    status: 'Connected',
    description: 'Zendesk tickets linked to accounts; new tickets appear within a minute.',
    gradient: ['#10b981', '#06b6d4'],
  },
  {
    id: 'acme',
    name: 'Acme Logistics',
    status: 'Disconnected',
    description: 'Gmail access was removed by an admin. Ask them to approve the app again.',
    gradient: ['#f43f5e', '#fb923c'],
  },
  {
    id: 'orbit',
    name: 'Orbit Analytics',
    status: 'Connected',
    description: 'Snowflake warehouse, read-only, refreshed nightly at 02:00 UTC.',
    gradient: ['#6366f1', '#22d3ee'],
  },
  {
    id: 'bluepeak',
    name: 'Bluepeak Capital',
    status: 'Connected',
    description: 'Outlook calendar: meetings with contacts logged on their timeline.',
    gradient: ['#0ea5e9', '#a3e635'],
  },
  {
    id: 'kestrel',
    name: 'Kestrel Energy',
    status: 'Syncing',
    description: 'Re-syncing after a field mapping change; deals will update shortly.',
    gradient: ['#eab308', '#ef4444'],
  },
  {
    id: 'sable',
    name: 'Sable & Finch',
    status: 'Connected',
    description: 'Slack channel #deals receives a message when a deal changes stage.',
    gradient: ['#d946ef', '#6366f1'],
  },
  {
    id: 'meridian',
    name: 'Meridian Retail',
    status: 'Disconnected',
    description: 'Shopify store paused by the customer; orders stopped syncing on 28 Nov.',
    gradient: ['#14b8a6', '#84cc16'],
  },
  {
    id: 'polaris',
    name: 'Polaris Labs',
    status: 'Connected',
    description: 'Intercom conversations attached to contacts, with AI summaries.',
    gradient: ['#f472b6', '#c084fc'],
  },
];

const ST2_COLUMNS: SimpleTable2Column<IntegrationRow>[] = [
  {
    id: 'name',
    header: 'Company',
    width: 222,
    sortable: true,
    sortValue: (r) => r.name,
    cell: (r) => (
      <>
        <span
          aria-hidden={true}
          className="inline-block size-4 shrink-0 rounded-full border-[0.5px] border-background shadow-xs"
          style={{ background: `linear-gradient(160deg, ${r.gradient[0]}, ${r.gradient[1]})` }}
        />
        <span>{r.name}</span>
      </>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    width: 136,
    sortable: true,
    sortValue: (r) => r.status,
    cell: (r) => <StatusBadge label={r.status} tone={ST2_STATUS_TONE[r.status]} />,
  },
  {
    id: 'description',
    header: 'Description',
    copy: true,
    cell: (r) => r.description,
  },
];

const SimpleTable2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto w-full max-w-[708px] px-4 py-10">
    <SimpleTable2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      columns={ST2_COLUMNS}
      rows={ST2_ROWS}
      rowKey={(r) => r.id}
      caption="Connected companies"
      variant={variant}
    />
  </div>
);

// ============================================================================
// Batch 7 Export
// ============================================================================

export const BATCH_7: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'promotional-modal-1': PromotionalModal1Demo,
  'promotional-modal-2': PromotionalModal2Demo,
  'selective-table-1': SelectiveTable1Demo,
  'setup-progress-trail': SetupProgressTrailDemo,
  'sidebar-1': Sidebar1Demo,
  'sidebar-2': Sidebar2Demo,
  'sidebar-3': Sidebar3Demo,
  'sidebar-4': Sidebar4Demo,
  'simple-composer-1': SimpleComposer1Demo,
  'simple-composer-2': SimpleComposer2Demo,
  'simple-composer-3': SimpleComposer3Demo,
  'simple-table-1': SimpleTable1Demo,
  'simple-table-2': SimpleTable2Demo,
};
