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
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  AtSign,
  AudioWaveform,
  Bot,
  CalendarDays,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  Code,
  Copy,
  CreditCard,
  Earth,
  FileCode2,
  MapPin,
  MessageSquareDashed,
  MessagesSquare,
  Mic,
  Monitor,
  Moon,
  PencilLine,
  Plus,
  RotateCcw,
  SendHorizontal,
  Sheet,
  Sparkles,
  Square,
  Sun,
  Undo2,
  WrapText,
  X,
} from 'lucide-react';
import {
  AddMenu,
  ComposerAction,
  ComposerActionGroup,
  ComposerMention,
  ComposerSkill,
  DEFAULT_ACTIONS,
  DEFAULT_MENTIONS,
  DEFAULT_SKILLS,
  DemoHandle,
  MentionMenu,
  SkillBadge,
  SkillsMenu,
  prefersReducedMotion,
  useResolvedStyle,
} from '../composer-menus-1';

// ============================================================================
// Shared Helpers
// ============================================================================

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function getZoom(el: HTMLElement | null): number {
  if (!el || !el.offsetWidth) return 1;
  const r = el.getBoundingClientRect().width / el.offsetWidth;
  return Number.isFinite(r) && r > 0 ? r : 1;
}

function useDemoController(
  {
    demoRef,
    onDemoChange,
  }: {
    demoRef?: React.Ref<DemoHandle>;
    onDemoChange?: (playing: boolean) => void;
  },
  playing: boolean,
  actions: DemoHandle
) {
  const actionsRef = useRef(actions);
  useLayoutEffect(() => {
    actionsRef.current = actions;
  });

  useImperativeHandle(demoRef, () => ({
    play: () => actionsRef.current.play(),
    pause: () => actionsRef.current.pause(),
    replay: () => actionsRef.current.replay(),
    reset: () => actionsRef.current.reset?.(),
  }));

  useEffect(() => {
    onDemoChange?.(playing);
  }, [playing, onDemoChange]);
}

function useTooltip(containerRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const timerRef = useRef<number>(0);
  const activeElRef = useRef<HTMLElement | null>(null);

  const place = useCallback(
    (el: HTMLElement) => {
      const container = containerRef.current;
      const text = el.getAttribute('data-tip');
      if (!container || !text) return;
      const er = el.getBoundingClientRect();
      const cr = container.getBoundingClientRect();
      const z = getZoom(container);
      activeElRef.current = el;
      setTip({
        text,
        x: (er.left - cr.left + er.width / 2) / z,
        y: (er.top - cr.top) / z - 8,
      });
    },
    [containerRef]
  );

  const showFromEl = useCallback(
    (el: HTMLElement | null, immediate = false) => {
      if (!el || !el.getAttribute('data-tip')) return;
      window.clearTimeout(timerRef.current);
      if (immediate || tip) {
        place(el);
      } else {
        timerRef.current = window.setTimeout(() => place(el), 450);
      }
    },
    [place, tip]
  );

  const hide = useCallback(() => {
    window.clearTimeout(timerRef.current);
    activeElRef.current = null;
    setTip(null);
  }, []);

  const refresh = useCallback(() => {
    const el = activeElRef.current;
    if (el && el.isConnected && el.getAttribute('data-tip')) {
      place(el);
    }
  }, [place]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handlers = {
    onPointerOver: (e: React.PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (btn) showFromEl(btn);
    },
    onPointerOut: (e: React.PointerEvent) => {
      const related = (e.relatedTarget as HTMLElement | null)?.closest?.('[data-tip]');
      if (!related) hide();
    },
    onFocus: (e: React.FocusEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (btn && btn.matches(':focus-visible')) showFromEl(btn, true);
    },
    onBlur: () => hide(),
  };

  const node = tip ? (
    <div
      role="tooltip"
      aria-hidden="true"
      className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background shadow-sm transition-opacity duration-150 ease-out"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.text}
    </div>
  ) : null;

  return { handlers, node, hide, refresh };
}

function LocalMenuSurface({
  variant,
  header,
  footer,
  children,
  closing,
  className = '',
  surfaceRef,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  variant: 'classic' | 'modern';
  header?: React.ReactNode;
  footer?: React.ReactNode;
  closing?: boolean;
  surfaceRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const isModern = variant === 'modern';
  return (
    <div
      ref={surfaceRef}
      data-style={variant}
      data-closing={closing || undefined}
      className={cn(
        'flex max-h-[400px] w-[320px] max-w-full origin-top-left flex-col text-sm leading-5',
        'shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
        'transition-[opacity,translate,scale] duration-(--dur-base) ease-(--ease-out) starting:-translate-y-1 starting:scale-[.98] starting:opacity-0',
        'data-closing:pointer-events-none data-closing:-translate-y-1 data-closing:scale-[.98] data-closing:opacity-0 data-closing:duration-(--dur-fast) motion-reduce:transition-none',
        isModern
          ? 'gap-1 rounded-xl border border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-background',
        className
      )}
      {...rest}
    >
      {header && (
        <div
          className={cn(
            'shrink-0',
            isModern ? 'px-2.5 py-1.5' : 'border-b-[0.5px] border-border px-3 py-2.5'
          )}
        >
          {header}
        </div>
      )}
      <div
        className={cn(
          'min-h-0 flex-1 overflow-y-auto p-1 outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]',
          isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        {children}
      </div>
      {footer && (
        <div
          className={cn(
            'flex shrink-0 items-center justify-between gap-2',
            isModern ? 'px-2.5 py-1' : 'border-t-[0.5px] border-border px-3 py-1.5'
          )}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

const ICON_1PX = { strokeWidth: 1, absoluteStrokeWidth: true } as const;
const FOCUS_RING =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

// ============================================================================
// 1. add-menu-1 (reuses AddMenu + DEFAULT_ACTIONS from ../composer-menus-1)
// ============================================================================

function AddMenu1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center py-8">
      <AddMenu groups={DEFAULT_ACTIONS} variant={variant || 'classic'} />
    </div>
  );
}

// ============================================================================
// 2. ai-assistant-card-1
// ============================================================================

export interface AssistantStatus {
  label: string;
  tone?: 'success' | 'warning' | 'danger';
}

export interface AssistantItem {
  id: string;
  name: string;
  colors?: [string, string];
  status?: AssistantStatus;
  description?: string;
  href?: string;
}

const ASSISTANT_CARD_RADIUS = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const ASSISTANT_TONE_DOT: Record<NonNullable<AssistantStatus['tone']>, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
};
const ASSISTANT_ICON_BTN =
  'grid size-5 shrink-0 cursor-pointer place-items-center rounded-control text-muted-foreground no-underline transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted data-sim:text-foreground outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5';

function AssistantOrbitMark({ colors }: { colors?: [string, string] }) {
  const id = useId();
  const [c1, c2] = colors ?? ['#8b5cf6', '#ec4899'];
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <circle
        cx="10"
        cy="10"
        r="7.5"
        fill="none"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.6"
        strokeDasharray="2.6 2.3"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="4.4" fill={`url(#${id}-g)`} />
    </svg>
  );
}

function AssistantStatusPill({ status }: { status: AssistantStatus }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 text-[10px] leading-[11px] text-muted-foreground shadow-xs',
        status.tone ? 'pl-1.5' : 'pl-2'
      )}
    >
      {status.tone && (
        <span
          aria-hidden="true"
          className={cn('size-1.5 shrink-0 rounded-full', ASSISTANT_TONE_DOT[status.tone])}
        />
      )}
      {status.label}
    </span>
  );
}

export function AiAssistantCard({
  assistant,
  variant,
  lines = 2,
  onChat,
  onOpen,
  simButton,
  className,
}: {
  assistant: AssistantItem;
  variant?: 'classic' | 'modern';
  lines?: number;
  onChat?: (assistant: AssistantItem) => void;
  onOpen?: (assistant: AssistantItem) => void;
  simButton?: 'chat' | 'open';
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const isModern = resolved === 'modern';
  const id = useId();
  const tip = useTooltip(ref);
  const openLabel = `Open ${assistant.name}`;

  const header = (
    <div className="flex items-center gap-2.5">
      <AssistantOrbitMark colors={assistant.colors} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h3 id={`${id}-n`} className="m-0 min-w-0 text-sm leading-5 font-[440] text-foreground">
          {assistant.name}
        </h3>
        {assistant.status && <AssistantStatusPill status={assistant.status} />}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onChat && (
          <button
            type="button"
            aria-label={`Chat with ${assistant.name}`}
            data-tip="Chat"
            data-sim={simButton === 'chat' || undefined}
            onClick={() => onChat(assistant)}
            className={ASSISTANT_ICON_BTN}
          >
            <MessageSquareDashed {...ICON_1PX} aria-hidden="true" />
          </button>
        )}
        {assistant.href ? (
          <a
            href={assistant.href}
            aria-label={openLabel}
            data-tip="Open"
            data-sim={simButton === 'open' || undefined}
            onClick={() => onOpen?.(assistant)}
            className={ASSISTANT_ICON_BTN}
          >
            <ArrowRight {...ICON_1PX} aria-hidden="true" />
          </a>
        ) : (
          onOpen && (
            <button
              type="button"
              aria-label={openLabel}
              data-tip="Open"
              data-sim={simButton === 'open' || undefined}
              onClick={() => onOpen(assistant)}
              className={ASSISTANT_ICON_BTN}
            >
              <ArrowRight {...ICON_1PX} aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </div>
  );

  const desc = assistant.description ? (
    <p
      data-assistant-desc="true"
      className="m-0 overflow-hidden text-xs leading-5 text-muted-foreground"
      style={{
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: lines,
      }}
    >
      {assistant.description}
    </p>
  ) : null;

  return (
    <article
      ref={ref}
      aria-labelledby={`${id}-n`}
      data-style={resolved}
      {...tip.handlers}
      className={cn(
        'rui-assistant-card relative flex w-full flex-col text-left shadow-xs',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('gap-3 border-[0.5px] border-border bg-card p-3.5', ASSISTANT_CARD_RADIUS),
        className
      )}
    >
      {isModern ? (
        <>
          <div className="px-2.5 pt-2.5 pb-2">{header}</div>
          {desc && (
            <div
              className={cn(
                'flex border-[0.5px] border-border bg-background px-3.5 py-3 shadow-xs',
                ASSISTANT_CARD_RADIUS
              )}
            >
              {desc}
            </div>
          )}
        </>
      ) : (
        <>
          {header}
          {desc}
        </>
      )}
      {tip.node}
    </article>
  );
}

export function AiAssistantCards({
  assistants,
  label,
  variant,
  lines,
  onChat,
  onOpen,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  assistants: AssistantItem[];
  label?: string;
  variant?: 'classic' | 'modern';
  lines?: number;
  onChat?: (assistant: AssistantItem) => void;
  onOpen?: (assistant: AssistantItem) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const [sim, setSim] = useState<{ i: number; b: 'chat' | 'open' } | null>(null);
  const activeRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const lenRef = useRef(assistants.length);

  useLayoutEffect(() => {
    lenRef.current = assistants.length;
  });

  const stop = useCallback(() => {
    if (activeRef.current) {
      activeRef.current = false;
      setPlaying(false);
      setSim(null);
    }
  }, []);

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || assistants.length < 1) return;
    activeRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && activeRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1000);
        for (;;) {
          for (let i = 0; i < lenRef.current; i++) {
            setSim({ i, b: 'chat' });
            await wait(900);
            setSim({ i, b: 'open' });
            await wait(900);
          }
          setSim(null);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      activeRef.current = false;
      setPlaying(false);
      setSim(null);
    };
  }, [autoplay, runId, assistants.length]);

  const replay = () => {
    stop();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  return (
    <ul
      ref={ref}
      aria-label={label}
      data-style={resolved}
      onPointerDown={stop}
      onFocus={stop}
      className={cn(
        'rui-assistant-cards m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-3 p-0',
        className
      )}
    >
      {assistants.map((a, idx) => (
        <li key={a.id} className="flex">
          <AiAssistantCard
            assistant={a}
            variant={resolved}
            lines={lines}
            onChat={onChat}
            onOpen={onOpen}
            simButton={sim?.i === idx ? sim.b : undefined}
          />
        </li>
      ))}
    </ul>
  );
}

const DEFAULT_ASSISTANTS: AssistantItem[] = [
  {
    id: 'ledger',
    name: 'Ledger',
    colors: ['#f59e0b', '#ec4899'],
    status: { label: 'Active', tone: 'success' },
    description:
      'Your finance assistant: it reconciles payments overnight, flags unusual spend before it adds up, and drafts the monthly close for you to review and approve.',
    href: '#ledger',
  },
  {
    id: 'scout',
    name: 'Scout',
    colors: ['#8b5cf6', '#d946ef'],
    status: { label: 'Queued', tone: 'warning' },
    description:
      "A research assistant for your sales team: it reads a prospect's site, news and filings, then writes a one-page brief with talking points before every call.",
    href: '#scout',
  },
  {
    id: 'echo',
    name: 'Echo',
    colors: ['#06b6d4', '#3b82f6'],
    status: { label: 'Offline', tone: 'danger' },
    description:
      "Answers customers in your help centre with sources from your docs, and hands the conversation to a person, with a summary, whenever it isn't sure.",
    href: '#echo',
  },
];

function AiAssistantCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-10">
      <AiAssistantCards autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        assistants={DEFAULT_ASSISTANTS}
        label="Your assistants"
        onChat={() => {}}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 3. ai-assisted-table-1
// ============================================================================

export interface TableColumn<T> {
  id: string;
  header: string;
  width?: number | string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  align?: 'start' | 'end';
  muted?: boolean;
  mono?: boolean;
  truncate?: boolean;
  cell: (row: T) => React.ReactNode;
}

const AAT_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const AAT_ICON_BTN = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted aria-expanded:bg-muted [&_svg]:size-3.5',
  FOCUS_RING
);

const AAT_BOT_BG =
  'url(data:image/webp;base64,UklGRsIDAABXRUJQVlA4TLYDAAAvG8AGEPcHSZIkR0pmdu2iNXyLr/MDjCun1bKrKr8BOZIkRVJkdS8cvu95Up3+AjBDQcKtbVu1so591whtgMpompxB/pV7zzkQamsL29wqKFGQoqCpg0ZBVwU9U7AzBV0dZAo2CTgoc5AogChIp4D4y+82MQogTUVn7bbQf8qvnf1JJwSIoFRKo7FG4v8IW1u5AZo3ml7T0rfKBVHQAUIjZVhRhoQC5VYq8EKCVmmGBemFRi9ZxiNgXBbKzjJpwIGAgSsA/9JDaSpPV0xoSQ5DZjgUrnEQYGXEUaJwxhkFFIEMoJkijcw/HP7rDrbJVAxXDHFJAMEQy12AwzTIASeVkGm7VAMKJRCOUgQJKJjAFkIwEgWQnSzbwkXcQABFqHALp6jEmfV4zsNkktYak0zneaCe7CE0LFSahztwa9wKgVngJgvpNJXOQIRwGPpzpi0Zeccm71npPkfl6YYIzCUs1+HAihcstBpIkGeP1mYump6HF8MYb/yvN2WdlcnroQ4KB8PLi/usevjsGh/LxG9ffPbnmDV+lbuW7urlJsnYt3KsfhGbNCfr8g2oWrHlN8In/BL0mwUt1IA72xVH6l5N0IAlYLAB1WzxqV85CEv670J3YDes/r558sKqEyS35SOvHrm+fjLXHz+/DzzmyqFvulrc25erPbZew/LJ1uFF+/YTYu5489trtVvdujW4vfsZBv3U8V/H7fR/fwuCj0pei4ONK6Q0i4rpxazabVx3pFth07Ye49wMZ+yyKX987Zd+P4dzxPrrhy+Lx4hRfU8+AXnHeQRIlCTZtC3btm3btm3btm3btm3btp6t+2zbtq253HvdP4jo/wQA4stXYBMvXdyM8xfOITt59szpUydw3Lm7zvFjR5eWjhw+dHA/lrnbt26ugavXDuzbu+fG9V1YpmbnF9YB2L1j+07APjk9s7gBbNm2FcfE8NCfjf79BezODU0jg783gP846t0am0cHNsJZl53p7tfS2o+kNi8ny8XDP6ytD9+3mur8XHtHV5+g0PbuX1g4Pn/5qqZeVVBu5+Dk6Rsc0tnR1dMbuQ4LGzuXqIiqRmFZhW1qhpf3WGBAeERU9Pia18ysYtwCwiqaRaWVNilp6XGxMfEJiUnJa4Duxcc3PPxCylrFJYZGxiamZuYWllbWgJHzLZ+gnJK2jp6uvsGPn4D7Ha+0jKyigrzCd0D54ZO4hKSk1HtA+5KegZHpFSCmoaakoqBFBaREhCSAnIyAmBzd82dPn6B79PDBY3Rw/x7gBQ==)';

const AAT_HEADER_BG =
  'url(data:image/webp;base64,UklGRpwEAABXRUJQVlA4IJAEAAAQIgCdASrwAIcAPm0ylUgkJbCjpzM6chANiUl/737gJX4g8HxMjQOZMjifJzL598JyR+3ov125d/5gND64ned07iBEeUw4iOJ85PmqipEqXICkyJs7laZCkntz+6eOFdCDqfs+r5ZkqiU2JN2T//8oAD0jaXWOEDSY8WrrY9npN//bDFL8nS/5Tq+CNpSddoODqmJHk+IJ+XE/aJw00YxaMLrs8Czp9UCNdWnEIA/6S2vvZao9VZrjiflqRbI1/BEmnXlHlMr8T8oSbMWOJ4+wu+eve4e63sV5kw3ddZrLDFK/yf7//OjltqP2/IZ6WxxbwSoaLihnSBtQvMXHk7mH6KN0ZgdMG26lLNN6EpZvmz/HiemqjuwmQAD+64LtWy3+Sn+IL27yz/I+N+W9cPk7lDH4HApj9I2UKuqZKOm/2QDtxP+POT/CFWfH1bRvwInAQLfi4gr0nQXZr2RyinaeMZhcVEsjM+AHgxHMyLtiNoApL/t6iD6ZoIcfn0tV4+v9tSIUosRtz/2c0jT2Gp/W6PRZrzOyS6FPiKhMF67eOu9c2LUp0ArMCfqLzzoQwKUyDotdp9dDEFEgSqJWHUSU7adgSKbn61E2dR1TM4GqoNZjgw9S6TpcOEgTNF8DaPZEjJwxUbYJNEIusw/KnDTiXtI4RdxX2IXsyYHu88bnEwxladppjPAunYLBWgb0JCiugjzEtmB/Ngmife/C/eE5FoHunl8qDKT8DDWPBkSmWm35sUBvcadHTpdDZkTpmhBJ1cnR0/NVnKnu7f1YB9SLBob0z1l50BusMu0xHf2cWFhlYldq+1o3UoLYXt6DQNvE1EJnIBC51jUwbjEx61cS6O80gS4gczErxuFkA5M1CIFXazhT6LsQjHmmM2CPfXGFPaarvxWBpZfwZURplKDupdnpgRmigMcHXSlbJUdyggEvUIgcEPosoWjMUewJRUwEr5Qu54UlKNjaGkZtx3yWNWjbqei0sfQuJqgeB+d2Suo4B15bWTXDN3Iah3l2XNLNlljmZQI/9J2tIVXnX4pq7QZYJIQGFxpPegY8jmCAllkdHe5Lt8bNALNLyH8a3Z4f7FcnqxyACn9m10Z5qgxQNSLbtNXzJZM9qcEo9oMSColJoYPXv2Oq6UonFgCZXZhBQ5cmUwGWPVYuGO44TJcaqy6mPlhiztS0CG+xppFcqIV4dd3+gsHzL0NPfzX7t3X4mUGXwTFxh7jHN9cjtMzGysjTlb6A98yOGA0ythZ9kczIy+CbDjM0Lnntl1s9Cg7ToG5eItkbVYKXto+/wEQ1LqfO7eDCbprOh7EFZtsnOJHl834UbgCf3lvQQeQ0U5F5wFQqwtsuhmDcR1niQATBj4Q5XBW1BdCC2a9h0PJtBtxJUBgyyA2oqBF1fKUcnYOYJbRESHUiXy9xvVbESvD/SOPbBMqVqoETDRCElfBWBvutA0/85LasqRdTjFoOdHmoqB3I52NDKIZ5HcF1gbhbWHE4PCgEpSjFcru3H2qACb2CvX9rSYN3Ma5EOSNbs2Sjb15jlL1HLNAy/XAEpeQA)';

function OrbMark({ from, to }: { from: string; to: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.4"
        strokeDasharray="2.1 1.9"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="3.4" fill={`url(#${id}-g)`} />
    </svg>
  );
}

function nodeToText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((item) => nodeToText(item)).join('');
  if (typeof node === 'object' && 'props' in node) {
    return nodeToText((node as { props: { children?: React.ReactNode } }).props.children);
  }
  return '';
}

export function AiAssistedTable<T>({
  columns,
  rows,
  rowKey,
  rowLabel,
  caption,
  showCaption = false,
  explain,
  explainImage,
  copyText,
  onCopy,
  answerLabel = 'AI explanation',
  defaultSort,
  onSortChange,
  minWidth = 640,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowLabel: (row: T) => string;
  caption: string;
  showCaption?: boolean;
  explain: (row: T) => Promise<string>;
  explainImage?: (row: T) => string | undefined;
  copyText?: (row: T) => string;
  onCopy?: (row: T, text: string) => void;
  answerLabel?: string;
  defaultSort?: { column: string; dir: 'ascending' | 'descending' } | null;
  onSortChange?: (sort: { column: string; dir: 'ascending' | 'descending' } | null) => void;
  minWidth?: number;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const prevTopsRef = useRef<Map<string, number>>(new Map());

  useLayoutEffect(() => {
    const tbody = tbodyRef.current;
    if (!tbody) return;
    const nextTops = new Map<string, number>();
    const trs = tbody.querySelectorAll<HTMLTableRowElement>(':scope > tr[data-key]');
    trs.forEach((tr) => {
      if (tr.dataset.key) nextTops.set(tr.dataset.key, tr.offsetTop);
    });
    if (!prefersReducedMotion()) {
      trs.forEach((tr) => {
        const key = tr.dataset.key;
        if (!key) return;
        const prev = prevTopsRef.current.get(key);
        const next = nextTops.get(key);
        if (prev !== undefined && next !== undefined && Math.abs(prev - next) > 0.5) {
          tr.animate(
            [{ transform: `translateY(${prev - next}px)` }, { transform: 'none' }],
            { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
          );
        }
      });
    }
    prevTopsRef.current = nextTops;
  });

  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const id = useId();
  const tip = useTooltip(rootRef);
  const [sort, setSort] = useState<{ column: string; dir: 'ascending' | 'descending' } | null>(
    defaultSort ?? null
  );
  const [liveMsg, setLiveMsg] = useState('');
  const [simKey, setSimKey] = useState<string | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setLiveMsg(msg);
  };

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.id === sort.column);
    if (!col) return rows;
    const getVal = col.sortValue ?? ((row: T) => nodeToText(col.cell(row)));
    const next = [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === 'number' && typeof vb === 'number') return va - vb;
      return AAT_COLLATOR.compare(String(va), String(vb));
    });
    return sort.dir === 'descending' ? next.reverse() : next;
  }, [rows, columns, sort]);

  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mountedKey, setMountedKey] = useState<string | null>(null);

  useEffect(() => {
    if (openKey || !mountedKey) return;
    const t = window.setTimeout(() => setMountedKey(null), prefersReducedMotion() ? 0 : 240);
    return () => window.clearTimeout(t);
  }, [openKey, mountedKey]);

  const [phase, setPhase] = useState<'thinking' | 'answering' | 'done'>('thinking');
  const [answerText, setAnswerText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const reqIdRef = useRef(0);
  const tokens = answerText.split(/(\s+)/).filter(Boolean);

  const askAI = async (row: T) => {
    const key = rowKey(row);
    const reqId = ++reqIdRef.current;
    setOpenKey(key);
    setMountedKey(key);
    setPhase('thinking');
    setAnswerText('');
    setWordCount(0);
    let result = '';
    try {
      result = await explain(row);
    } catch {
      result = 'Something went wrong. Please try again.';
    }
    if (reqId === reqIdRef.current) {
      setAnswerText(result);
      if (prefersReducedMotion()) {
        setWordCount(Infinity);
        setPhase('done');
      } else {
        setPhase('answering');
      }
      announce(`${answerLabel} for ${rowLabel(row)}: ${result}`);
    }
  };

  const closeExplain = (focusTrigger = true) => {
    reqIdRef.current++;
    setOpenKey(null);
    if (focusTrigger && openKey) {
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-explain="${CSS.escape(openKey)}"]`)
        ?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (phase !== 'answering') return;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 2;
      setWordCount(count);
      if (count >= tokens.length) {
        window.clearInterval(timer);
        setPhase('done');
      }
    }, 38);
    return () => window.clearInterval(timer);
  }, [phase, tokens.length]);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef(0);
  const canCopy = Boolean(copyText || onCopy);

  const handleCopy = async (row: T) => {
    const text = copyText
      ? copyText(row)
      : columns.map((c) => nodeToText(c.cell(row))).join('\t');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // ignore
    }
    setCopiedKey(rowKey(row));
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
    onCopy?.(row, text);
    announce(`Copied ${rowLabel(row)}.`);
  };

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);
  useEffect(() => tip.refresh(), [copiedKey, openKey, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({ sorted: sortedRows, askAI, close: closeExplain });

  useLayoutEffect(() => {
    latestRef.current = { sorted: sortedRows, askAI, close: closeExplain };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimKey(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || rows.length < 1) return;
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
          const indices = [latestRef.current.sorted.length - 1, 0, 1].filter(
            (v, idx, arr) => v >= 0 && arr.indexOf(v) === idx
          );
          for (const idx of indices) {
            const row = latestRef.current.sorted[idx];
            if (!row) continue;
            setSimKey(`x:${rowKey(row)}`);
            await wait(500);
            setSimKey(null);
            latestRef.current.askAI(row);
            await wait(5200);
            setSimKey(`c:${rowKey(row)}`);
            await wait(450);
            setSimKey(null);
            latestRef.current.close(false);
            await wait(900);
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
      setSimKey(null);
    };
  }, [autoplay, runId, rows.length, rowKey]);

  const resetDemo = () => {
    stopDemo();
    reqIdRef.current++;
    setOpenKey(null);
    setSort(defaultSort ?? null);
  };

  const replayDemo = () => {
    resetDemo();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const lastColIdx = columns.length - 1;
  const lastRowIdx = sortedRows.length - 1;
  const isThinking = phase === 'thinking';

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      onFocus={(e) => {
        stopDemo();
        tip.handlers.onFocus(e);
      }}
      className={cn('rui-aat @container/aat relative flex w-full flex-col gap-3', className)}
    >
      {showCaption && (
        <p aria-hidden="true" className="m-0 text-sm leading-5 font-[440] text-foreground">
          {caption}
        </p>
      )}
      <div
        className={cn(
          'relative w-full',
          isModern
            ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
            : 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <div
          role="region"
          aria-labelledby={`${id}-c`}
          tabIndex={0}
          className={cn('overflow-x-auto rounded-lg', FOCUS_RING)}
        >
          <table
            className="w-full table-fixed border-separate border-spacing-0 text-sm leading-5"
            style={{ minWidth }}
          >
            <caption id={`${id}-c`} className="sr-only">
              {caption}
            </caption>
            <colgroup>
              {columns.map((col) => (
                <col
                  key={col.id}
                  style={
                    col.width !== undefined
                      ? { width: typeof col.width === 'number' ? `${col.width}px` : col.width }
                      : undefined
                  }
                />
              ))}
            </colgroup>
            <thead>
              <tr>
                {columns.map((col, colIdx) => {
                  const dir = sort?.column === col.id ? sort.dir : undefined;
                  const isEnd = col.align === 'end';
                  const SortIcon =
                    dir === 'ascending'
                      ? ChevronUp
                      : dir === 'descending'
                        ? ChevronDown
                        : ChevronsUpDown;
                  return (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={col.sortable ? dir ?? 'none' : undefined}
                      className={cn(
                        'h-10 p-2 align-middle font-[440] text-secondary-foreground',
                        isModern ? 'bg-transparent' : 'border-b-[0.5px] border-border bg-sidebar',
                        colIdx < lastColIdx && !isModern && 'border-r-[0.5px] border-border'
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => {
                            stopDemo();
                            const nextSort =
                              sort?.column !== col.id
                                ? { column: col.id, dir: 'ascending' as const }
                                : sort.dir === 'ascending'
                                  ? { column: col.id, dir: 'descending' as const }
                                  : null;
                            setSort(nextSort);
                            onSortChange?.(nextSort);
                            announce(
                              nextSort
                                ? `Sorted by ${col.header}, ${nextSort.dir}.`
                                : 'Sort cleared.'
                            );
                          }}
                          className={cn(
                            'flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 font-[440] transition-colors duration-(--dur-fast) hover:bg-muted',
                            FOCUS_RING,
                            isEnd ? 'flex-row-reverse text-right' : 'justify-between text-left'
                          )}
                        >
                          <span className="min-w-0 truncate">{col.header}</span>
                          <SortIcon
                            {...ICON_1PX}
                            aria-hidden="true"
                            className={cn(
                              'size-3.5 shrink-0',
                              dir ? 'text-foreground' : 'text-muted-foreground'
                            )}
                          />
                        </button>
                      ) : (
                        <span
                          className={cn(
                            'block truncate px-2 py-1.5',
                            isEnd ? 'text-right' : 'text-left'
                          )}
                        >
                          {col.header}
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody ref={tbodyRef}>
              {sortedRows.map((row, rowIdx) => {
                const key = rowKey(row);
                const isOpen = openKey === key;
                const label = rowLabel(row);
                const isLastRow = rowIdx === lastRowIdx;
                const imgSrc = explainImage?.(row);

                return (
                  <React.Fragment key={key}>
                    <tr data-key={key} data-open={isOpen || undefined}>
                      {columns.map((col, colIdx) => {
                        const cellContent = col.cell(row);
                        const shouldTruncate = col.truncate ?? true;
                        const isMuted = col.muted ?? colIdx > 0;
                        const titleText = nodeToText(cellContent);
                        const isClosedLastRow = isLastRow && !isOpen;

                        return (
                          <td
                            key={col.id}
                            className={cn(
                              'h-11 p-2 align-middle transition-colors duration-(--dur-base)',
                              isOpen ? 'bg-sidebar' : isModern && 'bg-background',
                              (!isLastRow || isOpen) && 'border-b-[0.5px] border-border',
                              colIdx < lastColIdx && 'border-r-[0.5px] border-border',
                              isModern &&
                                cn(
                                  rowIdx === 0 && 'border-t-[0.5px] border-t-border',
                                  colIdx === 0 && 'border-l-[0.5px] border-l-border',
                                  colIdx === lastColIdx && 'border-r-[0.5px] border-r-border',
                                  isClosedLastRow && 'border-b-[0.5px] border-b-border',
                                  rowIdx === 0 && colIdx === 0 && 'rounded-tl-lg',
                                  rowIdx === 0 && colIdx === lastColIdx && 'rounded-tr-lg',
                                  isClosedLastRow && colIdx === 0 && 'rounded-bl-lg',
                                  isClosedLastRow && colIdx === lastColIdx && 'rounded-br-lg'
                                )
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                data-cell-text={shouldTruncate || undefined}
                                title={
                                  shouldTruncate && typeof titleText === 'string' && titleText
                                    ? titleText
                                    : undefined
                                }
                                className={cn(
                                  'flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5',
                                  col.align === 'end' && 'justify-end text-right',
                                  isMuted ? 'text-muted-foreground' : 'text-foreground',
                                  col.mono && 'font-mono tabular-nums',
                                  shouldTruncate ? '[&>span:last-child]:truncate' : 'flex-wrap'
                                )}
                              >
                                {typeof cellContent === 'string' || typeof cellContent === 'number' ? (
                                  <span>{cellContent}</span>
                                ) : (
                                  cellContent
                                )}
                              </div>
                              {colIdx === lastColIdx && (
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    data-explain={key}
                                    aria-label={
                                      isOpen ? `Hide explanation of ${label}` : `Explain ${label}`
                                    }
                                    aria-expanded={isOpen}
                                    aria-controls={isOpen ? `${id}-p` : undefined}
                                    data-tip={isOpen ? 'Hide explanation' : 'Explain with AI'}
                                    data-sim={simKey === `x:${key}` || undefined}
                                    onClick={() => {
                                      stopDemo();
                                      if (isOpen) {
                                        closeExplain(false);
                                      } else {
                                        askAI(row);
                                      }
                                    }}
                                    className={AAT_ICON_BTN}
                                  >
                                    <Bot {...ICON_1PX} aria-hidden="true" />
                                  </button>
                                  {canCopy && (
                                    <button
                                      type="button"
                                      aria-label={
                                        copiedKey === key ? `Copied ${label}` : `Copy ${label}`
                                      }
                                      data-tip={copiedKey === key ? 'Copied' : 'Copy'}
                                      onClick={() => {
                                        stopDemo();
                                        handleCopy(row);
                                      }}
                                      className={AAT_ICON_BTN}
                                    >
                                      {copiedKey === key ? (
                                        <Check {...ICON_1PX} aria-hidden="true" />
                                      ) : (
                                        <Copy {...ICON_1PX} aria-hidden="true" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                    {mountedKey === key && (
                      <tr>
                        <td
                          id={`${id}-p`}
                          colSpan={columns.length}
                          className={cn(
                            'p-0',
                            !isLastRow && 'border-b-[0.5px] border-border',
                            isModern && 'border-x-[0.5px] border-x-border',
                            isModern && isLastRow && 'rounded-b-lg border-b-[0.5px] border-b-border'
                          )}
                        >
                          <div
                            inert={!isOpen || undefined}
                            className={cn(
                              'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
                              isOpen
                                ? 'grid-rows-[1fr] opacity-100 starting:grid-rows-[0fr] starting:opacity-0'
                                : 'grid-rows-[0fr] opacity-0'
                            )}
                          >
                            <div className="min-h-0 overflow-hidden">
                              <section
                                aria-labelledby={`${id}-l`}
                                aria-busy={phase !== 'done'}
                                className="bg-background"
                              >
                                <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border pr-3 pl-4">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      'size-4 shrink-0 bg-contain bg-center bg-no-repeat',
                                      isThinking && 'animate-pulse motion-reduce:animate-none'
                                    )}
                                    style={{
                                      backgroundImage: AAT_BOT_BG,
                                      backgroundSize: '14px 14px',
                                    }}
                                  />
                                  <h4
                                    id={`${id}-l`}
                                    className={cn(
                                      'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                                      isThinking && 'rui-aat-shimmer'
                                    )}
                                    style={{
                                      backgroundImage: AAT_HEADER_BG,
                                      backgroundSize: isThinking ? '300% 100%' : 'cover',
                                      backgroundPosition: 'center',
                                    }}
                                  >
                                    {answerLabel}
                                  </h4>
                                  <button
                                    type="button"
                                    aria-label="Close explanation"
                                    data-tip="Close"
                                    data-sim={simKey === `c:${key}` || undefined}
                                    onClick={() => {
                                      stopDemo();
                                      closeExplain();
                                    }}
                                    className={AAT_ICON_BTN}
                                  >
                                    <X {...ICON_1PX} aria-hidden="true" />
                                  </button>
                                </div>
                                <div className="flex gap-5 px-[18px] py-3.5">
                                  <div className="min-w-0 flex-1">
                                    {isThinking ? (
                                      <div
                                        aria-hidden="true"
                                        className="flex flex-col gap-2.5 py-1.5"
                                      >
                                        {[92, 100, 64].map((w, i) => (
                                          <span
                                            key={i}
                                            className="rui-aat-skeleton block h-3 rounded-full"
                                            style={{
                                              width: `${w}%`,
                                              animationDelay: `${120 * i}ms`,
                                            }}
                                          />
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                                        {tokens.slice(0, wordCount).map((tok, i) =>
                                          /^\s+$/.test(tok) ? (
                                            tok
                                          ) : (
                                            <span
                                              key={i}
                                              className="inline-block transition-[opacity,filter,translate] duration-300 ease-(--ease-out) starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"
                                            >
                                              {tok}
                                            </span>
                                          )
                                        )}
                                      </p>
                                    )}
                                  </div>
                                  {imgSrc && (
                                    <img
                                      src={imgSrc}
                                      alt=""
                                      className="hidden w-40 shrink-0 self-stretch rounded-md border-[0.5px] border-background object-cover shadow-xs @[520px]/aat:block"
                                    />
                                  )}
                                </div>
                              </section>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div aria-live="polite" className="sr-only">
        {liveMsg}
      </div>
      {tip.node}
      <style>{`
        @keyframes rui-aat-sweep { from { background-position: 0% 0; } to { background-position: 300% 0; } }
        @keyframes rui-aat-pulse { 50% { opacity: .45; } }
        .rui-aat-shimmer { animation: rui-aat-sweep 1.6s linear infinite; }
        .rui-aat-skeleton { background: var(--muted); animation: rui-aat-pulse 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-aat-shimmer, .rui-aat-skeleton { animation: none; } }
      `}</style>
    </div>
  );
}

interface AccountRow {
  id: string;
  name: string;
  colors: [string, string];
  summary: string;
  explanation: string;
  image: string;
}

const DEFAULT_TABLE_COLUMNS: TableColumn<AccountRow>[] = [
  {
    id: 'account',
    header: 'Account',
    width: 222,
    sortable: true,
    sortValue: (r) => r.name,
    cell: (r) => (
      <>
        <OrbMark from={r.colors[0]} to={r.colors[1]} />
        <span>{r.name}</span>
      </>
    ),
  },
  {
    id: 'summary',
    header: 'Summary',
    cell: (r) => r.summary,
  },
];

const DEFAULT_ACCOUNTS: AccountRow[] = [
  {
    id: 'northwind',
    name: 'Northwind Analytics',
    colors: ['#3b82f6', '#06b6d4'],
    summary: 'Seat usage up 38% since November; three new teams invited this month.',
    explanation:
      "Usage jumped after the November pilot: the data team brought in finance and sales ops, and both now run weekly reports. At this pace they'll pass their 40 seats in about six weeks, so it's a good moment to offer the annual plan before renewal talks in March.",
    image:
      'data:image/webp;base64,UklGRtgEAABXRUJQVlA4IMwEAAAQJgCdASpAAcgAPpE+m0ulqiYhonDcAUASCWVu4EQZgK/KfmGoZavDpkG8+dp//7rKzZPNqr6sn5ig+wA8o2kgrGz6LLGmyX2dGX/PMa3nbkmpz77P5JbyEdeT//LWmSFm3PN4IkRgen+0TvyeB/78BSLNKzg+n8T0xNQL79wa+y4z54nO/eOueoWx6F3XZLxJB8hP9H9X1JnqhsJv/i6Gre7pl0JPqvC+cvvmK+/r0w16pA0s7VJIftKw2Iz9A9VjC9klHi8NzEuNlK8wPga0V3GS3cHle+dPXa/Cwb4pVSt1FA2LLRP/1g0wtod/oMurLkFrO/2ieZ5h56DfE9h+ARWIGzvDbOud0OUxH6z1nxjBlwVLxiasYJNBE9yxlzKYk9Qu8YPOFwec2/7jWR5A5t2IQfXfyemAAP74L7BIB71fOIJYHe04xeFDC1tH29+ZxWyT9QUB5jPlQFW1npS44UQs7185SJchNGVHJcflBM+sjBAVOMSyS8h5BwBdkCUoxRU3H7jPf3U2sua67uFwOcAIti9KmiJmfXHXEey3+u4DNZAmGngSUk23ipBR5i86aomNm/qfV2QWATb5burrkNi9EDFWAKAUQewOJxdfSiiY8YhfrsShTdKr/wj2THooo9teRrA/LDrB6ozDnpKvsaMGKxlTk8hq2dGw5Bd5PGVXksWrUC6iCLMyI3u+XImDleV7wErvWOll1tyfrhTmLT1Qud3Z7DTd9ijgn+IfOgh3I4jTTHMZ0hQnmXIF1q9114e723LT7AoPRe7PlbAroHnfi6Y7+NvO3teHoAblrW9hkieH+Clk2quHyAbgp8HjN0PONLkelX4k4MB8xqJ22ZPAIXtdjhADjJhm2EAeH21HhqDZqPOjiQAUxCokSJGzEwXHJvSS29BOMAVSdios2yqQjMpDoVqEYXHBc+auVufk3KagCZjp8G75uIlBSSfPStc5yqTSltQMjdqS0uGLrz99jFhH8sv9sCgfyyZ9f5nI6RkmAJJLiHQVG0HpwsupOxuA2SAvWkKX+1OOuPecipE53avZHa0sE+i8/Iot5b/XJmg5YgaHKT6QUOVSoA9qVdeOrubon7LWQSYSbJ9EI3yFZ/fOVcxtY3XmJW/eNj0OE8hjex/CoD4MIU3KvfzQupM1uqRwI3j6xm3lTs8nsJFEP4NZ1YRrnehRAunwBZ1KPbLwupdo4HXKwpJPYj21gJOF4X9O5YCQs1+C8+sUvepaRwNaghw3zX8zovx2r7pr4XLefsfRO4AAoOiyamb8R0ER1aIAwHxaKgn5waDLLvXYC6aDaJYdwLIIs77dYwhtOJZ0zpRK9L6GjTPNnJMOnB2lflz3pdY6XcPHDhWPvJ3G35gaMaL2ecix8n6CwUJ28qS4RRv9EoUJxK/GWemvFhF1UAc5ht2EurR50DpGhbK/c7j7Qk9ps83lPtzHgEcjB4gGFYw+AfNIyfP8Cs9Pr/URHDaNJWdEwvPhuenc2SDB7qkdxN4+sphRHQGp0MmyxRFuYP21/AJ9WKWKEmGjQciDNdQlqB6A22hFQYx+BflXGEBXZUsCtKsQAov0TN8Zw2ZxyLRrtcFsMG4zkJ27zsAdGCDrOQXbk9o+HBxrnqQtRU2/qLSIAAAA',
  },
  {
    id: 'kestrel',
    name: 'Kestrel Logistics',
    colors: ['#f59e0b', '#ec4899'],
    summary: 'The agent reconciles freight invoices nightly; 4 disputes flagged this week.',
    explanation:
      "Kestrel's nightly reconciliation matched 1,214 invoices this week and flagged four with carrier rates above contract. Two come from the same carrier, which points to a pricing table that wasn't updated after their October renegotiation.",
    image:
      'data:image/webp;base64,UklGRj4FAABXRUJQVlA4IDIFAADwKgCdASpAAcgAPpE+mkm7LauhKTMM42ASCWVu4MiUQo4UTiLkp6u9kG5+cy/6rT+FZP+jHK2gVP/sE2GZsRDc3dqWvjxbV97cXW0NKEK0RqivTiFvXTXP31z6gi6H1mRRb52veMbzZ/1UOcjB/FWFocD//Bx3Zf/H7Plm6KWf9vdk/6LzCHv/67BaI090qINcn6w0MwASYDfRus4rtTOj4dapEwr//4IEVzkpLEPkCLXAKpUclVM0dXj7XLloOldZSQ6aQWTlRuiKFs8w9ETQ7tnvBVdcHRiLz3xvoTyV/RoNXDk6SEvLmo4HTubs/IpYHYjgxvZ36muGqxZ+01/psT/+c368s9yb1zfbX9lzi7UvufY5FhomxCHiOXumv/T/nBogFfnkHg4SJPkUW+YBFatcsRyydszoKk3fN+LK+fIOK1e2tJuG6Kon6S5TCXb5qMKxZtv/4OG1fobiNGfAAP7Z8Cul/O18lU8/bnBgqfb2jD1z/j5+//yASibNEPUuYRSd/Walnex+8SU+YGlLQKgT0sqgwRp0bhVlJvRIAwDCqJ11788FflLR8DmGsum+Z0PgeP6mM0q9p37HuTS8UT7lD7LMe/HMnWAAPivLW65wuoNQxrzWmL1DXclTVpTUhe076788sycByM3tuVHLLLxO7I3EPd231JUn9OTpq9OIY+xFf7107tc1/IIou+fsQhMUUA35u06jrMO7DGsZk9iHbKH8Yf/6n486JVvCyoF46JSrchjaYDprGRy00ue0nlQWiAm6IlCdut4GpqD6vAayymOMqwZRkxlt+PiG4Og6mVRsZZiKrna39Jho0mJjdIepEswTEzOyR8UYrUUWBGiGq3qxk994dwBkfB+Zm+MxQnxuEpyTHJWecgFZPruUUdkOIrotHEnwoED2W/vvEvW3g99bDXpOb0frizNmiicvjkn5+ksGXhXdNdYECgQbZEV66mMhuRYOGcP4LbW8nKrXGAJOjsUpGHI9/HROWe6Bt8lYevUZGOS++JlZkjmdK35HsUM85xh1ck05zJebIY+1y1wu8vj2O7lWaCp/2QxZ2M/Py8tYQsRBS+yaIOZSXD68jC9mn2RrHjKfbkAhOXpjzR6nx5yDUb/hyXb8TLpnKi+yWC8UEUEKuUyn3lFkIjFJpP8iof1mIt9p7EK31hM1jAmKYy9IP1AGHWBP3s55JrcaE9FpRPN6F+9ZKpcK4zwMnySB0q2+zMVBA7wP1ao6Eg0wvvgvZdqrVAup4QVYE+Z9ejykIomDyUQ7IqLKEWpWkcZsJq8IQ42/idRvdPaCzQ+JbF2zs4jQC60+yD4KaeQXSyrUMCbg1CL5cagE4vgQNAKz44bAIE1RLbgu4skGiU+fsj8evrhUC+Ct8V6fj8c2MG/EMQQ8QFVabdJ9A4bWyZpeOQzkJASjtvvLH1giHPxkLfHhmOfQno1bIZOODms+iPY6I9/yO6EbVXYg4dE1d0fk5Grsy8X23SgoMWODohBbyyE85OvqkmsXmWQB90nVFt/NDacA4X8+bKMi31v8VzdFdCbDHsDyvDrj1PFuYWG+HRWn6oFWl+c9wrfDtXSgK2YHCLQ5dSsfggmrWeoKwu68FK5CIU6eaMAwUzn41Bm1Hsvew2+1dR0woLVveuaLARDy8QijeM1qPJ/zdb3fbhanl671mNEMJ9i77VNr3L8klgsTcVSS+Aj6CC71GMjODi/IMrdPgauHTjEGwBNUjZibKXi4iHSs5C6qblHkoISUiI97rSj4hkRZ8gAA',
  },
  {
    id: 'halcyon',
    name: 'Halcyon Bank',
    colors: ['#8b5cf6', '#d946ef'],
    summary: 'Security review passed; procurement is holding the order form.',
    explanation:
      "Everything technical is done: the security review passed on Monday and SSO is configured. The order form is waiting on procurement's vendor onboarding, which usually takes a week at Halcyon. A short note to their procurement lead could move it along.",
    image:
      'data:image/webp;base64,UklGRkoGAABXRUJQVlA4ID4GAAAQMwCdASpAAcgAPpE+mUi/LbCoKxNsm+ASCWVu/CGiMJ99F4WbMqn+U/3TeCLtaHJux/0c9R/0+f/g+FfQUf1e8+W0nYz3/6+Kf9OIDzV7luE3LYBduu7ndPfFBD+LenwlG31R/yVD0F2HmDwYqkop26/Q94RNVeH3ed+4K03BUGn+lHm+nVS+1PbMkZfcliXGFkAYXLmP1Zfuco14Qf8nFxw0oxpbGildjE4+dnPbqtMwCbzEssVMZOx6aZZvymkC+a9/5i1+F/VeK3sF87USQhpa6HCGG6XBDPXdFnGqE/e7zNv0aZIrqYCRz1kD7CEwo/uTt1CTAuJm/fyIHK38oYCCnCUmORuzrCzZj0kTKXI9XocQuUCmOlSNif6NuLClVXLnRbHToVa/7lENz5qjTip1RuLPnhy+FikK5SewJedPGMXvDOrnR5QOhfmz/wgYR4Xr3lNZS7DZwPN+ewa+Dfc2kL3Nw9zhsn8oExBLYW2LZ615jhDY/yfJzJv6GInJ6UiZBW60d1Go+5g9f/oxJFPeUrd86GaiJ0ZPSjZkGfAA/vfQo/jAB3wDfR5SNNEA8nYUD7wPnmCCGQnOu+d2by5dMNbbprfR8ej9nZRnYnFzkIGPWNTons4vFIQYi8TTSTZVVV+2Zpubf34bwPOR0su815GaUtvuogxsomSxCh3cBTx+9pvbXWDoCqXEH5u1HCd17L8UBfwl2oDkJb9etwsAbQ/cq2m06R2+fb3JotMGvAi8BvIj/vaDWm3OVUK2/f5H6VV8cRfVVQa1oKAZBmHj2K2GH5GIfHVuGvoVpmLFvRn5dAtTYwZT6mHIYF3mzCeS0AS/mreTEj7ywGOgvuR6g2P7V+jq7IRoZojjADWBPiyxhlZqQVKmT+ZKVr1H2dPFR72KTJ/RkkqnZcbcwvZuZVW9Aw98TOH+4QpW7Zf46U/w3r2rdAdhNOAJksAoLLoNvADhF6G/nxMn5+rUafTSWAwtg2T/evpLpRCj+gBeZAPmugXrGg1afzXum7PAt7z61CEev6jbyoo8GRHmrSAd47UM6allsxUNeLKn4BGJQOtKFqlfqgKS9HYoprPkSIpKSYwU4dc1BZupNPaujy2cOQGYqv6Mh5TXdWSDDt4gACzQBr1AX5NJ1sQ7qcXcjI/S8FqS2vHwZVzym6o9ZLQ3LtQNrJfw3x00zL+5nH5S2/GS8hg97MUUV1YjKKrIVxOqbjRDiuaVsA0RRvJtRoOuclqN0CS5NOvJf4jrLAj6gGN633ApVuMFEO+lId6AXw4f8f8dw62ydSBfgyMmXmbAyWc3h9jNFp+FNmwKi9Jt9FV8/RZh8VfrAdBu8rOVeDF8yUIKhzCC2BS1ID7uQVFYfoOzOgLILBmbOOaGhk3XS50GIy0ZMbWg+iyldquzjXclpQo02DKL9zO1GL/kOZwE9CT/B0MPDESTWlIDPatjLWZnloymeWMGJ4nLUyUKknjMrFsrX4ecaBFE0br/MdoWEfOqn+fh3RkryNaUQ4uRSvjCDczAqKCBoU7blCqtT3heIBvqJJLXzKt6PSdHfdKojFHUUDeeKd1II95PfiTbRFNX2JpSC2ayYyCF3/zevkqddadZpJuixgGz/fYuKbojqBLAsslpnrdKjAHxekk4IQJv/NA4+m9x77EJYc3pegBHIp381HlhxBwCe8kQFLhw6Hvi98mLYybR4waeEl0zEnB0948SgaYu5fZpNCIEWer9gkZ1Zc0qIApkAoy38DE5Ko5lbVaCOrP30/UdABs5ukcXnqqxxL7ydyR0t6Qwi9QlVMrh8S0m1/8telgPXe1B73slKrmcw3nQ0Vo2DcciSLTkmDqo8MXCKgAiLbeVsOhh8uKhQ9gXIsPq/3mF9DGEUvq8ewBN9ryweS7NtYfDFoxK9W4vRCj3H+XaagepXxYFuo4/CrY9Wyew4vOlYnfJdJYEcJ8FGRONht4t3G+lMnI4NR/7dTywDgodjInewIYUZVHgjk8Yaz1eamE8Blw+ddg/Ik9nSoIbBSyMH5MF37xVC4wf0Ji+CoWD6m4q76dh5373UCUCZa8DMArzrxkhMiFXAAN1kVHGHq590QL2IpVOF47LD1NgN4Bf960xQixKg0h452eu2u3QAA',
  },
  {
    id: 'brightline',
    name: 'Brightline Health',
    colors: ['#ef4444', '#f97316'],
    summary: 'Largest account; asked for audit log exports before Q2.',
    explanation:
      'Brightline needs audit log exports for their compliance review in April. The export is on the roadmap for March, so promising it with a date, and a CSV workaround until then, should keep the Q2 expansion on track.',
    image:
      'data:image/webp;base64,UklGRg4GAABXRUJQVlA4IAIGAADwLwCdASpAAcgAPpE+mUk7LbCkKZZ8g2ASCWVu8YA0x86L3dN4li2Ka/h1odBy3Y/6mXqepW8ork4Rr/0VZb0Bp9/+ss7cDJls35lThPKl8sToYW/1cBNjgXVF2g3uZDfCRIaWyzmJ4RzKzFAco9pWf4BDV6JCm9zfTwP1ypdbQmWEOJevVFc875mjEktHvvPFTTza44XX7Ibi8kRoCcoyFCwlHo0Lj/uv9Df7D2spl51S2zJf3a4pRZ3jylZyZ7pudGUmFU3ojQvQPSaAzWG947abifliv0rJy/YaxhmKvm3jqnXZ3A7dD5x7GM5pLoD5fj9shAJAGHdKisDv9hncDmY1HQxWf8Qpc49vT4+gnVf///9qMP5sqt45TSW1RY4ARYvr7R3Ny9ckH7AB32iADLtiPHlou9cX/nvm347+7EOtfTuPBXaY5ef5GuBGozMdbic5DRYolZw6/dL23X92LO+ZCaUJPOT323ij/UeKon9QtrZItL8//b/nqT3rvyaiIN1r9YqsgAD+2MH7mAEAZpM1DYrm+/0hptlnIPjp6fwUwTYqZvtVYMgq6tJHJZ4VU2AHCFOLPROWHsYmuP1ZsQrQKI0PLsFjzHTi5IZSWWaW5+ekQ1zbn7uhZIjxbjOFNkgtmhaplq6koAjESTrGFLnVZL1YOQNiRUpR91wvopGB2kxA6AOe5gZ1yI2oYFV7ExGQ+LkXdwOC9dF6t8Rc2u2W8Dt6jj2SG8eDmy2aPsNaT5aoKhFxmVM/hqyV9bZr7YLwQLIeJ6SaMo285yAJUQACco8RBIBD9i9HsW8+AVVbLu9WQ5YyIuVg5SlfkeCgC2RLY/repE0wx9aD4SK7iMuKO2cjBtVu64P++//CnJVf6oh9LqJtjl5wd6O8Y6pBBhJdW9FtPd+vGkDuxML05OmPRsWrg5PtrtSRDOJTaO/GlVjgCGu/TEckSlVSJEf9mdC/H4rGsVm+kjESnMiO/oAX/xvD3Pj1jFfzZDpgAm0Jtqa6dXNTZNlXfUepTA8ZsyP4JTjJIhECAWzKc7Z8F1O+wowN9LwIChqCJVt8LG0iG3w6jdviQzeHxFKQ7dAGYDSu/f+9y0Oeh9fy8HnSdXJ77SxFk73NVFpNgrtvXQhAKTrKmBfwT5sbFQdvs/aKf31pqKEm08OnK/16xQW8Y61PRbmkYvuQwxFEhFz2AwH/MMF0rH2bpuF+RYWkkXXP09ySiidLw5tmkiWaZu9XOFzBCvGw0DZSkChr0SqoXsyrF61Os4YgxcH7lx9K5pHd7ht4aD6VBfA14tJrL0wMrryDC+q8y/QxQyXL11HiQlvzmFIRR01mHNuk9cZOkn/9yoLASApDZ88u12N3ey+7qEpZBT1CybHoSakPRBgWXCYa3rhdzgz9ozbNRv2hXLhvTJjHorKkdCV4wIkePea5qxCyz9qMv3eDtyuqsweQ6VUFAzYAM6LRxSo4YkNfgbDjKAwJtseIeevQMuaY6AZWlP1JFSY88/Yz9Av2DB5ZNXYMtq+y9RQFP7YL4D0wtQnkDV2jPjTxG2O/88Rc2VTVE2WiIMTrHOC+Lz8dvbRDXE2e0LholKU11tvPJ+6unLHjEB+MVbUdwkKSoYiqa9x0cpJEYsYNKbImw4xmnLbF4F9R5H7NiOvAGFMTtVeV5HTrAAn7sn5hfBax+q4DzYSiVSnAEIG0v+je6EQ7saw8A+6174bDJeP0EAtEI6ITOIX7g6zn0KdVIg48HkMFxbimUDK8nXiHjcoMs/r3i6DiqKWnlDJt8pQEMY/Z/XNR6WQ7WrYxwN5BaRxOsKQUl2gnC2fWxyDTEBTQMEB57zPFOXXny4ogkZajtVd7zcUbNLNjJePQ08LBjs1iEZfUkmPLSYPe931ccxP1aFmylZnkVzEx2seiI0d6CKUL8eu963FDaeJBkcgZYDIc7Fk5ee0ZvR+DBTxdhSUd43HAhqx/2GqZ3CDzgSEci2FHRs6jEEDkX1xwiRw1cqg5ag/NbPydY8HPuYs0ryhgb11/tqitd4LqpgdYeC40hZiRjC21e8UAAA',
  },
];

const defaultExplainAccount = (row: AccountRow) =>
  new Promise<string>((res) => setTimeout(() => res(row.explanation), 1200));

function AiAssistedTable1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="mx-auto w-full max-w-[708px] px-4 py-10">
      <AiAssistedTable autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        columns={DEFAULT_TABLE_COLUMNS}
        rows={DEFAULT_ACCOUNTS}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        explain={defaultExplainAccount}
        explainImage={(r) => r.image}
        copyText={(r) => `${r.name}: ${r.summary}`}
        caption="Accounts"
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 4. ai-explanation
// ============================================================================

interface ExplanationTurn {
  role: 'ai' | 'you';
  text: string;
}

export function AiExplanation({
  title = 'AI Explanation',
  subject,
  explanation,
  ask,
  placeholder,
  onClose,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  title?: string;
  subject?: string;
  explanation: string;
  ask?: (question: string, history: ExplanationTurn[]) => Promise<string>;
  placeholder?: string;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);
  const id = useId();
  const [turns, setTurns] = useState<ExplanationTurn[]>([{ role: 'ai', text: explanation }]);
  const [wordCount, setWordCount] = useState<number>(Infinity);
  const [thinking, setThinking] = useState(false);
  const [draft, setDraft] = useState('');
  const [closed, setClosed] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'send' | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setLiveMsg(msg);
  };
  const reqIdRef = useRef(0);

  const lastTurn = turns[turns.length - 1];
  const lastTokens = lastTurn?.role === 'ai' ? lastTurn.text.split(/(\s+)/).filter(Boolean) : [];
  const streaming = wordCount < lastTokens.length;

  useEffect(() => {
    if (!streaming) return;
    const t = window.setInterval(() => setWordCount((c) => c + 2), 38);
    return () => window.clearInterval(t);
  }, [streaming]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollHeight > el.clientHeight) {
      el.scrollTop = el.scrollHeight;
    }
  }, [wordCount, turns.length, thinking]);

  const send = async (text = draft, quiet = false) => {
    const q = text.trim();
    if (!q || !ask || thinking) return;
    const reqId = ++reqIdRef.current;
    const history = [...turns];
    setDraft('');
    setTurns([...history, { role: 'you', text: q }]);
    setThinking(true);
    if (!quiet) announce('Thinking…');
    let reply = '';
    try {
      reply = await ask(q, history);
    } catch {
      reply = 'Something went wrong. Please try again.';
    }
    if (reqId === reqIdRef.current) {
      setThinking(false);
      setTurns((prev) => [...prev, { role: 'ai', text: reply }]);
      setWordCount(prefersReducedMotion() ? Infinity : 0);
      if (!quiet) announce(reply);
    }
  };

  const showBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({ send, explanation });

  useLayoutEffect(() => {
    latestRef.current = { send, explanation };
  });

  const reset = () => {
    reqIdRef.current++;
    setTurns([{ role: 'ai', text: explanation }]);
    setWordCount(Infinity);
    setThinking(false);
    setDraft('');
    setClosed(false);
  };

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
      setWordCount(Infinity);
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
        await wait(800);
        for (;;) {
          setTurns([{ role: 'ai', text: latestRef.current.explanation }]);
          setWordCount(0);
          await wait(5200);
          const q = 'How much does it cost?';
          for (let i = 1; i <= q.length; i++) {
            setDraft(q.slice(0, i));
            await wait(45);
          }
          await wait(400);
          setSimBtn('send');
          await wait(380);
          setSimBtn(null);
          latestRef.current.send(q, true);
          await wait(5200);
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
  }, [autoplay, runId]);

  const replayDemo = () => {
    stopDemo();
    reset();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      reset();
    },
  });

  const busy = thinking || streaming;

  const badge = (
    <span
      aria-hidden="true"
      className="grid size-6 shrink-0 place-items-center rounded-sm text-white shadow-xs [&_svg]:size-4"
      style={{
        background:
          'radial-gradient(70% 70% at 20% 15%, #60a5fa 0%, transparent 60%), radial-gradient(70% 70% at 90% 20%, #f472b6 0%, transparent 65%), radial-gradient(80% 80% at 30% 100%, #fbbf24 0%, transparent 65%), #e879f9',
      }}
    >
      <Sparkles {...ICON_1PX} className="drop-shadow-[0_1px_1px_rgb(0_0_0/.15)]" />
    </span>
  );

  const header = (
    <div
      className={cn(
        'flex items-center gap-3 p-2.5',
        !isModern && 'border-b-[0.5px] border-border shadow-xs'
      )}
    >
      {badge}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <h2
          id={`${id}-t`}
          className="m-0 min-w-0 text-sm leading-5 font-[440] break-words text-foreground"
        >
          {title}
        </h2>
        <span className="inline-flex h-[19px] shrink-0 items-center gap-1.5 rounded-full border-[0.5px] border-border bg-background py-[3px] pr-[9px] pl-[7px] text-[10px] leading-[11px] font-[440] text-muted-foreground shadow-xs">
          <span
            aria-hidden="true"
            className={cn(
              'size-1.5 rounded-full',
              busy ? 'animate-pulse bg-warning motion-reduce:animate-none' : 'bg-success'
            )}
          />
          {busy ? 'Thinking' : 'Active'}
        </span>
      </div>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={`Close ${title}`}
        data-tip="Close"
        onClick={() => {
          stopDemo();
          onClose?.();
          if (!onClose) {
            setClosed(true);
            announce(`${title} closed.`);
            requestAnimationFrame(() => showBtnRef.current?.focus({ preventScroll: true }));
          }
        }}
        className={cn(
          'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
          FOCUS_RING
        )}
      >
        <X {...ICON_1PX} />
      </button>
    </div>
  );

  const body = (
    <div
      ref={scrollRef}
      role="region"
      aria-label={`${title}: conversation`}
      aria-busy={busy}
      tabIndex={0}
      className={cn('max-h-[360px] overflow-y-auto rounded-sm px-2 py-1', FOCUS_RING)}
    >
      {turns.map((turn, idx) => {
        const isLast = idx === turns.length - 1;
        if (turn.role === 'you') {
          return (
            <p
              key={idx}
              className="my-3 ml-auto w-fit max-w-[85%] rounded-lg bg-muted px-3 py-1.5 text-xs leading-5 text-foreground"
            >
              <span className="sr-only">You asked: </span>
              {turn.text}
            </p>
          );
        }
        const paras = turn.text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => p.split(/(\s+)/).filter(Boolean));
        const offsets = paras.map((_, i) =>
          paras.slice(0, i).reduce((acc, p) => acc + p.length + 2, 0)
        );
        return (
          <div key={idx} className={cn('flex flex-col gap-6', idx > 0 && 'mt-3')}>
            {paras.map((pTokens, pIdx) => {
              const joined = pTokens.join('');
              const visible = Math.max(
                0,
                Math.min(pTokens.length, (isLast ? wordCount : Infinity) - offsets[pIdx])
              );
              if (isLast && visible === 0) return null;
              return (
                <p key={pIdx} className="m-0 text-xs leading-6 text-pretty text-foreground">
                  {isLast && Number.isFinite(wordCount)
                    ? pTokens.slice(0, visible).map((tok, tIdx) =>
                        /^\s+$/.test(tok) ? (
                          tok
                        ) : (
                          <span
                            key={tIdx}
                            className="inline-block transition-[opacity,filter,translate] duration-300 ease-(--ease-out) starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"
                          >
                            {tok}
                          </span>
                        )
                      )
                    : joined}
                </p>
              );
            })}
          </div>
        );
      })}
      {thinking && (
        <div aria-hidden="true" className="mt-3 flex flex-col gap-2.5 py-1">
          {[92, 100, 58].map((w, i) => (
            <span
              key={i}
              className="rui-aex-skeleton block h-2.5 rounded-full"
              style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );

  const form = ask ? (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        stopDemo();
        send();
      }}
      className="flex items-center gap-3.5 rounded-lg border-[0.5px] border-border bg-sidebar py-1.5 pr-1.5 pl-[11px] shadow-xs has-[input:focus-visible]:border-(--focus)"
    >
      <span
        aria-hidden="true"
        className="block size-[18px] shrink-0 rounded-full border-[0.5px] border-background"
        style={{
          background:
            'radial-gradient(70% 70% at 30% 25%, #a5f3fc 0%, transparent 70%), radial-gradient(60% 60% at 75% 75%, #f0abfc 0%, transparent 70%), linear-gradient(135deg, #c4b5fd, #fde68a)',
        }}
      />
      <label htmlFor={`${id}-ask`} className="sr-only">
        Ask a follow-up
      </label>
      <input
        id={`${id}-ask`}
        value={draft}
        onChange={(e) => {
          stopDemo();
          setDraft(e.target.value);
        }}
        placeholder={placeholder ?? (subject ? `Ask more about ${subject}…` : 'Ask a follow-up…')}
        autoComplete="off"
        data-focus-caret="true"
        className="min-w-0 flex-1 bg-transparent text-xs leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        aria-label="Ask"
        data-tip="Ask"
        data-sim={simBtn === 'send' || undefined}
        disabled={!draft.trim() || thinking}
        className={cn(
          'grid size-7 shrink-0 cursor-pointer place-items-center rounded-sm bg-primary text-primary-foreground transition-[opacity,scale] duration-(--dur-fast) active:scale-95 data-sim:scale-95 disabled:cursor-default disabled:opacity-50 [&_svg]:size-4',
          FOCUS_RING
        )}
      >
        <ArrowUp {...ICON_1PX} />
      </button>
    </form>
  ) : null;

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${id}-t`}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-ai-explanation relative w-full max-w-[540px] text-left',
        !closed &&
          (isModern
            ? 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
            : 'overflow-hidden rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'),
        className
      )}
    >
      <style>{`
        @keyframes rui-aex-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-aex-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-aex-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-aex-skeleton { animation: none; } }
      `}</style>
      {closed ? (
        <button
          ref={showBtnRef}
          type="button"
          onClick={() => {
            setClosed(false);
            requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));
          }}
          className={cn(
            'flex h-9 cursor-pointer items-center gap-2.5 rounded-lg border-[0.5px] border-border bg-background pr-3 pl-1.5 text-sm text-foreground shadow-xs hover:bg-muted',
            FOCUS_RING
          )}
        >
          {badge}
          Show {title}
        </button>
      ) : (
        <>
          {header}
          <div
            className={cn(
              'flex flex-col gap-4 p-2.5',
              isModern &&
                'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs'
            )}
          >
            {body}
            {form}
          </div>
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </section>
  );
}

const DEFAULT_EXPLANATION =
  'Vertex Financial is a platform for managing financial assets and services. It gives teams one place to monitor, organise and reach their resources, and keeps them secure.\n\nWith Vertex, people can oversee their whole portfolio, which makes it a core tool for individuals and businesses who want a sharper financial strategy.';

const defaultAskExplanation = async (q: string) => {
  await new Promise((r) => setTimeout(r, 1100));
  if (/cost|price|pay/i.test(q)) {
    return 'Vertex is $24 per seat a month on Business, with a 14-day trial. Enterprise pricing depends on the number of accounts.';
  }
  if (/secur|safe/i.test(q)) {
    return 'Data is encrypted at rest and in transit, access uses SSO with roles, and every change is kept in an audit log.';
  }
  return 'In short: Vertex brings your accounts, reports and approvals into one workspace, and its agents flag anything unusual before it becomes a problem.';
};

function AiExplanationDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[560px] w-full items-start justify-center px-4 pt-12 pb-8">
      <AiExplanation autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        subject="Vertex"
        explanation={DEFAULT_EXPLANATION}
        ask={defaultAskExplanation}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 5 & 6. ai-prompt-composer-2 & ai-prompt-composer-3
// ============================================================================

export interface ComposerConnector {
  id: string;
  name: string;
  icon: React.ReactNode;
  on?: boolean;
}

export interface ComposerEffort {
  id: string;
  label: string;
  description?: string;
}

export interface ComposerHandle2 {
  setText: (text: string) => void;
  focus: () => void;
}

const DEFAULT_EFFORTS: ComposerEffort[] = [
  { id: 'auto', label: 'Auto', description: 'Picks the effort for each message' },
  { id: 'fast', label: 'Fast', description: 'Quick answers for simple asks' },
  { id: 'balanced', label: 'Balanced', description: 'Thinks a little before answering' },
  { id: 'deep', label: 'Deep', description: 'Reasons step by step; takes longer' },
];

const DEFAULT_CONNECTORS: ComposerConnector[] = [
  {
    id: 'slack',
    name: 'Slack',
    on: true,
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
        <rect x="6.2" y="1.5" width="2.2" height="6" rx="1.1" fill="#36c5f0" />
        <rect x="8.5" y="6.2" width="6" height="2.2" rx="1.1" fill="#2eb67d" />
        <rect x="7.6" y="8.5" width="2.2" height="6" rx="1.1" fill="#ecb22e" />
        <rect x="1.5" y="7.6" width="6" height="2.2" rx="1.1" fill="#e01e5a" />
      </svg>
    ),
  },
  {
    id: 'atlassian',
    name: 'Jira',
    on: true,
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
        <path
          d="M5 7.6c-.2-.3-.6-.3-.8.1L1.6 13c-.2.3.1.7.4.7h3.7c.2 0 .4-.1.5-.3.8-1.7.3-4.3-1.2-5.8Z"
          fill="#2684ff"
        />
        <path
          d="M7.4 2.4c-1.4 2.2-1.5 4.9-.4 7.2l1.8 3.7c.1.2.3.3.5.3H13c.4 0 .6-.4.4-.7L8.2 2.4c-.2-.4-.6-.4-.8 0Z"
          fill="#0052cc"
        />
      </svg>
    ),
  },
  {
    id: 'figma',
    name: 'Figma',
    on: true,
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
        <circle cx="10" cy="8" r="2.2" fill="#1abcfe" />
        <path d="M3.8 12.4A2.2 2.2 0 0 1 6 10.2h2.2v2.2a2.2 2.2 0 1 1-4.4 0Z" fill="#0acf83" />
        <path d="M3.8 8A2.2 2.2 0 0 1 6 5.8h2.2v4.4H6A2.2 2.2 0 0 1 3.8 8Z" fill="#a259ff" />
        <path d="M3.8 3.6A2.2 2.2 0 0 1 6 1.4h2.2v4.4H6a2.2 2.2 0 0 1-2.2-2.2Z" fill="#f24e1e" />
        <path d="M8.2 1.4H10a2.2 2.2 0 1 1 0 4.4H8.2V1.4Z" fill="#ff7262" />
      </svg>
    ),
  },
  {
    id: 'notion',
    name: 'Notion',
    on: false,
    icon: (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
        <rect x="2" y="2" width="12" height="12" rx="2.4" fill="#fff" stroke="#111" strokeWidth="1" />
        <path
          d="M5.5 11V5.2l5 5.8V5"
          fill="none"
          stroke="#111"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const COMPOSER_ROW_CLS =
  'group/row flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm leading-5 text-foreground outline-none transition-colors duration-(--dur-fast) hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]';
const COMPOSER2_BTN = cn(
  'flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control text-sm leading-5 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground data-sim:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground',
  FOCUS_RING
);
const COMPOSER3_BTN = cn(
  'flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control border-[0.5px] border-border bg-background text-sm leading-5 text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground data-sim:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground',
  FOCUS_RING
);

const COMPOSER_ORB_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(70% 70% at 30% 25%, #a5f3fc 0%, transparent 70%), radial-gradient(60% 60% at 75% 75%, #f0abfc 0%, transparent 70%), linear-gradient(135deg, #c4b5fd, #fde68a)',
};

function handleComposerDropdownKeyDown(e: React.KeyboardEvent, onEscape: () => void) {
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role^=menuitem]'));
  const idx = items.indexOf(document.activeElement as HTMLElement);
  const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    focusAt(idx + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    focusAt(idx - 1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    focusAt(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    focusAt(items.length - 1);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    onEscape();
  }
}

export function AiPromptComposer2({
  variant,
  example = 'Example: Summarise my latest customer contract with James Wick',
  mentions = [],
  peopleLabel = 'People',
  actions = [],
  onAction,
  connectors = [],
  onConnectorsChange,
  efforts = DEFAULT_EFFORTS,
  defaultEffort,
  onSubmit,
  onVoiceMode,
  onDictateChange,
  dictation,
  autoplay = false,
  handleRef,
  demoRef,
  onDemoChange,
  className,
}: {
  variant?: 'classic' | 'modern';
  example?: string;
  mentions?: ComposerMention[];
  peopleLabel?: string;
  actions?: ComposerActionGroup[];
  onAction?: (action: ComposerAction) => void;
  connectors?: ComposerConnector[];
  onConnectorsChange?: (next: ComposerConnector[]) => void;
  efforts?: ComposerEffort[];
  defaultEffort?: string;
  onSubmit?: (payload: {
    text: string;
    mentions: ComposerMention[];
    connectors: ComposerConnector[];
    effort?: ComposerEffort;
  }) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  dictation?: string;
  autoplay?: boolean;
  handleRef?: React.Ref<ComposerHandle2>;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  type Menu2 = 'plus' | 'mention' | 'apps' | 'effort';
  const MENU_W: Record<Menu2, number> = { plus: 248, mention: 320, apps: 260, effort: 280 };

  const rootRef = useRef<HTMLDivElement | null>(null);
  const tip = useTooltip(rootRef);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const id = useId();
  const [text, setText] = useState('');
  const [menu, setMenu] = useState<Menu2 | null>(null);
  const [mountedMenu, setMountedMenu] = useState<Menu2 | null>(null);
  const closeTimerRef = useRef(0);

  const setMenuSmooth = useCallback((next: Menu2 | null) => {
    setMenu(next);
    window.clearTimeout(closeTimerRef.current);
    if (next) {
      setMountedMenu(next);
    } else {
      closeTimerRef.current = window.setTimeout(() => setMountedMenu(null), 160);
    }
  }, []);

  const renderedMenu = menu ?? mountedMenu;
  const [selectedMentions, setSelectedMentions] = useState<ComposerMention[]>([]);
  const [apps, setApps] = useState<ComposerConnector[]>(connectors);
  const [effortId, setEffortId] = useState(defaultEffort ?? efforts[0]?.id ?? '');
  const activeEffort = efforts.find((e) => e.id === effortId) ?? efforts[0];
  const [listening, setListening] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'send' | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setLiveMsg(msg);
  };
  const btnRefs = useRef<Partial<Record<Menu2, HTMLButtonElement | null>>>({});
  const [menuLeft, setMenuLeft] = useState(0);

  useImperativeHandle(handleRef, () => ({
    setText: (val: string) => {
      setText(val);
      requestAnimationFrame(() => {
        textareaRef.current?.focus({ preventScroll: true });
        textareaRef.current?.setSelectionRange(val.length, val.length);
      });
    },
    focus: () => textareaRef.current?.focus({ preventScroll: true }),
  }));

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      setMenuSmooth(null);
      if (restoreFocus && menu) {
        const target = prevFocusRef.current?.isConnected
          ? prevFocusRef.current
          : textareaRef.current;
        target?.focus({ preventScroll: true });
      }
    },
    [menu, setMenuSmooth]
  );

  const openMenu = (m: Menu2) => {
    if (menu === m) return closeMenu(true);
    const btn = btnRefs.current[m];
    const root = rootRef.current;
    if (btn && root) {
      setMenuLeft(btn.getBoundingClientRect().left - root.getBoundingClientRect().left);
    }
    const active = document.activeElement as HTMLElement | null;
    if (!menuContainerRef.current?.contains(active)) {
      prevFocusRef.current = active;
    }
    setMenuSmooth(m);
  };

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuSmooth(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menu, setMenuSmooth]);

  useEffect(() => {
    if (menu && !demoActiveRef.current) {
      requestAnimationFrame(() => {
        const target =
          menuContainerRef.current?.querySelector<HTMLElement>(
            '[aria-checked=true][role=menuitemradio]'
          ) ??
          menuContainerRef.current?.querySelector<HTMLElement>(
            'input, [data-item], [role^=menuitem]'
          );
        target?.focus({ preventScroll: true });
      });
    }
  }, [menu]);

  const insertMention = (m: ComposerMention) => {
    const token = `@${m.name} `;
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + token + text.slice(end));
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(start + token.length, start + token.length);
    });
    setSelectedMentions((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
    setMenuSmooth(null);
    announce(`Mentioned ${m.name}.`);
  };

  const toggleApp = (app: ComposerConnector) => {
    const next = apps.map((a) => (a.id === app.id ? { ...a, on: !a.on } : a));
    setApps(next);
    onConnectorsChange?.(next);
    announce(`${app.name} ${app.on ? 'off' : 'on'}.`);
  };

  const chooseEffort = (eff: ComposerEffort) => {
    setEffortId(eff.id);
    closeMenu(true);
    announce(`Effort: ${eff.label}.`);
  };

  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 48 }, () => 0.2));
  useEffect(() => {
    if (!listening || prefersReducedMotion()) return;
    const t = window.setInterval(
      () => setBars((prev) => [...prev.slice(1), 0.15 + 0.85 * Math.random()]),
      90
    );
    return () => window.clearInterval(t);
  }, [listening]);

  const toggleDictate = () => {
    const next = !listening;
    setListening(next);
    setMenuSmooth(null);
    onDictateChange?.(next);
    announce(next ? 'Listening.' : 'Stopped listening.');
    if (!next) textareaRef.current?.focus({ preventScroll: true });
  };

  const displayValue = listening && dictation != null ? dictation : text;
  const submit = () => {
    const trimmed = displayValue.trim();
    if (!trimmed) return;
    if (listening) toggleDictate();
    onSubmit?.({
      text: trimmed,
      mentions: selectedMentions.filter((m) => trimmed.includes(`@${m.name}`)),
      connectors: apps.filter((a) => a.on),
      effort: activeEffort,
    });
    setText('');
    setSelectedMentions([]);
    announce('Sent.');
  };

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el || CSS.supports('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [displayValue]);

  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({
    openMenu,
    setMenu: setMenuSmooth,
    mention: insertMention,
    toggleApp,
    chooseEffort,
    submit,
    setText,
    mentions,
    apps,
    efforts,
  });

  useLayoutEffect(() => {
    latestRef.current = {
      openMenu,
      setMenu: setMenuSmooth,
      mention: insertMention,
      toggleApp,
      chooseEffort,
      submit,
      setText,
      mentions,
      apps,
      efforts,
    };
  });

  const reset = () => {
    setText('');
    setMenuSmooth(null);
    setSelectedMentions([]);
    setApps(connectors);
    setEffortId(defaultEffort ?? efforts[0]?.id ?? '');
    setListening(false);
  };

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
    }
  };

  const replayDemo = () => {
    stopDemo();
    reset();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      reset();
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const typeStr = async (str: string, prefix = '') => {
      for (let i = 1; i <= str.length; i++) {
        latestRef.current.setText(prefix + str.slice(0, i));
        await wait(32);
      }
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          const cur = () => latestRef.current;
          cur().openMenu('mention');
          await wait(1300);
          const agent = cur().mentions.find((m) => m.kind === 'agent');
          if (agent) cur().mention(agent);
          await wait(500);
          await typeStr(
            "summarise this week's escalations and link the Jira tickets",
            agent ? `@${agent.name} ` : ''
          );
          await wait(800);
          cur().openMenu('apps');
          await wait(1100);
          const offApp = cur().apps.find((a) => !a.on);
          if (offApp) cur().toggleApp(offApp);
          await wait(1100);
          cur().setMenu(null);
          await wait(500);
          cur().openMenu('effort');
          await wait(1100);
          const deep = cur().efforts.find((e) => e.id === 'deep') ?? cur().efforts.at(-1);
          if (deep) cur().chooseEffort(deep);
          await wait(900);
          setSimBtn('send');
          await wait(420);
          setSimBtn(null);
          cur().submit();
          await wait(1600);
          if (offApp) cur().toggleApp({ ...offApp, on: true });
          const firstEff = cur().efforts[0];
          if (firstEff) cur().chooseEffort(firstEff);
          await wait(1400);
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
  }, [autoplay, runId]);

  const activeApps = apps.filter((a) => a.on);

  return (
    <div
      ref={rootRef}
      {...tip.handlers}
      data-style={resolved}
      data-menu={menu ?? undefined}
      onPointerDown={stopDemo}
      className={cn(
        'rui-composer-2 relative w-full max-w-[802px]',
        isModern &&
          'rounded-[calc(var(--radius)+10px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      {tip.node}
      <div
        className={cn(
          '@container relative flex flex-col gap-3 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] bg-background p-3.5 shadow-xs transition-[border-color] duration-(--dur-slow) ease-(--ease-out)',
          listening ? 'border-destructive' : 'border-border'
        )}
      >
        <div className="flex items-start gap-3 px-2 py-2">
          <span
            aria-hidden="true"
            className="mt-px block size-[18px] shrink-0 rounded-full border-[0.5px] border-background shadow-xs"
            style={COMPOSER_ORB_STYLE}
          />
          <label htmlFor={`${id}-box`} className="sr-only">
            Message
          </label>
          <textarea
            id={`${id}-box`}
            ref={textareaRef}
            rows={1}
            value={displayValue}
            readOnly={listening && dictation != null}
            placeholder={listening ? '' : example}
            onChange={(e) => {
              stopDemo();
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              stopDemo();
              if (e.key === 'Tab' && !e.shiftKey && !text && example) {
                e.preventDefault();
                setText(example.replace(/^Example:\s*/, ''));
                return;
              }
              if (e.key === '@' && mentions.length > 0 && !e.metaKey && !e.ctrlKey) {
                const before = text.slice(0, textareaRef.current?.selectionStart ?? 0);
                if (!before || /\s$/.test(before)) {
                  e.preventDefault();
                  openMenu('mention');
                }
                return;
              }
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              } else if (e.key === 'Escape' && listening) {
                e.preventDefault();
                toggleDictate();
              }
            }}
            aria-describedby={`${id}-hint`}
            data-focus-caret="true"
            className="max-h-[200px] min-h-5 w-full min-w-0 flex-1 resize-none bg-transparent text-sm leading-5 text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
          {!text && example && !listening && (
            <kbd
              aria-hidden="true"
              className="mt-0.5 inline-flex h-4 shrink-0 items-center rounded-xs border-[0.5px] border-border bg-background px-1.5 font-sans text-[10px] leading-4 text-muted-foreground shadow-xs"
            >
              Tab
            </kbd>
          )}
          <span id={`${id}-hint`} className="sr-only">
            Enter sends, Shift+Enter adds a line, Tab fills in the example, @ mentions someone.
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {listening ? (
            <div className="flex min-w-0 flex-1 items-center gap-3 px-1">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 animate-pulse rounded-full bg-destructive motion-reduce:animate-none"
              />
              <span className="shrink-0 text-sm leading-5 text-muted-foreground">Listening…</span>
              <span
                aria-hidden="true"
                className="flex h-5 min-w-0 flex-1 items-center gap-[3px] overflow-hidden"
              >
                {bars.map((h, i) => (
                  <span
                    key={i}
                    className="w-[3px] shrink-0 rounded-full bg-muted-foreground/60 transition-[height] duration-100"
                    style={{ height: `${Math.round(20 * h)}px` }}
                  />
                ))}
              </span>
            </div>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto @max-[460px]:gap-1">
              <div className="flex items-center gap-1.5 @max-[460px]:gap-0.5">
                {actions.length > 0 && (
                  <button
                    ref={(el) => {
                      btnRefs.current.plus = el;
                    }}
                    type="button"
                    aria-label="Add"
                    data-tip="Add"
                    aria-haspopup="menu"
                    aria-expanded={menu === 'plus'}
                    onClick={() => {
                      stopDemo();
                      openMenu('plus');
                    }}
                    className={cn(COMPOSER2_BTN, 'border-[0.5px] border-border bg-background shadow-xs')}
                  >
                    <Plus {...ICON_1PX} />
                  </button>
                )}
                {mentions.length > 0 && (
                  <button
                    ref={(el) => {
                      btnRefs.current.mention = el;
                    }}
                    type="button"
                    aria-label="Mention"
                    data-tip="Mention"
                    aria-haspopup="listbox"
                    aria-expanded={menu === 'mention'}
                    onClick={() => {
                      stopDemo();
                      openMenu('mention');
                    }}
                    className={COMPOSER2_BTN}
                  >
                    <AtSign {...ICON_1PX} />
                  </button>
                )}
              </div>
              {(actions.length > 0 || mentions.length > 0) &&
                (apps.length > 0 || efforts.length > 0) && (
                  <span
                    aria-hidden="true"
                    className="h-[18px] w-px shrink-0 bg-border @max-[460px]:hidden"
                  />
                )}
              <div className="flex items-center gap-1.5 @max-[460px]:gap-0.5">
                {apps.length > 0 && (
                  <button
                    ref={(el) => {
                      btnRefs.current.apps = el;
                    }}
                    type="button"
                    aria-label={`Connected apps, ${activeApps.length} of ${apps.length} on`}
                    data-tip="Connected apps"
                    aria-haspopup="menu"
                    aria-expanded={menu === 'apps'}
                    onClick={() => {
                      stopDemo();
                      openMenu('apps');
                    }}
                    className={cn(COMPOSER2_BTN, 'gap-1 px-2.5')}
                  >
                    {(activeApps.length ? activeApps : apps).slice(0, 3).map((app) => (
                      <span
                        key={app.id}
                        aria-hidden="true"
                        className={cn(
                          'grid size-4 place-items-center transition-opacity',
                          !activeApps.length && 'opacity-40 grayscale'
                        )}
                      >
                        {app.icon}
                      </span>
                    ))}
                    {activeApps.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{activeApps.length - 3}</span>
                    )}
                  </button>
                )}
                {efforts.length > 0 && activeEffort && (
                  <button
                    ref={(el) => {
                      btnRefs.current.effort = el;
                    }}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={menu === 'effort'}
                    onClick={() => {
                      stopDemo();
                      openMenu('effort');
                    }}
                    className={cn(COMPOSER2_BTN, 'pr-2.5 pl-2')}
                  >
                    <ChartNoAxesColumn {...ICON_1PX} />
                    <span className="whitespace-nowrap">
                      <span className="sr-only">Effort: </span>
                      {activeEffort.label}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-2.5 @max-[460px]:gap-1">
            <div className="flex items-center gap-1 @max-[460px]:gap-0.5">
              {!listening && onVoiceMode && (
                <button
                  type="button"
                  aria-label="Voice mode"
                  data-tip="Voice mode"
                  onClick={() => {
                    stopDemo();
                    onVoiceMode();
                  }}
                  className={COMPOSER2_BTN}
                >
                  <AudioWaveform {...ICON_1PX} />
                </button>
              )}
              <button
                type="button"
                aria-label={listening ? 'Stop dictating' : 'Dictate'}
                data-tip={listening ? 'Stop dictating' : 'Dictate'}
                aria-pressed={listening}
                onClick={() => {
                  stopDemo();
                  if (onDictateChange || listening) toggleDictate();
                }}
                className={cn(
                  COMPOSER2_BTN,
                  listening && 'bg-destructive-subtle [&_svg]:text-destructive'
                )}
              >
                {listening ? <Square {...ICON_1PX} /> : <Mic {...ICON_1PX} />}
              </button>
            </div>
            <button
              type="button"
              aria-label="Send"
              data-tip="Send"
              data-sim={simBtn === 'send' || undefined}
              onClick={() => {
                stopDemo();
                submit();
              }}
              disabled={!displayValue.trim()}
              className={cn(
                'grid size-8 cursor-pointer place-items-center rounded-control bg-primary text-primary-foreground shadow-xs transition-[opacity,scale,background-color] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-95 data-sim:scale-95 disabled:cursor-default disabled:opacity-50 [&_svg]:size-4',
                FOCUS_RING
              )}
            >
              <SendHorizontal {...ICON_1PX} />
            </button>
          </div>
        </div>
      </div>

      {renderedMenu && (
        <div
          ref={menuContainerRef}
          inert={!menu || undefined}
          onKeyDown={(e) => {
            if (e.key === 'Tab') closeMenu();
          }}
          className="absolute top-[calc(100%+8px)] z-40 max-w-full"
          style={{
            left: `max(0px, min(${menuLeft}px, 100% - min(${MENU_W[renderedMenu]}px, 100%)))`,
          }}
        >
          {renderedMenu === 'plus' && (
            <AddMenu
              variant={resolved}
              closing={!menu}
              groups={actions}
              onSelect={(action) => {
                if (action.id === 'tag') return openMenu('mention');
                setMenuSmooth(null);
                onAction?.(action);
              }}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'mention' && (
            <MentionMenu
              variant={resolved}
              closing={!menu}
              mentions={mentions}
              peopleLabel={peopleLabel}
              onSelect={insertMention}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'apps' && (
            <LocalMenuSurface
              variant={resolved}
              closing={!menu}
              role="menu"
              aria-label="Connected apps"
              onKeyDown={(e) => handleComposerDropdownKeyDown(e, () => closeMenu(true))}
              className="w-[260px]"
              header={
                <p className="m-0 text-xs leading-4 font-[440] text-muted-foreground">Read from</p>
              }
            >
              {apps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={Boolean(app.on)}
                  onClick={() => {
                    stopDemo();
                    toggleApp(app);
                  }}
                  className={cn(COMPOSER_ROW_CLS, 'h-9')}
                >
                  <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                    {app.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{app.name}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative h-4 w-7 shrink-0 rounded-full transition-colors duration-(--dur-fast)',
                      app.on ? 'bg-primary' : 'bg-muted shadow-[inset_0_0_0_.5px_var(--border)]'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 size-3 rounded-full bg-background shadow-xs transition-[translate] duration-(--dur-fast) ease-(--ease-out) motion-reduce:transition-none',
                        app.on && 'translate-x-3'
                      )}
                    />
                  </span>
                </button>
              ))}
            </LocalMenuSurface>
          )}
          {renderedMenu === 'effort' && (
            <LocalMenuSurface
              variant={resolved}
              closing={!menu}
              role="menu"
              aria-label="Effort"
              onKeyDown={(e) => handleComposerDropdownKeyDown(e, () => closeMenu(true))}
              className="w-[280px]"
            >
              {efforts.map((eff) => (
                <button
                  key={eff.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={eff.id === effortId}
                  onClick={() => {
                    stopDemo();
                    chooseEffort(eff);
                  }}
                  className={cn(COMPOSER_ROW_CLS, eff.description ? 'min-h-12 py-1.5' : 'h-8')}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span>{eff.label}</span>
                    {eff.description && (
                      <span className="text-xs leading-4 text-muted-foreground group-hover/row:text-foreground group-focus-visible/row:text-foreground">
                        {eff.description}
                      </span>
                    )}
                  </span>
                  {eff.id === effortId && (
                    <Check {...ICON_1PX} aria-hidden="true" className="size-4 shrink-0 text-foreground" />
                  )}
                </button>
              ))}
            </LocalMenuSurface>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}

export function AiPromptComposer3({
  variant,
  example = 'Example: Summarise my latest customer contract with James Wick',
  mentions = [],
  peopleLabel = 'People',
  actions = [],
  onAction,
  skills = [],
  connectors = [],
  onConnectorsChange,
  efforts = DEFAULT_EFFORTS,
  defaultEffort,
  onSubmit,
  onVoiceMode,
  onDictateChange,
  dictation,
  autoplay = false,
  handleRef,
  demoRef,
  onDemoChange,
  className,
}: {
  variant?: 'classic' | 'modern';
  example?: string;
  mentions?: ComposerMention[];
  peopleLabel?: string;
  actions?: ComposerActionGroup[];
  onAction?: (action: ComposerAction) => void;
  skills?: ComposerSkill[];
  connectors?: ComposerConnector[];
  onConnectorsChange?: (next: ComposerConnector[]) => void;
  efforts?: ComposerEffort[];
  defaultEffort?: string;
  onSubmit?: (payload: {
    text: string;
    mentions: ComposerMention[];
    skill?: ComposerSkill;
    connectors: ComposerConnector[];
    effort?: ComposerEffort;
  }) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  dictation?: string;
  autoplay?: boolean;
  handleRef?: React.Ref<ComposerHandle2>;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  type Menu3 = 'plus' | 'mention' | 'apps' | 'skills' | 'effort';
  const MENU_W: Record<Menu3, number> = {
    plus: 248,
    mention: 320,
    apps: 260,
    skills: 340,
    effort: 280,
  };

  const rootRef = useRef<HTMLDivElement | null>(null);
  const tip = useTooltip(rootRef);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const id = useId();
  const [text, setText] = useState('');
  const [menu, setMenu] = useState<Menu3 | null>(null);
  const [mountedMenu, setMountedMenu] = useState<Menu3 | null>(null);
  const closeTimerRef = useRef(0);

  const setMenuSmooth = useCallback((next: Menu3 | null) => {
    setMenu(next);
    window.clearTimeout(closeTimerRef.current);
    if (next) {
      setMountedMenu(next);
    } else {
      closeTimerRef.current = window.setTimeout(() => setMountedMenu(null), 160);
    }
  }, []);

  const renderedMenu = menu ?? mountedMenu;
  const [selectedMentions, setSelectedMentions] = useState<ComposerMention[]>([]);
  const [apps, setApps] = useState<ComposerConnector[]>(connectors);
  const [selectedSkill, setSelectedSkill] = useState<ComposerSkill | undefined>(undefined);
  const [effortId, setEffortId] = useState(defaultEffort ?? efforts[0]?.id ?? '');
  const activeEffort = efforts.find((e) => e.id === effortId) ?? efforts[0];
  const [listening, setListening] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'send' | null>(null);
  const demoActiveRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoActiveRef.current) setLiveMsg(msg);
  };
  const btnRefs = useRef<Partial<Record<Menu3, HTMLButtonElement | null>>>({});
  const [menuLeft, setMenuLeft] = useState(0);

  useImperativeHandle(handleRef, () => ({
    setText: (val: string) => {
      setText(val);
      requestAnimationFrame(() => {
        textareaRef.current?.focus({ preventScroll: true });
        textareaRef.current?.setSelectionRange(val.length, val.length);
      });
    },
    focus: () => textareaRef.current?.focus({ preventScroll: true }),
  }));

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      setMenuSmooth(null);
      if (restoreFocus && menu) {
        const target = prevFocusRef.current?.isConnected
          ? prevFocusRef.current
          : textareaRef.current;
        target?.focus({ preventScroll: true });
      }
    },
    [menu, setMenuSmooth]
  );

  const openMenu = (m: Menu3) => {
    if (menu === m) return closeMenu(true);
    const btn = btnRefs.current[m];
    const root = rootRef.current;
    if (btn && root) {
      setMenuLeft(btn.getBoundingClientRect().left - root.getBoundingClientRect().left);
    }
    const active = document.activeElement as HTMLElement | null;
    if (!menuContainerRef.current?.contains(active)) {
      prevFocusRef.current = active;
    }
    setMenuSmooth(m);
  };

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuSmooth(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [menu, setMenuSmooth]);

  useEffect(() => {
    if (menu && !demoActiveRef.current) {
      requestAnimationFrame(() => {
        const target =
          menuContainerRef.current?.querySelector<HTMLElement>(
            '[aria-checked=true][role=menuitemradio]'
          ) ??
          menuContainerRef.current?.querySelector<HTMLElement>(
            'input, [data-item], [role^=menuitem]'
          );
        target?.focus({ preventScroll: true });
      });
    }
  }, [menu]);

  const insertMention = (m: ComposerMention) => {
    const token = `@${m.name} `;
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + token + text.slice(end));
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(start + token.length, start + token.length);
    });
    setSelectedMentions((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
    setMenuSmooth(null);
    announce(`Mentioned ${m.name}.`);
  };

  const chooseSkill = (skill: ComposerSkill) => {
    const removing = selectedSkill?.id === skill.id;
    setSelectedSkill(removing ? undefined : skill);
    setMenuSmooth(null);
    textareaRef.current?.focus({ preventScroll: true });
    announce(removing ? 'Skill removed.' : `Skill: ${skill.label}.`);
  };

  const toggleApp = (app: ComposerConnector) => {
    const next = apps.map((a) => (a.id === app.id ? { ...a, on: !a.on } : a));
    setApps(next);
    onConnectorsChange?.(next);
    announce(`${app.name} ${app.on ? 'off' : 'on'}.`);
  };

  const chooseEffort = (eff: ComposerEffort) => {
    setEffortId(eff.id);
    closeMenu(true);
    announce(`Effort: ${eff.label}.`);
  };

  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 48 }, () => 0.2));
  useEffect(() => {
    if (!listening || prefersReducedMotion()) return;
    const t = window.setInterval(
      () => setBars((prev) => [...prev.slice(1), 0.15 + 0.85 * Math.random()]),
      90
    );
    return () => window.clearInterval(t);
  }, [listening]);

  const toggleDictate = () => {
    const next = !listening;
    setListening(next);
    setMenuSmooth(null);
    onDictateChange?.(next);
    announce(next ? 'Listening.' : 'Stopped listening.');
    if (!next) textareaRef.current?.focus({ preventScroll: true });
  };

  const displayValue = listening && dictation != null ? dictation : text;
  const submit = () => {
    const trimmed = displayValue.trim();
    if (!trimmed) return;
    if (listening) toggleDictate();
    onSubmit?.({
      text: trimmed,
      mentions: selectedMentions.filter((m) => trimmed.includes(`@${m.name}`)),
      skill: selectedSkill,
      connectors: apps.filter((a) => a.on),
      effort: activeEffort,
    });
    setText('');
    setSelectedMentions([]);
    announce('Sent.');
  };

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el || CSS.supports('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [displayValue]);

  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({
    openMenu,
    setMenu: setMenuSmooth,
    mention: insertMention,
    chooseSkill,
    toggleApp,
    chooseEffort,
    submit,
    setText,
    mentions,
    skills,
    apps,
    efforts,
  });

  useLayoutEffect(() => {
    latestRef.current = {
      openMenu,
      setMenu: setMenuSmooth,
      mention: insertMention,
      chooseSkill,
      toggleApp,
      chooseEffort,
      submit,
      setText,
      mentions,
      skills,
      apps,
      efforts,
    };
  });

  const reset = () => {
    setText('');
    setMenuSmooth(null);
    setSelectedMentions([]);
    setApps(connectors);
    setSelectedSkill(undefined);
    setEffortId(defaultEffort ?? efforts[0]?.id ?? '');
    setListening(false);
  };

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
    }
  };

  const replayDemo = () => {
    stopDemo();
    reset();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      reset();
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoActiveRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && demoActiveRef.current ? res() : rej('stop')), ms)
      );
    const typeStr = async (str: string, prefix = '') => {
      for (let i = 1; i <= str.length; i++) {
        latestRef.current.setText(prefix + str.slice(0, i));
        await wait(32);
      }
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          const cur = () => latestRef.current;
          cur().openMenu('mention');
          await wait(1300);
          const agent = cur().mentions.find((m) => m.kind === 'agent');
          if (agent) cur().mention(agent);
          await wait(500);
          await typeStr(
            "summarise this week's escalations and link the Jira tickets",
            agent ? `@${agent.name} ` : ''
          );
          await wait(800);
          cur().openMenu('skills');
          await wait(1200);
          const firstSkill = cur().skills[0];
          if (firstSkill) cur().chooseSkill(firstSkill);
          await wait(800);
          cur().openMenu('apps');
          await wait(1100);
          const offApp = cur().apps.find((a) => !a.on);
          if (offApp) cur().toggleApp(offApp);
          await wait(1100);
          cur().setMenu(null);
          await wait(500);
          cur().openMenu('effort');
          await wait(1100);
          const deep = cur().efforts.find((e) => e.id === 'deep') ?? cur().efforts.at(-1);
          if (deep) cur().chooseEffort(deep);
          await wait(900);
          setSimBtn('send');
          await wait(420);
          setSimBtn(null);
          cur().submit();
          await wait(1600);
          if (offApp) cur().toggleApp({ ...offApp, on: true });
          if (firstSkill) cur().chooseSkill(firstSkill);
          const firstEff = cur().efforts[0];
          if (firstEff) cur().chooseEffort(firstEff);
          await wait(1400);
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
  }, [autoplay, runId]);

  const activeApps = apps.filter((a) => a.on);

  return (
    <div
      ref={rootRef}
      {...tip.handlers}
      data-style={resolved}
      data-menu={menu ?? undefined}
      onPointerDown={stopDemo}
      className={cn(
        'rui-composer-3 relative flex w-full max-w-[802px] flex-col gap-4',
        isModern &&
          'gap-1 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      {tip.node}
      <div
        className={cn(
          'relative flex items-end gap-3.5 rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] bg-background p-2.5 shadow-xs transition-[border-color] duration-(--dur-slow) ease-(--ease-out)',
          listening ? 'border-destructive' : 'border-border'
        )}
      >
        <div className="flex min-h-8 min-w-0 flex-1 items-start gap-3 px-2 py-1.5">
          <span
            aria-hidden="true"
            className="mt-px block size-[18px] shrink-0 rounded-full border-[0.5px] border-background shadow-xs"
            style={COMPOSER_ORB_STYLE}
          />
          <label htmlFor={`${id}-box`} className="sr-only">
            Message
          </label>
          <textarea
            id={`${id}-box`}
            ref={textareaRef}
            rows={1}
            value={displayValue}
            readOnly={listening && dictation != null}
            placeholder={listening ? 'Listening…' : example}
            onChange={(e) => {
              stopDemo();
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              stopDemo();
              if (e.key === 'Tab' && !e.shiftKey && !text && example) {
                e.preventDefault();
                setText(example.replace(/^Example:\s*/, ''));
                return;
              }
              if (e.key === '@' && mentions.length > 0 && !e.metaKey && !e.ctrlKey) {
                const before = text.slice(0, textareaRef.current?.selectionStart ?? 0);
                if (!before || /\s$/.test(before)) {
                  e.preventDefault();
                  openMenu('mention');
                }
                return;
              }
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              } else if (e.key === 'Escape' && listening) {
                e.preventDefault();
                toggleDictate();
              }
            }}
            aria-describedby={`${id}-hint`}
            data-focus-caret="true"
            className="max-h-[200px] min-h-5 w-full min-w-0 flex-1 resize-none bg-transparent text-sm leading-5 text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
          {!text && example && !listening && (
            <kbd
              aria-hidden="true"
              className="mt-0.5 inline-flex h-4 shrink-0 items-center rounded-xs border-[0.5px] border-border bg-background px-1.5 font-sans text-[10px] leading-4 text-muted-foreground shadow-xs max-[480px]:hidden"
            >
              Tab
            </kbd>
          )}
          <span id={`${id}-hint`} className="sr-only">
            Enter sends, Shift+Enter adds a line, Tab fills in the example, @ mentions someone.
          </span>
        </div>
        <button
          type="button"
          aria-label="Send"
          data-tip="Send"
          data-sim={simBtn === 'send' || undefined}
          onClick={() => {
            stopDemo();
            submit();
          }}
          disabled={!displayValue.trim()}
          className={cn(
            'grid size-8 shrink-0 cursor-pointer place-items-center rounded-control bg-primary text-primary-foreground shadow-xs transition-[opacity,scale,background-color] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-95 data-sim:scale-95 disabled:cursor-default disabled:opacity-50 [&_svg]:size-4',
            FOCUS_RING
          )}
        >
          <SendHorizontal {...ICON_1PX} />
        </button>
      </div>

      <div
        className={cn(
          '@container flex items-center justify-between gap-2',
          isModern
            ? 'rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-2.5 shadow-xs'
            : 'px-2.5'
        )}
      >
        {listening ? (
          <div className="flex min-w-0 flex-1 items-center gap-3 px-1">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 animate-pulse rounded-full bg-destructive motion-reduce:animate-none"
            />
            <span className="shrink-0 text-sm leading-5 text-muted-foreground">Listening…</span>
            <span
              aria-hidden="true"
              className="flex h-5 min-w-0 flex-1 items-center gap-[3px] overflow-hidden"
            >
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="w-[3px] shrink-0 rounded-full bg-muted-foreground/60 transition-[height] duration-100"
                  style={{ height: `${Math.round(20 * h)}px` }}
                />
              ))}
            </span>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {actions.length > 0 && (
              <button
                ref={(el) => {
                  btnRefs.current.plus = el;
                }}
                type="button"
                aria-label="Add"
                data-tip="Add"
                aria-haspopup="menu"
                aria-expanded={menu === 'plus'}
                onClick={() => {
                  stopDemo();
                  openMenu('plus');
                }}
                className={COMPOSER3_BTN}
              >
                <Plus {...ICON_1PX} />
              </button>
            )}
            {mentions.length > 0 && (
              <button
                ref={(el) => {
                  btnRefs.current.mention = el;
                }}
                type="button"
                aria-label="Mention"
                data-tip="Mention"
                aria-haspopup="listbox"
                aria-expanded={menu === 'mention'}
                onClick={() => {
                  stopDemo();
                  openMenu('mention');
                }}
                className={COMPOSER3_BTN}
              >
                <AtSign {...ICON_1PX} />
              </button>
            )}
            {apps.length > 0 && (
              <button
                ref={(el) => {
                  btnRefs.current.apps = el;
                }}
                type="button"
                aria-haspopup="menu"
                aria-expanded={menu === 'apps'}
                onClick={() => {
                  stopDemo();
                  openMenu('apps');
                }}
                className={cn(COMPOSER3_BTN, 'px-2.5')}
              >
                <span className="whitespace-nowrap @max-[560px]:sr-only">Connected apps:</span>
                <span className="sr-only">
                  {' '}
                  {activeApps.length} of {apps.length} on
                </span>
                <span aria-hidden="true" className="flex items-center gap-1">
                  {(activeApps.length ? activeApps : apps).slice(0, 3).map((app) => (
                    <span
                      key={app.id}
                      className={cn(
                        'grid size-4 place-items-center',
                        !activeApps.length && 'opacity-40 grayscale'
                      )}
                    >
                      {app.icon}
                    </span>
                  ))}
                  {activeApps.length > 3 && (
                    <span className="text-xs text-muted-foreground">+{activeApps.length - 3}</span>
                  )}
                </span>
              </button>
            )}
            {skills.length > 0 && (
              <button
                ref={(el) => {
                  btnRefs.current.skills = el;
                }}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menu === 'skills'}
                onClick={() => {
                  stopDemo();
                  openMenu('skills');
                }}
                className={cn(COMPOSER3_BTN, 'pr-2.5 pl-2', selectedSkill && 'text-foreground')}
              >
                {selectedSkill ? (
                  <SkillBadge skill={selectedSkill} size={16} className="[&_svg]:!text-white" />
                ) : (
                  <Code {...ICON_1PX} />
                )}
                <span className="max-w-32 truncate whitespace-nowrap">
                  {selectedSkill ? selectedSkill.label : 'Skills'}
                </span>
              </button>
            )}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2 self-start">
          {!listening && efforts.length > 0 && activeEffort && (
            <button
              ref={(el) => {
                btnRefs.current.effort = el;
              }}
              type="button"
              aria-haspopup="menu"
              aria-expanded={menu === 'effort'}
              onClick={() => {
                stopDemo();
                openMenu('effort');
              }}
              className={cn(COMPOSER3_BTN, 'pr-2.5 pl-2')}
            >
              <ChartNoAxesColumn {...ICON_1PX} />
              <span className="whitespace-nowrap">
                <span className="sr-only">Effort: </span>
                {activeEffort.label}
              </span>
            </button>
          )}
          {!listening && onVoiceMode && (
            <button
              type="button"
              aria-label="Voice mode"
              data-tip="Voice mode"
              onClick={() => {
                stopDemo();
                onVoiceMode();
              }}
              className={COMPOSER3_BTN}
            >
              <AudioWaveform {...ICON_1PX} />
            </button>
          )}
          <button
            type="button"
            aria-label={listening ? 'Stop dictating' : 'Dictate'}
            data-tip={listening ? 'Stop dictating' : 'Dictate'}
            aria-pressed={listening}
            onClick={() => {
              stopDemo();
              if (onDictateChange || listening) toggleDictate();
            }}
            className={cn(
              COMPOSER3_BTN,
              listening && 'bg-destructive-subtle [&_svg]:text-destructive'
            )}
          >
            {listening ? <Square {...ICON_1PX} /> : <Mic {...ICON_1PX} />}
          </button>
        </div>
      </div>

      {renderedMenu && (
        <div
          ref={menuContainerRef}
          inert={!menu || undefined}
          onKeyDown={(e) => {
            if (e.key === 'Tab') closeMenu();
          }}
          className="absolute top-[calc(100%+8px)] z-40 max-w-full"
          style={{
            left: `max(0px, min(${menuLeft}px, 100% - min(${MENU_W[renderedMenu]}px, 100%)))`,
          }}
        >
          {renderedMenu === 'plus' && (
            <AddMenu
              variant={resolved}
              closing={!menu}
              groups={actions}
              onSelect={(action) => {
                if (action.id === 'tag') return openMenu('mention');
                setMenuSmooth(null);
                onAction?.(action);
              }}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'mention' && (
            <MentionMenu
              variant={resolved}
              closing={!menu}
              mentions={mentions}
              peopleLabel={peopleLabel}
              onSelect={insertMention}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'skills' && (
            <SkillsMenu
              variant={resolved}
              closing={!menu}
              skills={skills}
              value={selectedSkill?.id ?? ''}
              onSelect={chooseSkill}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'apps' && (
            <LocalMenuSurface
              variant={resolved}
              closing={!menu}
              role="menu"
              aria-label="Connected apps"
              onKeyDown={(e) => handleComposerDropdownKeyDown(e, () => closeMenu(true))}
              className="w-[260px]"
              header={
                <p className="m-0 text-xs leading-4 font-[440] text-muted-foreground">Read from</p>
              }
            >
              {apps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={Boolean(app.on)}
                  onClick={() => {
                    stopDemo();
                    toggleApp(app);
                  }}
                  className={cn(COMPOSER_ROW_CLS, 'h-9')}
                >
                  <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                    {app.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{app.name}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative h-4 w-7 shrink-0 rounded-full transition-colors duration-(--dur-fast)',
                      app.on ? 'bg-primary' : 'bg-muted shadow-[inset_0_0_0_.5px_var(--border)]'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 size-3 rounded-full bg-background shadow-xs transition-[translate] duration-(--dur-fast) ease-(--ease-out) motion-reduce:transition-none',
                        app.on && 'translate-x-3'
                      )}
                    />
                  </span>
                </button>
              ))}
            </LocalMenuSurface>
          )}
          {renderedMenu === 'effort' && (
            <LocalMenuSurface
              variant={resolved}
              closing={!menu}
              role="menu"
              aria-label="Effort"
              onKeyDown={(e) => handleComposerDropdownKeyDown(e, () => closeMenu(true))}
              className="w-[280px]"
            >
              {efforts.map((eff) => (
                <button
                  key={eff.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={eff.id === effortId}
                  onClick={() => {
                    stopDemo();
                    chooseEffort(eff);
                  }}
                  className={cn(COMPOSER_ROW_CLS, eff.description ? 'min-h-12 py-1.5' : 'h-8')}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span>{eff.label}</span>
                    {eff.description && (
                      <span className="text-xs leading-4 text-muted-foreground group-hover/row:text-foreground group-focus-visible/row:text-foreground">
                        {eff.description}
                      </span>
                    )}
                  </span>
                  {eff.id === effortId && (
                    <Check {...ICON_1PX} aria-hidden="true" className="size-4 shrink-0 text-foreground" />
                  )}
                </button>
              ))}
            </LocalMenuSurface>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}

function ComposerStage({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
  const spacer =
    'basis-6 transition-[flex-grow] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none';
  return (
    <div
      className={cn(
        'group/stage flex w-full flex-col items-center px-4',
        compact ? 'min-h-[220px]' : 'min-h-[540px]'
      )}
    >
      <div aria-hidden="true" className={`${spacer} grow group-has-[[data-menu]]/stage:grow-0`} />
      {children}
      <div aria-hidden="true" className={`${spacer} grow`} />
    </div>
  );
}

function AiPromptComposer2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <ComposerStage compact={!autoplay}>
      <AiPromptComposer2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        mentions={DEFAULT_MENTIONS}
        peopleLabel="People in Locally inc."
        actions={DEFAULT_ACTIONS}
        connectors={DEFAULT_CONNECTORS}
        onVoiceMode={() => {}}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </ComposerStage>
  );
}

function AiPromptComposer3Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <ComposerStage compact={!autoplay}>
      <AiPromptComposer3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        mentions={DEFAULT_MENTIONS}
        peopleLabel="People in Locally inc."
        actions={DEFAULT_ACTIONS}
        skills={DEFAULT_SKILLS}
        connectors={DEFAULT_CONNECTORS}
        onVoiceMode={() => {}}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </ComposerStage>
  );
}

// ============================================================================
// 7. ai-suggested-redline
// ============================================================================

export interface RedlineItem {
  id: string;
  original: string;
  suggestion: string;
  edited?: string;
}

interface DiffSegment {
  text: string;
  changed: boolean;
}

function mergeDiffSegments(words: string[], changedFlags: boolean[]): DiffSegment[] {
  const flags = changedFlags.slice();
  for (let i = 1; i < flags.length - 1; i++) {
    if (!flags[i] && flags[i - 1] && flags[i + 1]) flags[i] = true;
  }
  const out: DiffSegment[] = [];
  words.forEach((word, i) => {
    const prev = out[out.length - 1];
    if (prev && prev.changed === flags[i]) {
      prev.text += ' ' + word;
    } else {
      out.push({ text: word, changed: flags[i] });
    }
  });
  return out;
}

function computeRedlineDiff(original: string, target: string) {
  const a = original.trim().split(/\s+/).filter(Boolean);
  const b = target.trim().split(/\s+/).filter(Boolean);
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const delFlags = Array<boolean>(m).fill(true);
  const insFlags = Array<boolean>(n).fill(true);
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      delFlags[i++] = false;
      insFlags[j++] = false;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return {
    before: mergeDiffSegments(a, delFlags),
    after: mergeDiffSegments(b, insFlags),
  };
}

const RL_BTN_BASE = cn(
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control transition-[background-color,color,opacity,box-shadow,transform,translate,scale,rotate] duration-(--dur-fast) ease-(--ease-out) disabled:cursor-default disabled:opacity-50 [&_svg]:size-3.5 [&_svg]:shrink-0',
  FOCUS_RING,
  'active:scale-[.96] [&.sim-press]:scale-[.96]'
);
const RL_NAV_BTN = cn(
  RL_BTN_BASE,
  'size-6 border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted disabled:hover:bg-background [&.sim-hover]:bg-muted'
);
const RL_ACTION_BASE = cn(RL_BTN_BASE, 'h-7.5 gap-2 pr-2.5 pl-2 text-sm leading-5');
const RL_SECONDARY_BTN = cn(
  RL_ACTION_BASE,
  'border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted [&.sim-hover]:bg-muted'
);
const RL_GHOST_BTN = cn(
  RL_ACTION_BASE,
  'text-muted-foreground hover:bg-muted hover:text-foreground [&.sim-hover]:bg-muted [&.sim-hover]:text-foreground'
);
const RL_PRIMARY_BTN = cn(
  RL_ACTION_BASE,
  'bg-primary text-primary-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] [&.sim-hover]:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]'
);

function RedlineSparkle() {
  const id = `rui-rl-spark-${useId()}`;
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6e78de" />
          <stop offset=".45" stopColor="#e48ad6" />
          <stop offset="1" stopColor="#8a80e2" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M7.83 3.11C7.8 2.86 7.59 2.67 7.33 2.67s-.47.19-.5.44c-.19 1.64-.68 2.8-1.47 3.59-.8.79-1.95 1.28-3.59 1.47a.5.5 0 0 0 0 .99c1.62.18 2.8.67 3.6 1.47.81.8 1.31 1.95 1.46 3.58a.5.5 0 0 0 1 0c.14-1.6.64-2.78 1.45-3.6.81-.81 2-1.31 3.6-1.45a.5.5 0 0 0 0-1c-1.63-.14-2.79-.65-3.58-1.45-.8-.81-1.29-1.99-1.47-3.6Zm5.36-2.27a.2.2 0 0 0-.39 0c-.07.64-.26 1.09-.57 1.4-.31.3-.76.5-1.4.57a.2.2 0 0 0 0 .39c.63.07 1.09.26 1.4.57.31.31.51.76.57 1.39a.2.2 0 0 0 .39 0c.05-.62.25-1.08.56-1.4.32-.31.78-.51 1.4-.56a.2.2 0 0 0 0-.39c-.63-.06-1.08-.25-1.39-.57-.31-.31-.5-.77-.57-1.4Z"
      />
    </svg>
  );
}

function RedlineSegments({
  segments,
  kind,
}: {
  segments: DiffSegment[];
  kind: 'removed' | 'added';
}) {
  const Tag = kind === 'removed' ? 'del' : 'ins';
  return (
    <>
      {segments.map((seg, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          {seg.changed ? (
            <Tag
              className={cn(
                'rounded-xs border-[0.5px] bg-background px-1 py-0.5 no-underline [box-decoration-break:clone] [-webkit-box-decoration-break:clone]',
                kind === 'removed'
                  ? 'border-[color-mix(in_oklab,var(--destructive)_32%,var(--background))] text-destructive'
                  : 'border-[color-mix(in_oklab,var(--success)_32%,var(--background))] text-success'
              )}
            >
              <span className="sr-only">{kind === 'removed' ? 'Removed: ' : 'Added: '}</span>
              {seg.text}
            </Tag>
          ) : (
            seg.text
          )}
        </React.Fragment>
      ))}
    </>
  );
}

const REDLINE_SCRIPT: Array<[string, number] | ['type', string, number]> = [
  ['next', 1700],
  ['prev', 1500],
  ['accept', 1800],
  ['edit', 500],
  ['type', ', unless otherwise agreed in writing', 900],
  ['accept', 1800],
  ['reject', 1700],
  ['accept', 2600],
];

export function AiSuggestedRedline({
  items,
  variant,
  label = 'AI Suggested Redline',
  autoplay = false,
  demoRef,
  onDemoChange,
  onAccept,
  onReject,
  onUndo,
  className,
}: {
  items: RedlineItem[];
  variant?: 'classic' | 'modern';
  label?: string;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  onAccept?: (item: RedlineItem, finalText: string) => void;
  onReject?: (item: RedlineItem) => void;
  onUndo?: (item: RedlineItem, kind: 'accept' | 'reject') => void;
  className?: string;
}) {
  const makeInitialState = useCallback(
    () => ({
      list: items.map((item) => ({ ...item })),
      idx: 0,
      stats: { accepted: 0, rejected: 0 },
      busy: false,
      last: null as { item: RedlineItem; at: number; kind: 'accept' | 'reject' } | null,
    }),
    [items]
  );

  const stateRef = useRef(makeInitialState());
  const [view, setView] = useState(() => ({
    cur: items[0] ? ({ ...items[0] } as RedlineItem | null) : null,
    idx: 0,
    len: items.length,
    stats: { accepted: 0, rejected: 0 },
  }));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [undoPill, setUndoPill] = useState<{ verb: string } | null>(null);
  const [tip, setTip] = useState<{
    text: string;
    kbd?: string;
    x: number;
    y: number;
    show: boolean;
    instant: boolean;
  }>({ text: '', x: 0, y: 0, show: false, instant: false });
  const [liveMsg, setLiveMsg] = useState('');
  const demoActiveRef = useRef(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const ghostHostRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevHeightRef = useRef<number | null>(null);
  const focusTargetRef = useRef<'field' | 'card' | null>(null);
  const timersRef = useRef<{ lastHide: number; tip?: number; status?: number }>({ lastHide: 0 });
  const tipTargetRef = useRef<HTMLElement | null>(null);
  const fieldId = `rui-rl-field-${useId()}`;

  const { idx, len, stats, cur } = view;
  const isEmpty = len === 0;
  const totalCount = items.length;
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';

  const diff = useMemo(
    () => (cur ? computeRedlineDiff(cur.original, cur.edited ?? cur.suggestion) : null),
    [cur]
  );

  useEffect(() => {
    const active = document.activeElement as HTMLButtonElement | null;
    if (active?.disabled && cardRef.current?.contains(active)) {
      cardRef.current.focus({ preventScroll: true });
    }
  }, [view]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const prevH = prevHeightRef.current;
    prevHeightRef.current = null;
    const focusTarget = focusTargetRef.current;
    focusTargetRef.current = null;
    if (focusTarget === 'field' && textareaRef.current) {
      const ta = textareaRef.current;
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(ta.value.length, ta.value.length);
    } else if (focusTarget === 'card') {
      card?.focus({ preventScroll: true });
    }
    if (!card || prevH === null || prefersReducedMotion()) return;
    const nextH = card.getBoundingClientRect().height;
    if (Math.abs(nextH - prevH) > 0.5) {
      card.animate([{ height: `${prevH}px` }, { height: `${nextH}px` }], {
        duration: 420,
        easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
      });
    }
  });

  useLayoutEffect(() => {
    const ta = textareaRef.current;
    if (!ta || CSS.supports('field-sizing', 'content')) return;
    const fit = () => {
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight + ta.offsetHeight - ta.clientHeight}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(ta);
    return () => ro.disconnect();
  }, [draft, editing]);

  const syncView = (prefix = '', shouldAnnounce = true) => {
    prevHeightRef.current = cardRef.current?.getBoundingClientRect().height ?? null;
    const st = stateRef.current;
    const next = {
      cur: st.list[st.idx] ?? null,
      idx: st.idx,
      len: st.list.length,
      stats: { ...st.stats },
    };
    const summary = next.cur
      ? `Redline ${next.idx + 1} of ${next.len}.`
      : `All redlines reviewed: ${next.stats.accepted} accepted, ${next.stats.rejected} rejected.`;
    if (shouldAnnounce && !demoActiveRef.current) {
      setLiveMsg(prefix ? `${prefix} ${summary}` : summary);
    }
    setView(next);
  };

  const lockBusy = (ms = 380) => {
    stateRef.current.busy = true;
    window.setTimeout(() => {
      stateRef.current.busy = false;
    }, ms);
  };

  const animateEl = (
    el: HTMLElement,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions
  ) => {
    if (prefersReducedMotion()) {
      return el.animate(
        [
          { opacity: (keyframes[0].opacity as number | undefined) ?? 1 },
          { opacity: (keyframes[keyframes.length - 1].opacity as number | undefined) ?? 1 },
        ],
        { duration: 160, fill: options.fill }
      );
    }
    return el.animate(keyframes, options);
  };

  const spawnGhost = (behind = false) => {
    const card = cardRef.current!;
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.removeAttribute('tabindex');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    ghost.querySelectorAll('.sim-hover,.sim-press').forEach((el) => {
      el.classList.remove('sim-hover', 'sim-press');
    });
    const cr = card.getBoundingClientRect();
    const pr = ghostHostRef.current!.parentElement!.getBoundingClientRect();
    const z = getZoom(ghostHostRef.current!.parentElement);
    Object.assign(ghost.style, {
      position: 'absolute',
      top: `${(cr.top - pr.top) / z}px`,
      left: `${(cr.left - pr.left) / z}px`,
      zIndex: behind ? '5' : '20',
      pointerEvents: 'none',
      height: `${card.offsetHeight}px`,
      width: `${card.offsetWidth}px`,
      margin: '0',
    });
    ghostHostRef.current!.appendChild(ghost);
    return ghost;
  };

  const revealCardIn = () => {
    if (!prefersReducedMotion() && cardRef.current) {
      cardRef.current.querySelectorAll<HTMLElement>('[data-text]').forEach((el) =>
        el.animate(
          [
            { opacity: 0, filter: 'blur(2px)' },
            { opacity: 1, filter: 'blur(0)' },
          ],
          { duration: 320, delay: 90, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
        )
      );
    }
    if (cardRef.current) {
      animateEl(
        cardRef.current,
        [
          { transform: 'translateY(-6px) scale(.985)', boxShadow: 'none' },
          {
            transform: 'none',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)',
          },
        ],
        { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  };

  const commitEditDraft = () => {
    const item = stateRef.current.list[stateRef.current.idx];
    if (!editing || !item) return;
    const cleaned = draft.trim().replace(/\s+/g, ' ');
    item.edited = cleaned && cleaned !== item.suggestion ? cleaned : undefined;
  };

  const cancelEdit = () => {
    setEditing(false);
    if (!demoActiveRef.current) focusTargetRef.current = 'card';
    prevHeightRef.current = cardRef.current?.getBoundingClientRect().height ?? null;
  };

  const clearUndoPill = () => {
    window.clearTimeout(timersRef.current.status);
    setUndoPill(null);
  };

  const navigate = (delta: number) => {
    const st = stateRef.current;
    if (st.busy || !st.list.length) return;
    const nextIdx = st.idx + delta;
    if (nextIdx < 0 || nextIdx >= st.list.length) return;
    const wasInTextarea = editing && document.activeElement === textareaRef.current;
    commitEditDraft();
    setEditing(false);
    if (wasInTextarea) focusTargetRef.current = 'card';
    lockBusy();
    if (delta > 0) {
      const ghost = spawnGhost();
      animateEl(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(-10px) scale(.99)', opacity: 0, offset: 0.55 },
          { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.idx = nextIdx;
      syncView();
      requestAnimationFrame(revealCardIn);
    } else {
      const ghost = spawnGhost(true);
      Array.from(ghost.children).forEach((ch) =>
        ch.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' })
      );
      animateEl(
        ghost,
        [{ transform: 'none' }, { transform: 'translateY(-6px) scale(.985)' }],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.idx = nextIdx;
      syncView();
      requestAnimationFrame(() => {
        if (cardRef.current) {
          animateEl(
            cardRef.current,
            [
              { transform: 'translateX(-16px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            {
              duration: 440,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              delay: 60,
              fill: 'backwards',
            }
          );
        }
      });
    }
  };

  const resolveCurrent = (kind: 'accept' | 'reject') => {
    const st = stateRef.current;
    if (st.busy || !st.list.length) return;
    const wasInTextarea = editing && document.activeElement === textareaRef.current;
    if (kind === 'accept') commitEditDraft();
    setEditing(false);
    if (wasInTextarea) focusTargetRef.current = 'card';
    lockBusy(420);
    const item = st.list[st.idx];
    const ghost = spawnGhost();
    if (kind === 'accept') {
      animateEl(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateY(2px) scale(.995)', opacity: 1, offset: 0.2 },
          { transform: 'translateY(16px) scale(.98)', opacity: 0, offset: 0.7 },
          { transform: 'translateY(22px) scale(.97)', opacity: 0 },
        ],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.stats.accepted++;
      onAccept?.(item, item.edited ?? item.suggestion);
    } else {
      ghost.style.transformOrigin = '0% 100%';
      animateEl(
        ghost,
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateX(-20px) rotate(-2deg)', opacity: 0, offset: 0.65 },
          { transform: 'translateX(-30px) rotate(-3deg)', opacity: 0 },
        ],
        { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).finished.then(() => ghost.remove());
      st.stats.rejected++;
      onReject?.(item);
    }
    st.last = { item, at: st.idx, kind };
    st.list.splice(st.idx, 1);
    if (st.idx >= st.list.length) st.idx = Math.max(0, st.list.length - 1);
    syncView(
      kind === 'accept'
        ? item.edited
          ? 'Accepted your edit.'
          : 'Accepted the suggestion.'
        : 'Rejected. The original text stays.'
    );
    requestAnimationFrame(revealCardIn);
    setUndoPill({
      verb:
        kind === 'accept'
          ? item.edited
            ? 'Edit accepted'
            : 'Suggestion accepted'
          : 'Suggestion rejected',
    });
    window.clearTimeout(timersRef.current.status);
    timersRef.current.status = window.setTimeout(clearUndoPill, 4200);
  };

  const restartAll = (animate = true) => {
    stateRef.current = makeInitialState();
    setEditing(false);
    clearUndoPill();
    syncView('', !demoActiveRef.current && animate);
    if (animate) {
      requestAnimationFrame(() => {
        if (cardRef.current) {
          animateEl(
            cardRef.current,
            [
              { transform: 'translateY(8px) scale(.985)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      });
    }
  };

  const actionHandlers: Record<string, () => void> = {
    accept: () => resolveCurrent('accept'),
    reject: () => resolveCurrent('reject'),
    edit: () => {
      const item = stateRef.current.list[stateRef.current.idx];
      if (!item || stateRef.current.busy) return;
      if (editing) return cancelEdit();
      setDraft(item.edited ?? item.suggestion);
      setEditing(true);
      if (!demoActiveRef.current) focusTargetRef.current = 'field';
      prevHeightRef.current = cardRef.current?.getBoundingClientRect().height ?? null;
    },
    prev: () => navigate(-1),
    next: () => navigate(1),
    restart: () => restartAll(),
  };

  const actionHandlersRef = useRef(actionHandlers);
  useLayoutEffect(() => {
    actionHandlersRef.current = actionHandlers;
  });

  const showTip = (el: HTMLElement, immediate = false) => {
    window.clearTimeout(timersRef.current.tip);
    const shouldInstant = tip.show || performance.now() - timersRef.current.lastHide < 400;
    const place = () => {
      const root = rootRef.current;
      if (!root) return;
      const instant = tipTargetRef.current !== null && tipTargetRef.current !== el;
      tipTargetRef.current = el;
      const er = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const z = getZoom(root);
      setTip({
        text: el.dataset.tip ?? '',
        kbd: el.dataset.kbd,
        x: (er.left - rr.left + er.width / 2) / z,
        y: (er.top - rr.top) / z - 8,
        show: true,
        instant,
      });
    };
    if (immediate || shouldInstant) place();
    else timersRef.current.tip = window.setTimeout(place, 450);
  };

  const hideTip = () => {
    window.clearTimeout(timersRef.current.tip);
    if (tipTargetRef.current) timersRef.current.lastHide = performance.now();
    tipTargetRef.current = null;
    setTip((prev) => ({ ...prev, show: false, instant: false }));
  };

  const typeChar = (ch: string) =>
    setDraft((prev) => prev.replace(/([.!?]?)$/, `${ch}$1`));

  const simHelpersRef = useRef({
    showTip: (el: HTMLElement) => showTip(el, true),
    hideTip,
    restart: restartAll,
    type: typeChar,
  });
  useLayoutEffect(() => {
    simHelpersRef.current = {
      showTip: (el: HTMLElement) => showTip(el, true),
      hideTip,
      restart: restartAll,
      type: typeChar,
    };
  });

  // Simulated cursor autoplay loop
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const runCounterRef = useRef(0);
  const cursorPosRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const stopDemo = useCallback(() => {
    if (runCounterRef.current % 2 !== 0) {
      runCounterRef.current++;
      demoActiveRef.current = false;
      cursorRef.current?.style.setProperty('opacity', '0');
      hoveredElRef.current?.classList.remove('sim-hover', 'sim-press');
      hoveredElRef.current = null;
      cursorPosRef.current = null;
      simHelpersRef.current.hideTip();
      setPlaying(false);
    }
  }, []);

  const runDemo = useCallback(async () => {
    const reduced = prefersReducedMotion();
    const token = (runCounterRef.current =
      runCounterRef.current % 2 === 0 ? runCounterRef.current + 1 : runCounterRef.current + 2);
    demoActiveRef.current = true;
    setPlaying(true);
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (token === runCounterRef.current ? res() : rej('stop')), ms)
      );
    const cursorEl = cursorRef.current!;
    const cursorSvg = cursorEl.querySelector('svg')!;
    const getCenter = (el: HTMLElement, rx = 0.55, ry = 0.6) => {
      const er = el.getBoundingClientRect();
      const rr = rootRef.current!.getBoundingClientRect();
      return { x: er.left - rr.left + er.width * rx, y: er.top - rr.top + er.height * ry };
    };
    const moveTo = async (pos: { x: number; y: number }, dur = 720) => {
      if (!cursorPosRef.current) {
        cursorPosRef.current = {
          x: Math.min(pos.x + 140, rootRef.current!.clientWidth - 24),
          y: pos.y + 120,
        };
      }
      cursorEl.style.opacity = '1';
      const anim = cursorEl.animate(
        [
          { transform: `translate(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px)` },
          { transform: `translate(${pos.x}px, ${pos.y}px)` },
        ],
        { duration: reduced ? 1 : dur, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }
      );
      cursorPosRef.current = pos;
      await anim.finished;
      if (token !== runCounterRef.current) throw 'stop';
    };
    const findActionBtn = (action: string) =>
      cardRef.current!.querySelector<HTMLElement>(`[data-action="${action}"]`)!;
    const clearHover = () => {
      hoveredElRef.current?.classList.remove('sim-hover');
      hoveredElRef.current = null;
      simHelpersRef.current.hideTip();
    };
    const hoverEl = async (el: HTMLElement) => {
      await moveTo(getCenter(el));
      if (hoveredElRef.current && hoveredElRef.current !== el) {
        hoveredElRef.current.classList.remove('sim-hover');
      }
      hoveredElRef.current = el;
      el.classList.add('sim-hover');
      simHelpersRef.current.showTip(el);
      await wait(380);
    };
    const pressEl = async (el: HTMLElement) => {
      cursorSvg.style.transform = 'scale(.82)';
      el.classList.add('sim-press');
      await wait(130);
      cursorSvg.style.transform = '';
      el.classList.remove('sim-press');
    };

    try {
      let first = true;
      for (;;) {
        simHelpersRef.current.restart(!first);
        first = false;
        await wait(2400);
        for (const step of REDLINE_SCRIPT) {
          if (step.length === 3) {
            const ta = cardRef.current!.querySelector('textarea');
            clearHover();
            if (ta) await moveTo(getCenter(ta, 0.8, 0.85));
            for (const ch of step[1]) {
              simHelpersRef.current.type(ch);
              await wait(reduced ? 0 : 42);
            }
            await wait(step[2]);
            continue;
          }
          const [act, delay] = step;
          const btn = findActionBtn(act);
          await hoverEl(btn);
          await pressEl(btn);
          actionHandlersRef.current[act]();
          await wait(delay);
        }
        clearHover();
        const cr = cardRef.current!.getBoundingClientRect();
        const rr = rootRef.current!.getBoundingClientRect();
        await moveTo({ x: cr.right - rr.left - 60, y: cr.bottom - rr.top + 50 }, 700);
        await wait(2000);
        const restartBtn = findActionBtn('restart');
        await hoverEl(restartBtn);
        await pressEl(restartBtn);
        clearHover();
        await wait(120);
      }
    } catch {
      // stopped
    }
  }, []);

  const replayDemo = useCallback(() => {
    stopDemo();
    runDemo();
  }, [runDemo, stopDemo]);

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => void runDemo(), 300);
    return () => {
      window.clearTimeout(t);
      stopDemo();
    };
  }, [autoplay, runDemo, stopDemo]);

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      demoActiveRef.current = true;
      restartAll(false);
      stopDemo();
      demoActiveRef.current = false;
    },
  });

  const triggerWithPress = (act: string) => {
    const btn = cardRef.current?.querySelector<HTMLButtonElement>(`[data-action="${act}"]`);
    if (btn?.disabled) return;
    if (btn) {
      btn.classList.add('sim-press');
      setTimeout(() => btn.classList.remove('sim-press'), 120);
    }
    actionHandlers[act]();
  };

  const stackDepth = Math.max(0, Math.min(3, len - 1));
  const cardLabel = cur ? `Redline ${idx + 1} of ${len}` : 'All redlines reviewed';
  const renderBtn = (
    action: string,
    tipText: string,
    kbd: string,
    cls: string,
    content: React.ReactNode,
    ariaLabel?: string,
    disabled?: boolean
  ) => (
    <button
      type="button"
      data-action={action}
      data-tip={tipText}
      data-kbd={kbd}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cls}
    >
      {content}
    </button>
  );

  const sectionPad = 'transition-[padding] duration-(--dur-slow) ease-(--ease-layout) p-3.5';
  const textCls = 'm-0 text-xs leading-6 text-pretty break-words text-muted-foreground';

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      className={cn('rui-rl relative flex w-full flex-col items-center', className)}
      onKeyDown={(e) => {
        if (e.altKey) return;
        const target = e.target as HTMLElement;
        if (target === textareaRef.current) {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            stopDemo();
            triggerWithPress('accept');
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            stopDemo();
            cancelEdit();
          }
          return;
        }
        if (e.metaKey || e.ctrlKey) return;
        const inBtn = target.closest('button');
        const map: Record<string, string> = {
          ArrowRight: 'next',
          ArrowLeft: 'prev',
          Escape: 'reject',
          e: 'edit',
          E: 'edit',
        };
        if (e.key === 'Enter' && !inBtn) map.Enter = 'accept';
        const act = map[e.key];
        if (act) {
          e.preventDefault();
          e.stopPropagation();
          stopDemo();
          if (!stateRef.current.list.length) return restartAll();
          triggerWithPress(act);
        }
      }}
    >
      <div
        className="relative w-full max-w-[665px] pt-[18px]"
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') stopDemo();
        }}
        onPointerDown={() => stopDemo()}
      >
        {[3, 2, 1].map((layer) => {
          const clamped = layer <= stackDepth ? layer : layer - 1;
          return (
            <div
              key={layer}
              aria-hidden="true"
              className={cn(
                'absolute h-12 border-[0.5px] border-border transition-[top,left,right,opacity,background-color,border-radius] duration-(--dur-slow) ease-(--ease-layout)',
                isModern ? 'rounded-xl bg-sidebar' : 'rounded-lg bg-background'
              )}
              style={{
                top: 18 - 6 * clamped,
                left: 5 * clamped,
                right: 5 * clamped,
                zIndex: 4 - layer,
                opacity: +(layer <= stackDepth),
              }}
            />
          );
        })}
        <div ref={ghostHostRef} className="contents" />
        <article
          ref={cardRef}
          tabIndex={0}
          aria-roledescription="redline"
          aria-label={cardLabel}
          onClick={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
            if (btn && !btn.disabled && btn.dataset.action) {
              stopDemo();
              actionHandlers[btn.dataset.action]();
            }
          }}
          onPointerOver={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tip]');
            if (btn && !btn.disabled) showTip(btn);
            else hideTip();
          }}
          onPointerLeave={hideTip}
          onFocus={(e) => {
            const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
            if (btn && btn.matches(':focus-visible')) showTip(btn, true);
          }}
          onBlur={hideTip}
          className={cn(
            'relative z-10 flex flex-col overflow-clip border-[0.5px] border-border shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] outline-none',
            'transition-[padding,border-radius,background-color] duration-(--dur-slow) ease-(--ease-layout)',
            'focus-visible:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
            isModern ? 'rounded-xl bg-sidebar p-1' : 'rounded-lg bg-background p-0'
          )}
        >
          <div
            className={cn(
              'flex min-h-10 items-center gap-2 transition-[padding,border-color] duration-(--dur-slow) ease-(--ease-layout)',
              isModern
                ? 'border-b-[0.5px] border-transparent py-1.5 pr-1.5 pl-2.5'
                : 'border-b-[0.5px] border-border py-2 pr-2.5 pl-3.5'
            )}
          >
            <RedlineSparkle />
            <p
              className="m-0 min-w-px flex-1 truncate bg-clip-text text-xs leading-4 font-[440] text-transparent uppercase"
              style={{ backgroundImage: 'var(--ai-gradient)', backgroundSize: '200% 100%' }}
            >
              {label}
            </p>
            {renderBtn(
              'prev',
              'Previous',
              '←',
              RL_NAV_BTN,
              <ChevronLeft strokeWidth={2} />,
              'Previous redline',
              isEmpty || idx <= 0
            )}
            {renderBtn(
              'next',
              'Next',
              '→',
              RL_NAV_BTN,
              <ChevronRight strokeWidth={2} />,
              'Next redline',
              isEmpty || idx >= len - 1
            )}
          </div>

          <div
            className={cn(
              'flex flex-col transition-[border-radius,background-color,box-shadow] duration-(--dur-slow) ease-(--ease-layout)',
              isModern
                ? 'rounded-lg bg-background shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
                : 'rounded-none'
            )}
          >
            {cur && diff ? (
              <>
                <div
                  role="group"
                  aria-label="Original"
                  className={cn(sectionPad, 'border-b-[0.5px] border-border')}
                >
                  <p data-text="true" className={textCls}>
                    <RedlineSegments segments={diff.before} kind="removed" />
                  </p>
                </div>
                <div
                  role={editing ? undefined : 'group'}
                  aria-label={editing ? undefined : 'Suggestion'}
                  className={sectionPad}
                >
                  {editing ? (
                    <>
                      <label htmlFor={fieldId} className="sr-only">
                        Edit the suggested text
                      </label>
                      <textarea
                        id={fieldId}
                        ref={textareaRef}
                        rows={2}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        aria-describedby={`${fieldId}-hint`}
                        className="-m-1.5 block min-h-12 w-[calc(100%+--spacing(3))] resize-none [field-sizing:content] overflow-hidden rounded-control border-[0.5px] border-[color-mix(in_oklab,var(--success)_45%,var(--background))] bg-background p-1.5 text-xs leading-6 text-foreground outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
                      />
                      <span id={`${fieldId}-hint`} className="sr-only">
                        Press Command or Control Enter to accept, Escape to cancel.
                      </span>
                    </>
                  ) : (
                    <p data-text="true" className={textCls}>
                      <RedlineSegments segments={diff.after} kind="added" />
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className={sectionPad}>
                <p data-text="true" className="m-0 text-sm leading-5 font-[440] text-foreground">
                  All redlines reviewed
                </p>
                <p data-text="true" className={cn(textCls, 'mt-1')}>
                  You reviewed {totalCount} suggestion{totalCount === 1 ? '' : 's'}:{' '}
                  {stats.accepted} accepted and {stats.rejected} rejected.
                </p>
              </div>
            )}
          </div>

          <div
            className={cn(
              'flex flex-wrap items-center gap-2 transition-[padding,background-color,border-color] duration-(--dur-slow) ease-(--ease-layout)',
              isModern
                ? 'border-t-[0.5px] border-transparent p-1.5 pt-2'
                : 'border-t-[0.5px] border-border bg-sidebar p-2.5'
            )}
          >
            {isEmpty ? (
              renderBtn(
                'restart',
                'Review again',
                '',
                cn(RL_SECONDARY_BTN, 'ml-auto'),
                <>
                  <RotateCcw strokeWidth={1.5} />
                  Review again
                </>
              )
            ) : (
              <>
                {editing
                  ? renderBtn(
                      'edit',
                      'Cancel edit',
                      'Esc',
                      RL_SECONDARY_BTN,
                      <>
                        <Undo2 strokeWidth={1.5} />
                        Cancel
                      </>
                    )
                  : renderBtn(
                      'edit',
                      'Edit suggestion',
                      'E',
                      RL_SECONDARY_BTN,
                      <>
                        <PencilLine strokeWidth={1.5} />
                        Edit
                      </>
                    )}
                <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                  {renderBtn(
                    'reject',
                    'Keep the original',
                    'Esc',
                    RL_GHOST_BTN,
                    <>
                      <X strokeWidth={1.5} />
                      Reject
                    </>
                  )}
                  {renderBtn(
                    'accept',
                    editing ? 'Accept your edit' : 'Accept the suggestion',
                    editing ? '⌘↵' : '↵',
                    RL_PRIMARY_BTN,
                    <>
                      <Check strokeWidth={1.5} />
                      Accept Edit
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </article>

        <div
          data-undo-pill="true"
          className="pointer-events-none absolute top-[calc(100%+14px)] right-0 left-0 flex justify-center"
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
              if (undoPill) {
                timersRef.current.status = window.setTimeout(clearUndoPill, 2000);
              }
            }}
          >
            {undoPill && (
              <span className="truncate font-[440] text-foreground">{undoPill.verb}</span>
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
                st.stats[kind === 'accept' ? 'accepted' : 'rejected']--;
                st.list.splice(at, 0, item);
                st.idx = at;
                setEditing(false);
                focusTargetRef.current = 'card';
                syncView('Undone.');
                onUndo?.(item, kind);
                const fromTransform =
                  kind === 'accept'
                    ? 'translateY(22px) scale(.97)'
                    : 'translateX(-30px) rotate(-3deg)';
                requestAnimationFrame(() => {
                  const card = cardRef.current!;
                  card.style.transformOrigin = kind === 'accept' ? '' : '0% 100%';
                  animateEl(
                    card,
                    [
                      { transform: fromTransform, opacity: 0 },
                      { transform: 'none', opacity: 1 },
                    ],
                    { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                  ).finished.then(() => {
                    card.style.transformOrigin = '';
                  });
                });
                clearUndoPill();
              }}
              className={cn(
                RL_BTN_BASE,
                'h-5 rounded-full border-[0.5px] border-border bg-background px-2 text-[11px] font-[440] text-foreground shadow-xs hover:bg-muted'
              )}
            >
              Undo
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-0 left-0 z-50 flex origin-bottom items-center gap-1.5 rounded-sm bg-foreground py-1 pr-1.5 pl-2 text-[11px] leading-4 font-[440] whitespace-nowrap text-background',
          tip.instant
            ? 'transition-none'
            : 'transition-[opacity,transform,translate,scale,rotate] duration-[140ms,240ms] ease-[ease,cubic-bezier(.22,1,.36,1)]'
        )}
        style={{
          left: tip.x,
          top: tip.y,
          transform: `translate(-50%, calc(-100% + ${3 * Number(!tip.show)}px)) scale(${tip.show ? 1 : 0.96})`,
          opacity: Number(Boolean(tip.show)),
        }}
      >
        <span>{tip.text}</span>
        {tip.kbd && (
          <kbd className="rounded-xs bg-background/15 px-1 font-sans text-[10px] leading-[14px] text-background/80">
            {tip.kbd}
          </kbd>
        )}
      </div>

      <div
        ref={cursorRef}
        aria-hidden="true"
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
        {liveMsg}
      </p>
    </div>
  );
}

const DEFAULT_REDLINES: RedlineItem[] = [
  {
    id: 'liability-cap',
    original:
      "In no event shall Vendor's aggregate liability arising out of or related to this Agreement exceed the total amount paid by Customer hereunder in the three (3) months preceding the first incident out of which the liability arose.",
    suggestion:
      "In no event shall Vendor's aggregate liability arising out of or related to this Agreement exceed the total amount paid by Customer hereunder in the twelve (12) months preceding the first incident out of which the liability arose, or one million dollars ($1,000,000), whichever is greater.",
  },
  {
    id: 'termination-notice',
    original:
      "Either party may terminate this Agreement for convenience upon fifteen (15) days' notice to the other party.",
    suggestion:
      "Either party may terminate this Agreement for convenience upon sixty (60) days' prior written notice to the other party.",
  },
  {
    id: 'data-deletion',
    original:
      'Upon termination, Vendor may retain Customer Data for as long as reasonably necessary for its business purposes.',
    suggestion:
      "Upon termination, Vendor shall delete all Customer Data within thirty (30) days and certify the deletion in writing upon Customer's request.",
  },
  {
    id: 'governing-law',
    original:
      'This Agreement shall be governed by the laws of the State of Delaware, without regard to its conflict of laws principles.',
    suggestion:
      'This Agreement shall be governed by the laws of the State of New York, without regard to its conflict of laws principles, and the parties submit to the exclusive jurisdiction of its courts.',
  },
];

function AiSuggestedRedlineDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <AiSuggestedRedline autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_REDLINES}
      variant={variant || 'classic'}
      className="pb-10"
    />
  );
}

// ============================================================================
// 8. appearance-switch
// ============================================================================

export type AppearanceMode = 'light' | 'dark' | 'system';

const APPEARANCE_OPTIONS: Array<{
  value: AppearanceMode;
  label: string;
  Icon: React.ComponentType<{ strokeWidth?: number; absoluteStrokeWidth?: boolean; 'aria-hidden'?: boolean }>;
}> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function useResolvedAppearance(mode: AppearanceMode): 'light' | 'dark' {
  const prefersDark = useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    () => false
  );
  return mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
}

export function AppearanceSwitch({
  value,
  defaultValue = 'system',
  onValueChange,
  label = 'Appearance',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  value?: AppearanceMode;
  defaultValue?: AppearanceMode;
  onValueChange?: (mode: AppearanceMode) => void;
  label?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(ref);
  const [internal, setInternal] = useState<AppearanceMode>(defaultValue);
  const current = value ?? internal;
  const [liveMsg, setLiveMsg] = useState('');

  const select = (next: AppearanceMode, quiet = false) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (!quiet) {
      const item = APPEARANCE_OPTIONS.find((o) => o.value === next);
      setLiveMsg(`${item?.label} appearance.`);
    }
  };

  const [playing, setPlaying] = useState(autoplay);
  useEffect(() => {
    if (!playing) return;
    const seq: AppearanceMode[] = ['dark', 'system', 'light'];
    let idx = 0;
    const t = window.setInterval(() => select(seq[idx++ % seq.length], true), 1600);
    return () => window.clearInterval(t);
  }, [playing]);

  const pause = () => {
    if (playing) setPlaying(false);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause,
    replay: () => {
      select(defaultValue, true);
      setPlaying(true);
    },
    reset: () => {
      setPlaying(false);
      select(defaultValue, true);
    },
  });

  const activeIdx = Math.max(
    0,
    APPEARANCE_OPTIONS.findIndex((o) => o.value === current)
  );

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      data-style={resolved}
      onKeyDown={(e) => {
        const step =
          e.key === 'ArrowRight' || e.key === 'ArrowDown'
            ? 1
            : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
              ? -1
              : 0;
        const nextIdx =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? APPEARANCE_OPTIONS.length - 1
              : step
                ? (activeIdx + step + APPEARANCE_OPTIONS.length) % APPEARANCE_OPTIONS.length
                : -1;
        if (nextIdx < 0) return;
        e.preventDefault();
        pause();
        select(APPEARANCE_OPTIONS[nextIdx].value);
        ref.current?.querySelectorAll<HTMLElement>('[role=radio]')[nextIdx]?.focus();
      }}
      onPointerDown={pause}
      {...tip.handlers}
      className={cn(
        'rui-appearance-switch relative inline-flex items-center p-[3px] rounded-[var(--radius)]',
        isModern ? 'border-[0.5px] border-border bg-background shadow-xs' : 'bg-muted',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[3px] left-[3px] size-[26px] rounded-[calc(var(--radius)-2px*var(--radius-grow))] transition-transform duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none',
          isModern
            ? 'bg-muted'
            : 'bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)]'
        )}
        style={{ transform: `translateX(${26 * activeIdx}px)` }}
      />
      {APPEARANCE_OPTIONS.map((opt, idx) => {
        const checked = idx === activeIdx;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={opt.label}
            data-tip={opt.label}
            tabIndex={checked ? 0 : -1}
            onClick={() => {
              pause();
              select(opt.value);
            }}
            className={cn(
              'relative z-10 flex size-[26px] cursor-pointer items-center justify-center rounded-[calc(var(--radius)-2px*var(--radius-grow))] transition-colors duration-(--dur-fast) [&_svg]:size-4',
              'outline-none focus-visible:shadow-[0_0_0_2px_var(--focus)]',
              checked ? 'text-foreground' : 'text-foreground/70 hover:text-foreground'
            )}
          >
            <opt.Icon {...ICON_1PX} aria-hidden={true} />
          </button>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {liveMsg}
      </span>
      {tip.node}
    </div>
  );
}

function AppearanceSwitchDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const [mode, setMode] = useState<AppearanceMode>('light');
  const resolvedMode = useResolvedAppearance(mode);
  return (
    <div className="relative flex w-full items-center justify-center">
      <div
        aria-hidden="true"
        data-theme={resolvedMode}
        className={cn(
          'absolute inset-0 bg-sidebar transition-colors duration-(--dur-slow) ease-(--ease-in-out) motion-reduce:transition-none',
          resolvedMode === 'dark' && 'dark'
        )}
        style={{ colorScheme: resolvedMode }}
      />
      <div
        data-theme={resolvedMode}
        className={cn(
          'relative flex min-h-[220px] w-full items-center justify-center px-4 py-10',
          resolvedMode === 'dark' && 'dark'
        )}
        style={{ colorScheme: resolvedMode }}
      >
        <AppearanceSwitch autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
          value={mode}
          onValueChange={setMode}
          variant={variant === 'modern' ? 'modern' : 'classic'}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 9. application-card-1
// ============================================================================

export interface AppCardItem {
  id: string;
  name: string;
  icon?: React.ReactNode;
  badge?: { label: string; tone?: 'success' | 'warning' | 'danger' };
  description?: string;
  href: string;
  external?: boolean;
}

const APP_CARD_RADIUS = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const APP_TONE_DOT: Record<'success' | 'warning' | 'danger', string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
};

function AppIconBadge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-6 place-items-center rounded-sm text-white [&_svg]:size-3.5"
      style={{ background: color }}
    >
      {children}
    </span>
  );
}

function AppStatusPill({
  badge,
}: {
  badge: { label: string; tone?: 'success' | 'warning' | 'danger' };
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 text-[10px] leading-[11px] text-muted-foreground shadow-xs',
        badge.tone ? 'pl-1.5' : 'pl-2'
      )}
    >
      {badge.tone && (
        <span
          aria-hidden="true"
          className={cn('size-1.5 shrink-0 rounded-full', APP_TONE_DOT[badge.tone])}
        />
      )}
      {badge.label}
    </span>
  );
}

export function ApplicationCard({
  app,
  variant,
  lines = 2,
  onSelect,
  simHover,
  className,
}: {
  app: AppCardItem;
  variant?: 'classic' | 'modern';
  lines?: number;
  onSelect?: (app: AppCardItem) => void;
  simHover?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const isModern = resolved === 'modern';
  const id = useId();

  const header = (
    <span className="flex items-center gap-3">
      {app.icon && (
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-sm shadow-xs [&>img]:size-full [&>img]:object-cover"
        >
          {app.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <a
          href={app.href}
          target={app.external ? '_blank' : undefined}
          rel={app.external ? 'noopener noreferrer' : undefined}
          onClick={() => onSelect?.(app)}
          aria-describedby={app.description ? `${id}-d` : undefined}
          className="min-w-0 text-sm leading-5 font-[440] text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']"
        >
          {app.name}
          {app.external && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
        {app.badge && <AppStatusPill badge={app.badge} />}
      </span>
      <ArrowUpRight
        {...ICON_1PX}
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-fast) group-hover/app:translate-x-px group-hover/app:-translate-y-px group-has-[a:focus-visible]/app:translate-x-px group-has-[a:focus-visible]/app:-translate-y-px group-data-sim/app:translate-x-px group-data-sim/app:-translate-y-px motion-reduce:transition-none"
      />
    </span>
  );

  const desc = app.description ? (
    <span
      id={`${id}-d`}
      data-app-desc="true"
      className="overflow-hidden text-xs leading-5 text-muted-foreground"
      style={{
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: lines,
      }}
    >
      {app.description}
    </span>
  ) : null;

  return (
    <div
      ref={ref}
      data-focus-ring="true"
      data-style={resolved}
      data-sim={simHover || undefined}
      className={cn(
        'rui-app-card group/app relative flex w-full flex-col text-left transition-shadow duration-(--dur-base) ease-(--ease-out)',
        'shadow-xs hover:shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] data-sim:shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('gap-3 border-[0.5px] border-border bg-card p-3.5', APP_CARD_RADIUS),
        'has-[a:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
        className
      )}
    >
      {isModern ? (
        <>
          <span className="block px-2.5 pt-2.5 pb-2">{header}</span>
          {desc && (
            <span
              className={cn(
                'flex border-[0.5px] border-border bg-background px-3.5 py-3 shadow-xs',
                APP_CARD_RADIUS
              )}
            >
              {desc}
            </span>
          )}
        </>
      ) : (
        <>
          {header}
          {desc}
        </>
      )}
    </div>
  );
}

export function ApplicationCards({
  apps,
  label,
  variant,
  lines,
  onSelect,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  apps: AppCardItem[];
  label?: string;
  variant?: 'classic' | 'modern';
  lines?: number;
  onSelect?: (app: AppCardItem) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const [simIdx, setSimIdx] = useState(-1);
  const activeRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const lenRef = useRef(apps.length);

  useLayoutEffect(() => {
    lenRef.current = apps.length;
  });

  const stop = useCallback(() => {
    if (activeRef.current) {
      activeRef.current = false;
      setPlaying(false);
      setSimIdx(-1);
    }
  }, []);

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || apps.length < 1) return;
    activeRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && activeRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1000);
        for (;;) {
          for (let i = 0; i < lenRef.current; i++) {
            setSimIdx(i);
            await wait(1400);
          }
          setSimIdx(-1);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      activeRef.current = false;
      setPlaying(false);
      setSimIdx(-1);
    };
  }, [autoplay, runId, apps.length]);

  const replay = () => {
    stop();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  return (
    <ul
      ref={ref}
      aria-label={label}
      data-style={resolved}
      onPointerDown={stop}
      onFocus={stop}
      className={cn(
        'rui-app-cards m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-3 p-0',
        className
      )}
    >
      {apps.map((app, idx) => (
        <li key={app.id} className="flex">
          <ApplicationCard
            app={app}
            variant={resolved}
            lines={lines}
            onSelect={onSelect}
            simHover={simIdx === idx}
          />
        </li>
      ))}
    </ul>
  );
}

const APP_ICON_PROPS = { strokeWidth: 2, absoluteStrokeWidth: true } as const;
const DEFAULT_APPS: AppCardItem[] = [
  {
    id: 'ledger',
    name: 'Ledger MCP',
    icon: (
      <AppIconBadge color="#4f46e5">
        <CreditCard {...APP_ICON_PROPS} />
      </AppIconBadge>
    ),
    badge: { label: 'Essential' },
    description:
      'Manage payments from your agent: take charges, track revenue and look into refunds, all in one place.',
    href: '#ledger',
  },
  {
    id: 'relay',
    name: 'Relay',
    icon: (
      <AppIconBadge color="#7c3aed">
        <MessagesSquare {...APP_ICON_PROPS} />
      </AppIconBadge>
    ),
    badge: { label: 'Disconnected', tone: 'warning' },
    description:
      "Bring your team's conversations in: read channels, post updates and share files without leaving the app.",
    href: '#relay',
  },
  {
    id: 'cadence',
    name: 'Cadence Calendar',
    icon: (
      <AppIconBadge color="#2563eb">
        <CalendarDays {...APP_ICON_PROPS} />
      </AppIconBadge>
    ),
    badge: { label: 'Connected', tone: 'success' },
    description:
      'Keep your schedule in sync: see events, set reminders and find a time that works for everyone you invite to a meeting.',
    href: '#cadence',
  },
  {
    id: 'gridline',
    name: 'Gridline Sheets',
    icon: (
      <AppIconBadge color="#087443">
        <Sheet {...APP_ICON_PROPS} />
      </AppIconBadge>
    ),
    badge: { label: 'Essential' },
    description:
      'Read and update spreadsheets: formulas, pivot tables and charts, so your agent can work with the numbers your team already keeps.',
    href: '#gridline',
  },
];

function ApplicationCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-10">
      <ApplicationCards autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} apps={DEFAULT_APPS} label="Integrations" variant={variant || 'classic'} />
    </div>
  );
}

// ============================================================================
// 10. avatar-stack-small
// ============================================================================

export interface StackPerson {
  id: string;
  name: string;
  detail?: string;
  image?: string;
}

export function AvatarStackSmall({
  people,
  max = 5,
  size = 16,
  label = 'People',
  onSelect,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  people: StackPerson[];
  max?: number;
  size?: number;
  label?: string;
  onSelect?: (person: StackPerson) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const isModern = resolved === 'modern';
  const shown = people.length > max ? people.slice(0, max) : people;
  const overflow = people.slice(shown.length);

  const items: Array<{
    key: string;
    tip: string;
    spoken: string;
    person?: StackPerson;
    more?: number;
  }> = shown.map((p) => ({
    key: p.id,
    tip: p.detail ? `${p.name} · ${p.detail}` : p.name,
    spoken: p.detail ? `${p.name}, ${p.detail}.` : `${p.name}.`,
    person: p,
  }));

  if (overflow.length) {
    const names = overflow.map((p) => p.name).join(', ');
    items.push({
      key: 'more',
      tip: names,
      spoken: `${overflow.length} more: ${names}.`,
      more: overflow.length,
    });
  }

  const expandedSize = Math.round(1.25 * size);
  const overlap = Math.round(0.375 * size);
  const gap = Math.max(2, Math.round(size / 4));
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [liveMsg, setLiveMsg] = useState('');
  const focusedRef = useRef(false);
  const [playing, setPlaying] = useState(autoplay);

  useEffect(() => {
    if (!playing) return;
    const seq: Array<number | null> = [...items.map((_, i) => i), null, null];
    let step = 0;
    const t = window.setInterval(() => setActiveIdx(seq[step++ % seq.length]), 900);
    return () => window.clearInterval(t);
  }, [playing, items.length]);

  const pause = () => {
    if (playing) setPlaying(false);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause,
    replay: () => {
      setActiveIdx(null);
      setPlaying(true);
    },
    reset: () => {
      setPlaying(false);
      setActiveIdx(null);
    },
  });

  const focusItem = (idx: number) => {
    setActiveIdx(idx);
    setLiveMsg(items[idx].spoken);
  };

  const triggerSelect = (idx: number) => {
    const p = items[idx]?.person;
    if (p && onSelect) onSelect(p);
  };

  const ringShadow = isModern
    ? 'shadow-[0_0_0_1px_var(--background),inset_0_0_0_0.5px_rgb(0_0_0/.14)]'
    : 'shadow-[0_0_0_1px_var(--background),0_1px_2px_0_rgb(0_0_0/.05),0_1px_3px_0_rgb(0_0_0/.06)]';

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label={`${label}, ${people.length} ${people.length === 1 ? 'person' : 'people'}`}
      data-style={resolved}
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
          triggerSelect(activeIdx);
          return;
        } else if (e.key === 'Escape' && activeIdx !== null) {
          setActiveIdx(null);
          return;
        }
        if (next >= 0) {
          e.preventDefault();
          pause();
          focusItem(next);
        }
      }}
      onFocus={(e) => {
        focusedRef.current = true;
        if (
          e.target === e.currentTarget &&
          e.currentTarget.matches(':focus-visible') &&
          activeIdx === null
        ) {
          pause();
          focusItem(0);
        }
      }}
      onBlur={() => {
        focusedRef.current = false;
        setActiveIdx(null);
      }}
      onPointerDown={pause}
      onPointerLeave={() => {
        if (!focusedRef.current) setActiveIdx(null);
      }}
      className={cn(
        'rui-avatar-stack-small relative inline-flex items-center rounded-full p-0.5',
        FOCUS_RING,
        className
      )}
      style={{ height: expandedSize + 4 }}
    >
      {items.map((item, i) => {
        const isActive = i === activeIdx;
        const isSeparated = activeIdx !== null && (i === activeIdx || i === activeIdx + 1);
        const dim = isActive ? expandedSize : size;
        return (
          <span
            key={item.key}
            role="img"
            aria-label={item.spoken.slice(0, -1)}
            onPointerEnter={() => {
              pause();
              setActiveIdx(i);
            }}
            onClick={() => triggerSelect(i)}
            className={cn(
              'relative shrink-0 rounded-full transition-[margin,width,height] duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none',
              onSelect && item.person && 'cursor-pointer'
            )}
            style={{
              width: item.more && item.more > 9 ? dim + 6 : dim,
              height: dim,
              marginLeft: i === 0 ? 0 : isSeparated ? gap : -overlap,
              zIndex: isActive ? items.length + 1 : i + 1,
            }}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-full items-center justify-center overflow-hidden rounded-full bg-cover bg-center font-[500] text-foreground select-none',
                !item.person?.image && 'bg-muted',
                ringShadow
              )}
              style={{
                backgroundImage: item.person?.image ? `url("${item.person.image}")` : undefined,
                fontSize: Math.max(8, Math.round(0.5 * dim)),
                lineHeight: 1,
              }}
            >
              {item.more
                ? `+${item.more}`
                : item.person?.image
                  ? null
                  : item.person?.name.trim().charAt(0).toUpperCase()}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-full mb-2 rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background',
                'transition-[opacity,transform,visibility] duration-[140ms,240ms,140ms] ease-[ease,cubic-bezier(.22,1,.36,1),ease] motion-reduce:transition-none',
                i === 0
                  ? 'left-0 origin-bottom-left'
                  : i === items.length - 1
                    ? 'right-0 origin-bottom-right'
                    : 'left-1/2 origin-bottom',
                isActive ? 'visible' : 'invisible'
              )}
              style={{
                opacity: Number(isActive),
                transform: `translate(${i === 0 || i === items.length - 1 ? '0' : '-50%'}, ${3 * Number(!isActive)}px) scale(${isActive ? 1 : 0.96})`,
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

const DEFAULT_EDITORS: StackPerson[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    detail: 'Product design',
    image:
      'data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAAAQCACdASooACgAPp1Em0mlo6khJyyRIBOJZgCpJvtB77H5kVhbvwF6WRiF6ifcVoHlCK2oZw7tr6XxTMq55XksCdpQOY5fYa4gAP7vt3vfR9kVAScO8aeXSHDrD6KGVxLp1HHFKVa4F94+17pRiYc2pAd4qpgZS8guK5+YgYJGBU6qr1ScmsDCLqsjHhUpodLfQPYPf45derjPWvyJCHYVMwTNtTc+zQwwtjTq8LYzQndXKl7QwQQiCHQAAA==',
  },
  {
    id: 'daniel',
    name: 'Daniel Okafor',
    detail: 'Engineering',
    image:
      'data:image/webp;base64,UklGRvoAAABXRUJQVlA4IO4AAABQCQCdASooACgAPpE6lkgloyIhMcwAsBIJbACdMri4T7JxDvS5k+rfhJnakk+WSvQfvCY2hnUdA9WZ0wmOTV+GCEzhIskz0GruaAGWS0eyBrSkAAD+oMdJcJkD993O3J4P/zi3PftN96RESS/HrgyGL24wsZeZ2l06ErSZoDqJL8Cw8FESgZ30yQmaVESPFIl8MIgSg+ywXTDgN6A+Rt/XqMIdF/4bQXJlcvRZJEU1MTyfFJOd95g0cnjsecj4I2Ml6pF9P3NZiraWqIb1XU6TDH/MYcW+X8E4ym3ZSfREB0Q5Lnaky48iBtKZsIAA',
  },
  {
    id: 'sofia',
    name: 'Sofia Marín',
    detail: 'Marketing',
    image:
      'data:image/webp;base64,UklGRuwAAABXRUJQVlA4IOAAAABQCQCdASooACgAPp1EnUolo6KhpytosBOJagCdMzj6D8pyC2BHi/1vcjAKCt9ccJC44iiis5cn8VRXGcSBfV81feFNU+V6fhsAliRyDXJRKd1DwAD+1Kbknwcv3m1kphiwf/QYploNTbvVgfO6W34nLysrkVWpjQSRMhiaZvq571+ZvwZSkMF31/CiEvm4TujBpObBMu6qH1qRXbtiBzZUyBX7VhuCV1SJPKhJXNvCIz7Lam8tnUwUslf4IQRfU34BCLWF5X/KtfjVLy5nxb3GkCNB/OnkiuRsMtLATsOAAA==',
  },
  {
    id: 'liam',
    name: 'Liam Becker',
    detail: 'Sales',
    image:
      'data:image/webp;base64,UklGRr4AAABXRUJQVlA4ILIAAADQBQCdASooACgAPo04lEg6IyIhNVqtU0ARiWI4AAnTMvgsksyCBDnjpuHEwOAD02svlfMCuT0AAP7wNKfX1rptqLcGZLcKYJ6elF4JguW/PRlTXBpb4mlMzvuNY9GFcUHbyH5aYISEXzcbSYRDz1Pquq8OBzi9WZ/VNskrmr01V9/WL5pPDKopFbNNjgTVKw5zRP7lZsFR2XGcNWvKuCH52DRZxu1yfxSLS08Pww691YAA',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    detail: 'Customer success',
    image:
      'data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAADwAwCdASooACgAPp1KnkwlpCKlI4oAsBOJYgCl26ItwAjcy/l7gtRwAP7z1GfPIv0K1aNgpSwDmBmomcyDZZpwa9Zol4CyC9NYYfa1jWn3sfLF67Z9qCtH5bsomwl+Ly/sBpCcdQeL+SEmdytsFkmAnDWrEB2DO23xqQP7bfdZeqq/VYf8E1vFJ4Jqy/wAAAA=',
  },
];

function AvatarStackSmallDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[300px] w-full items-center justify-center px-4 py-12">
      <AvatarStackSmall autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        people={DEFAULT_EDITORS}
        label="Editors"
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 11. basic-code-block
// ============================================================================

type TokenKind = 'plain' | 'punct' | 'keyword' | 'name' | 'string' | 'tag' | 'fn' | 'comment' | 'number';

const CB_KEYWORDS = new Set(
  'const let var function return if else for while do switch case break continue import from export default async await new class extends type interface as of in typeof instanceof try catch finally throw yield void delete this super static get set enum implements declare readonly keyof satisfies'.split(
    ' '
  )
);
const CB_LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);
const CB_TSX_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(<\/?)([A-Za-z][\w.:-]*)|(\b\d[\d_.]*(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)|(=>|===|!==|==|!=|&&|\|\||\?\?|\.\.\.|[=!+\-*/%<>?:&|])|([{}()[\];,.])|(\s+)|(.)/g;

const CB_BTN = cn(
  'grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-pressed:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  FOCUS_RING
);

const CB_TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: '',
  punct: '',
  keyword: 'text-(--cb-keyword)',
  name: 'text-(--cb-name)',
  string: 'text-(--cb-string)',
  tag: 'text-(--cb-tag)',
  fn: 'text-(--cb-fn)',
  comment: 'text-(--cb-comment) italic',
  number: 'text-(--cb-name)',
};

function tokenizeCode(code: string, language: string): Array<Array<{ text: string; kind: TokenKind }>> {
  let flat: Array<{ text: string; kind: TokenKind }> = [];
  if (language === 'text') {
    flat = [{ text: code, kind: 'plain' }];
  } else if (language === 'json') {
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\b\d[\d.]*(?:e[+-]?\d+)?\b)|\b(true|false|null)\b|(\s+)|(.)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(code))) {
      const [full, str, colon, num, bool, ws, other] = m;
      if (str) {
        flat.push({ text: str, kind: colon ? 'name' : 'string' });
        if (colon) flat.push({ text: colon, kind: 'plain' });
      } else if (num || bool) {
        flat.push({ text: full, kind: 'name' });
      } else {
        flat.push({ text: other ?? ws ?? full, kind: 'plain' });
      }
    }
  } else if (language === 'css') {
    const re =
      /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(--?[\w-]+)(?=\s*:)|(@[\w-]+)|(#[0-9a-fA-F]{3,8}\b|-?\b\d[\d.]*(?:px|rem|em|%|ms|s|deg|vh|vw)?\b)|([\w-]+)(?=\()|(\s+)|(.)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(code))) {
      const [full, comment, str, prop, atRule, num, fn] = m;
      flat.push({
        text: full,
        kind: comment
          ? 'comment'
          : str
            ? 'string'
            : prop
              ? 'name'
              : atRule
                ? 'keyword'
                : num
                  ? 'name'
                  : fn
                    ? 'fn'
                    : 'plain',
      });
    }
  } else if (language === 'bash') {
    const re = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|(^|\n|&&\s*|\|\s*)([\w./-]+)|(\s-{1,2}[\w-]+)|(\$\{?\w+\}?)|(\s+)|(.)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(code))) {
      const [full, comment, str, prefix, cmd, flag, varRef] = m;
      if (comment) flat.push({ text: comment, kind: 'comment' });
      else if (str) flat.push({ text: str, kind: 'string' });
      else if (cmd !== undefined) {
        flat.push({ text: prefix, kind: 'keyword' }, { text: cmd, kind: 'fn' });
      } else if (flag) flat.push({ text: flag, kind: 'name' });
      else if (varRef) flat.push({ text: varRef, kind: 'name' });
      else flat.push({ text: full, kind: 'plain' });
    }
  } else {
    let m: RegExpExecArray | null;
    let inTag = false;
    let afterDecl = false;
    CB_TSX_RE.lastIndex = 0;
    while ((m = CB_TSX_RE.exec(code))) {
      const [full, comment, str, tagOpen, tagName, num, ident, op, punct, ws] = m;
      const nextChar = code.slice(CB_TSX_RE.lastIndex).match(/^\s*(.)/)?.[1];
      let prevNonWs: { text: string; kind: TokenKind } | undefined;
      let sawNewline = false;
      for (let i = flat.length - 1; i >= 0; i--) {
        if (/^\s+$/.test(flat[i].text)) {
          if (flat[i].text.includes('\n')) sawNewline = true;
          continue;
        }
        prevNonWs = flat[i];
        break;
      }
      const isLt =
        Boolean(prevNonWs) &&
        !sawNewline &&
        (/^[\w$]+$/.test(prevNonWs!.text) || prevNonWs!.text === ')' || prevNonWs!.text === ']') &&
        !CB_KEYWORDS.has(prevNonWs!.text);

      if (comment) {
        flat.push({ text: comment, kind: 'comment' });
      } else if (str) {
        flat.push({ text: str, kind: 'string' });
      } else if (tagOpen && tagName && !isLt) {
        flat.push({ text: tagOpen, kind: 'plain' }, { text: tagName, kind: 'tag' });
        inTag = true;
      } else if (tagOpen) {
        flat.push({ text: tagOpen, kind: 'keyword' });
        CB_TSX_RE.lastIndex -= tagName?.length ?? 0;
      } else if (num) {
        flat.push({ text: num, kind: 'name' });
      } else if (ident) {
        let fullIdent = ident;
        if (inTag) {
          const hyphenated = code.slice(CB_TSX_RE.lastIndex).match(/^(?:-[\w$]+)+/)?.[0];
          if (hyphenated) {
            fullIdent += hyphenated;
            CB_TSX_RE.lastIndex += hyphenated.length;
          }
        }
        const afterIdent = code.slice(CB_TSX_RE.lastIndex).match(/^\s*(.)/)?.[1];
        let kind: TokenKind = 'plain';
        if (CB_KEYWORDS.has(ident)) kind = 'keyword';
        else if (CB_LITERALS.has(ident) || (inTag && afterIdent === '=')) kind = 'name';
        else if (afterIdent === '(') kind = 'fn';
        else if (afterDecl) kind = 'name';
        else if (prevNonWs?.text === '.') kind = 'plain';
        if (ident === 'const' || ident === 'let' || ident === 'var') afterDecl = true;
        flat.push({ text: fullIdent, kind });
      } else if (op) {
        if (op === '=' || op === '=>') afterDecl = false;
        if (inTag && op === '>') {
          inTag = false;
          flat.push({ text: op, kind: 'plain' });
        } else if (inTag && op === '/' && nextChar === '>') {
          flat.push({ text: op, kind: 'plain' });
        } else {
          flat.push({ text: op, kind: 'keyword' });
        }
      } else if (punct) {
        flat.push({
          text: punct,
          kind: inTag && (punct === '{' || punct === '}') ? 'keyword' : 'plain',
        });
      } else if (ws) {
        flat.push({ text: ws, kind: 'plain' });
      } else {
        flat.push({ text: full, kind: 'plain' });
      }
    }
  }

  const lines: Array<Array<{ text: string; kind: TokenKind }>> = [[]];
  for (const tok of flat) {
    tok.text.split('\n').forEach((part, idx) => {
      if (idx > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind: tok.kind });
    });
  }
  return lines;
}

export function BasicCodeBlock({
  code,
  language = 'tsx',
  label = 'Code',
  lineNumbers = true,
  wrap = false,
  wrapToggle = false,
  highlight = [],
  onCopy,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  code: string;
  language?: string;
  label?: string;
  lineNumbers?: boolean;
  wrap?: boolean;
  wrapToggle?: boolean;
  highlight?: number[];
  onCopy?: (code: string) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);
  const lines = useMemo(() => tokenizeCode(code, language), [code, language]);
  const [wrapped, setWrapped] = useState(wrap);
  const [simHighlight, setSimHighlight] = useState<number[] | null>(null);
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'copy' | null>(null);
  const demoActiveRef = useRef(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);

  const handleCopy = async (quiet = false) => {
    try {
      if (!quiet) await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    if (!quiet) onCopy?.(code);
    if (!demoActiveRef.current) setLiveMsg('Code copied.');
  };

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);
  useEffect(() => tip.refresh(), [copied, wrapped, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({ count: lines.length, copy: handleCopy });

  useLayoutEffect(() => {
    latestRef.current = { count: lines.length, copy: handleCopy };
  });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimHighlight(null);
      setSimBtn(null);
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
        await wait(1200);
        for (;;) {
          const total = latestRef.current.count;
          for (let i = 1; i <= total; i += 3) {
            setSimHighlight(
              Array.from({ length: Math.min(3, total - i + 1) }, (_, k) => i + k)
            );
            await wait(900);
          }
          setSimHighlight(null);
          await wait(500);
          setSimBtn('copy');
          await wait(420);
          setSimBtn(null);
          latestRef.current.copy(true);
          await wait(2600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      demoActiveRef.current = false;
      setPlaying(false);
      setSimHighlight(null);
      setSimBtn(null);
    };
  }, [autoplay, runId]);

  const resetDemo = () => {
    stopDemo();
    setCopied(false);
    setWrapped(wrap);
  };

  const replayDemo = () => {
    resetDemo();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const highlighted = new Set(simHighlight ?? highlight);
  const digits = String(lines.length).length;
  const gutterBg = cn(
    'sticky left-0 z-[1] border-r-[0.5px] border-border',
    isModern ? 'bg-sidebar' : 'bg-background'
  );

  const spacerRow = (
    <span aria-hidden="true" className="grid h-5 grid-cols-[auto_1fr]">
      {lineNumbers ? (
        <span className={gutterBg} style={{ minWidth: `calc(${digits}ch + 2rem)` }} />
      ) : (
        <span />
      )}
      <span />
    </span>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-basic-code-block relative w-full max-w-[640px] text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border',
        className
      )}
    >
      <style>{`
        .rui-basic-code-block { --cb-keyword: #c4161c; --cb-name: #0550ae; --cb-string: #0a3069; --cb-tag: #116329; --cb-fn: #7038d0; --cb-comment: #57606a; }
        .dark .rui-basic-code-block, [data-theme="dark"] .rui-basic-code-block { --cb-keyword: #ff7b72; --cb-name: #79c0ff; --cb-string: #a5d6ff; --cb-tag: #7ee787; --cb-fn: #d2a8ff; --cb-comment: #8b949e; }
        [data-theme="dark"] [data-theme="light"] .rui-basic-code-block { --cb-keyword: #c4161c; --cb-name: #0550ae; --cb-string: #0a3069; --cb-tag: #116329; --cb-fn: #7038d0; --cb-comment: #57606a; }
      `}</style>
      <div
        className={cn(
          'relative',
          isModern
            ? 'overflow-hidden rounded-lg border-[0.5px] border-border bg-sidebar shadow-xs'
            : 'bg-sidebar'
        )}
      >
        <div
          role="region"
          aria-label={label}
          tabIndex={wrapped ? undefined : 0}
          className={cn('overflow-x-auto', FOCUS_RING)}
        >
          <pre
            className={cn(
              'm-0 font-mono text-sm leading-8 text-foreground',
              !wrapped && 'w-max min-w-full'
            )}
          >
            <code className="block">
              {spacerRow}
              {lines.map((line, lIdx) => (
                <span
                  key={lIdx}
                  className={cn(
                    'grid grid-cols-[auto_1fr] transition-[background-color] duration-(--dur-base) ease-(--ease-out)',
                    highlighted.has(lIdx + 1) && 'bg-[color-mix(in_oklab,var(--cb-name)_9%,transparent)]'
                  )}
                >
                  {lineNumbers ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'sticky left-0 z-[1] border-r-[0.5px] border-border px-4 text-right font-light text-muted-foreground tabular-nums select-none',
                        !isModern && 'bg-background',
                        isModern && 'bg-sidebar',
                        highlighted.has(lIdx + 1) && 'text-foreground'
                      )}
                      style={{ minWidth: `calc(${digits}ch + 2rem)` }}
                    >
                      {lIdx + 1}
                    </span>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                  <span
                    className={cn(
                      'block min-w-0 pr-16 pl-5',
                      wrapped ? 'break-words whitespace-pre-wrap' : 'whitespace-pre'
                    )}
                  >
                    {line.length
                      ? line.map((tok, tIdx) =>
                          CB_TOKEN_CLASSES[tok.kind] ? (
                            <span key={tIdx} className={CB_TOKEN_CLASSES[tok.kind]}>
                              {tok.text}
                            </span>
                          ) : (
                            tok.text
                          )
                        )
                      : ' '}
                  </span>
                </span>
              ))}
              {spacerRow}
            </code>
          </pre>
        </div>
        <div className="absolute top-3 right-3 z-[2] flex gap-1.5">
          {wrapToggle && (
            <button
              type="button"
              aria-label="Wrap lines"
              aria-pressed={wrapped}
              data-tip={wrapped ? "Don't wrap lines" : 'Wrap lines'}
              onClick={() => {
                stopDemo();
                setWrapped((w) => !w);
              }}
              className={CB_BTN}
            >
              <WrapText {...ICON_1PX} />
            </button>
          )}
          <button
            type="button"
            aria-label={copied ? 'Copied' : 'Copy code'}
            data-tip={copied ? 'Copied' : 'Copy'}
            data-sim={simBtn === 'copy' || undefined}
            onClick={() => {
              stopDemo();
              void handleCopy();
            }}
            className={CB_BTN}
          >
            {copied ? <Check {...ICON_1PX} /> : <Copy {...ICON_1PX} />}
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

const DEFAULT_CODE_EXAMPLE = `const [wrap, setWrap] = React.useState(false)

<CodeBlockActions>
  <Button
    variant="ghost"
    size="icon-xs"
    aria-label="Wrap lines"
    aria-pressed={wrap}
    onClick={() => setWrap(!wrap)}
  >
    <WrapTextIcon />
  </Button>
  <CodeBlockCopyButton value={output} />
</CodeBlockActions>
<CodeBlockContent wrap={wrap}>{output}</CodeBlockContent>`;

function BasicCodeBlockDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[560px] w-full items-start justify-center px-4 pt-12 pb-8">
      <BasicCodeBlock autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        code={DEFAULT_CODE_EXAMPLE}
        label="Wrap toggle example"
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 12. clock-wall
// ============================================================================

export interface ClockEntry {
  label: string;
  timeZone?: string;
  local?: boolean;
}

function getTzMinutes(date: Date, timeZone: string): number {
  const parts: Record<string, number> = {};
  for (const p of new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(date)) {
    parts[p.type] = Number(p.value);
  }
  return Math.round(
    (Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) -
      60000 * Math.floor(date.getTime() / 60000)) /
      60000
  );
}

const formatIsoDay = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

export function ClockWall({
  clocks,
  label = 'Clocks',
  defaultHour24 = false,
  hour24,
  onHour24Change,
  seconds = true,
  now,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  clocks: ClockEntry[];
  label?: string;
  defaultHour24?: boolean;
  hour24?: boolean;
  onHour24Change?: (next: boolean) => void;
  seconds?: boolean;
  now?: Date;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const resolved = useResolvedStyle(ref, variant);
  const isModern = resolved === 'modern';
  const id = useId();
  const [tickMs, setTickMs] = useState<number | null>(null);
  const [localTz, setLocalTz] = useState('UTC');

  useEffect(() => {
    setLocalTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    setTickMs(Date.now());
    if (now) return;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setTickMs(Date.now());
        schedule();
      }, 1000 - (Date.now() % 1000) + 5);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [now]);

  const currentDate = now ?? (tickMs == null ? null : new Date(tickMs));
  const [internal24, setInternal24] = useState(defaultHour24);
  const is24 = hour24 ?? internal24;
  const [peekIdx, setPeekIdx] = useState<number | null>(null);
  const [sim24, setSim24] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(autoplay);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const count = clocks.length;
    for (let i = 0; i < count; i++) {
      at(900 + 1200 * i, () => setPeekIdx(i));
    }
    const endPeek = 900 + 1200 * count;
    at(endPeek, () => {
      setPeekIdx(null);
      setSim24(true);
    });
    at(endPeek + 2600, () => setSim24(null));
    at(endPeek + 4200, () => setRunId((n) => n + 1));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [playing, runId, clocks.length]);

  const pause = () => {
    if (playing) {
      setPlaying(false);
      setPeekIdx(null);
      setSim24(null);
    }
  };
  const replay = () => {
    setPlaying(true);
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause,
    replay,
    reset: pause,
  });

  const display24 = sim24 ?? is24;
  const [liveMsg, setLiveMsg] = useState('');
  const toggleFormat = () => {
    pause();
    const next = !is24;
    if (hour24 === undefined) setInternal24(next);
    onHour24Change?.(next);
    setLiveMsg(next ? '24-hour time.' : '12-hour time.');
  };

  const baseTz = clocks.find((c) => c.local)?.timeZone ?? localTz;

  return (
    <section
      ref={ref}
      aria-label={label}
      data-style={resolved}
      onPointerDown={pause}
      className={cn(
        'rui-clock-wall w-full max-w-[469px] text-left',
        isModern &&
          'rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      <ul className={cn('m-0 flex list-none flex-col p-0', isModern ? 'gap-1' : 'gap-3')}>
        {clocks.map((clock, idx) => {
          const tz = clock.local ? (clock.timeZone ?? localTz) : (clock.timeZone ?? 'UTC');
          const timeText = currentDate
            ? new Intl.DateTimeFormat('en-US', {
                timeZone: tz,
                hour: '2-digit',
                minute: '2-digit',
                second: seconds ? '2-digit' : undefined,
                hourCycle: display24 ? 'h23' : 'h12',
              })
                .format(currentDate)
                .replace(/\u202f/g, ' ')
            : null;

          let diffText = '';
          if (currentDate) {
            if (clock.local) {
              diffText = 'Your time';
            } else {
              const delta = getTzMinutes(currentDate, tz) - getTzMinutes(currentDate, baseTz);
              const abs = Math.abs(delta);
              const hrs = Math.floor(abs / 60);
              const mins = abs % 60;
              diffText =
                delta === 0
                  ? 'Same time'
                  : `${delta > 0 ? '+' : '−'}${hrs ? `${hrs}h` : ''}${hrs && mins ? ' ' : ''}${mins ? `${mins}m` : ''}`;
              const d1 = formatIsoDay(currentDate, tz);
              const d2 = formatIsoDay(currentDate, baseTz);
              if (d1 !== d2) diffText += d1 > d2 ? ' · Tomorrow' : ' · Yesterday';
            }
          }

          return (
            <li key={`${clock.label}-${idx}`}>
              <button
                type="button"
                onClick={toggleFormat}
                aria-describedby={`${id}-hint`}
                data-peek={peekIdx === idx || undefined}
                className={cn(
                  'group flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius)] border-[0.5px] border-border bg-background px-3.5 py-2 text-left text-sm leading-6 shadow-xs',
                  'transition-[background-color,border-color] duration-(--dur-fast) hover:border-[color-mix(in_oklab,var(--foreground)_18%,var(--border))] hover:bg-[color-mix(in_oklab,var(--muted)_45%,var(--background))]',
                  FOCUS_RING
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
                >
                  {clock.local ? <MapPin {...ICON_1PX} /> : <Earth {...ICON_1PX} />}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{clock.label}</span>
                <span
                  className={cn(
                    'shrink-0 translate-x-1 text-xs leading-4 whitespace-nowrap text-muted-foreground opacity-0 transition-[opacity,translate] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
                    'group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 group-data-peek:translate-x-0 group-data-peek:opacity-100'
                  )}
                >
                  {diffText}
                </span>
                {timeText ? (
                  <time
                    key={String(display24)}
                    dateTime={currentDate?.toISOString()}
                    className="shrink-0 text-right whitespace-nowrap text-foreground tabular-nums transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
                  >
                    {timeText}
                  </time>
                ) : (
                  <span aria-hidden="true" className="invisible shrink-0 tabular-nums">
                    {seconds ? '00:00:00 AM' : '00:00 AM'}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p id={`${id}-hint`} hidden>
        {is24 ? 'Press to show 12-hour time.' : 'Press to show 24-hour time.'}
      </p>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

const DEFAULT_CLOCKS: ClockEntry[] = [
  { label: 'Prague, Czech Republic', timeZone: 'Europe/Prague', local: true },
  { label: 'San Francisco, California', timeZone: 'America/Los_Angeles' },
  { label: 'Hanoi, Vietnam', timeZone: 'Asia/Ho_Chi_Minh' },
];

function ClockWallDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[360px] w-full items-center justify-center px-4 py-12">
      <ClockWall autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        clocks={DEFAULT_CLOCKS}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 13. code-block-2
// ============================================================================

const PM_LIST = ['pnpm', 'npm', 'yarn', 'bun'] as const;
const PM_DLX: Record<string, string> = {
  pnpm: 'pnpm dlx',
  npm: 'npx',
  yarn: 'yarn dlx',
  bun: 'bunx --bun',
};
const PM_INSTALL: Record<string, string> = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
};
const PM_STORAGE_KEY = 'rui-package-manager';
const pmListeners = new Set<() => void>();
let cachedPm: string | null = null;

function readStoredPm(): string | null {
  if (cachedPm) return cachedPm;
  try {
    const val = localStorage.getItem(PM_STORAGE_KEY);
    if (val && (PM_LIST as readonly string[]).includes(val)) cachedPm = val;
  } catch {
    // ignore
  }
  return cachedPm;
}

function subscribePm(cb: () => void) {
  pmListeners.add(cb);
  return () => {
    pmListeners.delete(cb);
  };
}

function CommandTokens({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  const firstIdx = parts.findIndex((p) => p && !/^\s+$/.test(p));
  return (
    <>
      {parts.map((part, idx) => {
        if (idx === firstIdx) {
          return (
            <span key={idx} className="text-(--cb2-fn)">
              {part}
            </span>
          );
        }
        if (/^-{1,2}[\w-]/.test(part)) {
          return (
            <span key={idx} className="text-(--cb2-name)">
              {part}
            </span>
          );
        }
        if (/@/.test(part)) {
          return (
            <span key={idx} className="text-(--cb2-string)">
              {part}
            </span>
          );
        }
        return part;
      })}
    </>
  );
}

export function CodeBlock2({
  dlx,
  install,
  commands,
  managers = [...PM_LIST],
  defaultManager = 'npm',
  remember = true,
  label = 'Install command',
  onManagerChange,
  onCopy,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  dlx?: string;
  install?: string;
  commands?: Record<string, string>;
  managers?: string[];
  defaultManager?: string;
  remember?: boolean;
  label?: string;
  onManagerChange?: (manager: string) => void;
  onCopy?: (command: string, manager: string) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);
  const id = useId();
  const storedPm = useSyncExternalStore(subscribePm, readStoredPm, () => null);
  const [localPm, setLocalPm] = useState<string | null>(null);
  const [simPm, setSimPm] = useState<string | null>(null);

  const candidate = simPm ?? (remember ? storedPm : localPm) ?? defaultManager;
  const activePm = managers.includes(candidate) ? candidate : managers[0];

  const commandText =
    commands?.[activePm] ??
    (dlx ? `${PM_DLX[activePm]} ${dlx}` : install ? `${PM_INSTALL[activePm]} ${install}` : '');

  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'copy' | null>(null);
  const demoActiveRef = useRef(false);

  const selectPm = (pm: string, focusTab = false) => {
    if (remember) {
      cachedPm = pm;
      try {
        localStorage.setItem(PM_STORAGE_KEY, pm);
      } catch {
        // ignore
      }
      pmListeners.forEach((cb) => cb());
    } else {
      setLocalPm(pm);
    }
    onManagerChange?.(pm);
    if (focusTab) {
      requestAnimationFrame(() =>
        rootRef.current?.querySelector<HTMLElement>(`[data-pm="${pm}"]`)?.focus()
      );
    }
  };

  const tablistRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const [pillReady, setPillReady] = useState(false);

  useLayoutEffect(() => {
    const activeTab = tablistRef.current?.querySelector<HTMLElement>(`[data-pm="${activePm}"]`);
    if (!activeTab) return;
    const measure = () => setPill({ x: activeTab.offsetLeft, w: activeTab.offsetWidth });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(activeTab);
    return () => ro.disconnect();
  }, [activePm, isModern]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPillReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);

  const handleCopy = async (quiet = false) => {
    try {
      if (!quiet) await navigator.clipboard?.writeText(commandText);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    if (!quiet) onCopy?.(commandText, activePm);
    if (!demoActiveRef.current) setLiveMsg(`Copied the ${activePm} command.`);
  };

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);
  useEffect(() => tip.refresh(), [copied, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const latestRef = useRef({ managers, copy: handleCopy });

  const stopDemo = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      setPlaying(false);
      setSimBtn(null);
      setSimPm(null);
    }
  };

  useLayoutEffect(() => {
    latestRef.current = { managers, copy: handleCopy };
  });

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
          for (const pm of latestRef.current.managers) {
            setSimPm(pm);
            await wait(1300);
          }
          setSimBtn('copy');
          await wait(420);
          setSimBtn(null);
          latestRef.current.copy(true);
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
      setSimBtn(null);
      setSimPm(null);
    };
  }, [autoplay, runId]);

  const resetDemo = () => {
    stopDemo();
    setCopied(false);
  };
  const replayDemo = () => {
    resetDemo();
    setRunId((n) => n + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-code-block-2 relative w-full max-w-[600px] text-left',
        isModern
          ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-background shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        className
      )}
    >
      <style>{`
        .rui-code-block-2 { --cb2-fn: #7038d0; --cb2-name: #0550ae; --cb2-string: #0a3069; }
        [data-theme="dark"] .rui-code-block-2 { --cb2-fn: #d2a8ff; --cb2-name: #79c0ff; --cb2-string: #a5d6ff; }
        [data-theme="dark"] [data-theme="light"] .rui-code-block-2 { --cb2-fn: #7038d0; --cb2-name: #0550ae; --cb2-string: #0a3069; }
      `}</style>
      <div
        className={cn(
          'flex min-h-11 items-center gap-3 p-2',
          !isModern && 'border-b-[0.5px] border-border bg-background'
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-foreground [&_svg]:size-3.5"
        >
          <FileCode2 {...ICON_1PX} />
        </span>
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Package manager"
          className="relative flex min-w-0 items-center gap-1 overflow-x-auto"
        >
          {pill && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-0 left-0 h-full rounded-md border-[0.5px] border-border',
                isModern ? 'bg-background shadow-xs' : 'bg-sidebar',
                pillReady &&
                  'transition-[translate,width] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none'
              )}
              style={{ translate: `${pill.x}px 0`, width: pill.w }}
            />
          )}
          {managers.map((pm) => (
            <button
              key={pm}
              type="button"
              role="tab"
              id={`${id}-${pm}`}
              data-pm={pm}
              aria-selected={pm === activePm}
              aria-controls={`${id}-panel`}
              tabIndex={pm === activePm ? 0 : -1}
              onClick={() => {
                stopDemo();
                selectPm(pm);
              }}
              onKeyDown={(e) => {
                const idx = managers.indexOf(activePm);
                const next =
                  e.key === 'ArrowRight'
                    ? idx + 1
                    : e.key === 'ArrowLeft'
                      ? idx - 1
                      : e.key === 'Home'
                        ? 0
                        : e.key === 'End'
                          ? managers.length - 1
                          : null;
                if (next !== null) {
                  e.preventDefault();
                  stopDemo();
                  selectPm(managers[(next + managers.length) % managers.length], true);
                }
              }}
              className={cn(
                'relative h-7 shrink-0 cursor-pointer rounded-md px-2.5 text-xs leading-none transition-colors duration-(--dur-fast)',
                pm === activePm ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                FOCUS_RING
              )}
            >
              {pm}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={copied ? 'Copied' : `Copy the ${activePm} command`}
          data-tip={copied ? 'Copied' : 'Copy'}
          data-sim={simBtn === 'copy' || undefined}
          onClick={() => {
            stopDemo();
            void handleCopy();
          }}
          className={cn(
            'mr-1 ml-auto grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
            FOCUS_RING
          )}
        >
          {copied ? <Check {...ICON_1PX} /> : <Copy {...ICON_1PX} />}
        </button>
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${activePm}`}
        tabIndex={0}
        className={cn(
          'overflow-x-auto p-5',
          isModern
            ? 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
            : 'bg-background',
          FOCUS_RING
        )}
      >
        <pre className="m-0 w-max min-w-full font-mono text-sm leading-[1.8] text-foreground">
          <code
            key={activePm}
            className="block transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
          >
            <CommandTokens text={commandText} />
          </code>
        </pre>
      </div>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

function CodeBlock2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[260px] w-full items-start justify-center px-4 pt-14 pb-8">
      <CodeBlock2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        dlx="shadcn@latest add table"
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// BATCH_1 Export
// ============================================================================

export const BATCH_1: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'add-menu-1': AddMenu1Demo,
  'ai-assistant-card-1': AiAssistantCard1Demo,
  'ai-assisted-table-1': AiAssistedTable1Demo,
  'ai-explanation': AiExplanationDemo,
  'ai-prompt-composer-2': AiPromptComposer2Demo,
  'ai-prompt-composer-3': AiPromptComposer3Demo,
  'ai-suggested-redline': AiSuggestedRedlineDemo,
  'appearance-switch': AppearanceSwitchDemo,
  'application-card-1': ApplicationCard1Demo,
  'avatar-stack-small': AvatarStackSmallDemo,
  'basic-code-block': BasicCodeBlockDemo,
  'clock-wall': ClockWallDemo,
  'code-block-2': CodeBlock2Demo,
};
