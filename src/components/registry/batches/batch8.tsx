import React, {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowDownNarrowWide,
  ArrowDownWideNarrow,
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  CircleDollarSign,
  CirclePlus,
  Clock,
  Copy,
  Ellipsis,
  Globe,
  GripVertical,
  ListX,
  LogOut,
  MonitorSmartphone,
  PanelLeftClose,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Search,
  Settings,
  Trash,
  Undo2,
  UserRound,
  X,
} from 'lucide-react';
import {
  DEFAULT_SKILLS,
  SkillsMenu,
  prefersReducedMotion,
  useResolvedStyle,
  type DemoHandle,
} from '../composer-menus-1';

// ---------------------------------------------------------------------------
// Shared internal helpers
// ---------------------------------------------------------------------------

function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}

function getScale(el: HTMLElement | null): number {
  if (!el || !el.offsetWidth) return 1;
  return el.getBoundingClientRect().width / el.offsetWidth || 1;
}

function useDemoControl(
  opts: {
    demoRef?: React.Ref<DemoHandle>;
    onDemoChange?: (playing: boolean) => void;
  },
  playing: boolean,
  controls: DemoHandle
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
    []
  );

  useEffect(() => {
    opts.onDemoChange?.(playing);
  }, [playing, opts.onDemoChange]);
}

function useTip(rootRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{
    text: string;
    x: number;
    y: number;
    show: boolean;
  }>({ text: '', x: 0, y: 0, show: false });
  const targetRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number>(0);

  const positionTip = useCallback(
    (el: HTMLElement, show: boolean) => {
      const root = rootRef.current;
      if (!root) return;
      const r = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const s = getScale(root);
      setTip({
        text: el.dataset.tip ?? '',
        x: (r.left - rr.left + r.width / 2) / s,
        y: (r.top - rr.top) / s - 6,
        show,
      });
    },
    [rootRef]
  );

  const hide = useCallback(() => {
    window.clearTimeout(timerRef.current);
    targetRef.current = null;
    setTip((prev) => (prev.show ? { ...prev, show: false } : prev));
  }, []);

  const showFor = useCallback(
    (el: HTMLElement, immediate = false) => {
      window.clearTimeout(timerRef.current);
      targetRef.current = el;
      if (immediate) {
        positionTip(el, true);
      } else {
        timerRef.current = window.setTimeout(() => {
          if (targetRef.current === el) positionTip(el, true);
        }, 400);
      }
    },
    [positionTip]
  );

  const refresh = useCallback(() => {
    if (targetRef.current && tip.show) {
      if (!targetRef.current.isConnected) {
        hide();
      } else {
        positionTip(targetRef.current, true);
      }
    }
  }, [hide, positionTip, tip.show]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handlers = useMemo(
    () => ({
      onPointerOver: (e: React.PointerEvent) => {
        const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
        if (t && !(t as HTMLButtonElement).disabled) showFor(t);
        else hide();
      },
      onPointerLeave: hide,
      onFocus: (e: React.FocusEvent) => {
        const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
        if (t && t.matches(':focus-visible')) showFor(t, true);
      },
      onBlur: hide,
    }),
    [hide, showFor]
  );

  const node = (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-0 left-0 z-50 rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background transition-[opacity,transform] duration-150',
        !tip.show && 'opacity-0'
      )}
      style={{
        left: tip.x,
        top: tip.y,
        transform: `translate(-50%, calc(-100% + ${tip.show ? 0 : 3}px)) scale(${tip.show ? 1 : 0.96})`,
        opacity: tip.show ? 1 : 0,
      }}
    >
      {tip.text}
    </div>
  );

  return { handlers, node, refresh };
}

const STROKE_1 = { strokeWidth: 1, absoluteStrokeWidth: true } as const;
const FOCUS_RING =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

// ---------------------------------------------------------------------------
// 1. simple-workflow-card
// ---------------------------------------------------------------------------

const SWC_MENU_ITEM =
  'flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm leading-5 text-popover-foreground outline-none hover:bg-muted focus-visible:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground';

const SWC_KINDS = {
  trigger: { label: 'TRIGGER', dot: '#ea580c', ring: '#fed7aa' },
  workflow: { label: 'WORKFLOW', dot: '#2563eb', ring: '#bfdbfe' },
  action: { label: 'ACTION', dot: '#7c3aed', ring: '#ddd6fe' },
} as const;

function SwcPill({ label, dot, ring }: { label: string; dot: string; ring?: string }) {
  return (
    <span className="inline-flex h-[19px] shrink-0 items-center gap-1.5 rounded-full border-[0.5px] border-border bg-background pr-[9px] pl-[7px] text-[10px] leading-[11px] font-[440] text-muted-foreground shadow-xs">
      <span
        aria-hidden={true}
        className="size-1.5 shrink-0 rounded-full"
        style={{
          background: dot,
          boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
        }}
      />
      {label}
    </span>
  );
}

export interface SimpleWorkflowCardProps {
  kind?: 'trigger' | 'workflow' | 'action';
  label?: string;
  title: string;
  description?: string;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onEdit?: () => void;
  headerExtra?: React.ReactNode;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function SimpleWorkflowCard({
  kind = 'workflow',
  label,
  title,
  description,
  paused,
  defaultPaused = false,
  onPausedChange,
  onEdit,
  headerExtra,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: SimpleWorkflowCardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();
  const kindCfg = SWC_KINDS[kind];

  const [internalPaused, setInternalPaused] = useState(defaultPaused);
  const isPaused = paused ?? internalPaused;
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [simMore, setSimMore] = useState(false);
  const demoActiveRef = useRef(false);

  const togglePaused = (silent = false) => {
    const next = !isPaused;
    setInternalPaused(next);
    onPausedChange?.(next);
    if (!silent && !demoActiveRef.current) {
      setAnnouncement(`${title} ${next ? 'paused' : 'resumed'}.`);
    }
  };

  const menuRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) {
      moreBtnRef.current?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!menuRef.current?.contains(target) && !moreBtnRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  useEffect(() => {
    tip.refresh();
  }, [menuOpen, isPaused, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const actionsRef = useRef({ toggle: togglePaused });
  useLayoutEffect(() => {
    actionsRef.current = { toggle: togglePaused };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimMore(false);
      setMenuOpen(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1600);
        for (;;) {
          setSimMore(true);
          await wait(420);
          setSimMore(false);
          setMenuOpen(true);
          await wait(900);
          setMenuOpen(false);
          actionsRef.current.toggle(true);
          await wait(2400);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimMore(false);
      setMenuOpen(false);
    };
  }, [autoplay, replayNonce]);

  const resetDemo = () => {
    stopDemo();
    setInternalPaused(defaultPaused);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  return (
    <article
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-simple-workflow-card relative flex w-full max-w-[360px] flex-col text-left transition-opacity duration-(--dur-base)',
        isPaused && 'opacity-85',
        isModern
          ? 'gap-1 rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs',
        className
      )}
    >
      <header
        className={cn(
          'flex min-h-10 items-center justify-between gap-2 p-2',
          !isModern && 'rounded-t-[inherit] border-b-[0.5px] border-border bg-sidebar'
        )}
      >
        <SwcPill label={label ?? kindCfg.label} dot={kindCfg.dot} ring={kindCfg.ring} />
        <div className="flex items-center gap-2">
          {headerExtra}
          {isPaused ? (
            <SwcPill label="Paused" dot="var(--muted-foreground)" />
          ) : (
            <SwcPill label="Active" dot="var(--success)" />
          )}
          <div className="relative">
            <button
              ref={moreBtnRef}
              type="button"
              aria-label={`More for ${title}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? `${uid}-menu` : undefined}
              data-tip="More"
              data-sim={simMore ? 'true' : undefined}
              onClick={() => {
                stopDemo();
                if (menuOpen) {
                  closeMenu();
                } else {
                  setMenuOpen(true);
                  requestAnimationFrame(() =>
                    menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
                  );
                }
              }}
              className={cn(
                'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
                FOCUS_RING
              )}
            >
              <Ellipsis {...STROKE_1} />
            </button>
            {menuOpen && (
              <div
                ref={menuRef}
                id={`${uid}-menu`}
                role="menu"
                aria-label={`${title} actions`}
                onKeyDown={(e) => {
                  const items = Array.from(
                    menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []
                  );
                  const idx = items.indexOf(document.activeElement as HTMLElement);
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    items[(idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    closeMenu();
                  } else if (e.key === 'Tab') {
                    closeMenu(false);
                  }
                }}
                className="absolute top-full right-0 z-30 mt-1.5 flex w-44 flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    stopDemo();
                    closeMenu();
                    togglePaused();
                  }}
                  className={SWC_MENU_ITEM}
                >
                  {isPaused ? (
                    <Play {...STROKE_1} aria-hidden={true} />
                  ) : (
                    <Pause {...STROKE_1} aria-hidden={true} />
                  )}
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
                {onEdit && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      stopDemo();
                      closeMenu();
                      onEdit();
                    }}
                    className={SWC_MENU_ITEM}
                  >
                    <Pencil {...STROKE_1} aria-hidden={true} />
                    Edit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <div
        className={cn(
          'flex flex-col gap-3 px-4 pt-4 pb-3.5',
          isModern && 'rounded-xl border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <h3
          id={`${uid}-t`}
          className="m-0 text-sm leading-[1.15] font-[440] text-pretty text-foreground"
        >
          {title}
        </h3>
        {description && (
          <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">{description}</p>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {tip.node}
    </article>
  );
}

// ---------------------------------------------------------------------------
// 2. skills-menu-1
// ---------------------------------------------------------------------------

function SkillsMenu1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center py-8">
      <SkillsMenu skills={DEFAULT_SKILLS} variant={variant} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. sorting-dropdown
// ---------------------------------------------------------------------------

export interface SortField {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface SortState {
  field: string;
  direction: 'asc' | 'desc';
}

export const DEFAULT_SORT_FIELDS: SortField[] = [
  { id: 'customer', label: 'Customer', icon: <UserRound {...STROKE_1} /> },
  { id: 'revenue', label: 'Total Revenue', icon: <CircleDollarSign {...STROKE_1} /> },
  { id: 'status', label: 'Status', icon: <CircleCheck {...STROKE_1} /> },
  { id: 'start', label: 'Start Date', icon: <Calendar {...STROKE_1} /> },
  { id: 'login', label: 'Last Login', icon: <Clock {...STROKE_1} /> },
  { id: 'platform', label: 'Platform', icon: <MonitorSmartphone {...STROKE_1} /> },
  { id: 'country', label: 'Country', icon: <Globe {...STROKE_1} /> },
];

const SD_ITEM = cn(
  'flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm leading-5 text-foreground outline-none transition-colors duration-(--dur-fast)',
  'hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)] data-on:bg-muted [&_svg]:size-4 [&_svg]:shrink-0'
);
const SD_HEADER = 'm-0 px-2.5 py-2 text-xs leading-4 text-muted-foreground';
const sdPanel = (isModern: boolean) =>
  cn(
    'flex w-[200px] flex-col p-1 text-left shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
    isModern
      ? 'gap-1 rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar'
      : 'gap-0.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-popover'
  );
const DIR_LABEL = { asc: 'ascending', desc: 'descending' } as const;

function SortDirIcon({ dir }: { dir: 'asc' | 'desc' }) {
  return dir === 'asc' ? (
    <ArrowDownNarrowWide {...STROKE_1} aria-hidden={true} />
  ) : (
    <ArrowDownWideNarrow {...STROKE_1} aria-hidden={true} />
  );
}

export interface SortingDropdownProps {
  fields: SortField[];
  sort?: SortState | null;
  defaultSort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  label?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  align?: 'start' | 'end';
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function SortingDropdown({
  fields,
  sort,
  defaultSort = null,
  onSortChange,
  label = 'Select Sort Option:',
  defaultOpen = false,
  open,
  onOpenChange,
  inline = false,
  align = 'start',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: SortingDropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [internalSort, setInternalSort] = useState<SortState | null>(defaultSort);
  const currentSort = sort !== undefined ? sort : internalSort;
  const [announcement, setAnnouncement] = useState('');
  const getFieldLabel = (id: string) => fields.find((f) => f.id === id)?.label ?? id;

  const commitSort = (next: SortState | null, silent = false) => {
    if (sort === undefined) setInternalSort(next);
    if (!silent) {
      onSortChange?.(next);
      setAnnouncement(
        next ? `Sorted by ${getFieldLabel(next.field)}, ${DIR_LABEL[next.direction]}.` : 'Sort cleared.'
      );
    }
  };

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = inline || (open ?? internalOpen);
  const [activeField, setActiveField] = useState<string | null>(
    inline ? defaultSort?.field ?? null : null
  );
  const mainMenuRef = useRef<HTMLDivElement>(null);
  const subMenuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setOpenState = (next: boolean, refocus = true) => {
    setActiveField(null);
    if (!inline) {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      if (next) {
        requestAnimationFrame(() =>
          mainMenuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus({ preventScroll: true })
        );
      } else if (refocus) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    }
  };

  useEffect(() => {
    if (!isOpen || inline) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpenState(false, false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  });

  const fieldBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [subPos, setSubPos] = useState({ top: 0, beside: true });
  const [wideEnough, setWideEnough] = useState(true);

  useEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!inline || !parent) return;
    const ro = new ResizeObserver(() => setWideEnough(parent.clientWidth >= 420));
    ro.observe(parent);
    return () => ro.disconnect();
  }, [inline]);

  useLayoutEffect(() => {
    if (!activeField || !mainMenuRef.current) return;
    const btn = fieldBtnRefs.current.get(activeField);
    if (!btn) return;
    const right = mainMenuRef.current.getBoundingClientRect().right;
    const beside = inline ? wideEnough : document.documentElement.clientWidth - right > 216;
    setSubPos({
      top: beside ? btn.offsetTop - 4 : btn.offsetTop + btn.offsetHeight + 4,
      beside,
    });
  }, [activeField, isOpen, wideEnough, inline]);

  const openSubmenu = (id: string, focusFirst: boolean) => {
    setActiveField(id);
    if (focusFirst) {
      requestAnimationFrame(() =>
        subMenuRef.current?.querySelector<HTMLElement>('[role=menuitemradio]')?.focus({ preventScroll: true })
      );
    }
  };

  const closeSubmenu = () => {
    setActiveField(null);
    if (activeField) {
      fieldBtnRefs.current.get(activeField)?.focus({ preventScroll: true });
    }
  };

  const handleMenuKeyDown = (
    e: React.KeyboardEvent,
    container: HTMLElement | null,
    isSub: boolean
  ) => {
    const items = Array.from(container?.querySelectorAll<HTMLElement>('[role^=menuitem]') ?? []);
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusAt(idx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusAt(idx < 0 ? -1 : idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusAt(-1);
    } else if (isSub && (e.key === 'ArrowLeft' || e.key === 'Escape')) {
      e.preventDefault();
      e.stopPropagation();
      closeSubmenu();
    } else if (!isSub && e.key === 'ArrowRight') {
      const f = (document.activeElement as HTMLElement | null)?.dataset.field;
      if (f) {
        e.preventDefault();
        openSubmenu(f, true);
      }
    } else if (!isSub && e.key === 'Escape' && !inline) {
      e.preventDefault();
      setOpenState(false);
    } else if (!isSub && e.key === 'Tab' && !inline) {
      setOpenState(false, false);
    }
  };

  const selectDirection = (fieldId: string, dir: 'asc' | 'desc' | null) => {
    stopDemo();
    commitSort(dir ? { field: fieldId, direction: dir } : currentSort?.field === fieldId ? null : currentSort);
    if (inline) closeSubmenu();
    else setOpenState(false);
  };

  const [playing, setPlaying] = useState(autoplay);
  const [replayNonce, setReplayNonce] = useState(0);
  const [simTarget, setSimTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!playing) return;
    const f0 = fields[0]?.id;
    const f2 = defaultSort?.field ?? fields[2]?.id ?? f0;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

    at(900, () => {
      setActiveField(f0);
      setSimTarget(`${f0}-desc`);
    });
    at(2000, () => {
      commitSort({ field: f0, direction: 'desc' }, true);
      setSimTarget(null);
    });
    at(3400, () => {
      setActiveField(f2);
      setSimTarget(`${f2}-asc`);
    });
    at(4500, () => {
      commitSort({ field: f2, direction: 'asc' }, true);
      setSimTarget(null);
    });
    at(6000, () => {
      setActiveField(null);
      setSimTarget('clear');
    });
    at(6800, () => {
      commitSort(null, true);
      setSimTarget(null);
    });
    at(8200, () => {
      commitSort(defaultSort, true);
      setActiveField(defaultSort?.field ?? null);
    });
    at(9600, () => setReplayNonce((n) => n + 1));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [playing, replayNonce]);

  const stopDemo = () => {
    if (playing) {
      setPlaying(false);
      setSimTarget(null);
    }
  };
  const replayDemo = () => {
    commitSort(defaultSort, true);
    setActiveField(inline ? defaultSort?.field ?? null : null);
    setPlaying(true);
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      setPlaying(false);
      setSimTarget(null);
      commitSort(defaultSort, true);
      setActiveField(inline ? defaultSort?.field ?? null : null);
    },
  });

  const activeFieldObj = fields.find((f) => f.id === activeField);
  const currentFieldLabel = currentSort ? getFieldLabel(currentSort.field) : null;

  const menuContent = isOpen && (
    <div
      className={cn(
        'z-40 flex items-start',
        !inline && 'absolute top-full mt-1.5',
        !inline && (align === 'end' ? 'right-0' : 'left-0')
      )}
      onPointerDown={stopDemo}
    >
      <div className="relative">
        <div
          ref={mainMenuRef}
          id={`${uid}-menu`}
          role="menu"
          aria-label="Sort by"
          data-style={style}
          onKeyDown={(e) => handleMenuKeyDown(e, mainMenuRef.current, false)}
          className={sdPanel(isModern)}
        >
          <p className={SD_HEADER} aria-hidden={true}>
            {label}
          </p>
          <div className="rui-sd-group flex flex-col gap-0.5">
            {fields.map((f) => {
              const dir = currentSort?.field === f.id ? currentSort.direction : null;
              return (
                <button
                  key={f.id}
                  ref={(el) => {
                    if (el) fieldBtnRefs.current.set(f.id, el);
                    else fieldBtnRefs.current.delete(f.id);
                  }}
                  type="button"
                  role="menuitem"
                  data-field={f.id}
                  aria-haspopup="menu"
                  aria-expanded={activeField === f.id}
                  aria-label={dir ? `${f.label}, sorted ${DIR_LABEL[dir]}` : f.label}
                  data-on={activeField === f.id || dir ? 'true' : undefined}
                  onClick={() => {
                    stopDemo();
                    if (activeField === f.id) setActiveField(null);
                    else openSubmenu(f.id, false);
                  }}
                  className={SD_ITEM}
                >
                  <span
                    aria-hidden={true}
                    className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
                  >
                    {f.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{f.label}</span>
                  <span
                    aria-hidden={true}
                    className={cn('ml-auto flex', dir ? 'text-foreground' : 'text-muted-foreground')}
                  >
                    {dir ? <SortDirIcon dir={dir} /> : <ChevronRight {...STROKE_1} />}
                  </span>
                </button>
              );
            })}
          </div>
          {!isModern && (
            <hr
              aria-hidden={true}
              className="mx-[-4px] my-0.5 h-0 border-0 border-t-[0.5px] border-border"
            />
          )}
          <div className="rui-sd-group flex flex-col">
            <button
              type="button"
              role="menuitem"
              aria-disabled={!currentSort || undefined}
              data-on={simTarget === 'clear' ? 'true' : undefined}
              onClick={() => {
                stopDemo();
                if (currentSort) commitSort(null);
                if (!inline) setOpenState(false);
              }}
              className={cn(SD_ITEM, 'aria-disabled:cursor-default aria-disabled:text-muted-foreground')}
            >
              <ListX {...STROKE_1} aria-hidden={true} className="text-muted-foreground" />
              <span className="min-w-0 flex-1">Clear All</span>
            </button>
          </div>
        </div>

        {activeFieldObj && (
          <div
            ref={subMenuRef}
            role="menu"
            aria-label={`Sort ${activeFieldObj.label}`}
            data-style={style}
            onKeyDown={(e) => handleMenuKeyDown(e, subMenuRef.current, true)}
            className={cn(
              sdPanel(isModern),
              'absolute z-10 transition-[opacity,translate] duration-(--dur-fast) starting:opacity-0 motion-reduce:transition-none',
              subPos.beside
                ? 'left-[calc(100%+8px)] starting:-translate-x-1'
                : 'left-6 starting:-translate-y-1'
            )}
            style={{ top: subPos.top }}
          >
            <p className={SD_HEADER} aria-hidden={true}>
              Sort {activeFieldObj.label}:
            </p>
            <div className="rui-sd-group flex flex-col gap-0.5">
              {(['asc', 'desc'] as const).map((dir) => {
                const checked =
                  currentSort?.field === activeFieldObj.id && currentSort.direction === dir;
                return (
                  <button
                    key={dir}
                    type="button"
                    role="menuitemradio"
                    aria-checked={checked}
                    data-on={simTarget === `${activeFieldObj.id}-${dir}` ? 'true' : undefined}
                    onClick={() => selectDirection(activeFieldObj.id, dir)}
                    className={SD_ITEM}
                  >
                    <SortDirIcon dir={dir} />
                    <span className="min-w-0 flex-1">
                      {dir === 'asc' ? 'Ascending' : 'Descending'}
                    </span>
                    {checked && <Check {...STROKE_1} aria-hidden={true} className="ml-auto" />}
                  </button>
                );
              })}
            </div>
            {!isModern && (
              <hr
                aria-hidden={true}
                className="mx-[-4px] my-0.5 h-0 border-0 border-t-[0.5px] border-border"
              />
            )}
            <div className="rui-sd-group flex flex-col">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={currentSort?.field !== activeFieldObj.id}
                onClick={() => selectDirection(activeFieldObj.id, null)}
                className={SD_ITEM}
              >
                <X {...STROKE_1} aria-hidden={true} />
                <span className="min-w-0 flex-1">No Sort</span>
                {currentSort?.field !== activeFieldObj.id && (
                  <Check {...STROKE_1} aria-hidden={true} className="ml-auto" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      className={cn(
        'rui-sorting-dropdown relative inline-flex',
        inline && 'min-h-[315px]',
        inline && wideEnough && 'pr-[208px]',
        className
      )}
    >
      <style>{`
        /* Modern: each group's rows on a raised white panel. */
        .rui-sorting-dropdown [data-style="modern"] .rui-sd-group { background: var(--background); border: .5px solid var(--border); border-radius: calc(var(--radius) + 2px * var(--radius-grow)); padding: 4px; box-shadow: 0 1px 2px 0 rgb(0 0 0 / .05); }
      `}</style>
      {!inline && (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${uid}-menu` : undefined}
          onClick={() => setOpenState(!isOpen)}
          className={cn(
            'inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-control border-[0.5px] border-border bg-background pr-2.5 pl-2 text-sm leading-5 text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted [&_svg]:size-4',
            FOCUS_RING
          )}
        >
          {currentSort ? (
            <SortDirIcon dir={currentSort.direction} />
          ) : (
            <ArrowUpDown {...STROKE_1} aria-hidden={true} />
          )}
          Sort
          {currentFieldLabel && (
            <span className="text-muted-foreground">· {currentFieldLabel}</span>
          )}
        </button>
      )}
      {menuContent}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function SortingDropdownDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[400px] w-full items-center justify-center px-4 py-12">
      <SortingDropdown autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        fields={DEFAULT_SORT_FIELDS}
        defaultSort={{ field: 'status', direction: 'asc' }}
        inline={true}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. steel-button
// ---------------------------------------------------------------------------

const STEEL_SIZES = {
  sm: 'h-7 gap-1.5 px-2.5 text-xs',
  md: 'h-8 gap-2 pr-2 pl-2.5 text-sm',
  lg: 'h-10 gap-2.5 pr-2.5 pl-3.5 text-sm',
} as const;

export interface SteelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  shortcut?: string;
  icon?: React.ReactNode;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
}

export function SteelButton({
  children,
  shortcut,
  icon,
  href,
  size = 'md',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
  onClick,
  disabled,
  ...rest
}: SteelButtonProps) {
  const elRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const style = useResolvedStyle(elRef, variant);
  const isModern = style === 'modern';
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!shortcut || disabled) return;
    const key = shortcut.toLowerCase();
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat ||
        e.key.toLowerCase() !== key ||
        target?.closest(
          "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role=textbox]"
        )
      ) {
        return;
      }
      e.preventDefault();
      setPressed(true);
      window.setTimeout(() => setPressed(false), 140);
      elRef.current?.click();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcut, disabled]);

  const [playing, setPlaying] = useState(autoplay);
  const [simState, setSimState] = useState<'hover' | 'press' | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    let alive = true;
    const loop = () => {
      if (!alive) return;
      timers.push(window.setTimeout(() => setSimState('hover'), 900));
      timers.push(window.setTimeout(() => setSimState('press'), 1700));
      timers.push(window.setTimeout(() => setSimState('hover'), 1880));
      timers.push(window.setTimeout(() => setSimState(null), 2600));
      timers.push(window.setTimeout(loop, 3600));
    };
    loop();
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [playing]);

  const stopDemo = () => {
    if (playing) {
      setPlaying(false);
      setSimState(null);
    }
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stopDemo,
    replay: () => setPlaying(true),
    reset: stopDemo,
  });

  const classes = cn(
    'rui-steel-button group relative inline-flex shrink-0 cursor-pointer items-center justify-center leading-5 font-medium whitespace-nowrap text-white no-underline select-none',
    '[transition:filter_var(--dur-slow)_var(--ease-in-out),box-shadow_var(--dur-slow)_var(--ease-in-out),translate_var(--dur-fast)_var(--ease-out)] hover:brightness-[1.12] data-[sim=hover]:brightness-[1.12] motion-reduce:transition-none',
    'active:translate-y-px active:brightness-95 data-pressed:translate-y-px data-pressed:brightness-95 data-[sim=press]:translate-y-px data-[sim=press]:brightness-95',
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:brightness-100',
    STEEL_SIZES[size],
    isModern ? 'rounded-[calc(var(--radius)+2px*var(--radius-grow))] rui-steel-modern' : 'rounded-control',
    className
  );

  const styleTag = (
    <style>{`
      .rui-steel-button {
        --steel-top: #8e8e8e; --steel-bottom: #222222; --edge-top: #3c3c3c; --edge-bottom: #f8f8f8;
        --cap-top: #ffffff; --cap-bottom: #e5e5e5; --cap-edge-top: #e5e5e5; --cap-edge-bottom: #ffffff; --cap-text: #737373;
        background: linear-gradient(180deg, var(--steel-top), var(--steel-bottom)) padding-box,
                    linear-gradient(180deg, var(--edge-top), var(--edge-bottom)) border-box;
        border: .5px solid transparent;
        box-shadow: 0 4px 4px -2px rgb(0 0 0 / .2);
      }
      .dark .rui-steel-button, [data-theme="dark"] .rui-steel-button {
        --steel-top: #767676; --steel-bottom: #101010; --edge-top: #ffffff; --edge-bottom: #404040;
        --cap-top: #0a0a0a; --cap-bottom: rgb(255 255 255 / .1); --cap-edge-top: rgb(255 255 255 / .1); --cap-edge-bottom: #aaaaaa; --cap-text: #e3e3e3;
      }
      [data-theme="dark"] [data-theme="light"] .rui-steel-button {
        --steel-top: #8e8e8e; --steel-bottom: #222222; --edge-top: #3c3c3c; --edge-bottom: #f8f8f8;
        --cap-top: #ffffff; --cap-bottom: #e5e5e5; --cap-edge-top: #e5e5e5; --cap-edge-bottom: #ffffff; --cap-text: #737373;
      }
      .rui-steel-modern { box-shadow: inset 0 1px 0 0 rgb(255 255 255 / .22), 0 4px 4px -2px rgb(0 0 0 / .2); }
      .rui-steel-cap {
        background: linear-gradient(180deg, var(--cap-top), var(--cap-bottom)) padding-box,
                    linear-gradient(180deg, var(--cap-edge-top), var(--cap-edge-bottom)) border-box;
        border: .5px solid transparent; color: var(--cap-text);
      }
    `}</style>
  );

  const inner = (
    <>
      {icon && (
        <span aria-hidden={true} className="flex shrink-0 [&_svg]:size-4">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {shortcut && (
        <kbd
          aria-hidden={true}
          className="rui-steel-cap inline-flex h-4 min-w-4 items-center justify-center rounded-[calc(var(--radius)-6px*var(--radius-grow))] px-1 font-sans text-[10px] leading-4 font-medium shadow-xs"
        >
          {shortcut.toUpperCase()}
        </kbd>
      )}
    </>
  );

  const commonProps = {
    'data-style': style,
    'data-sim': simState ?? undefined,
    'data-pressed': pressed ? 'true' : undefined,
    'aria-keyshortcuts': shortcut ? shortcut.toUpperCase() : undefined,
    'aria-disabled': disabled || undefined,
    onPointerDown: stopDemo,
    className: classes,
  };

  if (href) {
    return (
      <>
        {styleTag}
        <a
          ref={elRef}
          href={disabled ? undefined : href}
          {...commonProps}
          onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        >
          {inner}
        </a>
      </>
    );
  }

  return (
    <>
      {styleTag}
      <button
        ref={elRef}
        type="button"
        {...rest}
        {...commonProps}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          stopDemo();
          onClick?.(e);
        }}
      >
        {inner}
      </button>
    </>
  );
}

function SteelButtonDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 px-4 py-12">
      <SteelButton autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} shortcut="G" onClick={() => setCount((c) => c + 1)} variant={variant}>
        Get Access
      </SteelButton>
      <p className="m-0 h-4 text-xs leading-4 text-muted-foreground" aria-live="polite">
        {count ? `Pressed ${count} ${count === 1 ? 'time' : 'times'}` : 'Press it, or press G'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. sticky-note-1
// ---------------------------------------------------------------------------

const SN_AVATAR_GRADIENTS = [
  'linear-gradient(160deg, #c4b5fd, #f9a8d4 60%, #fde68a)',
  'linear-gradient(160deg, #a5b4fc, #f0abfc 55%, #fecdd3)',
  'linear-gradient(160deg, #fdba74, #fb923c 55%, #fde68a)',
];

const SN_COLORS = {
  yellow: { label: 'Yellow', ink: '#facc15' },
  pink: { label: 'Pink', ink: '#f472b6' },
  blue: { label: 'Blue', ink: '#60a5fa' },
  green: { label: 'Green', ink: '#4ade80' },
  purple: { label: 'Purple', ink: '#c084fc' },
} as const;

type StickyColor = keyof typeof SN_COLORS;
const SN_COLOR_KEYS = Object.keys(SN_COLORS) as StickyColor[];

export interface StickyEditor {
  name: string;
  avatar?: string;
}

export interface StickyNote1Props {
  title?: string;
  body?: string;
  editors?: StickyEditor[];
  you?: StickyEditor;
  color?: StickyColor;
  position?: { x: number; y: number };
  movable?: boolean;
  editable?: boolean;
  onChange?: (val: { title: string; body: string }) => void;
  onColorChange?: (color: StickyColor) => void;
  onMove?: (pos: { x: number; y: number }) => void;
  onDelete?: () => void;
  titlePlaceholder?: string;
  bodyPlaceholder?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function StickyNote1({
  title = '',
  body = '',
  editors = [],
  you = { name: 'You' },
  color = 'yellow',
  position = { x: 0, y: 0 },
  movable = true,
  editable = true,
  onChange,
  onColorChange,
  onMove,
  onDelete,
  titlePlaceholder = 'Title',
  bodyPlaceholder = 'Write something…',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: StickyNote1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();

  const [curTitle, setCurTitle] = useState(title);
  const [curBody, setCurBody] = useState(body);
  const [curEditors, setCurEditors] = useState(editors);
  const [curColor, setCurColor] = useState<StickyColor>(color);
  const [curPos, setCurPos] = useState(position);
  const [dragging, setDragging] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [simActive, setSimActive] = useState(false);
  const demoActiveRef = useRef(false);

  const announce = (msg: string) => {
    if (!demoActiveRef.current) setAnnouncement(msg);
  };

  const titleInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = bodyTextareaRef.current;
    if (!el || CSS.supports?.('field-sizing', 'content')) return;
    const resize = () => {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    resize();
    let w = el.offsetWidth;
    const ro = new ResizeObserver(() => {
      if (el.offsetWidth !== w) {
        w = el.offsetWidth;
        resize();
      }
    });
    ro.observe(el);
    document.fonts?.ready.then(resize);
    return () => ro.disconnect();
  });

  const editedOnceRef = useRef(false);
  const handleEdit = (patch: { title?: string; body?: string }) => {
    const nextTitle = patch.title ?? curTitle;
    const nextBody = patch.body ?? curBody;
    if (patch.title !== undefined) setCurTitle(nextTitle);
    if (patch.body !== undefined) setCurBody(nextBody);
    if (!editedOnceRef.current) {
      editedOnceRef.current = true;
      setCurEditors((prev) => [you, ...prev.filter((e) => e.name !== you.name)]);
    }
    onChange?.({ title: nextTitle, body: nextBody });
  };

  const dragRef = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    scale: number;
    min: { x: number; y: number };
    max: { x: number; y: number };
    moved: boolean;
    field: HTMLInputElement | HTMLTextAreaElement | null;
  } | null>(null);

  const getBounds = (scale: number) => {
    const card = articleRef.current;
    const parent = rootRef.current?.parentElement;
    if (!card || !parent) {
      return { min: { x: -Infinity, y: -Infinity }, max: { x: Infinity, y: Infinity } };
    }
    const pr = parent.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    const baseLeft = cr.left / scale - curPos.x;
    const baseTop = cr.top / scale - curPos.y;
    return {
      min: { x: pr.left / scale - baseLeft, y: pr.top / scale - baseTop },
      max: {
        x: pr.right / scale - baseLeft - cr.width / scale,
        y: pr.bottom / scale - baseTop - cr.height / scale,
      },
    };
  };

  const clampPos = (
    p: { x: number; y: number },
    bounds: { min: { x: number; y: number }; max: { x: number; y: number } }
  ) => ({
    x: Math.round(Math.min(Math.max(p.x, Math.min(bounds.min.x, 0)), Math.max(bounds.max.x, 0))),
    y: Math.round(Math.min(Math.max(p.y, Math.min(bounds.min.y, 0)), Math.max(bounds.max.y, 0))),
  });

  const posRef = useRef(curPos);
  useLayoutEffect(() => {
    posRef.current = curPos;
  });

  const endDrag = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      dragRef.current = null;
      if (d.moved) {
        setDragging(false);
        onMove?.(posRef.current);
      } else if (d.field && editable) {
        d.field.focus();
        d.field.setSelectionRange(d.field.value.length, d.field.value.length);
      }
    }
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) moreBtnRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (!menuRef.current?.contains(t) && !moreBtnRef.current?.contains(t)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  const copyNote = async () => {
    try {
      await navigator.clipboard.writeText([curTitle, curBody].filter(Boolean).join('\n\n'));
      announce('Note copied.');
    } catch {
      announce("Couldn't copy the note.");
    }
  };

  const undoBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    tip.refresh();
  }, [menuOpen, curColor, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const bodyPropRef = useRef(body);
  useLayoutEffect(() => {
    bodyPropRef.current = body;
  });

  function stopDemo() {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setSimActive(false);
      setMenuOpen(false);
    }
  }

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          setSimActive(true);
          await wait(700);
          setDragging(true);
          for (let i = 1; i <= 24; i++) {
            setCurPos({
              x: Math.round(54 * Math.sin((i / 24) * Math.PI)),
              y: Math.round(-(18 * Math.sin((i / 24) * Math.PI))),
            });
            await wait(30);
          }
          setDragging(false);
          await wait(500);
          const extra = ' Ship it Friday.';
          for (let i = 1; i <= extra.length; i++) {
            setCurBody(bodyPropRef.current + extra.slice(0, i));
            await wait(55);
          }
          await wait(700);
          setSimTarget('menu');
          await wait(420);
          setSimTarget(null);
          setMenuOpen(true);
          await wait(900);
          setCurColor('pink');
          await wait(500);
          setMenuOpen(false);
          await wait(2200);
          setCurColor(color);
          setCurBody(bodyPropRef.current);
          setCurPos({ x: 0, y: 0 });
          setSimActive(false);
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setSimActive(false);
      setMenuOpen(false);
      setDragging(false);
    };
  }, [autoplay, replayNonce, color]);

  const resetDemo = () => {
    stopDemo();
    setCurTitle(title);
    setCurBody(body);
    setCurColor(color);
    setCurPos(position);
    setCurEditors(editors);
    setDeleted(false);
    editedOnceRef.current = false;
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const ink = SN_COLORS[curColor].ink;
  const editorNames = curEditors.map((e) => e.name);
  const compactNames =
    editorNames.length > 3
      ? [editorNames[0], editorNames[1], `${editorNames.length - 2} others`]
      : editorNames;
  const formattedEditors = compactNames.map((name, i) => ({
    x: name,
    sep: i === compactNames.length - 1 ? '' : i === compactNames.length - 2 ? ' & ' : ', ',
  }));

  const fieldCls =
    'block w-full resize-none rounded-xs border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground read-only:cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-(--focus)';

  const noteArticle = (
    <article
      ref={articleRef}
      aria-labelledby={`${uid}-name`}
      aria-describedby={movable ? `${uid}-move` : undefined}
      aria-roledescription="sticky note"
      tabIndex={movable ? 0 : undefined}
      data-active={simActive || dragging || menuOpen ? 'true' : undefined}
      data-dragging={dragging ? 'true' : undefined}
      onPointerDown={(e) => {
        stopDemo();
        if (!movable || e.button !== 0 || deleted) return;
        const target = e.target as HTMLElement;
        if (target.closest('button, [role=menu]')) return;
        const field = target.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
        if (field && document.activeElement === field) return;
        const scale = getScale(articleRef.current);
        dragRef.current = {
          id: e.pointerId,
          sx: e.clientX,
          sy: e.clientY,
          ox: curPos.x,
          oy: curPos.y,
          scale,
          ...getBounds(scale),
          moved: false,
          field,
        };
        if (field) e.preventDefault();
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = (e.clientX - d.sx) / d.scale;
        const dy = (e.clientY - d.sy) / d.scale;
        if (!d.moved && Math.hypot(dx, dy) < 4) return;
        if (!d.moved) {
          d.moved = true;
          articleRef.current?.setPointerCapture(e.pointerId);
          setDragging(true);
        }
        setCurPos(clampPos({ x: d.ox + dx, y: d.oy + dy }, d));
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={(e) => {
        if (
          !movable ||
          e.target !== articleRef.current ||
          !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
        ) {
          return;
        }
        e.preventDefault();
        stopDemo();
        const step = e.shiftKey ? 32 : 8;
        const bounds = getBounds(getScale(articleRef.current));
        const next = clampPos(
          {
            x: curPos.x + (e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0),
            y: curPos.y + (e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0),
          },
          bounds
        );
        setCurPos(next);
        onMove?.(next);
      }}
      className={cn(
        'group/note relative flex w-full flex-col gap-5 rounded-[calc(var(--radius)-2px*var(--radius-grow))] p-4 shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] transition-[background,box-shadow,rotate,scale] duration-(--dur-base) ease-(--ease-out)',
        movable && 'cursor-grab touch-none data-dragging:cursor-grabbing',
        'data-dragging:scale-[1.02] data-dragging:rotate-[1.2deg] data-dragging:shadow-[0_20px_25px_-5px_rgb(0_0_0/.12),0_8px_10px_-6px_rgb(0_0_0/.1)] motion-reduce:data-dragging:rotate-0',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--focus)'
      )}
      style={{
        background: `linear-gradient(to bottom, color-mix(in oklab, ${ink} 30%, var(--card)), color-mix(in oklab, ${ink} 12%, var(--card)))`,
      }}
    >
      <span id={`${uid}-name`} className="sr-only">
        {curTitle || 'Untitled'} note
      </span>
      <span id={`${uid}-move`} className="sr-only">
        Drag it, or use the arrow keys, to move it.
      </span>
      <div className="flex flex-col gap-3 p-1">
        <input
          ref={titleInputRef}
          value={curTitle}
          readOnly={!editable}
          aria-label="Title"
          placeholder={titlePlaceholder}
          onChange={(e) => handleEdit({ title: e.target.value })}
          className={cn(fieldCls, 'truncate text-lg leading-7 font-[440]')}
        />
        <textarea
          ref={bodyTextareaRef}
          value={curBody}
          readOnly={!editable}
          rows={1}
          aria-label="Note"
          placeholder={bodyPlaceholder}
          onChange={(e) => handleEdit({ body: e.target.value })}
          className={cn(fieldCls, 'overflow-hidden text-sm leading-6 [field-sizing:content]')}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        {curEditors.length > 0 && (
          <p
            data-editors="true"
            className="m-0 flex min-h-8 min-w-0 items-center gap-2 rounded-2xl border-[0.5px] border-border bg-background py-1.5 pr-3.5 pl-2 opacity-50 shadow-xs transition-opacity duration-(--dur-base) group-hover/note:opacity-100 group-focus-within/note:opacity-100 group-data-active/note:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <span aria-hidden={true} className="flex shrink-0">
              {curEditors.slice(0, 3).map((ed, idx) => (
                <span
                  key={ed.name}
                  className="-mr-1.5 block size-4 rounded-full border border-background bg-cover bg-center last:mr-0"
                  style={{
                    backgroundImage: ed.avatar
                      ? /^(url|linear|radial|conic)/.test(ed.avatar)
                        ? ed.avatar
                        : `url(${ed.avatar})`
                      : SN_AVATAR_GRADIENTS[idx % SN_AVATAR_GRADIENTS.length],
                  }}
                />
              ))}
            </span>
            <span className="text-xs leading-4 text-muted-foreground">
              Edited by{' '}
              {formattedEditors.map((part) => (
                <span key={part.x}>
                  <span className="text-foreground">{part.x}</span>
                  {part.sep}
                </span>
              ))}
            </span>
          </p>
        )}
        <div className="relative ml-auto">
          <button
            ref={moreBtnRef}
            type="button"
            aria-label="Note options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? `${uid}-menu` : undefined}
            data-tip="Options"
            data-sim={simTarget === 'menu' ? 'true' : undefined}
            onClick={() => {
              stopDemo();
              if (menuOpen) {
                closeMenu();
              } else {
                setMenuOpen(true);
                requestAnimationFrame(() =>
                  menuRef.current
                    ?.querySelector<HTMLElement>('[aria-checked=true], [role^=menuitem]')
                    ?.focus()
                );
              }
            }}
            className={cn(
              'grid size-6 cursor-pointer place-items-center rounded-sm text-foreground transition-colors duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)] aria-expanded:bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)] data-sim:bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)] [&_svg]:size-3.5',
              FOCUS_RING
            )}
          >
            <Ellipsis {...STROKE_1} />
          </button>
          {menuOpen && (
            <div
              ref={menuRef}
              id={`${uid}-menu`}
              role="menu"
              aria-label="Note options"
              onKeyDown={(e) => {
                const items = Array.from(
                  menuRef.current?.querySelectorAll<HTMLElement>('[role^=menuitem]') ?? []
                );
                const idx = items.indexOf(document.activeElement as HTMLElement);
                const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  focusAt(idx + 1);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  focusAt(idx - 1);
                } else if (e.key === 'ArrowRight' && idx < SN_COLOR_KEYS.length) {
                  e.preventDefault();
                  focusAt(Math.min(idx + 1, SN_COLOR_KEYS.length - 1));
                } else if (e.key === 'ArrowLeft' && idx < SN_COLOR_KEYS.length) {
                  e.preventDefault();
                  focusAt(Math.max(idx - 1, 0));
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  focusAt(0);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  focusAt(items.length - 1);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  closeMenu();
                } else if (e.key === 'Tab') {
                  closeMenu(false);
                }
              }}
              className="absolute top-full right-0 z-30 mt-1.5 flex w-48 flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
            >
              <div role="group" aria-label="Colour" className="flex items-center justify-between px-1.5 py-1.5">
                {SN_COLOR_KEYS.map((cKey) => (
                  <button
                    key={cKey}
                    type="button"
                    role="menuitemradio"
                    aria-checked={curColor === cKey}
                    aria-label={SN_COLORS[cKey].label}
                    data-tip={SN_COLORS[cKey].label}
                    onClick={() => {
                      stopDemo();
                      setCurColor(cKey);
                      onColorChange?.(cKey);
                      announce(`${SN_COLORS[cKey].label} note.`);
                    }}
                    className={cn(
                      'grid size-6 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border shadow-xs',
                      FOCUS_RING
                    )}
                    style={{
                      background: `color-mix(in oklab, ${SN_COLORS[cKey].ink} 55%, var(--card))`,
                    }}
                  >
                    {curColor === cKey && (
                      <Check {...STROKE_1} aria-hidden={true} className="size-3.5 text-foreground" />
                    )}
                  </button>
                ))}
              </div>
              <div role="separator" className="-mx-1 my-0.5 border-t-[0.5px] border-border" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  stopDemo();
                  closeMenu();
                  void copyNote();
                }}
                className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm text-popover-foreground outline-none hover:bg-muted focus-visible:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground"
              >
                <Copy {...STROKE_1} aria-hidden={true} />
                Copy text
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  stopDemo();
                  closeMenu(false);
                  setDeleted(true);
                  onDelete?.();
                  announce('Note deleted.');
                  requestAnimationFrame(() => undoBtnRef.current?.focus({ preventScroll: true }));
                }}
                className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm text-destructive outline-none hover:bg-muted focus-visible:bg-muted [&_svg]:size-4"
              >
                <Trash {...STROKE_1} aria-hidden={true} />
                Delete note
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      {...tip.handlers}
      className={cn(
        'rui-sticky-note-1 relative w-full max-w-[367px] text-left',
        dragging
          ? 'z-20'
          : 'transition-[translate] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none',
        className
      )}
      style={{ translate: `${curPos.x}px ${curPos.y}px` }}
    >
      {deleted ? (
        <div className="flex h-12 items-center justify-between gap-3 rounded-[calc(var(--radius)-2px*var(--radius-grow))] border-[0.5px] border-dashed border-border px-4 text-sm text-muted-foreground transition-opacity duration-(--dur-base) starting:opacity-0">
          Note deleted.
          <button
            ref={undoBtnRef}
            type="button"
            onClick={() => {
              setDeleted(false);
              announce('Note restored.');
              requestAnimationFrame(() => titleInputRef.current?.focus({ preventScroll: true }));
            }}
            className={cn(
              'flex h-7 cursor-pointer items-center gap-1.5 rounded-md border-[0.5px] border-border bg-background px-2 text-sm text-foreground shadow-xs hover:bg-muted [&_svg]:size-3.5',
              FOCUS_RING
            )}
          >
            <Undo2 {...STROKE_1} aria-hidden={true} />
            Undo
          </button>
        </div>
      ) : isModern ? (
        <div className="rounded-[calc(var(--radius)+2px*var(--radius-grow))] border border-border bg-sidebar p-1 shadow-xs">
          {noteArticle}
        </div>
      ) : (
        noteArticle
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {tip.node}
    </div>
  );
}

function StickyNote1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="relative flex min-h-[460px] w-full items-start justify-center px-4 pt-16 pb-10">
      <StickyNote1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        title="Always in your hands."
        body="Claude, GPT and Gemini, with the right context and tools, are what let us get the task at hand done well."
        editors={[{ name: 'John' }, { name: 'Lisa' }, { name: 'Kate' }]}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. suggestion-card-1
// ---------------------------------------------------------------------------

export interface SuggestionCard1Item {
  id: string;
  title: string;
  description: string;
  colors?: [string, string, string, string];
  image?: string;
  action?: string;
  href?: string;
}

const DEFAULT_SC1_SUGGESTIONS: SuggestionCard1Item[] = [
  {
    id: 'quiet-deals',
    title: 'Three deals went quiet this week',
    description:
      "Vertex, Northwind and Lumen haven't replied in 9 days. I've drafted short follow-ups for each, ready to review.",
    colors: ['#fbe7f6', '#f472b6', '#fbbf24', '#93c5fd'],
    action: 'Review drafts',
  },
  {
    id: 'renewal',
    title: 'Vertex Financial renews on 14 March',
    description:
      'Usage is up 18% this quarter. A good moment to offer the compliance module before the renewal call.',
    colors: ['#e0f2fe', '#38bdf8', '#a78bfa', '#bbf7d0'],
    action: 'Open account',
  },
  {
    id: 'calendar',
    title: 'Connect your calendar',
    description:
      "I'll log meetings on each contact's timeline and prepare a brief ten minutes before every call.",
    colors: ['#fef3c7', '#fb923c', '#f472b6', '#fde68a'],
    action: 'Connect',
  },
  {
    id: 'fusion',
    title: 'Try Model Fusion for forecasts',
    description:
      'Three models answer together and agree on one forecast. Teams using it miss their number 30% less often.',
    colors: ['#ede9fe', '#8b5cf6', '#22d3ee', '#f0abfc'],
    action: 'Try it',
  },
  {
    id: 'invite',
    title: 'Invite your sales team',
    description:
      "Agents work best with everyone's pipeline in one place. Founders includes two seats; you're using one.",
    colors: ['#dcfce7', '#34d399', '#60a5fa', '#fde68a'],
    action: 'Invite',
  },
];

const SC1_NAV_BTN = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background [&_svg]:size-3.5',
  FOCUS_RING
);
const SC1_DEFAULT_COLORS: [string, string, string, string] = ['#fbe7f6', '#f472b6', '#fbbf24', '#93c5fd'];

function Sc1Blobs({ colors }: { colors: [string, string, string, string] }) {
  const [c0, c1, c2, c3] = colors;
  const blobCls = 'absolute rounded-full';
  return (
    <span className="absolute inset-0" style={{ background: c0 }}>
      <span
        className={cn(blobCls, 'rui-sc1-b1 -bottom-1/2 -left-[10%] h-[150%] w-[55%]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-sc1-b2 -top-[55%] left-[30%] h-[140%] w-[45%]')}
        style={{ background: `radial-gradient(closest-side, ${c3}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-sc1-b3 -right-[12%] -bottom-[30%] h-[140%] w-[50%]')}
        style={{ background: `radial-gradient(closest-side, ${c2}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-sc1-b1 top-[5%] right-[8%] h-[70%] w-[30%] [animation-delay:-6s]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
    </span>
  );
}

export interface SuggestionCard1Props {
  suggestions: SuggestionCard1Item[];
  label?: string;
  onAction?: (item: SuggestionCard1Item) => void;
  onDismiss?: (item: SuggestionCard1Item) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function SuggestionCard1({
  suggestions,
  label = 'Suggestions',
  onAction,
  onDismiss,
  emptyTitle = "You're all caught up",
  emptyDescription = 'New suggestions will show up here as your agents find them.',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: SuggestionCard1Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const visible = suggestions.filter((s) => !dismissedIds.includes(s.id));
  const [index, setIndex] = useState(0);
  const curIndex = Math.min(index, Math.max(visible.length - 1, 0));
  const current = visible[curIndex];
  const [dir, setDir] = useState(1);
  const [announcement, setAnnouncement] = useState('');
  const [simBtn, setSimBtn] = useState<string | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setAnnouncement(msg);
  };

  const [lastColors, setLastColors] = useState<[string, string, string, string]>(
    current?.colors ?? SC1_DEFAULT_COLORS
  );
  useEffect(() => {
    if (current?.colors) setLastColors(current.colors);
  }, [current?.colors]);

  const go = (delta: number) => {
    const next = curIndex + delta;
    if (next < 0 || next >= visible.length) return;
    setDir(delta);
    setIndex(next);
    announce(`${next + 1} of ${visible.length}: ${visible[next].title}.`);
  };

  const dismiss = () => {
    if (!current) return;
    onDismiss?.(current);
    const remaining = visible.length - 1;
    setDismissedIds((prev) => [...prev, current.id]);
    setDir(1);
    if (curIndex >= remaining) setIndex(Math.max(remaining - 1, 0));
    announce(
      remaining
        ? `Dismissed. ${Math.min(curIndex, remaining - 1) + 1} of ${remaining}: ${
            visible[curIndex + 1 < visible.length ? curIndex + 1 : curIndex - 1].title
          }.`
        : `Dismissed. ${emptyTitle}.`
    );
  };

  useEffect(() => {
    tip.refresh();
  }, [curIndex, visible.length, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const actionsRef = useRef({ go, dismiss });
  useLayoutEffect(() => {
    actionsRef.current = { go, dismiss };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || suggestions.length < 2) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const tap = async (btn: string, fn: () => void) => {
      setSimBtn(btn);
      await wait(420);
      fn();
      setSimBtn(null);
    };
    (async () => {
      try {
        await wait(1600);
        for (;;) {
          await tap('next', () => actionsRef.current.go(1));
          await wait(2000);
          await tap('next', () => actionsRef.current.go(1));
          await wait(2000);
          await tap('dismiss', () => actionsRef.current.dismiss());
          await wait(2000);
          await tap('prev', () => actionsRef.current.go(-1));
          await wait(1600);
          await tap('prev', () => actionsRef.current.go(-1));
          await wait(1400);
          setDismissedIds([]);
          setIndex(0);
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
    };
  }, [autoplay, replayNonce, suggestions.length]);

  const resetDemo = () => {
    stopDemo();
    setDismissedIds([]);
    setIndex(0);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const mediaEl = (
    <div className="relative h-[200px] w-full shrink-0 overflow-hidden rounded-lg border-[0.5px] border-background">
      <span
        key={current?.id ?? 'empty'}
        className="absolute inset-0 transition-opacity duration-(--dur-slow) ease-(--ease-out) starting:opacity-0 motion-reduce:transition-none"
      >
        {current?.image ? (
          <span
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${current.image})` }}
          />
        ) : (
          <Sc1Blobs colors={current?.colors ?? lastColors} />
        )}
        {!current && <span className="absolute inset-0 bg-background/40 backdrop-grayscale-[.6]" />}
      </span>
      <span className="absolute top-2.5 left-2.5 rounded-full bg-background px-2 py-[3px] text-[9px] leading-[11px] font-[440] tracking-wide text-muted-foreground uppercase shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)]">
        {label}
      </span>
    </div>
  );

  const copyEl = (
    <div
      key={current?.id ?? 'empty'}
      className={cn(
        'flex min-h-[96px] flex-col gap-3.5 p-1 transition-[opacity,translate] duration-(--dur-slow) ease-(--ease-out) starting:opacity-0 motion-reduce:transition-none',
        dir > 0 ? 'starting:translate-x-3' : 'starting:-translate-x-3'
      )}
    >
      <h3
        id={`${uid}-t`}
        className="m-0 text-base leading-[1.15] font-[440] text-pretty text-foreground"
      >
        {current?.title ?? emptyTitle}
      </h3>
      <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
        {current ? current.description : emptyDescription}
      </p>
    </div>
  );

  const footerEl = (
    <div className={cn('flex items-center gap-2', isModern && 'px-2 pt-1 pb-2')}>
      {visible.length > 0 ? (
        <>
          <div className="flex flex-1 items-center gap-1">
            <button
              type="button"
              aria-label="Previous suggestion"
              data-tip="Previous"
              data-sim={simBtn === 'prev' ? 'true' : undefined}
              disabled={curIndex === 0}
              onClick={() => {
                stopDemo();
                go(-1);
              }}
              className={SC1_NAV_BTN}
            >
              <ChevronLeft {...STROKE_1} />
            </button>
            <p className="m-0 min-w-6 text-center text-xs leading-5 text-muted-foreground tabular-nums">
              <span className="sr-only">Suggestion </span>
              {curIndex + 1}
              <span aria-hidden={true}>/</span>
              <span className="sr-only"> of </span>
              {visible.length}
            </p>
            <button
              type="button"
              aria-label="Next suggestion"
              data-tip="Next"
              data-sim={simBtn === 'next' ? 'true' : undefined}
              disabled={curIndex >= visible.length - 1}
              onClick={() => {
                stopDemo();
                go(1);
              }}
              className={SC1_NAV_BTN}
            >
              <ChevronRight {...STROKE_1} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Dismiss: ${current?.title}`}
              data-tip="Dismiss"
              data-sim={simBtn === 'dismiss' ? 'true' : undefined}
              onClick={() => {
                stopDemo();
                dismiss();
              }}
              className={SC1_NAV_BTN}
            >
              <X {...STROKE_1} />
            </button>
            <button
              type="button"
              aria-label={`${current?.action ?? 'Open'}: ${current?.title}`}
              data-tip={current?.action ?? 'Open'}
              onClick={() => {
                stopDemo();
                if (current) {
                  if (onAction) onAction(current);
                  else if (current.href) window.location.assign(current.href);
                }
              }}
              className={cn(
                'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm bg-primary text-primary-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] [&_svg]:size-3.5',
                FOCUS_RING
              )}
            >
              <ArrowRight {...STROKE_1} />
            </button>
          </div>
        </>
      ) : (
        <p className="m-0 flex h-6 items-center gap-2 text-xs leading-5 text-muted-foreground">
          <Check {...STROKE_1} aria-hidden={true} className="size-3.5 text-success" />
          Nothing left to review
        </p>
      )}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-label={label}
      aria-roledescription="carousel"
      data-style={style}
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stopDemo();
          go(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stopDemo();
          go(-1);
        }
      }}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-suggestion-card relative flex w-full max-w-[400px] flex-col text-left shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)] outline-none',
        isModern
          ? 'gap-1 rounded-2xl border border-border bg-sidebar p-1'
          : 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] bg-background p-2 dark:ring-[0.5px] dark:ring-border',
        className
      )}
    >
      <style>{`
        @keyframes rui-sc1-p1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(18%,-10%) scale(1.12); } }
        @keyframes rui-sc1-p2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-20%,15%) scale(.9); } }
        @keyframes rui-sc1-p3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-15%,-12%) scale(1.1); } }
        .rui-sc1-b1 { animation: rui-sc1-p1 12s ease-in-out infinite; }
        .rui-sc1-b2 { animation: rui-sc1-p2 15s ease-in-out infinite; }
        .rui-sc1-b3 { animation: rui-sc1-p3 10s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-sc1-b1, .rui-sc1-b2, .rui-sc1-b3 { animation: none; } }
      `}</style>
      <div
        role="group"
        aria-roledescription="slide"
        aria-labelledby={`${uid}-t`}
        className={cn(
          'flex flex-col gap-6',
          isModern && 'rounded-xl border border-border bg-background p-2 pb-3 shadow-xs'
        )}
      >
        {mediaEl}
        {copyEl}
      </div>
      <div className={cn(!isModern && 'px-1 pt-[18px] pb-1')}>{footerEl}</div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {tip.node}
    </section>
  );
}

function SuggestionCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <SuggestionCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} suggestions={DEFAULT_SC1_SUGGESTIONS} onAction={() => {}} variant={variant} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. suggestion-gallery
// ---------------------------------------------------------------------------

export interface SuggestionGalleryVariant {
  title: string;
  body: string;
}

export interface SuggestionGalleryItem {
  id: string;
  image?: string;
  variants: SuggestionGalleryVariant[];
  text?: SuggestionGalleryVariant;
}

export interface SuggestionGalleryModel {
  name: string;
  avatar: string;
}

const SG_IMG_MODELS =
  'data:image/webp;base64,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';
const SG_IMG_CHURN =
  'data:image/webp;base64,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';
const SG_IMG_ACME =
  'data:image/webp;base64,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';
const SG_IMG_DUPES =
  'data:image/webp;base64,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';

const DEFAULT_SG_MODELS: SuggestionGalleryModel[] = [
  { name: 'Claude', avatar: '/figma/avatar-claude.webp' },
  { name: 'GPT', avatar: '/figma/avatar-gpt.webp' },
  { name: 'Gemini', avatar: '/figma/avatar-gemini.webp' },
];

const DEFAULT_SG_ITEMS: SuggestionGalleryItem[] = [
  {
    id: 'models',
    image: SG_IMG_MODELS,
    variants: [
      {
        title: 'Always in your hands.',
        body: 'Claude, GPT, and Gemini, along with the necessary context and tools, are all essential components that enable us to effectively execute the task at hand.',
      },
      {
        title: 'Pick the right model for each task.',
        body: 'Send quick lookups to a fast model and long reasoning to a stronger one. Context and tool access carry over automatically.',
      },
    ],
  },
  {
    id: 'churn',
    image: SG_IMG_CHURN,
    variants: [
      {
        title: 'Summarize the Q3 churn thread',
        body: '14 replies across Slack and Linear since Monday. I can turn them into five bullets and assign an owner to each follow-up.',
      },
      {
        title: 'Brief the team on Q3 churn',
        body: 'Three themes keep coming up: onboarding time, SSO setup and seat pricing. Want a one-page brief ready for Thursday’s review?',
      },
    ],
  },
  {
    id: 'acme',
    image: SG_IMG_ACME,
    variants: [
      {
        title: 'Draft a reply to Acme’s renewal',
        body: 'Dana asked about pricing for 40 extra seats. A draft using the current price sheet and their 12% volume discount is ready to review.',
      },
      {
        title: 'Send Acme a shorter reply',
        body: 'Confirms the seat price, links the order form and offers a call on Friday. Three sentences, same 12% discount.',
      },
    ],
  },
  {
    id: 'dupes',
    image: SG_IMG_DUPES,
    variants: [
      {
        title: 'Merge 23 duplicate contacts',
        body: 'These HubSpot records share an email address. Merging keeps the newest activity and the original owner on each account.',
      },
      {
        title: 'Review 23 likely duplicates',
        body: 'Group them by company first, so you can check the 6 enterprise accounts by hand before anything is merged.',
      },
    ],
  },
  {
    id: 'standup',
    image: SG_IMG_MODELS,
    variants: [
      {
        title: 'Move standup to 9:30 on Tuesdays',
        body: 'Four of six attendees have a conflict at 9:00 next sprint. 9:30 is free for everyone, including Priya in Singapore.',
      },
      {
        title: 'Make Tuesday standup async',
        body: 'Post a three-question thread at 9:00 instead. Last sprint, Tuesday standups ran 11 minutes over on average.',
      },
    ],
  },
];

const SG_DEMO_STEPS: Array<[string, number]> = [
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

const SG_EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SG_EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const SG_EASE_LAYOUT = 'cubic-bezier(0.32, 0.72, 0, 1)';
const SG_SHADOW_RAISED =
  '0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)';
const SG_SHADOW_NONE = '0 0 0 0 rgb(0 0 0 / 0), 0 0 0 0 rgb(0 0 0 / 0)';

const SG_BTN_CLS =
  'rui-sg-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-(--dur-fast) ease-(--ease-out) hover:bg-muted active:scale-[.92] disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0';

function SgWords({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {text.split(' ').map((word, idx) => (
        <span key={idx}>
          <span className="rui-sg-w" style={{ '--i': idx + offset } as React.CSSProperties}>
            {word}
          </span>{' '}
        </span>
      ))}
    </>
  );
}

export interface SuggestionGalleryProps {
  items: SuggestionGalleryItem[];
  variant?: 'classic' | 'modern';
  models?: SuggestionGalleryModel[];
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  onAccept?: (item: SuggestionGalleryItem, text: SuggestionGalleryVariant) => void;
  onDismiss?: (item: SuggestionGalleryItem, text: SuggestionGalleryVariant) => void;
  onCopy?: (item: SuggestionGalleryItem, text: SuggestionGalleryVariant) => void;
  onRegenerate?: (
    item: SuggestionGalleryItem,
    text: SuggestionGalleryVariant
  ) => Promise<SuggestionGalleryVariant | void>;
  cover?: string;
  coverLabel?: string;
  className?: string;
}

export function SuggestionGallery({
  items,
  variant,
  models = [],
  autoplay = false,
  demoRef,
  onDemoChange,
  onAccept,
  onDismiss,
  onCopy,
  onRegenerate,
  cover,
  coverLabel = 'Suggestions',
  className,
}: SuggestionGalleryProps) {
  const initState = useCallback(
    () => ({
      list: items.map((it) => ({ ...it, v: 0 })),
      idx: 0,
      stats: { accepted: 0, dismissed: 0 },
      busy: false,
      last: null as {
        item: SuggestionGalleryItem & { v: number };
        at: number;
        kind: 'accept' | 'dismiss';
      } | null,
    }),
    [items]
  );

  const stateRef = useRef(initState());
  const pickText = (it: SuggestionGalleryItem & { v: number }) =>
    it.text ?? it.variants[it.v];

  const [view, setView] = useState<{
    cur: SuggestionGalleryVariant | null;
    img: string | undefined;
    idx: number;
    len: number;
    stats: { accepted: number; dismissed: number };
  }>(() => ({
    cur: items[0]?.variants[0] ?? null,
    img: items[0]?.image,
    idx: 0,
    len: items.length,
    stats: { accepted: 0, dismissed: 0 },
  }));
  const [genKey, setGenKey] = useState(0);
  const [animateText, setAnimateText] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [undoPill, setUndoPill] = useState<{ verb: string; title: string } | null>(null);
  const [tipState, setTipState] = useState({
    text: '',
    kbd: undefined as string | undefined,
    x: 0,
    y: 0,
    show: false,
    instant: false,
  });
  const [announcement, setAnnouncement] = useState('');
  const playingRef = useRef(false);
  const say = (msg: string) => {
    if (!playingRef.current) setAnnouncement(msg);
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement>(null);
  const ghostsRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);
  const [cardHeight, setCardHeight] = useState(182);
  const timersRef = useRef<{ status?: number; copy?: number; tip?: number; lastHide: number }>({
    lastHide: 0,
  });
  const activeTipElRef = useRef<HTMLElement | null>(null);

  const { idx, len, stats } = view;
  const isEmpty = len === 0;
  const totalCount = items.length;

  useEffect(() => {
    const el = frontRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCardHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const active = document.activeElement as HTMLButtonElement | null;
    if (active?.disabled && frontRef.current?.contains(active)) {
      frontRef.current.focus({ preventScroll: true });
    }
  }, [view]);

  useLayoutEffect(() => {
    const el = frontRef.current;
    const prevH = prevHeightRef.current;
    prevHeightRef.current = null;
    if (!el || prevH === null || prefersReducedMotion()) return;
    const nextH = el.getBoundingClientRect().height;
    if (Math.abs(nextH - prevH) > 0.5) {
      el.animate([{ height: `${prevH}px` }, { height: `${nextH}px` }], {
        duration: 420,
        easing: SG_EASE_LAYOUT,
      });
    }
  });

  const syncView = (stream = true, prefix = '') => {
    prevHeightRef.current = frontRef.current?.getBoundingClientRect().height ?? null;
    setAnimateText(stream);
    setGenKey((k) => k + 1);
    setThinking(false);
    setCopied(false);
    const st = stateRef.current;
    const next = {
      cur: st.list.length ? pickText(st.list[st.idx]) : null,
      img: st.list[st.idx]?.image,
      idx: st.idx,
      len: st.list.length,
      stats: { ...st.stats },
    };
    const msg = next.cur
      ? `Suggestion ${next.idx + 1} of ${next.len}: ${next.cur.title}`
      : 'All suggestions reviewed.';
    say(prefix ? `${prefix} ${msg}` : msg);
    setView((prev) => (next.len === 0 ? { ...next, img: prev.img } : next));
  };

  const lockBusy = (ms = 380) => {
    stateRef.current.busy = true;
    window.setTimeout(() => {
      stateRef.current.busy = false;
    }, ms);
  };

  const runAnim = (el: HTMLElement, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
    if (prefersReducedMotion()) {
      return el.animate(
        [{ opacity: frames[0].opacity ?? 1 }, { opacity: frames[frames.length - 1].opacity ?? 1 }],
        { duration: 160, fill: opts.fill }
      );
    }
    return el.animate(frames, opts);
  };

  const spawnGhost = (behind = false) => {
    const el = frontRef.current!;
    const clone = el.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.removeAttribute('tabindex');
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    clone.classList.add('rui-sg-static');
    clone.querySelectorAll('.sim-hover,.sim-press').forEach((n) => {
      n.classList.remove('sim-hover', 'sim-press');
    });
    Object.assign(clone.style, {
      position: 'absolute',
      top: '0',
      left: `${el.offsetLeft}px`,
      zIndex: behind ? '5' : '20',
      pointerEvents: 'none',
      height: `${el.offsetHeight}px`,
      width: `${el.offsetWidth}px`,
    });
    ghostsRef.current!.appendChild(clone);
    return clone;
  };

  const enterFront = () => {
    if (!prefersReducedMotion() && frontRef.current) {
      frontRef.current.querySelectorAll('[data-chrome]').forEach((c) => {
        c.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 280,
          delay: 90,
          easing: SG_EASE_OUT,
          fill: 'backwards',
        });
      });
    }
    if (frontRef.current) {
      runAnim(
        frontRef.current,
        [
          { transform: 'translateX(8px)', boxShadow: SG_SHADOW_NONE },
          { transform: 'none', boxShadow: SG_SHADOW_RAISED },
        ],
        { duration: 460, easing: SG_EASE_OUT }
      );
    }
  };

  const clearUndoPill = () => {
    window.clearTimeout(timersRef.current.status);
    setUndoPill(null);
  };

  const stepNav = (delta: number) => {
    const st = stateRef.current;
    if (st.busy || !st.list.length) return;
    const next = st.idx + delta;
    if (next < 0 || next >= st.list.length) return;
    lockBusy();
    if (delta > 0) {
      const ghost = spawnGhost();
      runAnim(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(-10px) scale(.99)', opacity: 0, offset: 0.55 },
          { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
        ],
        { duration: 320, easing: SG_EASE_OUT, fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.idx = next;
      syncView();
      requestAnimationFrame(enterFront);
    } else {
      const ghost = spawnGhost(true);
      Array.from(ghost.children).forEach((ch) =>
        ch.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' })
      );
      runAnim(
        ghost,
        [
          { transform: 'none', boxShadow: SG_SHADOW_RAISED },
          { transform: 'translateX(8px)', boxShadow: SG_SHADOW_NONE },
        ],
        { duration: 420, easing: SG_EASE_OUT, fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.idx = next;
      syncView();
      requestAnimationFrame(() => {
        if (frontRef.current) {
          runAnim(
            frontRef.current,
            [
              { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 440, easing: SG_EASE_OUT, delay: 60, fill: 'backwards' }
          );
        }
      });
    }
  };

  const resolveCard = (kind: 'accept' | 'dismiss') => {
    const st = stateRef.current;
    if (st.busy || !st.list.length) return;
    lockBusy(420);
    const item = st.list[st.idx];
    const text = pickText(item);
    const ghost = spawnGhost();
    if (kind === 'accept') {
      runAnim(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateY(2px) scale(.995)', opacity: 1, offset: 0.2 },
          { transform: 'translateY(-12px) scale(.98)', opacity: 0, offset: 0.7 },
          { transform: 'translateY(-18px) scale(.97)', opacity: 0 },
        ],
        { duration: 420, easing: SG_EASE_OUT, fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.stats.accepted++;
      onAccept?.(item, text);
    } else {
      ghost.style.transformOrigin = '0% 100%';
      runAnim(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(-20px) rotate(-2deg)', opacity: 0, offset: 0.65 },
          { transform: 'translateX(-30px) rotate(-3deg)', opacity: 0 },
        ],
        { duration: 340, easing: SG_EASE_OUT, fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.stats.dismissed++;
      onDismiss?.(item, text);
    }
    st.last = { item, at: st.idx, kind };
    st.list.splice(st.idx, 1);
    if (st.idx >= st.list.length) st.idx = Math.max(0, st.list.length - 1);
    const verb = kind === 'accept' ? 'Accepted' : 'Dismissed';
    syncView(true, `${verb}: ${text.title.replace(/[.!?…]+$/, '')}.`);
    requestAnimationFrame(enterFront);
    setUndoPill({ verb, title: text.title });
    window.clearTimeout(timersRef.current.status);
    timersRef.current.status = window.setTimeout(clearUndoPill, 4200);
  };

  const regenerateCard = async () => {
    const st = stateRef.current;
    if (st.busy || !st.list.length || thinking) return;
    st.busy = true;
    const item = st.list[st.idx];
    const icon = frontRef.current?.querySelector('[data-action="regenerate"] svg');
    if (icon && !prefersReducedMotion()) {
      icon.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 700,
        easing: SG_EASE_IN_OUT,
      });
    }
    setThinking(true);
    say('Regenerating suggestion…');
    const minDelay = new Promise((res) => setTimeout(res, prefersReducedMotion() ? 300 : 1100));
    const custom = onRegenerate ? await onRegenerate(item, pickText(item)) : undefined;
    await minDelay;
    st.busy = false;
    if (st.list[st.idx] !== item) {
      setThinking(false);
      return;
    }
    if (custom) {
      item.text = custom;
    } else {
      item.text = undefined;
      item.v = (item.v + 1) % item.variants.length;
    }
    syncView();
  };

  const restartCards = (animate = true) => {
    stateRef.current = initState();
    clearUndoPill();
    syncView();
    if (animate) {
      requestAnimationFrame(() => {
        if (frontRef.current) {
          runAnim(
            frontRef.current,
            [
              { transform: 'translateY(8px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 480, easing: SG_EASE_OUT }
          );
        }
      });
    }
  };

  const actionsMap: Record<string, () => void> = {
    accept: () => resolveCard('accept'),
    dismiss: () => resolveCard('dismiss'),
    copy: () => {
      const st = stateRef.current;
      if (!st.list.length) return;
      const item = st.list[st.idx];
      const text = pickText(item);
      navigator.clipboard?.writeText(`${text.title}\n\n${text.body}`).catch(() => {});
      onCopy?.(item, text);
      setCopied(true);
      window.clearTimeout(timersRef.current.copy);
      timersRef.current.copy = window.setTimeout(() => setCopied(false), 1500);
    },
    regenerate: () => {
      void regenerateCard();
    },
    prev: () => stepNav(-1),
    next: () => stepNav(1),
    restart: () => restartCards(),
  };

  const actionsRef = useRef(actionsMap);
  useLayoutEffect(() => {
    actionsRef.current = actionsMap;
  });

  const placeTip = (el: HTMLElement, show: boolean, instant: boolean, override?: string) => {
    const r = el.getBoundingClientRect();
    const rr = rootRef.current!.getBoundingClientRect();
    const s = getScale(rootRef.current);
    const label = override ?? el.dataset.tip ?? '';
    setTipState({
      text: label,
      kbd: label === 'Copied' ? undefined : el.dataset.kbd,
      x: (r.left - rr.left + r.width / 2) / s,
      y: (r.top - rr.top) / s - 8,
      show,
      instant,
    });
  };

  const showTip = (el: HTMLElement, immediate = false) => {
    window.clearTimeout(timersRef.current.tip);
    const warm = tipState.show || performance.now() - timersRef.current.lastHide < 400;
    const commit = () => {
      const switchTarget = activeTipElRef.current !== null && activeTipElRef.current !== el;
      activeTipElRef.current = el;
      placeTip(el, true, switchTarget);
    };
    if (immediate || warm) commit();
    else timersRef.current.tip = window.setTimeout(commit, 450);
  };

  const hideTip = () => {
    window.clearTimeout(timersRef.current.tip);
    if (activeTipElRef.current) timersRef.current.lastHide = performance.now();
    activeTipElRef.current = null;
    setTipState((prev) => ({ ...prev, show: false, instant: false }));
  };

  useEffect(() => {
    const el = activeTipElRef.current;
    if (el?.dataset.action === 'copy') {
      placeTip(el, true, true, copied ? 'Copied' : 'Copy');
    }
  }, [copied]);

  const handlersRef = useRef({
    showTip: (el: HTMLElement) => showTip(el, true),
    hideTip,
    restart: restartCards,
  });
  useLayoutEffect(() => {
    handlersRef.current = {
      showTip: (el: HTMLElement) => showTip(el, true),
      hideTip,
      restart: restartCards,
    };
  });

  const cursorRef = useRef<HTMLDivElement>(null);
  const runIdRef = useRef(0);
  const cursorPosRef = useRef<{ x: number; y: number } | null>(null);
  const simHoverElRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const stopDemo = useCallback(() => {
    if (runIdRef.current % 2 === 0) return;
    runIdRef.current++;
    playingRef.current = false;
    cursorRef.current?.style.setProperty('opacity', '0');
    simHoverElRef.current?.classList.remove('sim-hover', 'sim-press');
    simHoverElRef.current = null;
    cursorPosRef.current = null;
    handlersRef.current.hideTip();
    setPlaying(false);
  }, []);

  const startDemo = useCallback(async () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = (runIdRef.current =
      runIdRef.current % 2 === 0 ? runIdRef.current + 1 : runIdRef.current + 2);
    playingRef.current = true;
    setPlaying(true);

    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (runIdRef.current === id ? res() : rej('stop')), ms)
      );

    const cursor = cursorRef.current!;
    const svg = cursor.querySelector('svg')!;

    const moveTo = async (pt: { x: number; y: number }, dur = 720) => {
      if (!cursorPosRef.current) cursorPosRef.current = { x: pt.x + 140, y: pt.y + 120 };
      cursor.style.opacity = '1';
      const anim = cursor.animate(
        [
          { transform: `translate(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px)` },
          { transform: `translate(${pt.x}px, ${pt.y}px)` },
        ],
        { duration: reduced ? 1 : dur, easing: SG_EASE_IN_OUT, fill: 'forwards' }
      );
      cursorPosRef.current = pt;
      await anim.finished;
      if (runIdRef.current !== id) throw 'stop';
    };

    const getBtn = (act: string) =>
      frontRef.current!.querySelector<HTMLElement>(`[data-action="${act}"]`)!;

    const hoverBtn = async (btn: HTMLElement) => {
      const br = btn.getBoundingClientRect();
      const rr = rootRef.current!.getBoundingClientRect();
      await moveTo({ x: br.left - rr.left + 0.55 * br.width, y: br.top - rr.top + 0.6 * br.height });
      if (simHoverElRef.current && simHoverElRef.current !== btn) {
        simHoverElRef.current.classList.remove('sim-hover');
      }
      simHoverElRef.current = btn;
      btn.classList.add('sim-hover');
      handlersRef.current.showTip(btn);
      await wait(380);
    };

    const pressBtn = async (btn: HTMLElement) => {
      svg.style.transform = 'scale(.82)';
      btn.classList.add('sim-press');
      await wait(130);
      svg.style.transform = '';
      btn.classList.remove('sim-press');
    };

    try {
      let first = true;
      for (;;) {
        handlersRef.current.restart(!first);
        first = false;
        await wait(2400);
        for (const [act, delay] of SG_DEMO_STEPS) {
          const btn = getBtn(act);
          await hoverBtn(btn);
          await pressBtn(btn);
          actionsRef.current[act]();
          await wait(delay);
        }
        simHoverElRef.current?.classList.remove('sim-hover');
        simHoverElRef.current = null;
        handlersRef.current.hideTip();
        const fr = frontRef.current!.getBoundingClientRect();
        const rr = rootRef.current!.getBoundingClientRect();
        await moveTo({ x: fr.right - rr.left + 40, y: fr.bottom - rr.top + 50 }, 700);
        await wait(2600);
        const restartBtn = getBtn('restart');
        await hoverBtn(restartBtn);
        await pressBtn(restartBtn);
        restartBtn.classList.remove('sim-hover');
        simHoverElRef.current = null;
        handlersRef.current.hideTip();
        await wait(120);
      }
    } catch {
      // stopped
    }
  }, []);

  const replayDemo = useCallback(() => {
    stopDemo();
    void startDemo();
  }, [startDemo, stopDemo]);

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => void startDemo(), 300);
    return () => {
      window.clearTimeout(t);
      stopDemo();
    };
  }, [autoplay, startDemo, stopDemo]);

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      playingRef.current = true;
      restartCards(false);
      stopDemo();
      playingRef.current = false;
    },
  });

  const curText = view.cur;
  const heading = curText ? curText.title : 'You’re all caught up';
  const bodyText = curText
    ? curText.body
    : `You reviewed ${totalCount === 1 ? '1 suggestion' : `${totalCount} suggestions`}: ${stats.accepted} accepted and ${stats.dismissed} dismissed. New ones appear as your agents finish work.`;
  const stackDepth = Math.max(0, Math.min(2, len - 1));
  const resolvedStyle = useResolvedStyle(rootRef, variant);
  const isModern = resolvedStyle === 'modern';
  const bodyOffset = heading.split(' ').length;

  const renderBtn = (
    action: string,
    ariaLabel: string,
    tipText: string,
    kbd: string,
    icon: React.ReactNode,
    extraCls?: string,
    isDisabled?: boolean
  ) => (
    <button
      type="button"
      data-action={action}
      data-tip={tipText}
      data-kbd={kbd}
      aria-label={ariaLabel}
      disabled={isDisabled}
      className={cn(SG_BTN_CLS, extraCls)}
    >
      {icon}
    </button>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolvedStyle}
      className={cn('rui-sg relative flex flex-col items-center', className)}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const inBtn = (e.target as HTMLElement).closest('button');
        const map: Record<string, string> = {
          ArrowRight: 'next',
          ArrowLeft: 'prev',
          Escape: 'dismiss',
          c: 'copy',
          C: 'copy',
          r: 'regenerate',
          R: 'regenerate',
        };
        if (e.key === 'Enter' && !inBtn) map.Enter = 'accept';
        const act = map[e.key];
        if (!act) return;
        e.preventDefault();
        e.stopPropagation();
        stopDemo();
        if (!stateRef.current.list.length) {
          restartCards();
          return;
        }
        const btn = frontRef.current?.querySelector<HTMLButtonElement>(`[data-action="${act}"]`);
        if (btn?.disabled) return;
        if (btn) {
          btn.classList.add('sim-press');
          setTimeout(() => btn.classList.remove('sim-press'), 120);
        }
        actionsMap[act]();
      }}
    >
      <style>{`
        @keyframes rui-sg-word {
          0% { opacity: 0; filter: blur(4px); color: var(--rui-sg-stream-from); transform: translateY(2px); }
          45% { opacity: 1; filter: blur(0); color: var(--rui-sg-stream-from); transform: none; }
          100% { opacity: 1; filter: blur(0); color: var(--rui-sg-c); transform: none; }
        }
        @keyframes rui-sg-pop {
          0% { opacity: 0; transform: scale(0.4); }
          100% { opacity: 1; transform: none; }
        }
        .rui-sg {
          --rui-sg-peek: 8px;
          --rui-sg-stream-from: color-mix(in oklab, var(--foreground) 22%, var(--background));
          --rui-sg-stagger: 22ms;
        }
        .rui-sg[data-style="modern"] { --rui-sg-peek: 7px; }
        .rui-sg .rui-sg-w {
          display: inline-block;
          animation: rui-sg-word 0.56s cubic-bezier(0.22, 1, 0.36, 1) both;
          animation-delay: calc(var(--i) * var(--rui-sg-stagger));
        }
        .rui-sg .rui-sg-static .rui-sg-w,
        .rui-sg .rui-sg-static .rui-sg-av { animation: none; }
        .rui-sg .rui-sg-thinking .rui-sg-copy > * { opacity: 0.35; filter: blur(1.5px); }
        .rui-sg .rui-sg-pop .rui-sg-av { animation: rui-sg-pop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .rui-sg .rui-sg-pop .rui-sg-av:nth-child(2) { animation-delay: 60ms; }
        .rui-sg .rui-sg-pop .rui-sg-av:nth-child(3) { animation-delay: 0.12s; }
        .rui-sg .rui-sg-btn.sim-hover { background: var(--muted); }
        .rui-sg .rui-sg-btn.rui-sg-primary.sim-hover { background: color-mix(in oklab, var(--primary) 86%, var(--background)); }
        .rui-sg .rui-sg-btn.sim-press { transform: scale(0.92); }
      `}</style>
      <div
        ref={stackRef}
        className="relative"
        style={{ width: 'calc(min(367px, 100% - 4 * var(--rui-sg-peek)) + var(--rui-sg-peek) * 4)' }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') stopDemo();
        }}
        onPointerDown={() => stopDemo()}
      >
        {[-2, 2, -1, 1].map((slot) => (
          <div
            key={slot}
            aria-hidden={true}
            className={cn(
              'absolute top-0 border-[0.5px] border-border transition-[transform,translate,scale,rotate,opacity,background-color,border-radius] duration-(--dur-slow) ease-(--ease-layout)',
              isModern ? 'rounded-xl bg-sidebar' : 'rounded-[calc(var(--radius)+2px*var(--radius-grow))] bg-background'
            )}
            style={{
              left: 'calc(2 * var(--rui-sg-peek))',
              width: 'calc(100% - 4 * var(--rui-sg-peek))',
              height: cardHeight,
              zIndex: 4 - Math.abs(slot),
              opacity: Math.abs(slot) <= stackDepth ? 1 : 0,
              transform: `translateX(calc(${Math.abs(slot) <= stackDepth ? slot : 0} * var(--rui-sg-peek)))`,
            }}
          />
        ))}
        <div ref={ghostsRef} className="contents" />
        <article
          ref={frontRef}
          tabIndex={0}
          aria-roledescription="suggestion"
          aria-label={heading}
          onClick={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
            if (btn && !btn.disabled) {
              stopDemo();
              actionsMap[btn.dataset.action!]?.();
            }
          }}
          onPointerOver={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tip]');
            if (btn && !btn.disabled) showTip(btn);
            else hideTip();
          }}
          onPointerLeave={hideTip}
          onFocus={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tip]');
            if (btn && btn.matches(':focus-visible')) showTip(btn, true);
          }}
          onBlur={hideTip}
          className={cn(
            'relative z-10 flex flex-col overflow-clip border-[0.5px] border-border shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] outline-none',
            'transition-[padding,gap,border-radius,background-color] duration-(--dur-slow) ease-(--ease-layout)',
            'focus-visible:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_0_0_2px_var(--sidebar),0_0_0_4px_var(--focus)]',
            isModern
              ? 'gap-0.5 rounded-xl bg-sidebar p-1'
              : 'gap-5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] bg-background p-3.5',
            thinking && 'rui-sg-thinking',
            !animateText && 'rui-sg-static'
          )}
          style={{
            width: 'calc(100% - 4 * var(--rui-sg-peek))',
            marginLeft: 'calc(2 * var(--rui-sg-peek))',
          }}
        >
          <div
            data-chrome={true}
            className={cn(
              'relative h-30 shrink-0 overflow-hidden border-[0.5px] border-background p-2.5',
              isModern ? 'rounded-lg' : 'rounded-md'
            )}
            style={
              view.img ?? cover ? undefined : { backgroundImage: 'var(--ai-gradient)', opacity: 0.9 }
            }
          >
            {(view.img ?? cover) && (
              <img
                src={view.img ?? cover}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <span className="relative inline-flex max-w-full items-center rounded-full bg-background px-2 py-[3px] shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)]">
              <span className="rui-sg-label truncate text-[10px] leading-[11px] font-[440] text-muted-foreground uppercase">
                {coverLabel}
              </span>
            </span>
          </div>
          <div
            className={cn(
              'rui-sg-copy flex flex-col gap-2.5 transition-[padding,border-radius,background-color,box-shadow] duration-(--dur-slow) ease-(--ease-layout) [&>*]:transition-[opacity,filter] [&>*]:duration-(--dur-base)',
              isModern
                ? 'rounded-lg bg-background p-3.5 shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
                : 'rounded-xs p-0'
            )}
          >
            <div key={`h${genKey}`} className="flex items-start gap-3">
              <p
                className="m-0 min-w-px flex-1 text-sm leading-5 font-[440] text-pretty break-words"
                style={{ '--rui-sg-c': 'var(--foreground)', color: 'var(--foreground)' } as React.CSSProperties}
              >
                <SgWords text={heading} />
              </p>
              {!isEmpty && models.length > 0 && (
                <div
                  data-chrome={true}
                  data-tip={`Drafted with ${models
                    .map((m) => m.name)
                    .join(', ')
                    .replace(/, ([^,]*)$/, ' and $1')}`}
                  role="img"
                  aria-label={`Drafted with ${models.map((m) => m.name).join(', ')}`}
                  className={cn(
                    'group/avs -mx-0.5 -mb-0.5 mt-0 flex shrink-0 items-center justify-end p-0.5 opacity-80',
                    animateText && 'rui-sg-pop'
                  )}
                >
                  {models.map((m) => (
                    <span
                      key={m.name}
                      className="rui-sg-av -mr-1.5 size-4 rounded-full border border-background bg-cover bg-center transition-[margin] duration-(--dur-base) ease-(--ease-layout) last:mr-0 group-hover/avs:mr-0.5 group-hover/avs:last:mr-0"
                      style={{ backgroundImage: `url(${m.avatar})` }}
                    />
                  ))}
                </div>
              )}
            </div>
            <p
              key={`b${genKey}`}
              className="m-0 text-xs leading-[18px] text-pretty"
              style={
                {
                  '--rui-sg-c': 'var(--muted-foreground)',
                  color: 'var(--muted-foreground)',
                } as React.CSSProperties
              }
            >
              <SgWords text={bodyText} offset={bodyOffset + 3} />
            </p>
          </div>
          <div
            data-chrome={true}
            className={cn(
              'flex items-center gap-2 transition-[padding] duration-(--dur-slow) ease-(--ease-layout)',
              isModern ? 'px-3.5 py-3' : 'pt-1.5'
            )}
          >
            {isEmpty ? (
              <button
                type="button"
                data-action="restart"
                className={cn(SG_BTN_CLS, 'pr-[9px] pl-[7px] text-xs font-[440]')}
              >
                <RefreshCw strokeWidth={2} />
                Show again
              </button>
            ) : (
              <>
                <div className="flex min-w-px flex-1 items-center gap-2">
                  {renderBtn(
                    'accept',
                    'Accept suggestion',
                    'Accept',
                    '↵',
                    <Check strokeWidth={2} />,
                    'rui-sg-primary border-primary bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]'
                  )}
                  {renderBtn('dismiss', 'Dismiss suggestion', 'Dismiss', 'Esc', <X strokeWidth={2} />)}
                  {renderBtn(
                    'copy',
                    'Copy suggestion',
                    copied ? 'Copied' : 'Copy',
                    'C',
                    <span className="relative size-3.5">
                      <Copy
                        strokeWidth={2}
                        className={cn(
                          'absolute inset-0 transition-[opacity,transform,translate,scale,rotate] duration-(--dur-base)',
                          copied && 'scale-50 opacity-0'
                        )}
                      />
                      <Check
                        strokeWidth={2}
                        className={cn(
                          'absolute inset-0 transition-[opacity,transform,translate,scale,rotate] duration-(--dur-base)',
                          !copied && 'scale-50 opacity-0'
                        )}
                      />
                    </span>
                  )}
                  {renderBtn(
                    'regenerate',
                    'Regenerate suggestion',
                    'Regenerate',
                    'R',
                    <RefreshCw strokeWidth={2} />
                  )}
                </div>
                <div className="flex min-w-px flex-1 items-center justify-end gap-2">
                  {renderBtn(
                    'prev',
                    'Previous suggestion',
                    'Previous',
                    '←',
                    <ChevronLeft strokeWidth={2} />,
                    undefined,
                    idx <= 0
                  )}
                  {renderBtn(
                    'next',
                    'Next suggestion',
                    'Next',
                    '→',
                    <ChevronRight strokeWidth={2} />,
                    undefined,
                    idx >= len - 1
                  )}
                </div>
              </>
            )}
          </div>
        </article>
      </div>
      <div
        data-undo-pill={true}
        className="pointer-events-none absolute top-[calc(100%+18px)] left-0 flex justify-center"
        style={{
          width: 'calc(100% - 4 * var(--rui-sg-peek))',
          left: 'calc(2 * var(--rui-sg-peek))',
        }}
      >
        <div
          className={cn(
            'flex max-w-full items-center gap-2 rounded-full border-[0.5px] border-border bg-background py-1 pr-1 pl-2.5 text-xs leading-4 text-muted-foreground shadow-xs transition-[opacity,transform,translate,scale,rotate] duration-(--dur-slow) ease-(--ease-out)',
            undoPill
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : '-translate-y-1 scale-[.98] opacity-0'
          )}
          onPointerEnter={() => window.clearTimeout(timersRef.current.status)}
          onPointerLeave={() => {
            if (undoPill) timersRef.current.status = window.setTimeout(clearUndoPill, 2000);
          }}
        >
          {undoPill && (
            <span className="truncate">
              <strong className="font-[440] text-foreground">{undoPill.verb}</strong> ·{' '}
              {undoPill.title}
            </span>
          )}
          <button
            type="button"
            tabIndex={undoPill ? 0 : -1}
            onClick={() => {
              stopDemo();
              const st = stateRef.current;
              if (st.busy || !st.last) return;
              lockBusy();
              const { item, at, kind } = st.last;
              st.last = null;
              st.stats[kind === 'accept' ? 'accepted' : 'dismissed']--;
              st.list.splice(at, 0, item);
              st.idx = at;
              syncView(true, 'Undone.');
              const from =
                kind === 'accept'
                  ? 'translateY(-18px) scale(.97)'
                  : 'translateX(-30px) rotate(-3deg)';
              requestAnimationFrame(() => {
                const el = frontRef.current!;
                el.style.transformOrigin = kind === 'accept' ? '' : '0% 100%';
                runAnim(
                  el,
                  [
                    { transform: from, opacity: 0 },
                    { transform: 'none', opacity: 1 },
                  ],
                  { duration: 460, easing: SG_EASE_OUT }
                ).finished.then(() => {
                  el.style.transformOrigin = '';
                });
              });
              clearUndoPill();
            }}
            className={cn(SG_BTN_CLS, 'h-5 rounded-full px-2 text-[11px] font-[440]')}
          >
            Undo
          </button>
        </div>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-0 left-0 z-50 flex origin-bottom items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-[440] whitespace-nowrap text-background',
          tipState.instant
            ? 'transition-none'
            : 'transition-[opacity,transform,translate,scale,rotate] duration-[140ms,240ms] ease-[ease,cubic-bezier(.22,1,.36,1)]'
        )}
        style={{
          left: tipState.x,
          top: tipState.y,
          transform: `translate(-50%, calc(-100% + ${3 * Number(!tipState.show)}px)) scale(${
            tipState.show ? 1 : 0.96
          })`,
          opacity: Number(Boolean(tipState.show)),
        }}
      >
        <span>{tipState.text}</span>
        {tipState.kbd && (
          <kbd className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80">
            {tipState.kbd}
          </kbd>
        )}
      </div>
      <div
        ref={cursorRef}
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-0 z-40 size-[18px] opacity-0 drop-shadow-[0_1px_1.5px_rgb(0_0_0/.25)] transition-opacity duration-(--dur-base)"
      >
        <svg
          viewBox="0 0 18 18"
          className="block size-[18px] origin-[3px_2px] transition-transform duration-(--dur-fast)"
        >
          <path
            d="M3 2.2v12.6l3.3-3.1 2.2 4.9 2.1-.9-2.1-4.8h4.6z"
            fill="#0a0a0a"
            stroke="#fff"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function SuggestionGalleryDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <SuggestionGallery autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} items={DEFAULT_SG_ITEMS} models={DEFAULT_SG_MODELS} variant={variant} />
  );
}

// ---------------------------------------------------------------------------
// 8. workflow-connection-2
// ---------------------------------------------------------------------------

interface BoxRect {
  l: number;
  t: number;
  r: number;
  b: number;
  cx: number;
  cy: number;
}

function getBoxRect(el: HTMLElement): BoxRect {
  const tr = getComputedStyle(el)
    .translate.split(' ')
    .map((v) => parseFloat(v) || 0);
  const l = el.offsetLeft + (tr[0] ?? 0);
  const t = el.offsetTop + (tr[1] ?? 0);
  return {
    l,
    t,
    r: l + el.offsetWidth,
    b: t + el.offsetHeight,
    cx: l + el.offsetWidth / 2,
    cy: t + el.offsetHeight / 2,
  };
}

function buildConnectorPath(a: BoxRect, b: BoxRect): { d: string; x: number; y: number } | null {
  let pts: Array<[number, number]>;
  if (b.t > a.b + 20 || b.b < a.t - 20) {
    const down = b.t > a.b;
    const start: [number, number] = [a.cx, down ? a.b + 6 : a.t - 6];
    if (b.l > a.cx + 20) {
      pts = [start, [start[0], b.cy], [b.l - 8, b.cy]];
    } else if (b.r < a.cx - 20) {
      pts = [start, [start[0], b.cy], [b.r + 8, b.cy]];
    } else {
      const end: [number, number] = [b.cx, down ? b.t - 8 : b.b + 8];
      const midY = (start[1] + end[1]) / 2;
      pts =
        Math.abs(start[0] - end[0]) < 1
          ? [start, end]
          : [start, [start[0], midY], [end[0], midY], end];
    }
  } else {
    if (!(b.l > a.r + 20) && !(b.r < a.l - 20)) return null;
    const right = b.l > a.r;
    const start: [number, number] = [right ? a.r + 6 : a.l - 6, a.cy];
    const end: [number, number] = [right ? b.l - 8 : b.r + 8, b.cy];
    const midX = (start[0] + end[0]) / 2;
    pts =
      Math.abs(start[1] - end[1]) < 1
        ? [start, end]
        : [start, [midX, start[1]], [midX, end[1]], end];
  }

  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len1 = Math.hypot(x1 - x0, y1 - y0);
    const len2 = Math.hypot(x2 - x1, y2 - y1);
    const r = Math.min(12, len1 / 2, len2 / 2);
    if (r < 0.5) {
      d += ` L ${x1} ${y1}`;
      continue;
    }
    const ax = x1 - ((x1 - x0) / len1) * r;
    const ay = y1 - ((y1 - y0) / len1) * r;
    const bx = x1 + ((x2 - x1) / len2) * r;
    const by = y1 + ((y2 - y1) / len2) * r;
    d += ` L ${ax} ${ay} Q ${x1} ${y1} ${bx} ${by}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  d += ` L ${lx} ${ly}`;
  return { d, x: pts[0][0], y: pts[0][1] };
}

export interface WorkflowConnection2Props {
  trigger: { title: string; description: string };
  workflow: { title: string; description: string };
  defaultPaused?: { trigger?: boolean; workflow?: boolean };
  onPausedChange?: (kind: 'trigger' | 'workflow', paused: boolean) => void;
  onEdit?: (kind: 'trigger' | 'workflow') => void;
  canvasHeight?: number;
  defaultPosition?: { x: number; y: number };
  onMove?: (pos: { x: number; y: number }) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function WorkflowConnection2({
  trigger,
  workflow,
  defaultPaused = {},
  onPausedChange,
  onEdit,
  canvasHeight = 420,
  defaultPosition,
  onMove,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: WorkflowConnection2Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const uid = useId();

  const [pausedMap, setPausedMap] = useState({
    trigger: Boolean(defaultPaused.trigger),
    workflow: Boolean(defaultPaused.workflow),
  });
  const activeFlow = !pausedMap.trigger && !pausedMap.workflow;
  const demoActiveRef = useRef(false);

  const setPaused = (kind: 'trigger' | 'workflow', val: boolean) => {
    setPausedMap((prev) => ({ ...prev, [kind]: val }));
    onPausedChange?.(kind, val);
  };

  const canvasRef = useRef<HTMLDivElement>(null);
  const triggerBoxRef = useRef<HTMLDivElement>(null);
  const workflowBoxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(defaultPosition ?? null);
  const posRef = useRef(pos);
  const [dragging, setDragging] = useState(false);
  const [connector, setConnector] = useState<{ d: string; x: number; y: number } | null>(null);

  const clampCanvasPos = useCallback((p: { x: number; y: number }) => {
    const c = canvasRef.current;
    const w = workflowBoxRef.current;
    if (!c || !w) return p;
    return {
      x: Math.round(Math.min(Math.max(p.x, 0), Math.max(c.clientWidth - w.offsetWidth, 0))),
      y: Math.round(Math.min(Math.max(p.y, 0), Math.max(c.clientHeight - w.offsetHeight, 0))),
    };
  }, []);

  const commitPos = useCallback(
    (p: { x: number; y: number }, emit = true) => {
      const clamped = clampCanvasPos(p);
      posRef.current = clamped;
      setPos(clamped);
      if (emit) onMove?.(clamped);
    },
    [clampCanvasPos, onMove]
  );

  const homePos = useCallback(() => {
    const c = canvasRef.current;
    const t = triggerBoxRef.current;
    const w = workflowBoxRef.current;
    if (!c || !t || !w) return { x: 0, y: 0 };
    return { x: c.clientWidth - w.offsetWidth, y: t.offsetTop + t.offsetHeight + 64 };
  }, []);

  const updateConnector = useCallback(() => {
    const t = triggerBoxRef.current;
    const w = workflowBoxRef.current;
    if (t && w && posRef.current) {
      setConnector(buildConnectorPath(getBoxRect(t), getBoxRect(w)));
    }
  }, []);

  useLayoutEffect(() => {
    if (!posRef.current) commitPos(homePos(), false);
  }, [homePos, commitPos]);

  useLayoutEffect(() => {
    updateConnector();
  }, [updateConnector, style, pos]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (posRef.current) commitPos(posRef.current, false);
      updateConnector();
    });
    ro.observe(c);
    if (triggerBoxRef.current) ro.observe(triggerBoxRef.current);
    if (workflowBoxRef.current) ro.observe(workflowBoxRef.current);
    return () => ro.disconnect();
  }, [updateConnector, commitPos]);

  const dragRef = useRef<{ px: number; py: number; x: number; y: number; id: number } | null>(null);
  const endDrag = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
      if (posRef.current) onMove?.(posRef.current);
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const animRef = useRef({ setPos: commitPos, home: homePos, pause: setPaused });
  useLayoutEffect(() => {
    animRef.current = { setPos: commitPos, home: homePos, pause: setPaused };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const tweenTo = (target: { x: number; y: number }) =>
      new Promise<void>((res, rej) => {
        const start = posRef.current ?? target;
        const t0 = performance.now();
        const step = (now: number) => {
          if (!alive || !demoActiveRef.current) return rej('stop');
          const p = Math.min((now - t0) / 1100, 1);
          const ease = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          animRef.current.setPos(
            { x: start.x + (target.x - start.x) * ease, y: start.y + (target.y - start.y) * ease },
            false
          );
          if (p < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });

    (async () => {
      try {
        await wait(1600);
        for (;;) {
          const c = canvasRef.current;
          const w = workflowBoxRef.current;
          if (c && w) {
            for (const dest of [
              { x: 0, y: c.clientHeight - w.offsetHeight },
              { x: c.clientWidth - w.offsetWidth, y: 0 },
              animRef.current.home(),
            ]) {
              await tweenTo(dest);
              await wait(1400);
            }
          }
          animRef.current.pause('workflow', true);
          await wait(2200);
          animRef.current.pause('workflow', false);
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, replayNonce]);

  const resetDemo = () => {
    stopDemo();
    setPausedMap({
      trigger: Boolean(defaultPaused.trigger),
      workflow: Boolean(defaultPaused.workflow),
    });
    commitPos(defaultPosition ?? homePos(), false);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn('rui-workflow-connection-2 relative w-full max-w-[640px] text-left', className)}
      style={{ height: canvasHeight }}
    >
      <style>{`
        @keyframes rui-wfc2-flow { to { stroke-dashoffset: -16; } }
        .rui-wfc2-flow { animation: rui-wfc2-flow .9s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-wfc2-flow { animation: none; } }
      `}</style>
      <div ref={canvasRef} className="relative h-full w-full">
        {connector && (
          <svg
            aria-hidden={true}
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
          >
            <path
              d={connector.d}
              fill="none"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              strokeLinecap="round"
              className={cn(
                'transition-[stroke] duration-(--dur-base)',
                activeFlow ? 'rui-wfc2-flow stroke-muted-foreground' : 'stroke-border'
              )}
              markerEnd={`url(#${CSS.escape(uid)}-arrow)`}
            />
            <circle
              cx={connector.x}
              cy={connector.y}
              r="2.5"
              className={activeFlow ? 'fill-muted-foreground' : 'fill-border'}
            />
            <defs>
              <marker
                id={`${uid}-arrow`}
                viewBox="0 0 8 8"
                refX="4"
                refY="4"
                markerWidth="8"
                markerHeight="8"
                orient="auto"
              >
                <path
                  d="M1 1 L6 4 L1 7"
                  fill="none"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={activeFlow ? 'stroke-muted-foreground' : 'stroke-border'}
                />
              </marker>
            </defs>
          </svg>
        )}
        <div ref={triggerBoxRef} className="relative w-full max-w-[360px]">
          <SimpleWorkflowCard
            kind="trigger"
            title={trigger.title}
            description={trigger.description}
            paused={pausedMap.trigger}
            onPausedChange={(v) => {
              stopDemo();
              setPaused('trigger', v);
            }}
            onEdit={onEdit ? () => onEdit('trigger') : undefined}
            variant={style}
          />
        </div>
        <div
          ref={workflowBoxRef}
          onPointerDown={(e) => {
            const target = e.target as HTMLElement;
            if (
              !target.closest('[data-grip]') &&
              (target.closest('button, a, input, [role=menu]') || e.pointerType === 'touch')
            ) {
              return;
            }
            if (e.button === 0 && posRef.current) {
              e.preventDefault();
              stopDemo();
              e.currentTarget.setPointerCapture(e.pointerId);
              dragRef.current = {
                px: e.clientX,
                py: e.clientY,
                x: posRef.current.x,
                y: posRef.current.y,
                id: e.pointerId,
              };
              setDragging(true);
            }
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d || d.id !== e.pointerId) return;
            const s = getScale(rootRef.current);
            commitPos(
              { x: d.x + (e.clientX - d.px) / s, y: d.y + (e.clientY - d.py) / s },
              false
            );
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            'absolute top-0 left-0 z-10 w-[min(360px,100%)] cursor-grab select-none',
            dragging &&
              'cursor-grabbing [&_article]:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
            !pos && 'invisible'
          )}
          style={pos ? { translate: `${pos.x}px ${pos.y}px` } : undefined}
        >
          <SimpleWorkflowCard
            kind="workflow"
            title={workflow.title}
            description={workflow.description}
            paused={pausedMap.workflow}
            onPausedChange={(v) => {
              stopDemo();
              setPaused('workflow', v);
            }}
            onEdit={onEdit ? () => onEdit('workflow') : undefined}
            variant={style}
            headerExtra={
              <button
                type="button"
                data-grip={true}
                aria-label={`Move ${workflow.title}`}
                aria-describedby={`${uid}-grip`}
                data-tip="Drag to move"
                onKeyDown={(e) => {
                  const step = e.shiftKey ? 32 : 8;
                  const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
                  const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
                  if (!dx && !dy) return;
                  e.preventDefault();
                  stopDemo();
                  const cur = posRef.current ?? { x: 0, y: 0 };
                  commitPos({ x: cur.x + dx, y: cur.y + dy });
                }}
                className="grid h-[19px] w-4 cursor-grab touch-none place-items-center rounded-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:shadow-[0_0_0_2px_var(--focus)] focus-visible:outline-none [&_svg]:size-3.5"
              >
                <GripVertical {...STROKE_1} />
              </button>
            }
          />
        </div>
      </div>
      <span id={`${uid}-grip`} className="sr-only">
        Use the arrow keys to move the card; hold Shift to move further.
      </span>
    </div>
  );
}

function WorkflowConnection2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <WorkflowConnection2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        trigger={{
          title: 'Contract enters renewal window',
          description:
            'Three days before an unanswered quote ends, the owner gets a reminder task and #sales hears about it.',
        }}
        workflow={{
          title: 'Nudge quotes before they end',
          description:
            "How Rune writes for this workflow: short and specific. Use the customer's name and one clear ask.",
        }}
        onEdit={() => {}}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. workflow-connection
// ---------------------------------------------------------------------------

const WFC_ICON_BTN = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  FOCUS_RING
);

function WfcStatusBadge({
  label,
  dot,
  ring,
}: {
  label: string;
  dot: string;
  ring?: string;
}) {
  return (
    <span className="inline-flex h-[19px] items-center gap-1.5 rounded-full border-[0.5px] border-border bg-background pr-[9px] pl-[7px] text-[10px] leading-[11px] font-[440] text-muted-foreground shadow-xs">
      <span
        aria-hidden={true}
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          dot,
          ring && 'shadow-[0_0_0_2px_var(--rui-ring)]'
        )}
        style={ring ? ({ '--rui-ring': ring } as React.CSSProperties) : undefined}
      />
      {label}
    </span>
  );
}

export interface WorkflowConnectionProps {
  trigger: {
    title: string;
    description: string | ((val: number) => string);
    options: number[];
    unit?: string;
    defaultValue?: number;
  };
  workflow: {
    title: string;
    description: string;
    owner?: { name: string; avatar?: string };
  };
  value?: number;
  onValueChange?: (val: number) => void;
  defaultPaused?: { trigger?: boolean; workflow?: boolean };
  onPausedChange?: (kind: 'trigger' | 'workflow', paused: boolean) => void;
  onEdit?: (kind: 'trigger' | 'workflow') => void;
  canvasHeight?: number;
  defaultPosition?: { x: number; y: number };
  onMove?: (pos: { x: number; y: number }) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function WorkflowConnection({
  trigger,
  workflow,
  value,
  onValueChange,
  defaultPaused = {},
  onPausedChange,
  onEdit,
  canvasHeight = 480,
  defaultPosition,
  onMove,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: WorkflowConnectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();

  const [internalVal, setInternalVal] = useState(trigger.defaultValue ?? trigger.options[0]);
  const curVal = value ?? internalVal;
  const [pausedMap, setPausedMap] = useState({
    trigger: Boolean(defaultPaused.trigger),
    workflow: Boolean(defaultPaused.workflow),
  });
  const activeFlow = !pausedMap.trigger && !pausedMap.workflow;
  const [openMenu, setOpenMenu] = useState<'trigger' | 'workflow' | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setAnnouncement(msg);
  };
  const unit = trigger.unit ?? 'days';

  const selectOption = (v: number) => {
    if (v !== curVal) {
      setInternalVal(v);
      onValueChange?.(v);
      announce(`Within ${v} ${unit}.`);
    }
  };

  const togglePaused = (kind: 'trigger' | 'workflow') => {
    const next = !pausedMap[kind];
    setPausedMap((prev) => ({ ...prev, [kind]: next }));
    onPausedChange?.(kind, next);
    announce(`${kind === 'trigger' ? 'Trigger' : 'Workflow'} ${next ? 'paused' : 'resumed'}.`);
  };

  const canvasRef = useRef<HTMLDivElement>(null);
  const triggerBoxRef = useRef<HTMLDivElement>(null);
  const workflowBoxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(defaultPosition ?? null);
  const posRef = useRef(pos);
  const [dragging, setDragging] = useState(false);
  const [connector, setConnector] = useState<{ d: string; x: number; y: number } | null>(null);

  const clampCanvasPos = useCallback((p: { x: number; y: number }) => {
    const c = canvasRef.current;
    const w = workflowBoxRef.current;
    if (!c || !w) return p;
    return {
      x: Math.round(Math.min(Math.max(p.x, 0), Math.max(c.clientWidth - w.offsetWidth, 0))),
      y: Math.round(Math.min(Math.max(p.y, 0), Math.max(c.clientHeight - w.offsetHeight, 0))),
    };
  }, []);

  const commitPos = useCallback(
    (p: { x: number; y: number }, emit = true) => {
      const clamped = clampCanvasPos(p);
      posRef.current = clamped;
      setPos(clamped);
      if (emit) onMove?.(clamped);
    },
    [clampCanvasPos, onMove]
  );

  const homePos = useCallback(() => {
    const c = canvasRef.current;
    const t = triggerBoxRef.current;
    const w = workflowBoxRef.current;
    if (!c || !t || !w) return { x: 0, y: 0 };
    return { x: c.clientWidth - w.offsetWidth, y: t.offsetTop + t.offsetHeight + 56 };
  }, []);

  const updateConnector = useCallback(() => {
    const t = triggerBoxRef.current;
    const w = workflowBoxRef.current;
    if (t && w && posRef.current) {
      setConnector(buildConnectorPath(getBoxRect(t), getBoxRect(w)));
    }
  }, []);

  useLayoutEffect(() => {
    if (!posRef.current) commitPos(homePos(), false);
  }, [homePos, commitPos]);

  useLayoutEffect(() => {
    updateConnector();
  }, [updateConnector, curVal, isModern, pos]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (posRef.current) commitPos(posRef.current, false);
      updateConnector();
    });
    ro.observe(c);
    if (triggerBoxRef.current) ro.observe(triggerBoxRef.current);
    if (workflowBoxRef.current) ro.observe(workflowBoxRef.current);
    return () => ro.disconnect();
  }, [updateConnector, commitPos]);

  const dragRef = useRef<{ px: number; py: number; x: number; y: number; id: number } | null>(null);
  const endDrag = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
      if (posRef.current) onMove?.(posRef.current);
    }
  };

  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRefs = useRef<{
    trigger: HTMLButtonElement | null;
    workflow: HTMLButtonElement | null;
  }>({ trigger: null, workflow: null });

  const closeMenu = (refocus = true) => {
    const cur = openMenu;
    setOpenMenu(null);
    if (refocus && cur) {
      menuBtnRefs.current[cur]?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!menuRef.current?.contains(target) && !menuBtnRefs.current[openMenu]?.contains(target)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [openMenu]);

  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []
    );
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
    } else if (e.key === 'Tab') {
      closeMenu(false);
    }
  };

  useEffect(() => {
    tip.refresh();
  }, [openMenu, pausedMap, tip.refresh]);

  const optBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const animRef = useRef({
    choose: selectOption,
    togglePause: togglePaused,
    options: trigger.options,
    setPos: commitPos,
    home: homePos,
  });
  useLayoutEffect(() => {
    animRef.current = {
      choose: selectOption,
      togglePause: togglePaused,
      options: trigger.options,
      setPos: commitPos,
      home: homePos,
    };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setOpenMenu(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const tweenTo = (target: { x: number; y: number }) =>
      new Promise<void>((res, rej) => {
        const start = posRef.current ?? target;
        const t0 = performance.now();
        const step = (now: number) => {
          if (!alive || !demoActiveRef.current) return rej('stop');
          const p = Math.min((now - t0) / 1100, 1);
          const ease = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          animRef.current.setPos(
            { x: start.x + (target.x - start.x) * ease, y: start.y + (target.y - start.y) * ease },
            false
          );
          if (p < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });
    const tap = async (sim: string, fn: () => void, ms = 420) => {
      setSimTarget(sim);
      await wait(ms);
      fn();
      setSimTarget(null);
    };

    (async () => {
      try {
        await wait(2200);
        for (;;) {
          const cur = () => animRef.current;
          for (const opt of [...cur().options.slice(1), cur().options[0]]) {
            await tap(`opt:${opt}`, () => cur().choose(opt));
            await wait(1500);
          }
          const c = canvasRef.current;
          const t = triggerBoxRef.current;
          const w = workflowBoxRef.current;
          if (c && t && w) {
            const rightX = c.clientWidth - w.offsetWidth;
            for (const dest of [
              { x: 0, y: c.clientHeight - w.offsetHeight },
              { x: rightX, y: 0 },
              cur().home(),
            ]) {
              await tweenTo(dest);
              await wait(1400);
            }
          }
          await tap('menu:workflow', () => setOpenMenu('workflow'));
          await wait(900);
          setOpenMenu(null);
          cur().togglePause('workflow');
          await wait(2600);
          await tap('menu:workflow', () => setOpenMenu('workflow'));
          await wait(900);
          setOpenMenu(null);
          cur().togglePause('workflow');
          await wait(2400);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setOpenMenu(null);
    };
  }, [autoplay, replayNonce]);

  const resetDemo = () => {
    stopDemo();
    setInternalVal(trigger.defaultValue ?? trigger.options[0]);
    setPausedMap({
      trigger: Boolean(defaultPaused.trigger),
      workflow: Boolean(defaultPaused.workflow),
    });
    commitPos(defaultPosition ?? homePos(), false);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const renderStatus = (kind: 'trigger' | 'workflow') =>
    pausedMap[kind] ? (
      <WfcStatusBadge label="Paused" dot="bg-muted-foreground" />
    ) : (
      <WfcStatusBadge label="Active" dot="bg-success" />
    );

  const renderMoreMenu = (kind: 'trigger' | 'workflow', label: string) => (
    <div className="relative">
      <button
        ref={(el) => {
          menuBtnRefs.current[kind] = el;
        }}
        type="button"
        aria-label={`More for ${label}`}
        aria-haspopup="menu"
        aria-expanded={openMenu === kind}
        aria-controls={openMenu === kind ? `${uid}-menu` : undefined}
        data-tip="More"
        data-sim={simTarget === `menu:${kind}` ? 'true' : undefined}
        onClick={() => {
          stopDemo();
          if (openMenu === kind) {
            closeMenu();
          } else {
            setOpenMenu(kind);
            requestAnimationFrame(() =>
              menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
            );
          }
        }}
        className={WFC_ICON_BTN}
      >
        <Ellipsis {...STROKE_1} />
      </button>
      {openMenu === kind && (
        <div
          ref={menuRef}
          id={`${uid}-menu`}
          role="menu"
          aria-label={`${label} actions`}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-30 mt-1.5 flex w-44 flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              stopDemo();
              closeMenu();
              togglePaused(kind);
            }}
            className={SWC_MENU_ITEM}
          >
            {pausedMap[kind] ? (
              <Play {...STROKE_1} aria-hidden={true} />
            ) : (
              <Pause {...STROKE_1} aria-hidden={true} />
            )}
            {pausedMap[kind] ? 'Resume' : 'Pause'} {kind === 'trigger' ? 'trigger' : 'workflow'}
          </button>
          {onEdit && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                stopDemo();
                closeMenu();
                onEdit(kind);
              }}
              className={SWC_MENU_ITEM}
            >
              <Pencil {...STROKE_1} aria-hidden={true} />
              Edit
            </button>
          )}
        </div>
      )}
    </div>
  );

  const renderCard = (
    kind: 'trigger' | 'workflow',
    title: string,
    desc: string,
    footer: React.ReactNode
  ) => (
    <article
      aria-labelledby={`${uid}-${kind}`}
      className={cn(
        'flex flex-col transition-opacity duration-(--dur-base)',
        pausedMap[kind] && 'opacity-80',
        isModern
          ? 'gap-1 rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs'
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-3 px-4 pt-4 pb-3.5',
          isModern && 'rounded-xl border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <h3
          id={`${uid}-${kind}`}
          className="m-0 text-sm leading-[1.15] font-[440] text-pretty text-foreground"
        >
          {title}
        </h3>
        <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">{desc}</p>
      </div>
      <div
        className={cn(
          'flex min-h-10 flex-wrap items-center gap-2 p-2',
          !isModern && 'rounded-b-[inherit] border-t-[0.5px] border-border bg-sidebar'
        )}
      >
        {footer}
      </div>
    </article>
  );

  const triggerDesc =
    typeof trigger.description === 'function' ? trigger.description(curVal) : trigger.description;

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-workflow-connection relative w-full max-w-[640px] text-left', className)}
      style={{ height: canvasHeight }}
    >
      <style>{`
        @keyframes rui-wfc-flow { to { stroke-dashoffset: -16; } }
        .rui-wfc-flow { animation: rui-wfc-flow .9s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-wfc-flow { animation: none; } }
      `}</style>
      <div ref={canvasRef} className="relative h-full w-full">
        {connector && (
          <svg
            aria-hidden={true}
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
          >
            <path
              d={connector.d}
              fill="none"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              strokeLinecap="round"
              className={cn(
                'transition-[stroke] duration-(--dur-base)',
                activeFlow ? 'rui-wfc-flow stroke-muted-foreground' : 'stroke-border'
              )}
              markerEnd={`url(#${CSS.escape(uid)}-arrow)`}
            />
            <circle
              cx={connector.x}
              cy={connector.y}
              r="2.5"
              className={activeFlow ? 'fill-muted-foreground' : 'fill-border'}
            />
            <defs>
              <marker
                id={`${uid}-arrow`}
                viewBox="0 0 8 8"
                refX="4"
                refY="4"
                markerWidth="8"
                markerHeight="8"
                orient="auto"
              >
                <path
                  d="M1 1 L6 4 L1 7"
                  fill="none"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={activeFlow ? 'stroke-muted-foreground' : 'stroke-border'}
                />
              </marker>
            </defs>
          </svg>
        )}

        <div ref={triggerBoxRef} className="relative flex w-full max-w-[360px] flex-col gap-2">
          <div className="flex items-center justify-between px-2">
            <WfcStatusBadge label="TRIGGER" dot="bg-[#ea580c]" ring="#fed7aa" />
            {renderStatus('trigger')}
          </div>
          {renderCard(
            'trigger',
            trigger.title,
            triggerDesc,
            <>
              <span
                aria-hidden={true}
                className="grid size-6 shrink-0 place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs"
              >
                <Clock {...STROKE_1} className="size-3.5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-xs leading-5 text-muted-foreground">
                <span id={`${uid}-within`}>Within</span>
                <div
                  role="radiogroup"
                  aria-labelledby={`${uid}-within ${uid}-unit`}
                  onKeyDown={(e) => {
                    const idx = trigger.options.indexOf(curVal);
                    const delta =
                      e.key === 'ArrowRight' || e.key === 'ArrowDown'
                        ? 1
                        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
                        ? -1
                        : 0;
                    if (!delta) return;
                    e.preventDefault();
                    const next = (idx + delta + trigger.options.length) % trigger.options.length;
                    stopDemo();
                    selectOption(trigger.options[next]);
                    optBtnRefs.current[next]?.focus();
                  }}
                  className="flex items-center gap-1"
                >
                  {trigger.options.map((opt, idx) => {
                    const checked = opt === curVal;
                    return (
                      <button
                        key={opt}
                        ref={(el) => {
                          optBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={`${opt} ${unit}`}
                        tabIndex={checked ? 0 : -1}
                        data-sim={simTarget === `opt:${opt}` ? 'true' : undefined}
                        onClick={() => {
                          stopDemo();
                          selectOption(opt);
                        }}
                        className={cn(
                          'grid h-6 min-w-8 cursor-pointer place-items-center rounded-sm border-[0.5px] px-2 text-xs leading-5 tabular-nums transition-[background-color,border-color,color,box-shadow] duration-(--dur-fast)',
                          checked
                            ? 'border-border bg-background text-foreground shadow-xs'
                            : 'border-dashed border-border text-muted-foreground hover:border-solid hover:bg-background data-sim:bg-background',
                          FOCUS_RING
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <span id={`${uid}-unit`}>{unit}</span>
              </div>
              {renderMoreMenu('trigger', trigger.title)}
            </>
          )}
        </div>

        <div
          ref={workflowBoxRef}
          onPointerDown={(e) => {
            const target = e.target as HTMLElement;
            if (
              !target.closest('[data-grip]') &&
              (target.closest('button, a, input, [role=menu]') || e.pointerType === 'touch')
            ) {
              return;
            }
            if (e.button === 0 && posRef.current) {
              e.preventDefault();
              stopDemo();
              e.currentTarget.setPointerCapture(e.pointerId);
              dragRef.current = {
                px: e.clientX,
                py: e.clientY,
                x: posRef.current.x,
                y: posRef.current.y,
                id: e.pointerId,
              };
              setDragging(true);
            }
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d || d.id !== e.pointerId) return;
            const s = getScale(rootRef.current);
            commitPos(
              { x: d.x + (e.clientX - d.px) / s, y: d.y + (e.clientY - d.py) / s },
              false
            );
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            'absolute top-0 left-0 z-10 flex w-[min(360px,100%)] cursor-grab flex-col gap-2 select-none',
            dragging &&
              'cursor-grabbing [&_article]:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
            !pos && 'invisible'
          )}
          style={pos ? { translate: `${pos.x}px ${pos.y}px` } : undefined}
        >
          <div className="flex items-center justify-between gap-2 px-2">
            <WfcStatusBadge label="WORKFLOW" dot="bg-[#2563eb]" ring="#bfdbfe" />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-grip={true}
                aria-label={`Move ${workflow.title}`}
                aria-describedby={`${uid}-grip`}
                data-tip="Drag to move"
                onKeyDown={(e) => {
                  const step = e.shiftKey ? 32 : 8;
                  const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
                  const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
                  if (!dx && !dy) return;
                  e.preventDefault();
                  stopDemo();
                  const cur = posRef.current ?? { x: 0, y: 0 };
                  commitPos({ x: cur.x + dx, y: cur.y + dy });
                }}
                className="grid h-[19px] w-4 cursor-grab touch-none place-items-center rounded-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:shadow-[0_0_0_2px_var(--focus)] focus-visible:outline-none [&_svg]:size-3.5"
              >
                <GripVertical {...STROKE_1} />
              </button>
              {renderStatus('workflow')}
            </div>
          </div>
          {renderCard(
            'workflow',
            workflow.title,
            workflow.description,
            <>
              {workflow.owner && (
                <span
                  aria-hidden={true}
                  className="m-1 block size-4 shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
                  style={{
                    backgroundImage: workflow.owner.avatar
                      ? `url(${workflow.owner.avatar})`
                      : 'linear-gradient(160deg, #ff3ea5, #ffb347)',
                  }}
                />
              )}
              <p className="m-0 min-w-0 flex-1 text-xs leading-5 text-muted-foreground">
                {workflow.owner ? (
                  <>
                    Owned by <span className="text-foreground">{workflow.owner.name}</span>
                  </>
                ) : (
                  'No owner yet'
                )}
              </p>
              {renderMoreMenu('workflow', workflow.title)}
            </>
          )}
        </div>
      </div>
      <span id={`${uid}-grip`} className="sr-only">
        Use the arrow keys to move the card; hold Shift to move further.
      </span>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {tip.node}
    </div>
  );
}

function WorkflowConnectionDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <WorkflowConnection autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        trigger={{
          title: 'Contract enters renewal window',
          description: (d) =>
            `${d} days before a contract renews, the owner gets a reminder task and #sales hears about it.`,
          options: [30, 60, 90],
          unit: 'days',
          defaultValue: 30,
        }}
        workflow={{
          title: 'Nudge quotes before they end',
          description:
            "How Rune writes for this workflow: short and specific. Use the customer's name and one clear ask.",
          owner: { name: 'John Han' },
        }}
        onEdit={() => {}}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. workflow-trigger
// ---------------------------------------------------------------------------

export interface WorkflowTriggerProps {
  title: string;
  description: string | ((val: number) => string);
  options: number[];
  unit?: string;
  prefix?: string;
  icon?: React.ReactNode;
  kind?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (val: number) => void;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onEdit?: () => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function WorkflowTrigger({
  title,
  description,
  options,
  unit = 'days',
  prefix = 'Within',
  icon,
  kind = 'TRIGGER',
  value,
  defaultValue,
  onValueChange,
  defaultPaused = false,
  onPausedChange,
  onEdit,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: WorkflowTriggerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();

  const [internalVal, setInternalVal] = useState(defaultValue ?? options[0]);
  const curVal = value ?? internalVal;
  const [paused, setPaused] = useState(defaultPaused);
  const [menuOpen, setMenuOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setAnnouncement(msg);
  };

  const selectOption = (v: number) => {
    if (v !== curVal) {
      setInternalVal(v);
      onValueChange?.(v);
      announce(`${prefix} ${v} ${unit}.`);
    }
  };

  const togglePaused = () => {
    const next = !paused;
    setPaused(next);
    onPausedChange?.(next);
    announce(`Trigger ${next ? 'paused' : 'resumed'}.`);
  };

  const menuRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) moreBtnRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!menuRef.current?.contains(target) && !moreBtnRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [menuOpen]);

  useEffect(() => {
    tip.refresh();
  }, [menuOpen, paused, tip.refresh]);

  const optBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const actionsRef = useRef({ choose: selectOption, togglePause: togglePaused, options });
  useLayoutEffect(() => {
    actionsRef.current = { choose: selectOption, togglePause: togglePaused, options };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setMenuOpen(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const tap = async (sim: string, fn: () => void) => {
      setSimTarget(sim);
      await wait(420);
      fn();
      setSimTarget(null);
    };

    (async () => {
      try {
        await wait(1600);
        for (;;) {
          const cur = () => actionsRef.current;
          for (const opt of [...cur().options.slice(1), cur().options[0]]) {
            await tap(`opt:${opt}`, () => cur().choose(opt));
            await wait(1500);
          }
          for (let i = 0; i < 2; i++) {
            await tap('menu', () => setMenuOpen(true));
            await wait(900);
            setMenuOpen(false);
            cur().togglePause();
            await wait(2200);
          }
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setMenuOpen(false);
    };
  }, [autoplay, replayNonce]);

  const resetDemo = () => {
    stopDemo();
    setInternalVal(defaultValue ?? options[0]);
    setPaused(defaultPaused);
  };
  const replayDemo = () => {
    resetDemo();
    setReplayNonce((n) => n + 1);
  };

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const desc = typeof description === 'function' ? description(curVal) : description;

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-workflow-trigger relative flex w-full max-w-[360px] flex-col gap-2 text-left', className)}
    >
      <div className="flex items-center justify-between px-2">
        <WfcStatusBadge label={kind} dot="bg-[#ea580c]" ring="#fed7aa" />
        {paused ? (
          <WfcStatusBadge label="Paused" dot="bg-muted-foreground" />
        ) : (
          <WfcStatusBadge label="Active" dot="bg-success" />
        )}
      </div>
      <article
        aria-labelledby={`${uid}-t`}
        className={cn(
          'flex flex-col transition-opacity duration-(--dur-base)',
          paused && 'opacity-80',
          isModern
            ? 'gap-1 rounded-2xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <div
          className={cn(
            'flex flex-col gap-3 px-4 pt-4 pb-3.5',
            isModern && 'rounded-xl border-[0.5px] border-border bg-background shadow-xs'
          )}
        >
          <h3
            id={`${uid}-t`}
            className="m-0 text-sm leading-[1.15] font-[440] text-pretty text-foreground"
          >
            {title}
          </h3>
          <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">{desc}</p>
        </div>
        <div
          className={cn(
            'flex min-h-10 flex-wrap items-center gap-2 p-2',
            !isModern && 'rounded-b-[inherit] border-t-[0.5px] border-border bg-sidebar'
          )}
        >
          <span
            aria-hidden={true}
            className="grid size-6 shrink-0 place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs [&_svg]:size-3.5"
          >
            {icon ?? <Clock {...STROKE_1} />}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-xs leading-5 text-muted-foreground">
            <span id={`${uid}-pre`}>{prefix}</span>
            <div
              role="radiogroup"
              aria-labelledby={`${uid}-pre ${uid}-unit`}
              onKeyDown={(e) => {
                const idx = options.indexOf(curVal);
                const delta =
                  e.key === 'ArrowRight' || e.key === 'ArrowDown'
                    ? 1
                    : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
                    ? -1
                    : 0;
                if (!delta) return;
                e.preventDefault();
                const next = (idx + delta + options.length) % options.length;
                stopDemo();
                selectOption(options[next]);
                optBtnRefs.current[next]?.focus();
              }}
              className="flex items-center gap-1"
            >
              {options.map((opt, idx) => {
                const checked = opt === curVal;
                return (
                  <button
                    key={opt}
                    ref={(el) => {
                      optBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={`${opt} ${unit}`}
                    tabIndex={checked ? 0 : -1}
                    data-sim={simTarget === `opt:${opt}` ? 'true' : undefined}
                    onClick={() => {
                      stopDemo();
                      selectOption(opt);
                    }}
                    className={cn(
                      'grid h-6 min-w-8 cursor-pointer place-items-center rounded-sm border-[0.5px] px-2 text-xs leading-5 tabular-nums transition-[background-color,border-color,color,box-shadow] duration-(--dur-fast)',
                      checked
                        ? 'border-border bg-background text-foreground shadow-xs'
                        : 'border-dashed border-border text-muted-foreground hover:border-solid hover:bg-background data-sim:bg-background',
                      FOCUS_RING
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <span id={`${uid}-unit`}>{unit}</span>
          </div>
          <div className="relative">
            <button
              ref={moreBtnRef}
              type="button"
              aria-label={`More for ${title}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? `${uid}-menu` : undefined}
              data-tip="More"
              data-sim={simTarget === 'menu' ? 'true' : undefined}
              onClick={() => {
                stopDemo();
                if (menuOpen) {
                  closeMenu();
                } else {
                  setMenuOpen(true);
                  requestAnimationFrame(() =>
                    menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
                  );
                }
              }}
              className={WFC_ICON_BTN}
            >
              <Ellipsis {...STROKE_1} />
            </button>
            {menuOpen && (
              <div
                ref={menuRef}
                id={`${uid}-menu`}
                role="menu"
                aria-label={`${title} actions`}
                onKeyDown={(e) => {
                  const items = Array.from(
                    menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []
                  );
                  const idx = items.indexOf(document.activeElement as HTMLElement);
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    items[(idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeMenu();
                  } else if (e.key === 'Tab') {
                    closeMenu(false);
                  }
                }}
                className="absolute top-full right-0 z-30 mt-1.5 flex w-44 flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    stopDemo();
                    closeMenu();
                    togglePaused();
                  }}
                  className={SWC_MENU_ITEM}
                >
                  {paused ? (
                    <Play {...STROKE_1} aria-hidden={true} />
                  ) : (
                    <Pause {...STROKE_1} aria-hidden={true} />
                  )}
                  {paused ? 'Resume trigger' : 'Pause trigger'}
                </button>
                {onEdit && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      stopDemo();
                      closeMenu();
                      onEdit();
                    }}
                    className={SWC_MENU_ITEM}
                  >
                    <Pencil {...STROKE_1} aria-hidden={true} />
                    Edit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {tip.node}
    </div>
  );
}

function WorkflowTriggerDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full justify-center px-4 pt-10 pb-24">
      <WorkflowTrigger autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        title="Contract enters renewal window"
        description={(d) =>
          `${d} days before a contract renews, the owner gets a reminder task and #sales hears about it.`
        }
        options={[30, 60, 90]}
        defaultValue={30}
        onEdit={() => {}}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 11. workspace-switcher-1
// ---------------------------------------------------------------------------

export interface WorkspaceItem {
  id: string;
  name: string;
  avatar?: string;
}

export interface WorkspaceAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
}

const DEFAULT_WORKSPACES: WorkspaceItem[] = [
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

const DEFAULT_WS_ACTIONS: WorkspaceAction[] = [
  { id: 'new', label: 'New Workspace', icon: <CirclePlus {...STROKE_1} /> },
  { id: 'settings', label: 'Quick Settings', icon: <Settings {...STROKE_1} /> },
  { id: 'sign-out', label: 'Sign Out', icon: <LogOut {...STROKE_1} /> },
];

const WS_GRADIENTS = [
  'radial-gradient(at 20% 20%, #a78bfa, transparent 60%), radial-gradient(at 80% 80%, #f472b6, transparent 60%), #c4b5fd',
  'radial-gradient(at 20% 80%, #fbbf24, transparent 60%), radial-gradient(at 80% 20%, #34d399, transparent 60%), #fde68a',
  'radial-gradient(at 30% 30%, #60a5fa, transparent 60%), radial-gradient(at 80% 70%, #e879f9, transparent 60%), #bfdbfe',
];

function WorkspaceAvatar({
  workspace,
  className,
}: {
  workspace: WorkspaceItem;
  className?: string;
}) {
  const hash = [...workspace.name].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      aria-hidden={true}
      className={cn(
        'block size-4 shrink-0 rounded-xs bg-cover bg-center shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)]',
        className
      )}
      style={{
        background: workspace.avatar
          ? `url(${workspace.avatar}) center / cover`
          : WS_GRADIENTS[hash % WS_GRADIENTS.length],
      }}
    />
  );
}

const WS_ROW_CLS =
  'group/row flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm leading-5 text-foreground no-underline outline-none transition-colors duration-(--dur-fast) data-active:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]';
const WS_GROUP_HEADER_CLS =
  'm-0 px-2 pt-2 pb-1.5 text-xs leading-4 font-[440] text-muted-foreground first:pt-1.5';

export interface WorkspaceSwitcher1Props {
  workspaces: WorkspaceItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (ws: WorkspaceItem) => void;
  actions?: WorkspaceAction[];
  onAction?: (action: WorkspaceAction) => void;
  title?: string;
  onCollapse?: () => void;
  variant?: 'classic' | 'modern';
  size?: 'default' | 'compact';
  defaultOpen?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function WorkspaceSwitcher1({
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
}: WorkspaceSwitcher1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tip = useTip(rootRef);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const isCompact = size === 'compact';

  const [internalVal, setInternalVal] = useState(defaultValue ?? workspaces[0]?.id);
  const curId = value ?? internalVal;
  const curWs = workspaces.find((w) => w.id === curId) ?? workspaces[0];
  const [announcement, setAnnouncement] = useState('');
  const demoActiveRef = useRef(false);

  const [open, setOpen] = useState(defaultOpen);
  const [mounted, setMounted] = useState(defaultOpen);
  const closeTimerRef = useRef(0);

  const setMenuOpen = useCallback((next: boolean) => {
    setOpen(next);
    window.clearTimeout(closeTimerRef.current);
    if (next) setMounted(true);
    else closeTimerRef.current = window.setTimeout(() => setMounted(false), 160);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), []);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listBodyRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workspaces.filter((w) => !q || w.name.toLowerCase().includes(q));
  }, [workspaces, query]);

  const combined: Array<
    { kind: 'ws'; w: WorkspaceItem } | { kind: 'action'; a: WorkspaceAction }
  > = [
    ...filtered.map((w) => ({ kind: 'ws' as const, w })),
    ...actions.map((a) => ({ kind: 'action' as const, a })),
  ];
  const safeIdx = Math.min(activeIndex, Math.max(combined.length - 1, 0));

  useEffect(() => {
    const el = listBodyRef.current?.querySelector<HTMLElement>(`[data-index="${safeIdx}"]`);
    const body = listBodyRef.current;
    if (!el || !body || body.scrollHeight <= body.clientHeight) return;
    const er = el.getBoundingClientRect();
    const br = body.getBoundingClientRect();
    const s = getScale(body);
    if (er.top < br.top) body.scrollTop -= (br.top - er.top) / s;
    else if (er.bottom > br.bottom) body.scrollTop += (er.bottom - br.bottom) / s;
  }, [safeIdx]);

  const optId = (i: number) => `${uid}-o${i}`;

  const closeMenu = (refocus: boolean) => {
    setMenuOpen(false);
    if (refocus) triggerRef.current?.focus({ preventScroll: true });
  };

  const openMenu = (target: 'current' | 'last' = 'current') => {
    setQuery('');
    setActiveIndex(
      target === 'last'
        ? workspaces.length + actions.length - 1
        : Math.max(
            workspaces.findIndex((w) => w.id === curId),
            0
          )
    );
    setMenuOpen(true);
    if (!demoActiveRef.current) {
      requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, setMenuOpen]);

  const chooseWorkspace = (ws: WorkspaceItem, refocus = true) => {
    const changed = ws.id !== curId;
    if (changed) {
      setInternalVal(ws.id);
      onChange?.(ws);
    }
    closeMenu(refocus);
    const msg = changed ? `Switched to ${ws.name}.` : `${ws.name} is already open.`;
    if (!demoActiveRef.current) setAnnouncement(msg);
  };

  const activateIndex = (i: number) => {
    const item = combined[i];
    if (!item) return;
    if (item.kind === 'ws') {
      chooseWorkspace(item.w);
    } else {
      const a = item.a;
      closeMenu(!a.href);
      onAction?.(a);
      if (a.href) window.location.assign(a.href);
    }
  };

  const [playing, setPlaying] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const actionsRef = useRef({
    openMenu,
    setActive: setActiveIndex,
    choose: chooseWorkspace,
    workspaces,
  });
  useLayoutEffect(() => {
    actionsRef.current = {
      openMenu,
      setActive: setActiveIndex,
      choose: chooseWorkspace,
      workspaces,
    };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
    }
  };
  const replayDemo = () => {
    stopDemo();
    setInternalVal(defaultValue ?? workspaces[0]?.id);
    setReplayNonce((n) => n + 1);
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || workspaces.length < 2) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const cur = () => actionsRef.current;

    (async () => {
      try {
        await wait(1000);
        for (;;) {
          for (const targetIdx of [1, 0]) {
            cur().openMenu();
            await wait(700);
            const startIdx = targetIdx === 1 ? 0 : 1;
            for (
              let j = startIdx;
              targetIdx === 1 ? j <= 2 : j >= 0;
              j += targetIdx === 1 ? 1 : -1
            ) {
              cur().setActive(j);
              await wait(380);
            }
            cur().setActive(targetIdx);
            await wait(500);
            cur().choose(cur().workspaces[targetIdx], false);
            await wait(2400);
          }
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, replayNonce, workspaces.length]);

  useDemoControl({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      setMenuOpen(defaultOpen);
      setInternalVal(defaultValue ?? workspaces[0]?.id);
    },
  });

  if (!curWs) return null;

  const renderRow = (i: number, content: React.ReactNode) => (
    <div
      key={optId(i)}
      id={optId(i)}
      role="option"
      aria-selected={i === safeIdx}
      data-index={i}
      data-active={i === safeIdx ? 'true' : undefined}
      onPointerMove={() => setActiveIndex(i)}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        stopDemo();
        activateIndex(i);
      }}
      className={cn(WS_ROW_CLS, 'h-8')}
    >
      {content}
    </div>
  );

  return (
    <div
      ref={rootRef}
      {...tip.handlers}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn('rui-ws relative flex min-w-0 items-center gap-1', !isCompact && 'w-full', className)}
    >
      {tip.node}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={mounted ? `${uid}-m` : undefined}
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
          FOCUS_RING
        )}
      >
        <WorkspaceAvatar workspace={curWs} />
        <span data-name={true} className="min-w-0 flex-1 truncate">
          {curWs.name}
        </span>
        <ChevronsUpDown {...STROKE_1} aria-hidden={true} className="size-3 shrink-0 text-muted-foreground" />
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
            FOCUS_RING
          )}
        >
          <PanelLeftClose {...STROKE_1} />
        </button>
      )}
      {mounted && (
        <div
          id={`${uid}-m`}
          inert={!open || undefined}
          className="absolute top-[calc(100%+8px)] left-0 z-40 w-full min-w-60"
        >
          <div
            data-style={style}
            data-closing={!open ? 'true' : undefined}
            role="dialog"
            aria-label="Switch workspace"
            className={cn(
              'flex max-h-[400px] w-full max-w-full origin-top-left flex-col text-sm leading-5',
              'shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
              'transition-[opacity,translate,scale] duration-(--dur-base) ease-(--ease-out) starting:-translate-y-1 starting:scale-[.98] starting:opacity-0',
              'data-closing:pointer-events-none data-closing:-translate-y-1 data-closing:scale-[.98] data-closing:opacity-0 data-closing:duration-(--dur-fast) motion-reduce:transition-none',
              isModern
                ? 'gap-1 rounded-xl border border-border bg-sidebar p-1'
                : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-background'
            )}
          >
            <div
              className={cn(
                'shrink-0',
                isModern ? 'px-2.5 py-1.5' : 'border-b-[0.5px] border-border px-3 py-2.5'
              )}
            >
              <div className="flex h-6 items-center gap-2">
                <span
                  aria-hidden={true}
                  className="grid shrink-0 place-items-center text-muted-foreground [&_svg]:size-4"
                >
                  <Search {...STROKE_1} />
                </span>
                <input
                  ref={searchRef}
                  data-focus-caret={true}
                  autoComplete="off"
                  spellCheck={false}
                  role="combobox"
                  aria-expanded={true}
                  aria-controls={`${uid}-l`}
                  aria-autocomplete="list"
                  aria-activedescendant={combined.length ? optId(safeIdx) : undefined}
                  aria-label="Search workspaces"
                  placeholder="Search workspaces…"
                  value={query}
                  onChange={(e) => {
                    stopDemo();
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={(e) => {
                    stopDemo();
                    const total = combined.length;
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      if (total) {
                        setActiveIndex((safeIdx + (e.key === 'ArrowDown' ? 1 : -1) + total) % total);
                      }
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      activateIndex(safeIdx);
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      e.stopPropagation();
                      closeMenu(true);
                    } else if (e.key === 'Tab') {
                      setMenuOpen(false);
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
                isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
              )}
            >
              <div id={`${uid}-l`} role="listbox" aria-label="Workspaces and actions">
                <div role="group" aria-labelledby={`${uid}-t`} className="flex flex-col gap-0.5">
                  <p id={`${uid}-t`} className={WS_GROUP_HEADER_CLS}>
                    {title}
                  </p>
                  {filtered.map((ws, idx) => {
                    const selected = ws.id === curWs.id;
                    return renderRow(
                      idx,
                      <>
                        <WorkspaceAvatar workspace={ws} />
                        <span className="min-w-0 flex-1 truncate">{ws.name}</span>
                        {selected && (
                          <Check {...STROKE_1} aria-hidden={true} className="size-4 shrink-0" />
                        )}
                        {selected && <span className="sr-only"> (current)</span>}
                      </>
                    );
                  })}
                  {filtered.length === 0 && (
                    <p className="m-0 px-2 py-3 text-sm text-muted-foreground">
                      No workspace called “{query}”.
                    </p>
                  )}
                </div>
                {actions.length > 0 && (
                  <div
                    role="group"
                    aria-label="Workspace actions"
                    className="-mx-1 mt-1 flex flex-col gap-0.5 border-t-[0.5px] border-border px-1 pt-1"
                  >
                    {actions.map((act, idx) =>
                      renderRow(
                        filtered.length + idx,
                        <>
                          <span
                            aria-hidden={true}
                            className="grid size-4 shrink-0 place-items-center text-muted-foreground group-data-active/row:text-foreground [&_svg]:size-4"
                          >
                            {act.icon}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{act.label}</span>
                        </>
                      )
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

function WorkspaceSwitcher1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex h-[480px] w-full items-start justify-center pt-10">
      <div className="w-60">
        <WorkspaceSwitcher1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
          workspaces={DEFAULT_WORKSPACES}
          actions={DEFAULT_WS_ACTIONS}
          variant={variant}
          defaultOpen={true}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Demo wrapper for simple-workflow-card
// ---------------------------------------------------------------------------

function SimpleWorkflowCardDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4 pt-10 pb-24">
      <SimpleWorkflowCard autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        kind="workflow"
        title="Nudge quotes before they end"
        description="How Rune writes for this workflow: short and specific. Use the customer's name and one clear ask."
        onEdit={() => {}}
        variant={variant}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// BATCH_8 export
// ---------------------------------------------------------------------------

export const BATCH_8: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'simple-workflow-card': SimpleWorkflowCardDemo,
  'skills-menu-1': SkillsMenu1Demo,
  'sorting-dropdown': SortingDropdownDemo,
  'steel-button': SteelButtonDemo,
  'sticky-note-1': StickyNote1Demo,
  'suggestion-card-1': SuggestionCard1Demo,
  'suggestion-gallery': SuggestionGalleryDemo,
  'workflow-connection-2': WorkflowConnection2Demo,
  'workflow-connection': WorkflowConnectionDemo,
  'workflow-trigger': WorkflowTriggerDemo,
  'workspace-switcher-1': WorkspaceSwitcher1Demo,
};
