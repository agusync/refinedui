import React, {
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Globe,
  Loader,
  RotateCcw,
  Settings,
  Store,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

export type Variant = 'classic' | 'modern';

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset?: () => void;
}

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function useResolvedStyle(
  ref: React.RefObject<HTMLElement | null>,
  variant?: Variant
): Variant {
  const [style, setStyle] = useState<Variant>(() => {
    if (variant) return variant;
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-style') === 'modern'
        ? 'modern'
        : 'classic';
    }
    return 'classic';
  });

  useEffect(() => {
    if (variant) {
      setStyle(variant);
      return;
    }
    const check = () => {
      const el = ref.current?.closest('[data-style]');
      const attr =
        el?.getAttribute('data-style') ??
        document.documentElement.getAttribute('data-style');
      setStyle(attr === 'modern' ? 'modern' : 'classic');
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-style'],
    });
    return () => observer.disconnect();
  }, [ref, variant]);

  return style;
}

function useDemoController(
  opts: { demoRef?: React.Ref<DemoHandle>; onDemoChange?: (playing: boolean) => void },
  playing: boolean,
  actions: DemoHandle
) {
  useEffect(() => {
    opts.onDemoChange?.(playing);
  }, [playing, opts.onDemoChange]);

  React.useImperativeHandle(opts.demoRef, () => actions);
}

function useHoverTip(_ref: React.RefObject<HTMLElement | null>) {
  return { handlers: {}, node: null as React.ReactNode };
}

// ---------------------------------------------------------------------------
// 1. appearance-switch-2
// ---------------------------------------------------------------------------

interface AppearanceSwitch2Props {
  value?: 'light' | 'dark';
  defaultValue?: 'light' | 'dark';
  onValueChange?: (value: 'light' | 'dark') => void;
  labels?: { light?: string; dark?: string };
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

function AppearanceSwitch2({
  value,
  defaultValue = 'light',
  onValueChange,
  labels,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: AppearanceSwitch2Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const style = useResolvedStyle(ref, variant);
  const isModern = style === 'modern';
  const mergedLabels = {
    light: 'Switch to dark mode',
    dark: 'Switch to light mode',
    ...labels,
  };
  const [internal, setInternal] = useState<'light' | 'dark'>(defaultValue);
  const current = value ?? internal;
  const isDark = current === 'dark';
  const [announcement, setAnnouncement] = useState('');

  const update = (next: 'light' | 'dark', silent = false) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (!silent) {
      setAnnouncement(next === 'dark' ? 'Dark mode.' : 'Light mode.');
    }
  };

  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  const currentRef = useRef(current);
  useEffect(() => {
    currentRef.current = current;
  });

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(
      () => update(currentRef.current === 'dark' ? 'light' : 'dark', true),
      1800
    );
    return () => window.clearInterval(id);
  }, [playing]);

  const stop = () => {
    if (playing) setPlaying(false);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stop,
    replay: () => {
      update(defaultValue, true);
      setPlaying(true);
    },
    reset: () => {
      setPlaying(false);
      update(defaultValue, true);
    },
  });

  return (
    <>
      <button
        ref={ref}
        type="button"
        data-style={style}
        data-state={isDark ? 'dark' : 'light'}
        onPointerDown={stop}
        onClick={() => {
          stop();
          update(isDark ? 'light' : 'dark');
        }}
        className={cn(
          'rui-appearance-switch-2 group/as2 inline-flex max-w-full cursor-pointer items-center gap-3 rounded-control text-left outline-none',
          'focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
          className
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'relative flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
            isDark
              ? 'bg-foreground'
              : isModern
                ? 'bg-background shadow-[inset_0_0_0_0.5px_var(--border)] shadow-xs'
                : 'bg-input group-hover/as2:bg-[color-mix(in_oklab,var(--input),var(--foreground)_8%)]'
          )}
        >
          <span
            className={cn(
              'block size-4 rounded-full transition-transform duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none',
              isDark
                ? 'translate-x-4 bg-background'
                : isModern
                  ? 'bg-[color-mix(in_oklab,var(--foreground)_22%,var(--background))]'
                  : 'bg-background',
              !isDark &&
                !isModern &&
                'shadow-[0_4px_6px_-4px_rgb(0_0_0/.1),0_10px_15px_-3px_rgb(0_0_0/.1)]'
            )}
          />
        </span>
        <span className="min-w-0 text-xs leading-4 text-muted-foreground transition-colors duration-(--dur-fast) group-hover/as2:text-foreground">
          {isDark ? mergedLabels.dark : mergedLabels.light}
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}

const AppearanceSwitch2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  return (
    <div className="relative flex w-full overflow-hidden">
      <div
        aria-hidden="true"
        data-theme={mode}
        className={cn(
          'absolute inset-0 bg-sidebar transition-colors duration-(--dur-slow) ease-(--ease-in-out) motion-reduce:transition-none',
          mode === 'dark' && 'dark'
        )}
        style={{ colorScheme: mode }}
      />
      <div
        data-theme={mode}
        className={cn(
          'relative flex min-h-[220px] w-full items-center justify-center px-4 py-10',
          mode === 'dark' && 'dark'
        )}
        style={{ colorScheme: mode }}
      >
        <AppearanceSwitch2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
          value={mode}
          onValueChange={setMode}
          variant={variant === 'modern' ? 'modern' : 'classic'}
        />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. pricing-card-3
// ---------------------------------------------------------------------------

interface PricingCard3Plan {
  id: string;
  name: string;
  price: string;
  description?: string;
  cta: { label: string; href?: string };
  primary?: boolean;
  features: string[];
}

const PRICING_3_PLANS: PricingCard3Plan[] = [
  {
    id: 'sprint',
    name: '2-Week Sprint',
    price: '$12,400',
    description:
      'For polished web-application and website design sprint with a pre-built design system.',
    cta: { label: 'Schedule a call', href: '#schedule' },
    primary: true,
    features: [
      'One-time invoice',
      'Figma workspace',
      'Weekday sync via Slack',
      '14 days deliverable',
      'Pre-built design system',
      'Tailwind CSS framework',
      'Dev-friendly handoff files',
      'Fast delivery + revisions',
    ],
  },
  {
    id: 'mvp',
    name: 'MVP Sprint (Trial)',
    price: '$4,800/w',
    description:
      'Perfect for a small MVP design or a single SaaS product landing page.',
    cta: { label: 'Schedule a call', href: '#schedule' },
    features: [
      'Weekly invoice',
      'Figma workspace',
      'Weekday sync via Slack',
      '1-2 days work-log updates',
      'Base-level components',
      'Tailwind CSS framework',
      'Dev-friendly handoff files',
      'Fast delivery + revisions',
    ],
  },
];

interface PricingCard3Props {
  plan: PricingCard3Plan;
  onSelect?: (plan: PricingCard3Plan) => void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  simHover?: boolean;
  bare?: boolean;
  className?: string;
}

function PricingCard3({
  plan,
  onSelect,
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  simHover,
  bare = false,
  className,
}: PricingCard3Props) {
  const ref = useRef<HTMLElement>(null);
  const style = useResolvedStyle(ref, variant);
  const isModern = style === 'modern';
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  const [playing, setPlaying] = useState(autoplay);
  const [sim, setSim] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;
    let active = false;
    const id = window.setInterval(() => {
      active = !active;
      setSim(active);
    }, 1400);
    return () => {
      window.clearInterval(id);
      setSim(false);
    };
  }, [playing, replayKey]);

  const stop = () => {
    if (playing) setPlaying(false);
  };
  const replay = () => {
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  const isSim = simHover || (playing && sim);
  const ctaClass = cn(
    'group/pc3 inline-flex h-8 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius)] pr-3 pl-3.5 text-[13px] leading-5 no-underline transition-[background-color,filter] duration-(--dur-fast)',
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
    plan.primary
      ? 'bg-primary text-primary-foreground hover:brightness-125 data-sim:brightness-125 dark:hover:brightness-90 dark:data-sim:brightness-90'
      : 'border-[0.5px] border-border bg-background text-foreground hover:bg-muted data-sim:bg-muted'
  );

  const arrow = (
    <ArrowRight
      strokeWidth={1}
      absoluteStrokeWidth
      aria-hidden="true"
      className="size-3 transition-transform duration-(--dur-fast) group-hover/pc3:translate-x-0.5 group-data-sim/pc3:translate-x-0.5 motion-reduce:transition-none"
    />
  );

  const handleSelect = (p: PricingCard3Plan) => {
    stop();
    onSelect?.(p);
  };

  const ctaEl = plan.cta.href ? (
    <a
      href={plan.cta.href}
      onClick={() => handleSelect(plan)}
      data-sim={isSim || undefined}
      className={ctaClass}
    >
      {plan.cta.label}
      {arrow}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => handleSelect(plan)}
      data-sim={isSim || undefined}
      className={ctaClass}
    >
      {plan.cta.label}
      {arrow}
    </button>
  );

  return (
    <article
      ref={ref}
      aria-labelledby={headingId}
      data-style={style}
      onPointerDown={stop}
      className={cn(
        'rui-pricing-card-3 flex w-full flex-col text-left',
        isModern ? 'bg-sidebar' : 'bg-background',
        !bare &&
          'overflow-hidden rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border',
        !bare && !isModern && 'shadow-xs',
        className
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-6 p-8',
          !isModern && 'border-b-[0.5px] border-border',
          isModern && 'px-7 pt-7'
        )}
      >
        <div className="flex flex-col gap-6">
          <Heading
            id={headingId}
            className="m-0 font-mono text-xs leading-4 font-normal text-muted-foreground"
          >
            {plan.name}
          </Heading>
          <div className="flex flex-col gap-4">
            <p className="m-0 text-[28px] leading-[1.2] font-[440] tracking-[-0.02em] text-foreground">
              {plan.price}
            </p>
            {plan.description && (
              <p className="m-0 text-[11px] leading-[18px] text-muted-foreground">
                {plan.description}
              </p>
            )}
          </div>
        </div>
        {ctaEl}
      </div>
      <ul
        aria-label={`${plan.name} includes`}
        className={cn(
          'm-0 flex flex-1 list-disc flex-col gap-[18px] p-8 pl-[52px]',
          isModern &&
            'mx-1.5 mb-1.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background py-7 pr-[26px] pl-[46px] shadow-xs'
        )}
      >
        {plan.features.map((feat) => (
          <li
            key={feat}
            className="pl-0.5 text-xs leading-4 text-muted-foreground marker:text-muted-foreground"
          >
            {feat}
          </li>
        ))}
      </ul>
    </article>
  );
}

const PricingCard3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[332px] justify-center px-4 py-10">
    <PricingCard3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      plan={PRICING_3_PLANS[1]}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// Shared SVG Illustration Helpers for step-card-1 & step-card-2
// ---------------------------------------------------------------------------

const ILL_VARS: React.CSSProperties = {
  '--ill-win': 'var(--background)',
  '--ill-line': 'var(--border)',
  '--ill-skel': 'var(--muted)',
  '--ill-fill': 'var(--sidebar)',
  '--ill-mid': 'color-mix(in oklab, var(--muted-foreground) 85%, var(--background))',
  '--ill-soft': 'color-mix(in oklab, var(--muted-foreground) 55%, var(--background))',
} as React.CSSProperties;

const ILL_WIN = 'var(--ill-win)';
const ILL_LINE = 'var(--ill-line)';
const ILL_SKEL = 'var(--ill-skel)';
const ILL_MID = 'var(--ill-mid)';
const ILL_SOFT = 'var(--ill-soft)';

function IllRect({
  x,
  y,
  w,
  h,
  k = 0.8,
  pill,
  fill = ILL_WIN,
  stroke,
  sw = 1,
  opacity,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  k?: number;
  pill?: boolean;
  fill?: string;
  stroke?: string;
  sw?: number;
  opacity?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={pill ? h / 2 : undefined}
      style={pill ? undefined : { rx: `calc(var(--radius) * ${k})` }}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? sw : undefined}
      opacity={opacity}
    />
  );
}

function IllBar({
  x,
  y,
  w,
  h = 8,
  c = ILL_SKEL,
  opacity,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  c?: string;
  opacity?: number;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={opacity} />;
}

function IllText({
  x,
  y,
  h,
  size,
  c = ILL_MID,
  opacity,
  anchor,
  children,
}: {
  x: number;
  y: number;
  h?: number;
  size: number;
  c?: string;
  opacity?: number;
  anchor?: 'start' | 'middle' | 'end';
  children: React.ReactNode;
}) {
  const height = h ?? 1.21 * size;
  return (
    <text
      x={x}
      y={y + height / 2 + 0.365 * size}
      fontSize={size}
      fontWeight={440}
      fill={c}
      opacity={opacity}
      textAnchor={anchor}
    >
      {children}
    </text>
  );
}

function IllFadeMask({
  id,
  x,
  y,
  children,
}: {
  id: string;
  x: [number, number];
  y: [number, number];
  children: React.ReactNode;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-fx`} x1="0" y1="0" x2={644} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset={x[0]} stopColor="#fff" />
          <stop offset={x[1]} stopColor="#000" />
        </linearGradient>
        <linearGradient id={`${id}-fy`} x1="0" y1="0" x2="0" y2={456} gradientUnits="userSpaceOnUse">
          <stop offset={y[0]} stopColor="#fff" />
          <stop offset={y[1]} stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-mx`} maskUnits="userSpaceOnUse" x="0" y="0" width={644} height={456}>
          <rect width={644} height={456} fill={`url(#${id}-fx)`} />
        </mask>
        <mask id={`${id}-my`} maskUnits="userSpaceOnUse" x="0" y="0" width={644} height={456}>
          <rect width={644} height={456} fill={`url(#${id}-fy)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-mx)`}>
        <g mask={`url(#${id}-my)`}>{children}</g>
      </g>
    </>
  );
}

function IllEdgeGradient({ id, y1, y2 }: { id: string; y1: number; y2: number }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={ILL_SOFT} />
        <stop offset="1" stopColor={ILL_LINE} />
      </linearGradient>
    </defs>
  );
}

function IllWindowChrome({ panelY }: { panelY: number }) {
  return (
    <>
      <IllRect x={40.5} y={40.5} w={660} h={480} k={1.6} stroke={ILL_LINE} />
      {[66, 84, 102].map((cx) => (
        <circle key={cx} cx={cx} cy={66} r={5} fill={ILL_SKEL} />
      ))}
      <IllRect x={52.5} y={panelY} w={640} h={420} k={1.2} fill="var(--ill-fill)" stroke={ILL_SKEL} />
    </>
  );
}

function IllCheckPath({ d, c, w = 1.5 }: { d: string; c: string; w?: number }) {
  return (
    <path
      d={d}
      stroke={c}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function IllStage({
  label,
  variant,
  rootClass,
  className,
  children,
}: {
  label: string;
  variant: Variant;
  rootClass: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      data-style={variant}
      className={cn(
        rootClass,
        'relative aspect-[644/456] w-full overflow-hidden rounded-[calc(var(--radius)+6px*var(--radius-grow))] font-sans',
        variant === 'modern'
          ? 'bg-sidebar ring-[0.5px] ring-border'
          : 'border border-border bg-background',
        className
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 644 456"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="block size-full"
        style={ILL_VARS}
      >
        {children}
      </svg>
    </div>
  );
}

function FeedbackWindow({
  button = 'Get Started',
  comment = {},
  checklist = {},
  label,
  variant,
  className,
}: {
  button?: string;
  comment?: { author?: string; time?: string; text?: string; resolution?: string };
  checklist?: { title?: string; items?: string[] };
  label?: string;
  variant?: Variant;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(ref, variant);
  const uid = `fbw${useId().replace(/:/g, '')}`;
  const cmt = {
    author: 'Founder',
    time: '2h',
    text: 'Could the CTA feel bolder?',
    resolution: 'Updated in Final',
    ...comment,
  };
  const chk = {
    title: 'Final deliverables',
    items: ['Design files', 'Dev handoff'],
    ...checklist,
  };
  const btnWidth = Math.max(110, 7 * button.length + 34);

  return (
    <div ref={ref} className="contents">
      <IllStage
        rootClass="rui-feedback-window"
        label={
          label ??
          `Feedback: ${cmt.author} asked "${cmt.text}", ${cmt.resolution}. ${chk.title}: ${chk.items.join(', ')}, done`
        }
        variant={style}
        className={className}
      >
        <IllEdgeGradient id={`${uid}-edge`} y1={69} y2={178.5} />
        <IllFadeMask id={uid} x={[0.86, 0.99]} y={[0.84, 0.99]}>
          <IllWindowChrome panelY={92.5} />
          <IllBar x={80} y={120} w={240} h={14} c={ILL_LINE} />
          <IllBar x={80} y={144} w={170} h={14} c={ILL_LINE} opacity={0.5} />
          <IllBar x={80} y={180} w={200} />
          <IllRect x={80} y={300} w={280} h={170} k={1} fill={ILL_SKEL} />
          <IllRect x={81} y={222} w={btnWidth} h={36} stroke={ILL_LINE} />
          <IllText x={98} y={231.5} h={16} size={13.5} opacity={0.6}>
            {button}
          </IllText>
          <circle
            cx={81 + btnWidth - 1}
            cy={223}
            r={11}
            fill={ILL_MID}
            stroke={ILL_WIN}
            strokeWidth={2}
          />
          <IllText x={81 + btnWidth - 1} y={216} h={13} size={11} c={ILL_WIN} anchor="middle">
            1
          </IllText>
          <IllRect x={416} y={69} w={220} h={109.5} k={1.2} stroke={`url(#${uid}-edge)`} />
          <circle cx={435.5} cy={90.5} r={9} fill={ILL_LINE} />
          <IllText x={455.5} y={82.5} h={15} size={12}>
            {cmt.author}
          </IllText>
          <IllText x={624.5} y={83.5} h={13} size={11} c={ILL_SOFT} anchor="end">
            {cmt.time}
          </IllText>
          <IllText x={455.5} y={106} h={15} size={12.5} opacity={0.6}>
            {cmt.text}
          </IllText>
          <path d="M416.5 133.5H636.5" stroke={ILL_SKEL} />
          <circle cx={435.5} cy={155.5} r={9} fill={ILL_LINE} />
          <IllText x={455.5} y={148.5} h={15} size={12}>
            {cmt.resolution}
          </IllText>
          <circle cx={611.5} cy={155.5} r={8} fill={ILL_SOFT} />
          <IllCheckPath d="M608 155.5L610.5 158L615 153" c={ILL_WIN} />
          <IllRect x={312} y={228} w={230} h={163.5} k={1.4} stroke={ILL_LINE} />
          <circle cx={340.5} cy={259.5} r={11} fill={ILL_MID} />
          <IllCheckPath d="M336 259.5L339 262.5L345 256" c={ILL_WIN} />
          <IllText x={363.5} y={251.5} h={16} size={13.5}>
            {chk.title}
          </IllText>
          {chk.items.map((item, i) => {
            const yPos = 300.5 + 44 * i;
            return (
              <g key={item}>
                <IllRect x={327.5} y={yPos} w={198} h={28} fill={ILL_LINE} opacity={0.4} />
                {i === 0 ? (
                  <rect
                    x={336.5}
                    y={yPos + 9}
                    width={10}
                    height={10}
                    rx={2}
                    stroke={ILL_MID}
                    strokeWidth={1.2}
                    opacity={0.5}
                  />
                ) : (
                  <path
                    d={`M339.5 ${yPos + 10}l-3 4.5l3 4.5M344.5 ${yPos + 10}l3 4.5l-3 4.5`}
                    stroke={ILL_MID}
                    strokeWidth={1.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.5}
                  />
                )}
                <IllText x={363.5} y={yPos + 6.5} h={15} size={12}>
                  {item}
                </IllText>
                <IllCheckPath d={`M507.5 ${yPos + 14}l3 3.25l6 -6.5`} c={ILL_SOFT} />
              </g>
            );
          })}
        </IllFadeMask>
      </IllStage>
    </div>
  );
}

const formatStepNumber = (step: number | string) =>
  typeof step === 'number' ? String(step).padStart(2, '0') : step;

// ---------------------------------------------------------------------------
// 3. step-card-1
// ---------------------------------------------------------------------------

interface StepCardProps {
  step: number | string;
  title: string;
  description?: string;
  media?: React.ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: Variant;
  className?: string;
}

function StepCard1({
  step,
  title,
  description,
  media,
  headingLevel = 3,
  variant,
  className,
}: StepCardProps) {
  const ref = useRef<HTMLElement>(null);
  const style = useResolvedStyle(ref, variant);
  const isModern = style === 'modern';
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <article
      ref={ref}
      aria-labelledby={headingId}
      data-style={style}
      className={cn(
        'rui-step-card-1 flex w-full flex-col gap-8 p-2 text-left',
        'rounded-[calc(var(--radius)+8px*var(--radius-grow))] border-[0.5px] border-border',
        isModern ? 'gap-2 bg-sidebar' : 'bg-background shadow-xs',
        className
      )}
    >
      {media && (
        <div className="overflow-hidden rounded-[var(--radius)] [&>*]:rounded-[var(--radius)]">
          {media}
        </div>
      )}
      <div
        className={cn(
          'flex flex-col gap-6 p-3',
          isModern &&
            'rounded-[var(--radius)] border-[0.5px] border-border bg-background p-4 shadow-xs'
        )}
      >
        <span aria-hidden="true" className="font-mono text-xs leading-4 text-foreground">
          {formatStepNumber(step)}
        </span>
        <div className="flex flex-col gap-3">
          <Heading
            id={headingId}
            className="m-0 text-base leading-[1.4] font-[440] tracking-[-0.03em] text-foreground"
          >
            <span className="sr-only">Step {formatStepNumber(step)}: </span>
            {title}
          </Heading>
          {description && (
            <p className="m-0 text-xs leading-5 text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
    </article>
  );
}

const StepCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const style: Variant = variant === 'modern' ? 'modern' : 'classic';
  return (
    <div className="mx-auto flex w-full max-w-[371px] justify-center px-4 py-10">
      <StepCard1
        step={3}
        title="Feedback rounds to final deliverables."
        description="We welcome your feedback throughout our collaboration to ensure we create the ideal version of your product."
        media={<FeedbackWindow variant={style} />}
        variant={style}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. step-card-2
// ---------------------------------------------------------------------------

function StepCard2({
  step,
  title,
  description,
  media,
  headingLevel = 3,
  variant,
  className,
}: StepCardProps) {
  const ref = useRef<HTMLElement>(null);
  const style = useResolvedStyle(ref, variant);
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <article
      ref={ref}
      aria-labelledby={headingId}
      data-style={style}
      className={cn('rui-step-card-2 flex w-full flex-col gap-10 text-left', className)}
    >
      {media && (
        <div className="overflow-hidden rounded-[var(--radius)] [&>*]:rounded-[var(--radius)]">
          {media}
        </div>
      )}
      <div className="flex flex-col gap-6 px-1 py-0.5">
        <span
          aria-hidden="true"
          className={cn(
            'w-fit font-mono text-xs leading-4 text-foreground',
            style === 'modern' &&
              'rounded-full border-[0.5px] border-border bg-background px-2 py-0.5 shadow-xs'
          )}
        >
          {formatStepNumber(step)}
        </span>
        <div className="flex flex-col gap-3">
          <Heading
            id={headingId}
            className="m-0 text-base leading-[1.4] font-[440] tracking-[-0.03em] text-foreground"
          >
            <span className="sr-only">Step {formatStepNumber(step)}: </span>
            {title}
          </Heading>
          {description && (
            <p className="m-0 text-xs leading-5 text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
    </article>
  );
}

const StepCard2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => {
  const style: Variant = variant === 'modern' ? 'modern' : 'classic';
  return (
    <div className="mx-auto flex w-full max-w-[371px] justify-center px-4 py-10">
      <StepCard2
        step={3}
        title="Feedback rounds to final deliverables."
        description="We welcome your feedback throughout our collaboration to ensure we create the ideal version of your product."
        media={<FeedbackWindow variant={style} />}
        variant={style}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. agent-chat-menu
// ---------------------------------------------------------------------------

type AgentPalette = 'rune' | 'aether' | 'syntax' | 'theo' | 'clara';

const FLOWER_PALETTES: Record<AgentPalette, string[]> = {
  rune: ['#f97316', '#facc15', '#84cc16', '#22d3ee', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444'],
  aether: ['#f472b6', '#fb7185', '#f43f5e', '#e879f9', '#f9a8d4', '#fda4af', '#ec4899', '#c026d3'],
  syntax: ['#5eead4', '#2dd4bf', '#99f6e4', '#67e8f9', '#6ee7b7', '#14b8a6', '#22d3ee', '#a7f3d0'],
  theo: ['#60a5fa', '#38bdf8', '#2dd4bf', '#93c5fd', '#22d3ee', '#3b82f6', '#7dd3fc', '#34d399'],
  clara: ['#a78bfa', '#c084fc', '#8b5cf6', '#d8b4fe', '#a855f7', '#c4b5fd', '#7c3aed', '#e9d5ff'],
};

function AgentFlower({
  palette = 'rune',
  size = 16,
  state = 'idle',
  label,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  palette?: AgentPalette | string[];
  size?: number;
  state?: 'idle' | 'thinking';
  label?: string;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const colors = Array.isArray(palette) ? palette : FLOWER_PALETTES[palette];
  const uid = useId().replace(/:/g, '');
  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  const [simThinking, setSimThinking] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let active = false;
    const t = window.setTimeout(() => {
      active = true;
      setSimThinking(true);
    }, 300);
    const i = window.setInterval(() => {
      active = !active;
      setSimThinking(active);
    }, 2400);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(i);
      setSimThinking(false);
    };
  }, [playing]);

  const stop = () => {
    if (playing) setPlaying(false);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stop,
    replay: () => setPlaying(true),
    reset: stop,
  });

  const isThinking = state === 'thinking' || (playing && simThinking);

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
      data-state={isThinking ? 'thinking' : 'idle'}
      onPointerDown={stop}
      className={cn('rui-agent-flower group/af shrink-0 overflow-visible', className)}
    >
      <defs>
        <radialGradient id={`${uid}-c`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="rui-af-spin">
        {colors.slice(0, 8).map((color, idx) => (
          <g key={idx} transform={`rotate(${45 * idx} 12 12)`}>
            <ellipse
              className="rui-af-petal"
              cx="12"
              cy="6.2"
              rx="3.1"
              ry="5.4"
              fill={color}
              fillOpacity={0.88}
              style={{ animationDelay: `${-0.15 * idx}s` }}
            />
          </g>
        ))}
      </g>
      <circle className="rui-af-core" cx="12" cy="12" r="3.6" fill={`url(#${uid}-c)`} />
      <style>{`
        .rui-af-spin, .rui-af-petal, .rui-af-core { transform-box: view-box; transform-origin: 12px 12px; }
        .rui-af-petal { transition: transform var(--dur-base) var(--ease-out); }
        .rui-agent-flower:hover .rui-af-petal { transform: translateY(-0.6px); }
        .rui-agent-flower[data-state="thinking"] .rui-af-spin { animation: rui-af-turn 5s linear infinite; }
        .rui-agent-flower[data-state="thinking"] .rui-af-petal { animation: rui-af-breathe 1.2s var(--ease-in-out) infinite; }
        @keyframes rui-af-turn { to { transform: rotate(360deg); } }
        @keyframes rui-af-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(.82); } }
        @keyframes rui-af-glow { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
        @media (prefers-reduced-motion: reduce) {
          .rui-agent-flower[data-state="thinking"] .rui-af-spin, .rui-agent-flower[data-state="thinking"] .rui-af-petal { animation: none; }
          .rui-agent-flower[data-state="thinking"] .rui-af-core { animation: rui-af-glow 1.6s ease-in-out infinite; }
          .rui-af-petal { transition: none; }
        }
      `}</style>
    </svg>
  );
}

function ClaudeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M5.06697 12.6782L8.26107 10.8859L8.31451 10.7297L8.26107 10.6433H8.10486L7.57045 10.6105L5.74526 10.5611L4.1626 10.4954L2.62927 10.4131L2.24285 10.3309L1.8811 9.85407L1.9181 9.61564L2.24285 9.39777L2.70737 9.43888L3.73507 9.50876L5.27663 9.61564L6.39476 9.68141L8.05142 9.85407H8.31451L8.3515 9.74719L8.26107 9.68141L8.19118 9.61564L6.59619 8.5345L4.86966 7.3917L3.96528 6.73397L3.47609 6.40099L3.22945 6.08857L3.12257 5.40618L3.56653 4.91699L4.1626 4.9581L4.3147 4.99921L4.91899 5.46373L6.20978 6.46266L7.89521 7.70412L8.14185 7.90966L8.24051 7.83977L8.25285 7.79044L8.14185 7.60546L7.22515 5.9488L6.24677 4.26338L5.81103 3.56454L5.69593 3.14524C5.65482 2.97258 5.62604 2.82871 5.62604 2.65194L6.13167 1.96544L6.41121 1.875L7.08538 1.96544L7.36902 2.21209L7.78832 3.1699L8.46661 4.67857L9.51897 6.72986L9.82728 7.33826L9.99171 7.90144L10.0534 8.07409H10.1603V7.97543L10.2466 6.8203L10.4069 5.40207L10.5631 3.57687L10.6166 3.06302L10.8714 2.4464L11.3771 2.11343L11.7717 2.30252L12.0964 2.76704L12.0512 3.06713L11.858 4.32093L11.4798 6.28589L11.2332 7.60135H11.3771L11.5415 7.43692L12.2074 6.55309L13.3256 5.15542L13.8189 4.60046L14.3944 3.98795L14.7644 3.69609H15.4632L15.977 4.46069L15.7468 5.24997L15.0274 6.16257L14.4314 6.9354L13.5763 8.08642L13.0419 9.00724L13.0913 9.08124L13.2187 9.0689L15.1508 8.65782L16.1949 8.46873L17.4405 8.25497L18.0037 8.51806L18.0653 8.78526L17.8433 9.332L16.5114 9.66086L14.9493 9.97328L12.6226 10.5241L12.5939 10.5447L12.6267 10.5858L13.675 10.6844L14.1231 10.7091H15.2207L17.2637 10.8612L17.7981 11.2147L18.1188 11.6464L18.0653 11.9752L17.2432 12.3945L16.1333 12.1315L13.5434 11.5148L12.6555 11.2928H12.5322V11.3668L13.2721 12.0903L14.6287 13.3154L16.3265 14.8939L16.4128 15.2844L16.1949 15.5927L15.9647 15.5599L14.4725 14.4376L13.897 13.932L12.5939 12.8344H12.5075V12.9495L12.8076 13.3894L14.3944 15.7736L14.4766 16.5053L14.3615 16.7438L13.9504 16.8876L13.4982 16.8054L12.5692 15.5023L11.6114 14.0348L10.8385 12.7193L10.744 12.7727L10.2877 17.6851L10.0739 17.9359L9.58063 18.125L9.16955 17.8126L8.95168 17.3069L9.16955 16.308L9.43265 15.0049L9.64641 13.969L9.83961 12.6823L9.95472 12.2548L9.9465 12.226L9.85195 12.2383L8.8818 13.5702L7.40602 15.564L6.23855 16.8137L5.95902 16.9246L5.47394 16.6739L5.51916 16.2258L5.79048 15.8271L7.40602 13.7717L8.38028 12.4973L9.00923 11.7615L9.00512 11.6546H8.96812L4.67645 14.4417L3.91184 14.5404L3.58298 14.2321L3.62408 13.7264L3.78029 13.562L5.07109 12.6741L5.06697 12.6782Z"
      />
    </svg>
  );
}

interface ChatAgent {
  id: string;
  name: string;
  role: string;
  palette: AgentPalette;
}

const CHAT_AGENTS: ChatAgent[] = [
  { id: 'rune', name: 'Rune', role: 'CRM assistant', palette: 'rune' },
  { id: 'aether', name: 'Aether', role: 'Research & market intel', palette: 'aether' },
  { id: 'syntax', name: 'Syntax', role: 'Data & reporting', palette: 'syntax' },
  { id: 'theo', name: 'Theo', role: 'Finance & billing', palette: 'theo' },
  { id: 'clara', name: 'Clara', role: 'Customer success', palette: 'clara' },
];

function AgentChatMenu({
  agents,
  agent,
  defaultAgent,
  onChat,
  onManage,
  icon,
  label = 'Quick Chat',
  align = 'end',
  inline = false,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  agents: ChatAgent[];
  agent?: string;
  defaultAgent?: string;
  onChat?: (agent: ChatAgent) => void;
  onManage?: () => void;
  icon?: 'agent' | React.ReactNode;
  label?: string;
  align?: 'start' | 'end';
  inline?: boolean;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const uid = useId();
  const [selectedId, setSelectedId] = useState<string | undefined>(defaultAgent ?? agents[0]?.id);
  const activeAgent = agents.find((a) => a.id === (agent ?? selectedId)) ?? agents[0];
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const isOpen = inline || open;
  const isRendered = inline || rendered;
  const [activeIndex, setActiveIndex] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const typeaheadRef = useRef({ text: '', at: 0 });
  const itemIds = [...agents.map((a) => a.id), ...(onManage ? ['__manage'] : [])];

  const setMenuOpen = (next: boolean) => {
    if (!inline) {
      setOpen(next);
      if (next) setRendered(true);
    }
  };

  useEffect(() => {
    if (isOpen || !isRendered) return;
    const id = window.setTimeout(
      () => setRendered(false),
      160 * (prefersReducedMotion() ? 0 : 1)
    );
    return () => window.clearTimeout(id);
  }, [isOpen, isRendered]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    if (!inline || rootRef.current?.contains(document.activeElement)) {
      const items = rootRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]');
      items?.[activeIndex]?.focus({ preventScroll: true });
    }
  }, [isOpen, activeIndex, inline]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

  const choose = (id: string, silent = false) => {
    if (id === '__manage') {
      setMenuOpen(false);
      onManage?.();
      return;
    }
    const found = agents.find((a) => a.id === id);
    if (found) {
      if (agent === undefined) setSelectedId(id);
      setMenuOpen(false);
      if (!inline) triggerRef.current?.focus({ preventScroll: true });
      onChat?.(found);
      if (!silent) setAnnouncement(`Chat with ${found.name}.`);
    }
  };

  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  useEffect(() => {
    if (!playing) return;
    const targetIdx = Math.min(2, agents.length - 1);
    const steps: Array<() => void> = [
      () => {
        setMenuOpen(true);
        setActiveIndex(-1);
      },
      ...agents.map((_, idx) => () => setActiveIndex(idx)),
      () => setActiveIndex(targetIdx),
      () => choose(agents[targetIdx].id, true),
      () => {},
      () => {
        setSelectedId(agents[0].id);
        setActiveIndex(-1);
      },
    ];
    let step = 0;
    const id = window.setInterval(() => steps[step++ % steps.length](), 520);
    return () => window.clearInterval(id);
  }, [playing]);

  const stop = () => {
    if (playing) {
      setPlaying(false);
      setMenuOpen(false);
    }
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stop,
    replay: () => setPlaying(true),
    reset: () => {
      setPlaying(false);
      setMenuOpen(false);
      setSelectedId(defaultAgent ?? agents[0]?.id);
    },
  });

  const itemRadius = 'rounded-[calc(var(--radius)-4px*var(--radius-grow))]';
  const focusRing = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--focus)]';
  const iconProps = { strokeWidth: 1, absoluteStrokeWidth: true };

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stop}
      {...tip.handlers}
      className={cn('rui-agent-chat-menu relative inline-flex', className)}
    >
      {!inline && (
        <span
          className={cn(
            'flex h-7 items-stretch overflow-hidden border-[0.5px] border-border bg-background shadow-xs',
            itemRadius
          )}
        >
          <button
            type="button"
            onClick={() => {
              stop();
              if (activeAgent) {
                onChat?.(activeAgent);
                setAnnouncement(`Chat with ${activeAgent.name}.`);
              }
            }}
            className={cn(
              'flex cursor-pointer items-center gap-2 pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground',
              focusRing
            )}
          >
            {icon === 'agent'
              ? activeAgent && (
                  <AgentFlower
                    key={activeAgent.id}
                    palette={activeAgent.palette}
                    className="rui-qcm-pop"
                  />
                )
              : icon ?? <ClaudeMark className="size-4 shrink-0" />}
            {label}
            <span className="sr-only">, with {activeAgent?.name}</span>
          </button>
          <button
            ref={triggerRef}
            type="button"
            aria-label="Choose an agent"
            data-tip="Choose an agent"
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={isOpen ? `${uid}-menu` : undefined}
            onClick={() => {
              stop();
              setMenuOpen(!isOpen);
              setActiveIndex(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setMenuOpen(true);
                setActiveIndex(e.key === 'ArrowDown' ? 0 : itemIds.length - 1);
              }
            }}
            className={cn(
              'grid w-7 cursor-pointer place-items-center border-l-[0.5px] border-border text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground',
              isOpen && 'bg-muted text-foreground',
              focusRing
            )}
          >
            <ChevronDown
              {...iconProps}
              aria-hidden="true"
              className={cn(
                'size-4 transition-transform duration-(--dur-base) ease-(--ease-out)',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        </span>
      )}

      {isRendered && (
        <div
          id={`${uid}-menu`}
          role="menu"
          aria-label="Quick chat with"
          data-open={isOpen || undefined}
          onKeyDown={(e) => {
            const len = itemIds.length;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((idx) => (idx + (e.key === 'ArrowDown' ? 1 : -1) + len) % len);
            } else if (e.key === 'Home' || e.key === 'End') {
              e.preventDefault();
              setActiveIndex(e.key === 'Home' ? 0 : len - 1);
            } else if (e.key === 'Escape' && !inline) {
              e.preventDefault();
              setMenuOpen(false);
              triggerRef.current?.focus();
            } else if (e.key === 'Tab') {
              setMenuOpen(false);
            } else if (e.key.length === 1 && /\S/.test(e.key)) {
              const now = Date.now();
              typeaheadRef.current = {
                text:
                  (now - typeaheadRef.current.at < 600 ? typeaheadRef.current.text : '') +
                  e.key.toLowerCase(),
                at: now,
              };
              const match = agents.findIndex((a) =>
                a.name.toLowerCase().startsWith(typeaheadRef.current.text)
              );
              if (match >= 0) setActiveIndex(match);
            }
          }}
          className={cn(
            'rui-qcm-menu z-40 flex w-[236px] flex-col border-[0.5px] border-border p-1.5',
            !inline && 'absolute top-[calc(100%+6px)]',
            'rounded-[calc(var(--radius)+2px*var(--radius-grow))] shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
            align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            isModern ? 'bg-sidebar' : 'bg-background'
          )}
        >
          <p
            aria-hidden="true"
            className="m-0 px-2.5 pt-1.5 pb-1 text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase"
          >
            Quick chat with
          </p>
          <div
            className={cn(
              'flex flex-col',
              isModern &&
                'rounded-[var(--radius)] border-[0.5px] border-border bg-background p-1 shadow-xs'
            )}
          >
            {agents.map((ag, idx) => (
              <button
                key={ag.id}
                type="button"
                role="menuitem"
                tabIndex={inline && (activeIndex < 0 ? idx === 0 : idx === activeIndex) ? 0 : -1}
                data-active={idx === activeIndex || undefined}
                onPointerEnter={() => setActiveIndex(idx)}
                onClick={() => choose(ag.id)}
                className={cn(
                  'rui-qcm-item flex cursor-pointer items-start gap-2.5 px-2.5 py-1.5 text-left outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus)]',
                  itemRadius,
                  'data-active:bg-muted'
                )}
                style={{ animationDelay: `${22 * idx}ms` }}
              >
                <AgentFlower
                  palette={ag.palette}
                  size={20}
                  state={idx === activeIndex ? 'thinking' : 'idle'}
                  className="mt-0.5"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm leading-5 text-foreground">{ag.name}</span>
                  <span className="text-xs leading-4 text-[color-mix(in_oklab,var(--muted-foreground)_85%,var(--foreground))]">
                    {ag.role}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {onManage && (
            <>
              <span aria-hidden="true" className="-mx-1.5 my-1.5 h-[0.5px] bg-border" />
              <button
                type="button"
                role="menuitem"
                tabIndex={inline && activeIndex === agents.length ? 0 : -1}
                data-active={activeIndex === agents.length || undefined}
                onPointerEnter={() => setActiveIndex(agents.length)}
                onClick={() => choose('__manage')}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 px-2.5 py-1.5 text-sm leading-5 text-muted-foreground outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus)] data-active:bg-muted data-active:text-foreground [&_svg]:size-4',
                  itemRadius
                )}
              >
                <Settings {...iconProps} aria-hidden="true" />
                Manage agents
              </button>
            </>
          )}
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {!isOpen && tip.node}
      <style>{`
        .rui-qcm-menu { animation: rui-qcm-in var(--dur-base) var(--ease-spring) both; }
        .rui-qcm-menu:not([data-open]) { animation: rui-qcm-out 150ms var(--ease-in-out) both; }
        @keyframes rui-qcm-in { from { opacity: 0; transform: translateY(-4px) scale(.96); } }
        @keyframes rui-qcm-out { to { opacity: 0; transform: translateY(-2px) scale(.98); } }
        .rui-qcm-item { animation: rui-qcm-item var(--dur-base) var(--ease-out) both; }
        @keyframes rui-qcm-item { from { opacity: 0; transform: translateY(3px); } }
        .rui-qcm-pop { animation: rui-qcm-pop var(--dur-slow) var(--ease-spring) both; }
        @keyframes rui-qcm-pop { from { transform: scale(.4) rotate(-60deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .rui-qcm-menu, .rui-qcm-menu:not([data-open]), .rui-qcm-item, .rui-qcm-pop { animation: none; } }
      `}</style>
    </div>
  );
}

const AgentChatMenuDemo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full justify-center px-6 py-12">
    <AgentChatMenu autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      inline
      agents={CHAT_AGENTS}
      onManage={() => {}}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 6. chat-layout-menu
// ---------------------------------------------------------------------------

type ChatLayout = 'drawer' | 'full' | 'popup' | 'minimized';

const LAYOUT_LABELS: Record<ChatLayout, string> = {
  drawer: 'Side Drawer',
  full: 'Full Page',
  popup: 'Pop Up',
  minimized: 'Minimize',
};

const DEFAULT_LAYOUTS: ChatLayout[] = ['drawer', 'full', 'popup', 'minimized'];

function LayoutIcon({ layout, className }: { layout: ChatLayout; className?: string }) {
  const rect = {
    drawer: { x: 9, y: 4, w: 3.5, h: 8 },
    full: { x: 4, y: 4, w: 8.5, h: 8 },
    popup: { x: 5.5, y: 5.5, w: 5.5, h: 5 },
    minimized: { x: 7.5, y: 10, w: 5, h: 2 },
  }[layout];

  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn('size-4 shrink-0', className)}>
      <rect
        x="2.5"
        y="2.5"
        width="11"
        height="11"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <rect
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={rect.h}
        rx={layout === 'minimized' ? 1 : 1.2}
        fill="currentColor"
        opacity={0.7}
        className="transition-all duration-(--dur-slow) ease-(--ease-spring) motion-reduce:transition-none"
      />
    </svg>
  );
}

function ChatLayoutMenu({
  value,
  defaultValue = 'drawer',
  onValueChange,
  layouts = DEFAULT_LAYOUTS,
  title = 'Switch Layout:',
  align = 'end',
  inline = false,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  value?: ChatLayout;
  defaultValue?: ChatLayout;
  onValueChange?: (layout: ChatLayout) => void;
  layouts?: ChatLayout[];
  title?: string;
  align?: 'start' | 'end';
  inline?: boolean;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const uid = useId();
  const [internal, setInternal] = useState<ChatLayout>(defaultValue);
  const current = value ?? internal;
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const isOpen = inline || open;
  const isRendered = inline || rendered;
  const [activeIndex, setActiveIndex] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setMenuOpen = (next: boolean) => {
    if (!inline) {
      setOpen(next);
      if (next) setRendered(true);
    }
  };

  useEffect(() => {
    if (isOpen || !isRendered) return;
    const id = window.setTimeout(
      () => setRendered(false),
      160 * (prefersReducedMotion() ? 0 : 1)
    );
    return () => window.clearTimeout(id);
  }, [isOpen, isRendered]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    if (!inline || rootRef.current?.contains(document.activeElement)) {
      const items = rootRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]');
      items?.[activeIndex]?.focus({ preventScroll: true });
    }
  }, [isOpen, activeIndex, inline]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

  const choose = (next: ChatLayout, silent = false) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setMenuOpen(false);
    if (!inline) triggerRef.current?.focus({ preventScroll: true });
    if (!silent) setAnnouncement(`${LAYOUT_LABELS[next]}.`);
  };

  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  useEffect(() => {
    if (!playing) return;
    let idx = 0;
    const steps: Array<() => void> = [
      () => {
        setMenuOpen(true);
        setActiveIndex(-1);
      },
      ...layouts.map((_, i) => () => setActiveIndex(i)),
      () => {
        idx = (idx + 1) % layouts.length;
        choose(layouts[idx], true);
      },
      () => {},
    ];
    let step = 0;
    const id = window.setInterval(() => steps[step++ % steps.length](), 600);
    return () => window.clearInterval(id);
  }, [playing]);

  const stop = () => {
    if (playing) {
      setPlaying(false);
      setMenuOpen(false);
    }
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stop,
    replay: () => setPlaying(true),
    reset: () => {
      setPlaying(false);
      setMenuOpen(false);
      setInternal(defaultValue);
    },
  });

  const itemRadius = 'rounded-[calc(var(--radius)-4px*var(--radius-grow))]';

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stop}
      {...tip.handlers}
      className={cn('rui-chat-layout-menu relative inline-flex', className)}
    >
      {!inline && (
        <button
          ref={triggerRef}
          type="button"
          aria-label={`Layout: ${LAYOUT_LABELS[current]}`}
          data-tip="Switch layout"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${uid}-menu` : undefined}
          onClick={() => {
            stop();
            setMenuOpen(!isOpen);
            setActiveIndex(-1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setMenuOpen(true);
              setActiveIndex(Math.max(0, layouts.indexOf(current)));
            }
          }}
          className={cn(
            'grid size-8 cursor-pointer place-items-center text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground',
            isOpen && 'bg-muted text-foreground',
            itemRadius,
            'outline-none focus-visible:shadow-[0_0_0_2px_var(--focus)]'
          )}
        >
          <LayoutIcon layout={current} />
        </button>
      )}

      {isRendered && (
        <div
          id={`${uid}-menu`}
          role="menu"
          aria-label="Switch layout"
          data-open={isOpen || undefined}
          onKeyDown={(e) => {
            const len = layouts.length;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((idx) => (idx + (e.key === 'ArrowDown' ? 1 : -1) + len) % len);
            } else if (e.key === 'Home' || e.key === 'End') {
              e.preventDefault();
              setActiveIndex(e.key === 'Home' ? 0 : len - 1);
            } else if (e.key === 'Escape' && !inline) {
              e.preventDefault();
              setMenuOpen(false);
              triggerRef.current?.focus();
            } else if (e.key === 'Tab') {
              setMenuOpen(false);
            }
          }}
          className={cn(
            !inline && 'absolute top-[calc(100%+6px)]',
            'rui-clm-menu z-40 flex w-[236px] flex-col gap-0.5 border-[0.5px] border-border p-1.5',
            'rounded-[calc(var(--radius)+2px*var(--radius-grow))] shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
            align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
            isModern ? 'bg-sidebar' : 'bg-background'
          )}
        >
          <p aria-hidden="true" className="m-0 px-2.5 pt-1.5 pb-1.5 text-sm leading-5 text-muted-foreground">
            {title}
          </p>
          <div
            className={cn(
              'flex flex-col gap-0.5',
              isModern &&
                'rounded-[var(--radius)] border-[0.5px] border-border bg-background p-1 shadow-xs'
            )}
          >
            {layouts.map((l, idx) => {
              const selected = l === current;
              return (
                <button
                  key={l}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  tabIndex={inline && (activeIndex < 0 ? selected : idx === activeIndex) ? 0 : -1}
                  data-active={idx === activeIndex || undefined}
                  onPointerEnter={() => setActiveIndex(idx)}
                  onClick={() => choose(l)}
                  className={cn(
                    'rui-clm-item flex h-9 cursor-pointer items-center gap-3 px-2.5 text-sm leading-5 outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus)] data-active:bg-muted [&_svg]:size-4',
                    itemRadius,
                    selected
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground data-active:text-foreground'
                  )}
                  style={{ animationDelay: `${22 * idx}ms` }}
                >
                  <LayoutIcon layout={l} />
                  <span className="flex-1 text-left">{LAYOUT_LABELS[l]}</span>
                  {selected && (
                    <Check
                      strokeWidth={1.5}
                      absoluteStrokeWidth
                      aria-hidden="true"
                      className="text-(--success)"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {!isOpen && tip.node}
      <style>{`
        .rui-clm-menu { animation: rui-clm-in var(--dur-base) var(--ease-spring) both; }
        .rui-clm-menu:not([data-open]) { animation: rui-clm-out 150ms var(--ease-in-out) both; }
        @keyframes rui-clm-in { from { opacity: 0; transform: translateY(-4px) scale(.96); } }
        @keyframes rui-clm-out { to { opacity: 0; transform: translateY(-2px) scale(.98); } }
        .rui-clm-item { animation: rui-clm-item var(--dur-base) var(--ease-out) both; }
        @keyframes rui-clm-item { from { opacity: 0; transform: translateY(3px); } }
        @media (prefers-reduced-motion: reduce) { .rui-clm-menu, .rui-clm-menu:not([data-open]), .rui-clm-item { animation: none; } }
      `}</style>
    </div>
  );
}

const ChatLayoutMenuDemo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full justify-center px-6 py-12">
    <ChatLayoutMenu autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} inline variant={variant === 'modern' ? 'modern' : 'classic'} />
  </div>
);

// ---------------------------------------------------------------------------
// 7. video-card-1
// ---------------------------------------------------------------------------

function PlayBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-[52px] items-center justify-center rounded-full bg-[#0a0a0a] shadow-md',
        className
      )}
    >
      <svg viewBox="0 0 18 20" className="ml-1 h-[19.5px] w-[17.9px]" fill="#fff">
        <path d="M1 1.6v16.8a1 1 0 0 0 1.5.86l14.2-8.4a1 1 0 0 0 0-1.72L2.5.74A1 1 0 0 0 1 1.6Z" />
      </svg>
    </span>
  );
}

function VideoCard1({
  src,
  poster,
  title,
  description,
  href,
  linkLabel = 'Check it out',
  headingLevel = 3,
  variant,
  className,
}: {
  src: string;
  poster?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: Variant;
  className?: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const thumbVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ratio, setRatio] = useState(16 / 9);
  const [isPlaying, setIsPlaying] = useState(false);
  const [allowAutoplay, setAllowAutoplay] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion()) setAllowAutoplay(false);
  }, []);

  useEffect(() => {
    const vid = thumbVideoRef.current;
    if (!vid || !allowAutoplay) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !dialogRef.current?.open) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(vid);
    return () => obs.disconnect();
  }, [allowAutoplay]);

  const focusRing =
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

  return (
    <article
      ref={rootRef}
      aria-labelledby={headingId}
      data-style={style}
      {...tip.handlers}
      className={cn(
        'rui-video-card-1 flex w-full max-w-[530px] flex-col gap-2 p-2 text-left',
        'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border',
        isModern ? 'bg-sidebar' : 'bg-background',
        className
      )}
    >
      <button
        type="button"
        onClick={() => {
          setAllowAutoplay(true);
          thumbVideoRef.current?.pause();
          dialogRef.current?.showModal();
          modalVideoRef.current?.play().catch(() => {});
        }}
        aria-label={`Watch ${title} larger`}
        data-tip="Expand"
        className={cn(
          'group/vc1 relative block w-full cursor-zoom-in overflow-hidden rounded-[var(--radius)] bg-sidebar',
          focusRing
        )}
        style={{ aspectRatio: ratio }}
      >
        <video
          ref={thumbVideoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.videoWidth) {
              setRatio(e.currentTarget.videoWidth / e.currentTarget.videoHeight);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="block size-full object-cover transition-transform duration-(--dur-slow) ease-(--ease-out) group-hover/vc1:scale-[1.015] motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[var(--radius)] shadow-[inset_0_0_0_0.5px_var(--border)]"
        />
        <span
          className={cn(
            'absolute inset-0 flex items-center justify-center transition-opacity duration-(--dur-base)',
            isPlaying ? 'opacity-0' : 'opacity-100'
          )}
        >
          <PlayBadge className="transition-transform duration-(--dur-fast) group-hover/vc1:scale-105 motion-reduce:transition-none" />
        </span>
      </button>

      <div
        className={cn(
          'flex flex-col gap-6 p-4',
          isModern && 'rounded-[var(--radius)] border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <div className="flex flex-col gap-3">
          <Heading
            id={headingId}
            className="m-0 text-base leading-[1.2] font-[440] tracking-[-0.02em] text-foreground"
          >
            {title}
          </Heading>
          {description && (
            <p className="m-0 text-xs leading-5 text-muted-foreground">{description}</p>
          )}
        </div>
        {href && (
          <a
            href={href}
            className={cn(
              'group/vl w-fit rounded-xs font-mono text-xs leading-4 text-foreground no-underline',
              focusRing
            )}
          >
            {linkLabel}{' '}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-(--dur-fast) group-hover/vl:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </a>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={title}
        onClose={() => {
          modalVideoRef.current?.pause();
          if (thumbVideoRef.current && allowAutoplay) {
            thumbVideoRef.current.play().catch(() => {});
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
        className={cn(
          'm-auto w-[min(92vw,calc(86vh*var(--vc1-ratio)),1200px)] max-w-none overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/60 backdrop:backdrop-blur-sm',
          'open:animate-[rui-vc1-in_var(--dur-base)_var(--ease-out)] motion-reduce:open:animate-none'
        )}
        style={{ '--vc1-ratio': ratio } as React.CSSProperties}
      >
        <div
          className="relative overflow-hidden rounded-[calc(var(--radius)+6px*var(--radius-grow))] bg-black shadow-2xl"
          style={{ aspectRatio: ratio }}
        >
          <video
            ref={modalVideoRef}
            src={src}
            poster={poster}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className="block size-full object-contain"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            data-tip="Close"
            className={cn(
              'absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70 [&_svg]:size-4',
              focusRing
            )}
          >
            <X strokeWidth={1} absoluteStrokeWidth aria-hidden="true" />
          </button>
        </div>
      </dialog>
      <style>{`@keyframes rui-vc1-in { from { opacity: 0; transform: scale(.97) } }`}</style>
      {tip.node}
    </article>
  );
}

const VideoCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[562px] justify-center px-4 py-10">
    <VideoCard1
      src="/videos/mesh-gradient.mp4"
      poster="/videos/mesh-gradient.jpg"
      title="Resizable Table Data Cells"
      description="An invoicing data grid in a CRM where you can drag column and row edges to resize them, so long names and amounts are always fully visible."
      href="#resizable-cells"
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 8. profile-card-1
// ---------------------------------------------------------------------------

const PROFILE_SOCIAL_SVGS: Record<string, { viewBox: string; d: string }> = {
  x: {
    viewBox: '-0.667 -1.269 16 16',
    d: 'M11.551 0L13.8 0L8.886 5.616L14.667 13.257L10.141 13.257L6.596 8.623L2.54 13.257L0.29 13.257L5.545 7.251L0 0L4.641 0L7.845 4.236L11.551 0ZM10.762 11.911L12.008 11.911L3.964 1.275L2.626 1.275L10.762 11.911Z',
  },
  threads: {
    viewBox: '-1.083 0 16 16',
    d: 'M10.711 7.416C10.643 7.383 10.573 7.351 10.502 7.32C10.378 5.045 9.135 3.742 7.047 3.729C7.037 3.729 7.028 3.729 7.019 3.729C5.77 3.729 4.731 4.262 4.092 5.232L5.24 6.019C5.718 5.295 6.467 5.14 7.019 5.14C7.025 5.14 7.032 5.14 7.038 5.14C7.726 5.145 8.244 5.345 8.58 5.735C8.824 6.018 8.988 6.41 9.069 6.905C8.459 6.802 7.8 6.77 7.095 6.81C5.11 6.925 3.834 8.082 3.92 9.691C3.963 10.507 4.37 11.209 5.065 11.668C5.652 12.055 6.408 12.245 7.194 12.202C8.233 12.145 9.047 11.749 9.615 11.025C10.047 10.475 10.319 9.762 10.44 8.864C10.935 9.162 11.301 9.555 11.504 10.028C11.848 10.831 11.868 12.15 10.792 13.226C9.849 14.168 8.715 14.576 7.001 14.588C5.1 14.574 3.663 13.965 2.728 12.776C1.853 11.664 1.401 10.057 1.384 8C1.401 5.943 1.853 4.336 2.728 3.224C3.663 2.035 5.1 1.426 7.001 1.412C8.916 1.426 10.378 2.038 11.349 3.232C11.825 3.818 12.183 4.554 12.42 5.413L13.765 5.054C13.479 3.997 13.028 3.086 12.414 2.331C11.17 0.801 9.35 0.016 7.006 0L6.996 0C4.657 0.016 2.858 0.803 1.649 2.34C0.573 3.707 0.019 5.61 0 7.994L0 8L0 8.006C0.019 10.39 0.573 12.293 1.649 13.66C2.858 15.197 4.657 15.984 6.996 16L7.006 16C9.086 15.986 10.552 15.441 11.76 14.234C13.34 12.656 13.292 10.677 12.772 9.462C12.398 8.591 11.686 7.883 10.711 7.416ZM7.12 10.792C6.25 10.841 5.346 10.451 5.302 9.614C5.269 8.994 5.743 8.302 7.173 8.22C7.337 8.21 7.498 8.206 7.656 8.206C8.176 8.206 8.662 8.256 9.104 8.353C8.939 10.411 7.972 10.746 7.12 10.792Z',
  },
  github: {
    viewBox: '0 0 16 16',
    d: 'M8.007 0C3.579 0 0 3.606 0 8.066C0 11.632 2.293 14.65 5.475 15.718C5.872 15.798 6.018 15.545 6.018 15.331C6.018 15.144 6.005 14.503 6.005 13.835C3.778 14.316 3.314 12.874 3.314 12.874C2.956 11.939 2.426 11.699 2.426 11.699C1.697 11.204 2.479 11.204 2.479 11.204C3.287 11.258 3.712 12.032 3.712 12.032C4.427 13.261 5.581 12.914 6.045 12.7C6.111 12.179 6.323 11.819 6.549 11.618C4.772 11.431 2.903 10.737 2.903 7.639C2.903 6.757 3.221 6.036 3.725 5.475C3.645 5.275 3.367 4.447 3.805 3.339C3.805 3.339 4.481 3.125 6.005 4.167C6.658 3.99 7.331 3.9 8.007 3.899C8.683 3.899 9.372 3.993 10.008 4.167C11.533 3.125 12.209 3.339 12.209 3.339C12.646 4.447 12.368 5.275 12.288 5.475C12.805 6.036 13.11 6.757 13.11 7.639C13.11 10.737 11.241 11.418 9.451 11.618C9.743 11.872 9.995 12.353 9.995 13.114C9.995 14.196 9.982 15.064 9.982 15.331C9.982 15.545 10.128 15.798 10.525 15.718C13.707 14.65 16 11.632 16 8.066C16.013 3.606 12.421 0 8.007 0Z',
  },
  linkedin: {
    viewBox: '0 0 24 24',
    d: 'M22.228 0L1.772 0C1.302 0 0.851 0.187 0.519 0.519C0.187 0.851 0 1.302 0 1.772L0 22.228C0 22.698 0.187 23.149 0.519 23.481C0.851 23.813 1.302 24 1.772 24L22.228 24C22.698 24 23.149 23.813 23.481 23.481C23.813 23.149 24 22.698 24 22.228L24 1.772C24 1.302 23.813 0.851 23.481 0.519C23.149 0.187 22.698 0 22.228 0ZM7.153 20.445L3.545 20.445L3.545 8.983L7.153 8.983L7.153 20.445ZM5.347 7.395C4.937 7.393 4.538 7.269 4.199 7.04C3.86 6.811 3.596 6.487 3.441 6.108C3.286 5.729 3.247 5.313 3.328 4.911C3.409 4.51 3.608 4.142 3.898 3.854C4.189 3.565 4.558 3.369 4.959 3.29C5.361 3.212 5.777 3.254 6.155 3.411C6.533 3.568 6.856 3.834 7.082 4.175C7.309 4.515 7.43 4.916 7.43 5.325C7.434 5.599 7.383 5.871 7.279 6.125C7.176 6.379 7.022 6.609 6.828 6.802C6.633 6.995 6.402 7.147 6.147 7.249C5.893 7.351 5.621 7.401 5.347 7.395ZM20.453 20.455L16.847 20.455L16.847 14.193C16.847 12.347 16.062 11.777 15.048 11.777C13.978 11.777 12.928 12.583 12.928 14.24L12.928 20.455L9.32 20.455L9.32 8.992L12.79 8.992L12.79 10.58L12.837 10.58C13.185 9.875 14.405 8.67 16.267 8.67C18.28 8.67 20.455 9.865 20.455 13.365L20.453 20.455Z',
  },
  vercel: {
    viewBox: '0 -1.114 16 16',
    d: 'M8 0L16 14L0 14L8 0Z',
  },
};

const DEFAULT_AVATAR_URI =
  'data:image/webp;base64,UklGRpQBAABXRUJQVlA4IIgBAAAQDwCdASpAAFAAPo04l0glLyIhNngNUeARiWYAp02N0j4DftPNjtzaqDwyjC/7HVrDI+5xItu/pksmJmM+3VobNAijsD892UGBI63U1fvQ5fjJb9lPQio9VbZjn8otcx08U4yQbcda+Q4wAyF3Us5RqRfafDFp4ouIzbtXxCAKaDAA665OObqPpbL6gfyv25/Z1AbrgMJYz7qJJrcJAuP/P4O1iF6k2qjIIfeLS6WvFY2tuW+yXV3hokz3MqLdBallsHoXDOFmXAFS8FydBaHSw05gtYUBHu/W1Hxt6URktgDYQxMpkQ46RXX/6RJfNqA9kDrMlecaHqgriFdX+0yUBAfeDSM7kriWfoPdcdDusrs3d0lsz6qjjpgQxjwsVglvBFjkrJ2hnv2Xkdje4b2Okk4p4w2daJZ2oXMXFyBV9NbyBDs4INwckAy9ur1mxUSPH6oOpwY+LFc3Mkkv3BpRoKe7tuS7EkEOao67SbTO68jW4MlXQ/6q6p1RfwznVVjx8QJu56AAAA==';

interface ProfileLink {
  label: string;
  href: string;
  icon: string | React.ReactNode;
}

interface ProfileProject {
  when: string;
  name: string;
  role?: string;
  href?: string;
}

const PROFILE_LINKS: ProfileLink[] = [
  { label: 'Website', href: 'https://example.com', icon: 'website' },
  { label: 'X', href: 'https://x.com', icon: 'x' },
  { label: 'Threads', href: 'https://www.threads.net', icon: 'threads' },
  { label: 'GitHub', href: 'https://github.com', icon: 'github' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: 'linkedin' },
  { label: 'Vercel', href: 'https://vercel.com', icon: 'vercel' },
];

const PROFILE_PROJECTS: ProfileProject[] = [
  { when: '2026', name: 'Northwind CRM', role: 'Project Management' },
  { when: '2023 – 2025', name: 'MSc in Management', role: "Master's Degree" },
  { when: '2024', name: 'Lanterns AI', role: 'UX Design' },
  { when: '2023', name: 'Kestrel Logistics', role: 'UX Content' },
  { when: '2022', name: 'Halcyon Bank', role: 'UX Research' },
  { when: '2022', name: 'Fieldnote', role: 'UX Research' },
  { when: '2021', name: 'Design Week Lisbon', role: 'Content Lead' },
  { when: '2020 – 2023', name: 'Orbit Labs', role: 'Lead UX Design' },
];

function ProfileLinkIcon({ value }: { value: string | React.ReactNode }) {
  if (value === 'website') {
    return <Globe strokeWidth={1} absoluteStrokeWidth aria-hidden="true" className="size-4" />;
  }
  if (typeof value === 'string' && value in PROFILE_SOCIAL_SVGS) {
    const svg = PROFILE_SOCIAL_SVGS[value];
    return (
      <svg aria-hidden="true" viewBox={svg.viewBox} className="size-4" fill="currentColor">
        <path d={svg.d} />
      </svg>
    );
  }
  if (isValidElement(value)) {
    return (
      <span aria-hidden="true" className="flex size-4 items-center justify-center [&_svg]:size-4">
        {value}
      </span>
    );
  }
  return null;
}

function ProfileCard1({
  name,
  title,
  avatar = DEFAULT_AVATAR_URI,
  links = [],
  action,
  projectsLabel = 'Recent projects',
  projects = [],
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  name: string;
  title?: string;
  avatar?: string;
  links?: ProfileLink[];
  action?: { label: string; href: string };
  projectsLabel?: string;
  projects?: ProfileProject[];
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const headingId = useId();
  const projectsId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const SubHeading = `h${Math.min(headingLevel + 1, 6)}` as
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6';

  const [playing, setPlaying] = useState(autoplay && !prefersReducedMotion());
  const [simIndex, setSimIndex] = useState(-1);
  const projectCountRef = useRef(projects.length);
  useEffect(() => {
    projectCountRef.current = projects.length;
  });

  useEffect(() => {
    if (!playing) return;
    let idx = 0;
    const id = window.setInterval(() => {
      const len = projectCountRef.current;
      setSimIndex(idx < len ? idx : -1);
      idx = (idx + 1) % (len + 2);
    }, 650);
    return () => {
      window.clearInterval(id);
      setSimIndex(-1);
    };
  }, [playing]);

  const stop = () => {
    if (playing) setPlaying(false);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: () => setPlaying(true),
    pause: stop,
    replay: () => {
      setSimIndex(-1);
      setPlaying(true);
    },
    reset: () => {
      setPlaying(false);
      setSimIndex(-1);
    },
  });

  const focusRing =
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

  const renderProjectRow = (proj: ProfileProject) => (
    <>
      <span className="text-muted-foreground tabular-nums">{proj.when}</span>
      <span className="min-w-0 text-foreground">{proj.name}</span>
      {proj.role && (
        <span className="text-right text-muted-foreground @max-[400px]:col-start-2 @max-[400px]:text-left">
          {proj.role}
        </span>
      )}
    </>
  );

  return (
    <article
      ref={rootRef}
      aria-labelledby={headingId}
      data-style={style}
      onPointerDown={stop}
      {...tip.handlers}
      className={cn(
        'rui-profile-card-1 @container flex w-full max-w-[540px] flex-col text-left',
        'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border',
        isModern ? 'bg-sidebar p-1.5' : 'bg-background',
        className
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-9 p-8 @max-[400px]:p-6',
          isModern && 'px-[26px] pt-[26px] pb-7 @max-[400px]:px-5'
        )}
      >
        <span
          aria-hidden="true"
          className="block size-9 shrink-0 rounded-[calc(var(--radius)-1px)] border-[0.5px] border-white bg-cover bg-center shadow-[0_2px_4px_-2px_rgb(0_0_0/.1),0_4px_6px_-1px_rgb(0_0_0/.1)]"
          style={{ backgroundImage: `url("${avatar}")` }}
        />
        <div className="flex flex-col gap-2">
          <Heading
            id={headingId}
            className="m-0 text-sm leading-[1.2] font-[440] tracking-[-0.01em] text-foreground"
          >
            {name}
          </Heading>
          {title && <p className="m-0 text-xs leading-5 text-muted-foreground">{title}</p>}
        </div>
        {(links.length > 0 || action) && (
          <div className="flex flex-wrap items-center justify-between gap-x-9 gap-y-4">
            {links.length > 0 && (
              <ul
                aria-label={`${name} elsewhere`}
                className="m-0 flex list-none flex-wrap items-center gap-4 p-0"
              >
                {links.map((lk) => (
                  <li key={lk.href} className="flex">
                    <a
                      href={lk.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${lk.label} (opens in a new tab)`}
                      data-tip={lk.label}
                      className={cn(
                        'flex size-4 items-center justify-center rounded-xs text-foreground/80 transition-colors duration-(--dur-fast) hover:text-foreground',
                        focusRing
                      )}
                    >
                      <ProfileLinkIcon value={lk.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {action && (
              <a
                href={action.href}
                className={cn(
                  'group/pf1 ml-auto inline-flex items-center gap-2 rounded-xs text-[13px] leading-5 text-foreground no-underline',
                  focusRing
                )}
              >
                {action.label}
                <ArrowRight
                  strokeWidth={1}
                  absoluteStrokeWidth
                  aria-hidden="true"
                  className="size-3 transition-transform duration-(--dur-fast) group-hover/pf1:translate-x-0.5 motion-reduce:transition-none"
                />
              </a>
            )}
          </div>
        )}
      </div>

      {projects.length > 0 && (
        <div
          role="group"
          aria-labelledby={projectsId}
          className={cn(
            'flex flex-col gap-7 px-8 pb-8 @max-[400px]:px-6',
            isModern &&
              'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background pt-7 shadow-xs @max-[400px]:pt-6'
          )}
        >
          <SubHeading id={projectsId} className="m-0 text-xs leading-5 font-medium text-muted-foreground">
            {projectsLabel}
          </SubHeading>
          <ul className="m-0 -mx-2 flex list-none flex-col gap-4 p-0">
            {projects.map((proj, idx) => {
              const rowClass = cn(
                'grid grid-cols-[128px_minmax(0,1fr)_auto] items-start gap-x-5 text-xs leading-6 @max-[400px]:grid-cols-[88px_minmax(0,1fr)] @max-[400px]:gap-x-2.5',
                'rounded-[calc(var(--radius)-4px)] px-2 transition-colors duration-(--dur-fast)',
                simIndex === idx && 'bg-muted',
                proj.href && cn('no-underline hover:bg-muted', focusRing)
              );
              return (
                <li key={`${proj.when}-${proj.name}`}>
                  {proj.href ? (
                    <a href={proj.href} className={rowClass}>
                      {renderProjectRow(proj)}
                    </a>
                  ) : (
                    <div className={rowClass}>{renderProjectRow(proj)}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {tip.node}
    </article>
  );
}

const ProfileCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[572px] justify-center px-4 py-10">
    <ProfileCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      name="Mira Castell"
      title="Lead UX Researcher & Project Manager"
      links={PROFILE_LINKS}
      action={{ label: 'View Portfolio', href: '#portfolio' }}
      projects={PROFILE_PROJECTS}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 9. testimonial-card-2
// ---------------------------------------------------------------------------

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role?: string;
  avatar?: string;
  mesh?: number;
  company?: string;
}

const MESH_GRADIENTS = [
  'radial-gradient(circle at 25% 25%, #a78bfa 0%, transparent 60%), radial-gradient(circle at 80% 30%, #f472b6 0%, transparent 55%), radial-gradient(circle at 40% 90%, #fde047 0%, transparent 60%), #fb7185',
  'radial-gradient(circle at 20% 30%, #93c5fd 0%, transparent 60%), radial-gradient(circle at 80% 70%, #c4b5fd 0%, transparent 55%), radial-gradient(circle at 30% 90%, #a7f3d0 0%, transparent 60%), #60a5fa',
  'radial-gradient(circle at 25% 25%, #fdba74 0%, transparent 60%), radial-gradient(circle at 80% 80%, #f472b6 0%, transparent 55%), radial-gradient(circle at 70% 20%, #fde68a 0%, transparent 60%), #fb923c',
  'radial-gradient(circle at 30% 30%, #5eead4 0%, transparent 60%), radial-gradient(circle at 80% 70%, #93c5fd 0%, transparent 55%), radial-gradient(circle at 30% 90%, #d9f99d 0%, transparent 60%), #2dd4bf',
];

const TESTIMONIALS_2: TestimonialItem[] = [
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

function CompanyWordmark({ text }: { text: string }) {
  const dot = text.lastIndexOf('.');
  return (
    <span className="truncate text-2xl leading-none tracking-[-0.03em] text-foreground">
      {dot > 0 ? (
        <>
          {text.slice(0, dot)}
          <span className="text-muted-foreground">{text.slice(dot)}</span>
        </>
      ) : (
        text
      )}
    </span>
  );
}

function MeshAvatar({ t, size }: { t: TestimonialItem; size: number }) {
  const bg = t.avatar
    ? `center / cover url("${t.avatar}")`
    : MESH_GRADIENTS[(t.mesh ?? 0) % MESH_GRADIENTS.length];
  return (
    <span
      aria-hidden="true"
      className="relative inline-block shrink-0"
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-x-1 top-1.5 bottom-[-3px] rounded-[var(--radius)] opacity-50 blur-[6px]"
        style={{ background: bg }}
      />
      <span
        className="relative block size-full rounded-[var(--radius)] border-[0.5px] border-white/60 shadow-xs"
        style={{ background: bg }}
      />
    </span>
  );
}

function TestimonialCard2({
  testimonials,
  label = 'Testimonials',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  testimonials: TestimonialItem[];
  label?: string;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const isCarousel = testimonials.length > 1;
  const [index, setIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const current = testimonials[Math.min(index, testimonials.length - 1)];

  const go = (next: number, silent = false) => {
    const len = testimonials.length;
    const wrapped = ((next % len) + len) % len;
    setIndex(wrapped);
    if (!silent) {
      setAnnouncement(
        `Testimonial ${wrapped + 1} of ${len}, from ${testimonials[wrapped].name}.`
      );
    }
  };

  const [playing, setPlaying] = useState(autoplay && isCarousel);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;
    let count = 0;
    const id = window.setInterval(() => {
      count += 1;
      setIndex(count % testimonials.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [playing, replayKey, testimonials.length]);

  const stop = () => {
    if (playing) setPlaying(false);
  };
  const replay = () => {
    setIndex(0);
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: () => {
      stop();
      setIndex(0);
    },
  });

  const navBtnClass = cn(
    'grid size-7 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-4',
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
  );
  const iconProps = { strokeWidth: 1, absoluteStrokeWidth: true };

  return (
    <figure
      ref={rootRef}
      role={isCarousel ? 'group' : undefined}
      aria-roledescription={isCarousel ? 'carousel' : undefined}
      aria-label={isCarousel ? label : undefined}
      data-style={style}
      onPointerDown={stop}
      onKeyDown={(e) => {
        if (isCarousel && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          stop();
          go(index + (e.key === 'ArrowRight' ? 1 : -1));
        }
      }}
      {...tip.handlers}
      className={cn(
        'rui-testimonial-2 relative m-0 flex w-full max-w-[480px] flex-col text-left',
        'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border',
        isModern ? 'gap-1.5 bg-sidebar p-1.5' : 'gap-5 bg-background p-6 shadow-xs',
        className
      )}
    >
      <style>{`@keyframes rui-t2-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`}</style>
      <div
        key={current.id}
        className={cn(
          'flex flex-col gap-12 motion-safe:animate-[rui-t2-in_var(--dur-slow)_var(--ease-out)]',
          isModern &&
            'rounded-[var(--radius)] border-[0.5px] border-border bg-background p-5 shadow-xs'
        )}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <MeshAvatar t={current} size={40} />
            {current.company && <CompanyWordmark text={current.company} />}
          </div>
          <div className="flex min-w-0 flex-col gap-2 px-0.5">
            <span className="text-sm leading-[1.2] tracking-[-0.01em] text-foreground">
              {current.name}
            </span>
            {current.role && (
              <span className="text-xs leading-5 text-muted-foreground">{current.role}</span>
            )}
          </div>
        </div>
        <blockquote className="m-0 px-0.5 text-sm leading-6 text-foreground">
          <p className="m-0">{current.quote}</p>
        </blockquote>
      </div>

      {isCarousel && (
        <div className={cn('flex items-center justify-end gap-1.5', isModern && 'px-4 pt-3 pb-3')}>
          <span aria-hidden="true" className="mr-1 font-mono text-xs text-muted-foreground tabular-nums">
            {index + 1}/{testimonials.length}
          </span>
          <button
            type="button"
            aria-label="Previous testimonial"
            data-tip="Previous"
            onClick={() => {
              stop();
              go(index - 1);
            }}
            className={navBtnClass}
          >
            <ChevronLeft {...iconProps} />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            data-tip="Next"
            onClick={() => {
              stop();
              go(index + 1);
            }}
            className={navBtnClass}
          >
            <ChevronRight {...iconProps} />
          </button>
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {tip.node}
    </figure>
  );
}

const TestimonialCard2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[512px] justify-center px-4 py-12">
    <TestimonialCard2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      testimonials={TESTIMONIALS_2}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 10. ask-ai-button-row
// ---------------------------------------------------------------------------

type AiProviderId = 'chatgpt' | 'grok' | 'gemini' | 'perplexity' | 'copilot' | 'claude';

const AI_SVG_BODIES: Record<AiProviderId, { viewBox: string; body: string }> = {
  chatgpt: {
    viewBox: '0 0 20 20',
    body: '<path d="M17.0513 8.52621C17.1903 8.11396 17.2612 7.68233 17.2613 7.24786C17.2613 6.52893 17.0672 5.82298 16.699 5.20258C15.9592 3.932 14.5869 3.14755 13.1017 3.14755C12.8091 3.14755 12.5173 3.17805 12.2312 3.23852C11.8463 2.81071 11.374 2.46826 10.8452 2.23373C10.3165 1.99921 9.74333 1.87794 9.1636 1.87793H9.13756L9.12779 1.87799C7.32892 1.87799 5.73363 3.02329 5.18064 4.71174C4.60822 4.82742 4.06745 5.06241 3.59453 5.401C3.12161 5.73959 2.72745 6.17395 2.43844 6.67501C2.07139 7.29914 1.87797 8.00787 1.87775 8.72947C1.87789 9.74359 2.25941 10.7216 2.94844 11.4741C2.80935 11.8863 2.73842 12.3179 2.73836 12.7524C2.73842 13.4713 2.93251 14.1773 3.30066 14.7977C3.73846 15.5498 4.40704 16.1453 5.20999 16.4983C6.01294 16.8513 6.90876 16.9435 7.76828 16.7617C8.15316 17.1895 8.62556 17.532 9.15436 17.7665C9.68315 18.001 10.2563 18.1223 10.8361 18.1223H10.8621L10.8727 18.1223C12.6725 18.1223 14.2673 16.9769 14.8203 15.287C15.3927 15.1712 15.9335 14.9362 16.4064 14.5976C16.8793 14.259 17.2735 13.8247 17.5626 13.3236C17.9292 12.7 18.1223 11.9919 18.1222 11.271C18.122 10.2569 17.7405 9.2789 17.0515 8.52644L17.0513 8.52621ZM10.8632 17.0604H10.8589C10.1387 17.0601 9.44137 16.8108 8.88817 16.3558C8.92102 16.3384 8.95348 16.3202 8.98553 16.3014L12.2636 14.4331C12.3454 14.3871 12.4134 14.3207 12.4607 14.2404C12.5081 14.1601 12.533 14.0689 12.533 13.976V9.41297L13.9186 10.2023C13.9259 10.2059 13.9321 10.2112 13.9368 10.2178C13.9415 10.2243 13.9445 10.2319 13.9456 10.2398V14.0161C13.9437 15.695 12.5648 17.057 10.8632 17.0604ZM4.23433 14.2669C3.96355 13.8049 3.8209 13.2807 3.82072 12.7471C3.82072 12.573 3.83612 12.3985 3.86612 12.227C3.8905 12.2414 3.93303 12.2671 3.96355 12.2844L7.24161 14.1527C7.32333 14.1997 7.41627 14.2245 7.51091 14.2245C7.60554 14.2245 7.69847 14.1996 7.78017 14.1525L11.7823 11.8724V13.4512L11.7824 13.454C11.7824 13.4616 11.7806 13.4691 11.7772 13.4759C11.7737 13.4827 11.7687 13.4886 11.7626 13.4931L8.44875 15.381C7.97986 15.6473 7.44838 15.7875 6.90738 15.7876C6.3658 15.7875 5.83377 15.647 5.36461 15.38C4.89545 15.1131 4.50567 14.7292 4.23433 14.2667V14.2669ZM3.37193 7.20583C3.73197 6.5888 4.30046 6.11635 4.97791 5.87116C4.97791 5.89901 4.9763 5.94835 4.9763 5.9826V9.71921L4.97625 9.72228C4.97626 9.81506 5.00116 9.90618 5.04841 9.98639C5.09567 10.0666 5.1636 10.1331 5.2453 10.179L9.24746 12.4588L7.86196 13.2481C7.85513 13.2526 7.84729 13.2553 7.83913 13.256C7.83098 13.2568 7.82277 13.2555 7.81523 13.2523L4.50108 11.3629C4.03257 11.0951 3.64363 10.7105 3.37323 10.2477C3.10282 9.78485 2.96045 9.26002 2.96039 8.72578C2.9606 8.19239 3.10256 7.66837 3.37211 7.206L3.37193 7.20583ZM14.7556 9.81965L10.7535 7.53959L12.139 6.75049C12.1459 6.74604 12.1537 6.74333 12.1619 6.7426C12.17 6.74186 12.1782 6.74313 12.1858 6.74629L15.4999 8.63414C15.9688 8.90151 16.3581 9.28589 16.6288 9.74868C16.8996 10.2115 17.0422 10.7364 17.0423 11.2708C17.0423 12.5462 16.2357 13.6874 15.0229 14.1279V10.2795C15.0231 10.2781 15.0231 10.2766 15.0231 10.2752C15.0231 10.1828 14.9983 10.092 14.9514 10.012C14.9044 9.93202 14.8369 9.86567 14.7556 9.81965ZM16.1347 7.77171C16.1025 7.75223 16.07 7.73314 16.0373 7.71443L12.7593 5.8461C12.6775 5.79911 12.5847 5.77433 12.4901 5.7743C12.3955 5.77433 12.3026 5.79911 12.2208 5.8461L8.21861 8.12622V6.5474L8.21855 6.54468C8.21855 6.52925 8.22597 6.51474 8.23844 6.50549L11.5523 4.61924C12.021 4.35261 12.5525 4.21224 13.0936 4.21221C14.7974 4.21221 16.1792 5.57558 16.1792 7.25676C16.1791 7.42929 16.1642 7.60149 16.1347 7.77154V7.77171ZM7.46531 10.5857L6.07947 9.79629C6.0722 9.79271 6.06593 9.78742 6.06123 9.78088C6.05653 9.77434 6.05353 9.76676 6.05251 9.7588V5.98249C6.05326 4.30222 7.43502 2.93998 9.13814 2.93998C9.85946 2.94013 10.558 3.18946 11.1124 3.64469C11.0875 3.65813 11.044 3.68184 11.0151 3.69914L7.73701 5.56741C7.65522 5.61333 7.5872 5.67979 7.53989 5.76005C7.49257 5.84031 7.46763 5.93149 7.46761 6.02434V6.02735L7.46531 10.5857ZM8.21798 8.98451L10.0005 7.96867L11.783 8.98382V11.0148L10.0005 12.03L8.21798 11.0148V8.98451Z" fill="currentColor"/>',
  },
  grok: {
    viewBox: '0 0 20 20',
    body: '<path d="M5.04523 4.91064C7.21444 2.74506 10.4091 2.19923 13.0775 3.29639C13.6678 3.5155 14.1829 3.8268 14.5843 4.1167L12.3558 5.14502C10.281 4.27533 7.90406 4.86739 6.45343 6.31689C4.5531 8.2142 4.12162 11.4606 6.18683 13.6567L6.39288 13.8677L0.116516 19.4702C0.5146 18.9225 1.00873 18.4046 1.50128 17.8872C2.89117 16.4276 4.2707 14.9814 3.42902 12.937C2.30225 10.2015 2.95866 6.99553 5.04523 4.91064ZM19.7366 0.733887C17.6703 3.57721 16.6624 4.96811 17.472 8.44678L17.4671 8.44189C18.0254 10.8099 17.4283 13.4363 15.5003 15.3628C13.0696 17.7932 9.17914 18.3337 5.97589 16.146L8.20929 15.1128C10.2537 15.9151 12.4905 15.5627 14.098 13.9565C15.7055 12.3503 16.067 10.0106 15.2591 8.06396C15.1055 7.69501 14.6447 7.60278 14.3226 7.84033L7.74933 12.689L17.1644 3.23877V3.24756L19.8841 0.530762C19.8352 0.599801 19.7855 0.66653 19.7366 0.733887Z" fill="currentColor"/>',
  },
  gemini: {
    viewBox: '0 0 20 20',
    body: '<path d="M16.8538 9.0733C15.5055 8.49261 14.3263 7.69716 13.3141 6.68594C12.3028 5.67472 11.5064 4.49446 10.9267 3.14616C10.705 2.63011 10.525 2.09815 10.3878 1.55327C10.343 1.37528 10.1839 1.25 10 1.25C9.81605 1.25 9.65696 1.37528 9.61222 1.55327C9.475 2.09815 9.29602 2.62812 9.0733 3.14616C8.49261 4.49446 7.69716 5.67472 6.68594 6.68594C5.67472 7.69616 4.49446 8.49261 3.14616 9.0733C2.63011 9.29503 2.09815 9.475 1.55327 9.61222C1.37528 9.65696 1.25 9.81605 1.25 10C1.25 10.1839 1.37528 10.343 1.55327 10.3878C2.09815 10.525 2.62812 10.704 3.14616 10.9267C4.49446 11.5074 5.67372 12.3028 6.68594 13.3141C7.69716 14.3253 8.49361 15.5055 9.0733 16.8538C9.29602 17.3709 9.475 17.9018 9.61222 18.4467C9.6339 18.5332 9.68381 18.61 9.75405 18.6649C9.82428 18.7199 9.91083 18.7498 10 18.75C10.1839 18.75 10.343 18.6247 10.3878 18.4467C10.525 17.9018 10.704 17.3719 10.9267 16.8538C11.5074 15.5055 12.3028 14.3263 13.3141 13.3141C14.3253 12.3028 15.5055 11.5064 16.8538 10.9267C17.3709 10.704 17.9018 10.525 18.4467 10.3878C18.5332 10.3661 18.61 10.3162 18.6649 10.246C18.7199 10.1757 18.7498 10.0892 18.75 10C18.75 9.81605 18.6247 9.65696 18.4467 9.61222C17.9018 9.475 17.3719 9.29602 16.8538 9.0733Z" fill="currentColor"/>',
  },
  perplexity: {
    viewBox: '0 0 20 20',
    body: '<g transform="matrix(1 0 0 1 2.908 1.747)"><path fill-rule="nonzero" d="M1.953 0L6.709 4.436L6.709 0.128L7.445 0.128L7.445 4.436L12.201 0L12.201 4.915L14.183 4.915L14.183 11.993L12.201 11.993L12.201 16.41L7.445 12.169L7.445 16.378L6.709 16.378L6.709 12.169L1.953 16.41L1.953 11.993L0 11.993L0 4.915L1.953 4.915L1.953 0ZM6.132 5.652L0.737 5.652L0.737 11.257L1.952 11.257L1.953 9.495L6.132 5.652ZM2.689 9.818L2.689 14.767L6.709 11.182L6.709 6.122L2.689 9.818ZM7.445 11.182L7.445 6.122L11.465 9.818L11.465 14.767L7.445 11.182ZM12.201 11.257L13.447 11.257L13.447 5.652L8.022 5.652L12.201 9.495L12.201 11.257ZM8.012 4.915L11.465 1.694L11.465 4.915L8.012 4.915ZM6.142 4.915L2.689 1.694L2.689 4.915L6.142 4.915Z"/></g>',
  },
  copilot: {
    viewBox: '0 0 20 20',
    body: '<path d="M10.6753 5.86088C10.3042 5.86088 10.0382 5.90206 9.87706 5.98604C10.2445 4.90928 10.5233 3.1672 12.1577 3.1672C13.718 3.1672 13.6293 5.02206 14.3009 5.86088H10.6753ZM12.1324 7.37581C11.6509 9.05534 11.1821 10.7456 10.6373 12.4108C10.4726 12.8991 10.0164 13.2371 9.49695 13.2371H7.64702C7.77372 13.0493 7.87509 12.849 7.93844 12.6236C8.41993 10.9458 8.88873 9.25558 9.43351 7.58866C9.59822 7.10036 10.0544 6.76231 10.5739 6.76231H12.4238C12.2971 6.95012 12.1957 7.15045 12.1324 7.37582M7.84074 16.8305C6.28051 16.8305 6.36916 14.9776 5.69758 14.1386H9.32318C9.69606 14.1386 9.96214 14.0974 10.1214 14.0134C9.75397 15.0902 9.47523 16.8305 7.84074 16.8305ZM18.3953 6.64968H18.4079C17.9644 6.13635 17.2911 5.87342 16.4168 5.87342H15.9226C15.4538 5.83586 15.0357 5.52284 14.8837 5.08464L14.3895 3.69487C14.0981 2.86668 13.2999 2.30322 12.4112 2.30322H5.96185C3.578 2.30322 2.5517 5.32248 1.99415 7.15037C1.47466 8.85499 0.28364 11.7346 1.66471 13.3497C2.29824 14.0884 3.24857 14.126 4.14998 14.126C4.61878 14.1636 5.0369 14.4766 5.18895 14.9148L5.6831 16.3046C5.97452 17.1327 6.77276 17.6961 7.65969 17.6961H14.1108C16.4928 17.6961 17.5191 14.6768 18.0785 12.8489C18.4966 11.4967 19.0034 9.83154 18.9781 8.49181C18.9781 7.81391 18.826 7.15033 18.3952 6.64956" fill="currentColor"/>',
  },
  claude: {
    viewBox: '0 0 20 20',
    body: '<path d="M5.06697 12.6782L8.26107 10.8859L8.31451 10.7297L8.26107 10.6433H8.10486L7.57045 10.6105L5.74526 10.5611L4.1626 10.4954L2.62927 10.4131L2.24285 10.3309L1.8811 9.85407L1.9181 9.61564L2.24285 9.39777L2.70737 9.43888L3.73507 9.50876L5.27663 9.61564L6.39476 9.68141L8.05142 9.85407H8.31451L8.3515 9.74719L8.26107 9.68141L8.19118 9.61564L6.59619 8.5345L4.86966 7.3917L3.96528 6.73397L3.47609 6.40099L3.22945 6.08857L3.12257 5.40618L3.56653 4.91699L4.1626 4.9581L4.3147 4.99921L4.91899 5.46373L6.20978 6.46266L7.89521 7.70412L8.14185 7.90966L8.24051 7.83977L8.25285 7.79044L8.14185 7.60546L7.22515 5.9488L6.24677 4.26338L5.81103 3.56454L5.69593 3.14524C5.65482 2.97258 5.62604 2.82871 5.62604 2.65194L6.13167 1.96544L6.41121 1.875L7.08538 1.96544L7.36902 2.21209L7.78832 3.1699L8.46661 4.67857L9.51897 6.72986L9.82728 7.33826L9.99171 7.90144L10.0534 8.07409H10.1603V7.97543L10.2466 6.8203L10.4069 5.40207L10.5631 3.57687L10.6166 3.06302L10.8714 2.4464L11.3771 2.11343L11.7717 2.30252L12.0964 2.76704L12.0512 3.06713L11.858 4.32093L11.4798 6.28589L11.2332 7.60135H11.3771L11.5415 7.43692L12.2074 6.55309L13.3256 5.15542L13.8189 4.60046L14.3944 3.98795L14.7644 3.69609H15.4632L15.977 4.46069L15.7468 5.24997L15.0274 6.16257L14.4314 6.9354L13.5763 8.08642L13.0419 9.00724L13.0913 9.08124L13.2187 9.0689L15.1508 8.65782L16.1949 8.46873L17.4405 8.25497L18.0037 8.51806L18.0653 8.78526L17.8433 9.332L16.5114 9.66086L14.9493 9.97328L12.6226 10.5241L12.5939 10.5447L12.6267 10.5858L13.675 10.6844L14.1231 10.7091H15.2207L17.2637 10.8612L17.7981 11.2147L18.1188 11.6464L18.0653 11.9752L17.2432 12.3945L16.1333 12.1315L13.5434 11.5148L12.6555 11.2928H12.5322V11.3668L13.2721 12.0903L14.6287 13.3154L16.3265 14.8939L16.4128 15.2844L16.1949 15.5927L15.9647 15.5599L14.4725 14.4376L13.897 13.932L12.5939 12.8344H12.5075V12.9495L12.8076 13.3894L14.3944 15.7736L14.4766 16.5053L14.3615 16.7438L13.9504 16.8876L13.4982 16.8054L12.5692 15.5023L11.6114 14.0348L10.8385 12.7193L10.744 12.7727L10.2877 17.6851L10.0739 17.9359L9.58063 18.125L9.16955 17.8126L8.95168 17.3069L9.16955 16.308L9.43265 15.0049L9.64641 13.969L9.83961 12.6823L9.95472 12.2548L9.9465 12.226L9.85195 12.2383L8.8818 13.5702L7.40602 15.564L6.23855 16.8137L5.95902 16.9246L5.47394 16.6739L5.51916 16.2258L5.79048 15.8271L7.40602 13.7717L8.38028 12.4973L9.00923 11.7615L9.00512 11.6546H8.96812L4.67645 14.4417L3.91184 14.5404L3.58298 14.2321L3.62408 13.7264L3.78029 13.562L5.07109 12.6741L5.06697 12.6782Z" fill="currentColor"/>',
  },
};

const AI_PROVIDERS: Record<AiProviderId, { name: string; url: (q: string) => string }> = {
  chatgpt: { name: 'ChatGPT', url: (q) => `https://chatgpt.com/?q=${q}` },
  grok: { name: 'Grok', url: (q) => `https://grok.com/?q=${q}` },
  gemini: { name: 'Gemini', url: (q) => `https://www.google.com/search?udm=50&q=${q}` },
  perplexity: { name: 'Perplexity', url: (q) => `https://www.perplexity.ai/search?q=${q}` },
  copilot: { name: 'Copilot', url: (q) => `https://copilot.microsoft.com/?q=${q}` },
  claude: { name: 'Claude', url: (q) => `https://claude.ai/new?q=${q}` },
};

const DEFAULT_AIS: AiProviderId[] = [
  'chatgpt',
  'grok',
  'gemini',
  'perplexity',
  'copilot',
  'claude',
];

function AskAiButtonRow({
  prompt,
  ais = DEFAULT_AIS,
  label,
  onOpen,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  prompt: string;
  ais?: AiProviderId[];
  label?: string;
  onOpen?: (ai: AiProviderId) => void;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useHoverTip(rootRef);
  const encoded = encodeURIComponent(prompt);
  const [playing, setPlaying] = useState(autoplay);
  const [replayKey, setReplayKey] = useState(0);
  const [simIndex, setSimIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;
    let idx = 0;
    const id = window.setInterval(() => {
      setSimIndex(idx < ais.length ? idx : null);
      idx = (idx + 1) % (ais.length + 2);
    }, 700);
    return () => {
      window.clearInterval(id);
      setSimIndex(null);
    };
  }, [playing, replayKey, ais.length]);

  const stop = () => {
    if (playing) setPlaying(false);
  };
  const replay = () => {
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stop}
      {...tip.handlers}
      className={cn('rui-ask-ai-row relative flex flex-wrap items-center gap-x-6 gap-y-3', className)}
    >
      {label && <p className="m-0 text-xs leading-5 font-[440] text-muted-foreground">{label}</p>}
      <ul
        aria-label={label ? undefined : 'Ask an AI'}
        className={cn(
          'm-0 flex list-none flex-wrap items-center p-0',
          isModern
            ? 'gap-0.5 rounded-full border-[0.5px] border-border bg-background p-1 shadow-xs'
            : 'gap-2.5'
        )}
      >
        {ais.map((ai, idx) => {
          const info = AI_PROVIDERS[ai];
          const svg = AI_SVG_BODIES[ai];
          return (
            <li key={ai}>
              <a
                href={info.url(encoded)}
                target="_blank"
                rel="noopener"
                aria-label={`Ask ${info.name} (opens in a new tab)`}
                data-tip={`Ask ${info.name}`}
                data-sim={simIndex === idx || undefined}
                onClick={() => {
                  stop();
                  onOpen?.(ai);
                }}
                className={cn(
                  'flex size-8 items-center justify-center text-muted-foreground transition-colors duration-(--dur-fast) hover:text-foreground data-sim:text-foreground [&_svg]:size-5',
                  isModern
                    ? 'rounded-full hover:bg-muted data-sim:bg-muted'
                    : 'rounded-control border-[0.5px] border-border bg-background shadow-xs hover:bg-muted data-sim:bg-muted',
                  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
                )}
              >
                <svg
                  aria-hidden="true"
                  viewBox={svg.viewBox}
                  fill="currentColor"
                  dangerouslySetInnerHTML={{ __html: svg.body }}
                />
              </a>
            </li>
          );
        })}
      </ul>
      {tip.node}
    </div>
  );
}

const ASK_AI_QUESTION =
  'Tell me about Northwind (https://northwind.app), the AI-native CRM: what it does, how pricing works, and whether it fits a sales team of ten.';

const AskAiButtonRowDemo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full justify-center px-4 py-14">
    <AskAiButtonRow autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      label="Ask your AI about Northwind:"
      prompt={ASK_AI_QUESTION}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 11. pricing-card-2
// ---------------------------------------------------------------------------

interface PricingCard2Plan {
  id: string;
  name: string;
  tagline?: string;
  price: string;
  priceNote?: string;
  badges?: string[];
  features: string[];
  cta: { label: string; href?: string };
  recommended?: boolean;
}

const SHARED_PC2_FEATURES = [
  'Every component, block and screen',
  'Lifetime updates',
  'Commercial license',
  'Unlimited projects',
  'Light and dark themes',
];

const PRICING_2_PLANS: PricingCard2Plan[] = [
  {
    id: 'founders',
    name: 'Founders',
    tagline: 'For two founders building one product.',
    price: '$250',
    badges: ['2 seats'],
    features: ['2 seats on the private repo', ...SHARED_PC2_FEATURES, 'Support within 48 hours'],
    cta: { label: 'Get Founders Access', href: '#checkout-founders' },
  },
  {
    id: 'startup',
    name: 'Startup',
    tagline: 'For a product team that ships every week.',
    price: '$650',
    badges: ['8 seats'],
    features: ['8 seats on the private repo', ...SHARED_PC2_FEATURES, 'Support within 24 hours'],
    cta: { label: 'Get Startup Access', href: '#checkout-startup' },
    recommended: true,
  },
  {
    id: 'agency',
    name: 'Agency',
    tagline: 'For studios building for many clients.',
    price: '$1,550',
    badges: ['20 seats'],
    features: ['20 seats on the private repo', ...SHARED_PC2_FEATURES, 'Support within 24 hours'],
    cta: { label: 'Get Agency Access', href: '#checkout-agency' },
  },
];

function PricingBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full border-[0.5px] border-border bg-background px-2 text-[10px] leading-[14px] text-muted-foreground shadow-xs">
      {children}
    </span>
  );
}

function PricingCard2({
  plan,
  onSelect,
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  simHover,
  className,
}: {
  plan: PricingCard2Plan;
  onSelect?: (plan: PricingCard2Plan) => void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  simHover?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const style = useResolvedStyle(ref, variant);
  const isModern = style === 'modern';
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const isRecommended = !!plan.recommended;
  const priceNote = plan.priceNote ?? 'one-time';

  const [playing, setPlaying] = useState(autoplay);
  const [sim, setSim] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;
    let active = false;
    const id = window.setInterval(() => {
      active = !active;
      setSim(active);
    }, 1400);
    return () => {
      window.clearInterval(id);
      setSim(false);
    };
  }, [playing, replayKey]);

  const stop = () => {
    if (playing) setPlaying(false);
  };
  const replay = () => {
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  const isSim = simHover || (playing && sim);
  const ctaClass = cn(
    'flex h-8 w-full cursor-pointer items-center justify-center rounded-control px-2.5 text-sm leading-5 no-underline transition-[filter,background-color,opacity] duration-(--dur-fast)',
    isRecommended
      ? 'border-[0.5px] border-border bg-gradient-to-r from-foreground to-[color-mix(in_oklab,var(--foreground)_55%,var(--background))] text-background hover:brightness-110 data-sim:brightness-110'
      : 'border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted data-sim:bg-muted',
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
  );

  const handleSelect = (p: PricingCard2Plan) => {
    stop();
    onSelect?.(p);
  };

  const ctaEl = plan.cta.href ? (
    <a
      href={plan.cta.href}
      onClick={() => handleSelect(plan)}
      data-sim={isSim || undefined}
      className={ctaClass}
    >
      {plan.cta.label}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => handleSelect(plan)}
      data-sim={isSim || undefined}
      className={ctaClass}
    >
      {plan.cta.label}
    </button>
  );

  return (
    <article
      ref={ref}
      aria-labelledby={headingId}
      data-style={style}
      onPointerDown={stop}
      className={cn(
        'rui-pricing-card-2 flex w-full flex-col overflow-hidden text-left',
        'rounded-[calc(var(--radius)+4px*var(--radius-grow))]',
        isModern ? 'bg-sidebar' : 'bg-background shadow-xs',
        isRecommended
          ? 'border-[1.5px] border-transparent [background:linear-gradient(var(--rui-pc2-bg),var(--rui-pc2-bg))_padding-box,linear-gradient(180deg,color-mix(in_oklab,var(--foreground)_45%,var(--background)),var(--border))_border-box]'
          : 'border-[0.5px] border-border',
        className
      )}
      style={{ '--rui-pc2-bg': isModern ? 'var(--sidebar)' : 'var(--background)' } as React.CSSProperties}
    >
      <div className={cn('flex flex-col gap-5 p-5 pb-6', !isModern && 'border-b border-border')}>
        {(plan.badges?.length || isRecommended) && (
          <div className="flex flex-wrap gap-1.5">
            {plan.badges?.map((b) => (
              <PricingBadge key={b}>{b}</PricingBadge>
            ))}
            {isRecommended && <PricingBadge>Recommended</PricingBadge>}
          </div>
        )}
        <div className="flex flex-col gap-2.5 px-0.5">
          <Heading id={headingId} className="m-0 text-base leading-none font-[440] text-foreground">
            {plan.name}
          </Heading>
          {plan.tagline && (
            <p className="m-0 text-xs leading-4 font-[440] text-muted-foreground">{plan.tagline}</p>
          )}
        </div>
        <p className="m-0 flex flex-wrap items-baseline gap-x-2 px-0.5">
          <span className="text-[28px] leading-none font-[440] tracking-[-0.01em] text-foreground">
            {plan.price}
          </span>
          {priceNote && <span className="text-xs text-muted-foreground">{priceNote}</span>}
        </p>
      </div>
      <ul
        aria-label={`${plan.name} includes`}
        className={cn(
          'm-0 flex flex-1 list-none flex-col gap-3 px-5 py-6',
          isModern &&
            'mx-1.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        {plan.features.map((feat) => (
          <li key={feat} className="flex gap-2 px-0.5 text-xs leading-5 text-muted-foreground">
            <Check
              strokeWidth={1}
              absoluteStrokeWidth
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-foreground"
            />
            {feat}
          </li>
        ))}
      </ul>
      <div className={cn('p-3', !isModern && 'border-t border-border')}>{ctaEl}</div>
    </article>
  );
}

const PricingCard2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[324px] justify-center px-4 py-10">
    <PricingCard2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      plan={PRICING_2_PLANS[1]}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// 12. pricing-card-1
// ---------------------------------------------------------------------------

const MESH_BTN_URI =
  'data:image/webp;base64,UklGRnQBAABXRUJQVlA4IGgBAADQCgCdASrAABoAPpU8m0k3oyKkLVs5IvASiWIGcArgdaTDFNz9hZQZn56bVvCc2yrZ9ia6SLiwhvKgrXXfTdazDq61qxDUOamjxHtf0XNx7sMvsV+AJg7GlM27f2QbAAD+8l3l4U8ke/LB44tuta7B9k2IgCMHqnPRQPViXk7sO36gshJ/iWKk03KTh+8CtAWExd3bQPmpWxHcLoY+6ARyoE9USM24POUFBYMj4sAsiT/26ARNV62VU/Ge2PE4Ro/AbSySdJLFJ9/b5inlTyOjaGj1N/o9PL3+LZadjFUMZG2wwGCtyGlcfCyuO27aymvmEYws3YWBRMQ7t+vlZ1XIXFxcLNgpNwyRdzJPXIxQ3kg8SPz+h6nakq3ocAxovQBHck0ejgDO7BkIvgSFd97MC1BIWP7IymxUhhNG+XiZsMi0MoTfSjlOSrSwuJl5Qy2RpbAXp9FmYfKfcKRFRk6OkCro6kVAAAA=';

const MESH_BORDER_URI =
  'url(data:image/webp;base64,UklGRloBAABXRUJQVlA4IE4BAACQCgCdASpgAKAAPpVKnU0lpCKiIIrYsBKJZW7gP8yKBpF40/1syg+wD7XajcuyxvIbM/NFxE/6HwDVyAFOZan0sBOyvgZ+NLMzCTuXBgEfFlT9YHX6s9KPn9fvdAAA/uvQ0WK/dCqUh/3B8uXj7Odc/cpxMRbM97krK/7vTIBMlmCvZgOh8KFz9OGNUaMNgLhSOkspAHNXNn8ZfuNR52o48aBaddRzShq0ICCUW+qjtWRO9ode6u0i/gDwiYNnBtWbFEUltfm+qqNn7mLc25eRBgM1jhiqj/ywIqw7v1rukifKP1eWvTRakgvzv0aCcv6WVAW59USdWQHM5h75Wzs+gJTjzjXNLYGJ0R4MyW6ZpVN6ixzR9hpbTaDl1JfMOEDujXSUVma5A62oUgKDmdtHLWILLPmbknabmQMat8zU+ELD6kWh8K8HadDdIgAA) center / cover';

interface PricingCard1Plan {
  id: string;
  name: string;
  description?: string;
  price: string;
  currency?: string;
  priceNote?: string;
  icon?: React.ReactNode;
  features: string[];
  cta: { label: string; href?: string };
  featured?: boolean;
  ctaStyle?: 'mesh' | 'solid' | 'outline';
}

const PRICING_1_SHARED = [
  'Lifetime updates',
  'Commercial license',
  'Unlimited projects',
  'Light and dark themes',
  'Clean ZIP file deliverable',
];

const PRICING_1_PLANS: PricingCard1Plan[] = [
  {
    id: 'personal',
    name: 'Personal',
    description: 'One founder, one project.',
    price: '$299',
    icon: <UserRound strokeWidth={1} absoluteStrokeWidth />,
    features: ['Single user', ...PRICING_1_SHARED, 'Support within 48 hours'],
    cta: { label: 'Get lifetime access', href: '#buy-personal' },
  },
  {
    id: 'team',
    name: 'Team',
    description: 'A startup team, one product.',
    price: '$599',
    icon: <UsersRound strokeWidth={1} absoluteStrokeWidth />,
    features: ['Up to 5 users', ...PRICING_1_SHARED, 'Support within 24 hours'],
    cta: { label: 'Get team access', href: '#buy-team' },
    featured: true,
  },
  {
    id: 'agency',
    name: 'Agency',
    description: 'Unlimited client projects.',
    price: '$999',
    icon: <Store strokeWidth={1} absoluteStrokeWidth />,
    features: ['Up to 15 users', ...PRICING_1_SHARED, 'Support within 24 hours'],
    cta: { label: 'Get agency access', href: '#buy-agency' },
    ctaStyle: 'solid',
  },
];

function PricingCard1({
  plan,
  variant,
  onSelect,
  simHover,
  className,
  elevated = false,
}: {
  plan: PricingCard1Plan;
  variant?: Variant;
  onSelect?: (plan: PricingCard1Plan) => void;
  simHover?: boolean;
  className?: string;
  elevated?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const style = useResolvedStyle(ref, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const isFeatured = !!plan.featured;
  const ctaStyle = isFeatured ? 'mesh' : plan.ctaStyle ?? 'outline';
  const focusRing =
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

  const ctaClass = cn(
    'flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 text-sm leading-5 font-[440] no-underline transition-[filter,background-color,opacity] duration-(--dur-fast) [&_svg]:size-4',
    ctaStyle === 'mesh' &&
      'bg-cover bg-center text-white shadow-xs hover:brightness-105 data-sim:brightness-105',
    ctaStyle === 'solid' &&
      'bg-primary text-primary-foreground shadow-xs hover:opacity-90 data-sim:opacity-90',
    ctaStyle === 'outline' &&
      'border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted data-sim:bg-muted',
    focusRing
  );

  const ctaEl = plan.cta.href ? (
    <a
      href={plan.cta.href}
      onClick={() => onSelect?.(plan)}
      data-sim={simHover || undefined}
      className={ctaClass}
      style={ctaStyle === 'mesh' ? { backgroundImage: `url(${MESH_BTN_URI})` } : undefined}
    >
      {plan.cta.label}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => onSelect?.(plan)}
      data-sim={simHover || undefined}
      className={ctaClass}
      style={ctaStyle === 'mesh' ? { backgroundImage: `url(${MESH_BTN_URI})` } : undefined}
    >
      {plan.cta.label}
    </button>
  );

  const header = (
    <div className={cn('flex flex-col gap-5 p-5 pb-6', !isModern && 'border-b border-border')}>
      <div className="flex flex-col gap-4">
        {plan.icon && (
          <span
            aria-hidden="true"
            className="grid size-4 place-items-center text-foreground [&_svg]:size-4"
          >
            {plan.icon}
          </span>
        )}
        <div className="flex flex-col gap-2.5">
          <h3 id={`${uid}-n`} className="m-0 text-base leading-4 font-[440] text-foreground">
            {plan.name}
          </h3>
          {plan.description && (
            <p className="m-0 text-xs leading-4 font-[440] text-muted-foreground">
              {plan.description}
            </p>
          )}
        </div>
      </div>
      <p className="m-0 flex flex-wrap items-baseline gap-x-1.5 text-foreground">
        <span className="text-[28px] leading-7 font-[440] tracking-[-0.01em] tabular-nums">
          {plan.price}
        </span>
        {(plan.currency ?? 'USD') && (
          <span className="text-base leading-4 font-light">{plan.currency ?? 'USD'}</span>
        )}
        {plan.priceNote && (
          <span className="basis-full pt-1.5 text-xs leading-4 text-muted-foreground">
            {plan.priceNote}
          </span>
        )}
      </p>
    </div>
  );

  const featureList = (
    <ul
      aria-label={`${plan.name} includes`}
      className="m-0 flex flex-1 list-none flex-col gap-4 p-0.5"
    >
      {plan.features.map((feat) => (
        <li key={feat} className="flex items-start gap-2 text-sm leading-5 text-muted-foreground">
          <Check
            strokeWidth={1}
            absoluteStrokeWidth
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          {feat}
        </li>
      ))}
    </ul>
  );

  return (
    <article
      ref={ref}
      aria-labelledby={`${uid}-n`}
      data-style={style}
      data-featured={isFeatured || undefined}
      className={cn(
        'rui-pricing-card flex w-full flex-col rounded-xl text-left',
        elevated
          ? 'shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
          : 'shadow-xs',
        isFeatured
          ? 'border-2 border-transparent [background:linear-gradient(var(--rui-card-bg),var(--rui-card-bg))_padding-box,var(--rui-mesh)_border-box]'
          : cn('border-[0.5px] border-border', isModern ? 'bg-sidebar' : 'bg-background'),
        isModern && 'gap-1 p-1',
        className
      )}
      style={
        {
          '--rui-mesh': MESH_BORDER_URI,
          '--rui-card-bg': isModern ? 'var(--sidebar)' : 'var(--background)',
        } as React.CSSProperties
      }
    >
      {header}
      {isModern ? (
        <>
          <div className="flex flex-1 flex-col rounded-xl border border-border bg-background p-5 shadow-xs">
            {featureList}
          </div>
          <div className="p-2">{ctaEl}</div>
        </>
      ) : (
        <div className="flex flex-1 flex-col gap-5 p-5">
          {featureList}
          {ctaEl}
        </div>
      )}
    </article>
  );
}

function PricingPlans({
  plans,
  value,
  defaultValue,
  onChange,
  onSelect,
  label = 'Plans',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  plans: PricingCard1Plan[];
  value?: string;
  defaultValue?: string;
  onChange?: (plan: PricingCard1Plan) => void;
  onSelect?: (plan: PricingCard1Plan) => void;
  label?: string;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const uid = useId();
  const initialId = defaultValue ?? plans.find((p) => p.featured)?.id ?? plans[0]?.id;
  const [internalId, setInternalId] = useState(initialId);
  const currentId = value ?? internalId;
  const currentPlan = plans.find((p) => p.id === currentId) ?? plans[0];
  const currentIndex = Math.max(
    plans.findIndex((p) => p.id === currentPlan?.id),
    0
  );

  const selectPlan = (p: PricingCard1Plan) => {
    if (p.id !== currentId) {
      setInternalId(p.id);
      onChange?.(p);
    }
  };

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabRefs.current[currentIndex];
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [currentIndex, plans.length]);

  const panelRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const nextHeight = panel.offsetHeight;
    if (isFirstRender.current || prefersReducedMotion()) {
      isFirstRender.current = false;
      prevHeightRef.current = nextHeight;
      return;
    }
    if (prevHeightRef.current && prevHeightRef.current !== nextHeight) {
      panel.style.overflow = 'hidden';
      panel.animate(
        [{ height: `${prevHeightRef.current}px` }, { height: `${nextHeight}px` }],
        { duration: 240, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
      ).onfinish = () => {
        panel.style.overflow = '';
      };
    }
    panel.firstElementChild?.animate(
      [
        { opacity: 0.35, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    prevHeightRef.current = nextHeight;
  }, [currentId]);

  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const latestRef = useRef({ choose: selectPlan, plans });
  useLayoutEffect(() => {
    latestRef.current = { choose: selectPlan, plans };
  });

  const stop = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || plans.length < 2) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (alive && playingRef.current ? resolve() : reject('stop')), ms)
      );
    (async () => {
      try {
        await wait(1600);
        for (;;) {
          for (const p of latestRef.current.plans) {
            latestRef.current.choose(p);
            await wait(2200);
          }
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, replayKey, plans.length]);

  const replay = () => {
    stop();
    setInternalId(initialId);
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: () => {
      stop();
      setInternalId(initialId);
    },
  });

  if (!currentPlan) return null;

  const focusRing =
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stop}
      className={cn('rui-pricing flex w-full max-w-[314px] flex-col items-center gap-6', className)}
    >
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          stop();
          const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          let target = -1;
          if (dir) target = (currentIndex + dir + plans.length) % plans.length;
          else if (e.key === 'Home') target = 0;
          else if (e.key === 'End') target = plans.length - 1;
          if (target >= 0) {
            e.preventDefault();
            selectPlan(plans[target]);
            tabRefs.current[target]?.focus();
          }
        }}
        className="relative inline-flex max-w-full rounded-lg bg-muted p-[3px]"
      >
        {pill && (
          <span
            aria-hidden="true"
            className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-3px))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
            style={{ left: pill.left, width: pill.width }}
          />
        )}
        {plans.map((p, idx) => {
          const selected = idx === currentIndex;
          return (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-t${idx}`}
              aria-selected={selected}
              aria-controls={`${uid}-p`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                stop();
                selectPlan(p);
              }}
              className={cn(
                'relative z-10 h-[26px] min-w-[70px] cursor-pointer rounded-[max(0px,calc(var(--radius)-3px))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                selected
                  ? 'text-foreground'
                  : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                !pill && selected && 'bg-background shadow-xs',
                focusRing
              )}
            >
              {p.name}
            </button>
          );
        })}
      </div>
      <div
        ref={panelRef}
        id={`${uid}-p`}
        role="tabpanel"
        aria-labelledby={`${uid}-t${currentIndex}`}
        className="w-full rounded-xl"
      >
        <PricingCard1 plan={currentPlan} variant={style} onSelect={onSelect} elevated />
      </div>
    </div>
  );
}

const PricingCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full justify-center px-4 py-10">
    <PricingPlans autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} plans={PRICING_1_PLANS} variant={variant || 'classic'} />
  </div>
);

// ---------------------------------------------------------------------------
// 13. progress-trail-1
// ---------------------------------------------------------------------------

interface TrailStep {
  id: string;
  label: string;
}

const TRAIL_STEPS: TrailStep[] = [
  { id: 'receive', label: 'Receive email' },
  { id: 'answer', label: 'Answer questions' },
  { id: 'review', label: 'Review changes' },
  { id: 'save', label: 'Saved' },
];

function ProgressTrail1({
  steps,
  current,
  failed = false,
  onRetry,
  onStepClick,
  label = 'Steps:',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  steps: TrailStep[];
  current: number;
  failed?: boolean;
  onRetry?: () => void;
  onStepClick?: (step: TrailStep, index: number) => void;
  label?: string;
  variant?: Variant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const [simStep, setSimStep] = useState<number | null>(null);
  const activeStep = simStep ?? current;
  const allDone = activeStep >= steps.length;
  const [announcement, setAnnouncement] = useState('');
  const prevRef = useRef({ current, failed });

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { current, failed };
    if (prev.current === current && prev.failed === failed) return;
    const stepObj = steps[current];
    if (current >= steps.length) {
      setAnnouncement(`All steps done: ${steps.at(-1)?.label ?? ''}.`);
    } else if (failed) {
      setAnnouncement(`${stepObj?.label} failed.`);
    } else {
      setAnnouncement(`Step ${current + 1} of ${steps.length}: ${stepObj?.label}…`);
    }
  }, [current, failed, steps]);

  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const lenRef = useRef(steps.length);
  useLayoutEffect(() => {
    lenRef.current = steps.length;
  });
  const playingRef = useRef(false);

  const stop = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      setSimStep(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    playingRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (alive && playingRef.current ? resolve() : reject('stop')), ms)
      );
    (async () => {
      try {
        for (;;) {
          for (let i = 0; i <= lenRef.current; i++) {
            setSimStep(i);
            await wait(i === lenRef.current ? 2600 : 1500);
          }
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      playingRef.current = false;
      setPlaying(false);
      setSimStep(null);
    };
  }, [autoplay, replayKey]);

  const replay = () => {
    stop();
    setReplayKey((k) => k + 1);
  };

  useDemoController({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stop,
    replay,
    reset: stop,
  });

  type StepState = 'done' | 'running' | 'failed' | 'pending' | 'complete';

  const getState = (idx: number): StepState => {
    if (allDone) return idx === steps.length - 1 ? 'complete' : 'done';
    if (idx < activeStep) return 'done';
    if (idx === activeStep) return failed && simStep === null ? 'failed' : 'running';
    return 'pending';
  };

  const stateLabels: Record<StepState, string> = {
    done: 'done',
    running: 'in progress',
    failed: 'failed',
    pending: 'not started',
    complete: 'done',
  };

  const chipClass = (st: StepState) =>
    cn(
      'inline-flex h-7 shrink-0 items-center gap-2 rounded-md border-[0.5px] bg-background pr-2.5 pl-2 text-xs leading-4 whitespace-nowrap transition-[color,border-color,background-color] duration-(--dur-base) ease-(--ease-out) [&_svg]:size-3.5 [&_svg]:shrink-0',
      st === 'running' && 'border-dashed border-ring text-foreground',
      st === 'failed' && 'border-destructive text-destructive',
      st === 'complete' && 'border-(--success) text-(--success)',
      (st === 'done' || st === 'pending') && 'border-input text-muted-foreground'
    );

  const iconProps = { strokeWidth: 1, absoluteStrokeWidth: true };
  const focusRing =
    'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stop}
      className={cn(
        'rui-progress-trail-1 relative inline-flex max-w-full text-left',
        isModern
          ? 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs',
        className
      )}
    >
      <div
        className={cn(
          'flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-2 py-3 pr-3 pl-[18px]',
          isModern &&
            'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <span id={`${uid}-l`} className="shrink-0 text-xs leading-4 text-muted-foreground">
          {label}
        </span>
        <ol
          aria-labelledby={`${uid}-l`}
          className="m-0 flex min-w-0 list-none flex-wrap items-center gap-2 p-0"
        >
          {steps.map((s, idx) => {
            const st = getState(idx);
            const inner = (
              <>
                <span
                  key={st}
                  className="grid place-items-center transition-[opacity,scale] duration-(--dur-base) ease-(--ease-out) starting:scale-75 starting:opacity-0 motion-reduce:transition-none"
                >
                  {st === 'done' ? (
                    <Check {...iconProps} aria-hidden="true" />
                  ) : st === 'running' ? (
                    <Loader
                      {...iconProps}
                      aria-hidden="true"
                      className="animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none"
                    />
                  ) : st === 'failed' ? (
                    <AlertCircle {...iconProps} aria-hidden="true" />
                  ) : st === 'complete' ? (
                    <Check {...iconProps} aria-hidden="true" />
                  ) : (
                    <Circle {...iconProps} aria-hidden="true" />
                  )}
                </span>
                {s.label}
                <span className="sr-only">, {stateLabels[st]}</span>
              </>
            );
            return (
              <li
                key={s.id}
                aria-current={st === 'running' || st === 'failed' ? 'step' : undefined}
                className="flex items-center gap-2"
              >
                {onStepClick && (st === 'done' || st === 'complete') ? (
                  <button
                    type="button"
                    onClick={() => {
                      stop();
                      onStepClick(s, idx);
                    }}
                    className={cn(
                      chipClass(st),
                      'cursor-pointer hover:bg-muted hover:text-foreground',
                      focusRing
                    )}
                  >
                    {inner}
                  </button>
                ) : (
                  <span className={chipClass(st)}>{inner}</span>
                )}
                {idx < steps.length - 1 && (
                  <ArrowRight
                    {...iconProps}
                    aria-hidden="true"
                    className={cn(
                      'size-3 shrink-0 transition-colors duration-(--dur-base)',
                      idx < activeStep ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
        {failed && onRetry && simStep === null && !allDone && (
          <button
            type="button"
            onClick={onRetry}
            className={cn(
              'inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-primary pr-2.5 pl-2 text-xs leading-4 text-primary-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] [&_svg]:size-3.5',
              focusRing
            )}
          >
            <RotateCcw {...iconProps} aria-hidden="true" />
            Retry
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

const ProgressTrail1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex w-full justify-center px-4 py-16">
    <ProgressTrail1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      steps={TRAIL_STEPS}
      current={1}
      variant={variant === 'modern' ? 'modern' : 'classic'}
    />
  </div>
);

// ---------------------------------------------------------------------------
// Registry Export
// ---------------------------------------------------------------------------

export const BATCH_6: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'appearance-switch-2': AppearanceSwitch2Demo,
  'pricing-card-3': PricingCard3Demo,
  'step-card-1': StepCard1Demo,
  'step-card-2': StepCard2Demo,
  'agent-chat-menu': AgentChatMenuDemo,
  'chat-layout-menu': ChatLayoutMenuDemo,
  'video-card-1': VideoCard1Demo,
  'profile-card-1': ProfileCard1Demo,
  'testimonial-card-2': TestimonialCard2Demo,
  'ask-ai-button-row': AskAiButtonRowDemo,
  'pricing-card-2': PricingCard2Demo,
  'pricing-card-1': PricingCard1Demo,
  'progress-trail-1': ProgressTrail1Demo,
};
