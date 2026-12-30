import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AtSign,
  Briefcase,
  Check,
  CheckSquare,
  Code,
  FileText,
  Folder,
  Globe,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';

export interface ComposerMention {
  id: string;
  name: string;
  role?: string;
  kind: 'agent' | 'person';
  avatar?: string;
  hue?: number;
}

export interface ComposerSkill {
  id: string;
  label: string;
  description?: string;
  image?: string;
  color?: string;
  icon?: React.ReactNode;
}

export interface ComposerModel {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
}

export interface ComposerAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
}

export interface ComposerActionGroup {
  label?: string;
  items: ComposerAction[];
}

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset?: () => void;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useResolvedStyle(
  ref: React.RefObject<HTMLElement | null>,
  variant?: 'classic' | 'modern'
): 'classic' | 'modern' {
  const [style, setStyle] = useState<'classic' | 'modern'>(() => {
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
    const read = () => {
      const local = ref.current?.closest('[data-style]')?.getAttribute('data-style');
      const root = document.documentElement.getAttribute('data-style');
      const val = local || root;
      setStyle(val === 'modern' ? 'modern' : 'classic');
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-style'] });
    return () => obs.disconnect();
  }, [ref, variant]);

  return style;
}

const AGENT_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14"><path fill-rule="evenodd" d="M5.55021 0.0931814C5.91366 0.0318554 6.2867 0 6.66667 0C7.04663 0 7.41967 0.0318554 7.78312 0.0931813C8.14618 0.154441 8.39083 0.498418 8.32957 0.861476C8.26831 1.22453 7.92434 1.46919 7.56128 1.40793C7.27083 1.35892 6.97199 1.33333 6.66667 1.33333C6.36134 1.33333 6.06251 1.35892 5.77205 1.40793C5.409 1.46919 5.06502 1.22453 5.00376 0.861476C4.9425 0.498418 5.18716 0.154441 5.55021 0.0931814ZM9.59555 1.38664C9.80886 1.08654 10.2251 1.01618 10.5252 1.2295C11.1357 1.66347 11.6699 2.19764 12.1038 2.80816C12.3171 3.10826 12.2468 3.52447 11.9467 3.73778C11.6466 3.9511 11.2304 3.88074 11.0171 3.58064C10.6695 3.09172 10.2416 2.66379 9.75269 2.31626C9.45259 2.10295 9.38223 1.68674 9.59555 1.38664ZM3.73778 1.38664C3.9511 1.68674 3.88074 2.10295 3.58064 2.31626C3.09172 2.66379 2.66379 3.09172 2.31626 3.58064C2.10295 3.88075 1.68674 3.9511 1.38664 3.73779C1.08654 3.52447 1.01618 3.10827 1.2295 2.80816C1.66347 2.19764 2.19764 1.66347 2.80816 1.2295C3.10826 1.01618 3.52447 1.08654 3.73778 1.38664ZM12.4719 5.00376C12.8349 4.9425 13.1789 5.18716 13.2402 5.55021C13.3015 5.91366 13.3333 6.2867 13.3333 6.66667C13.3333 7.04663 13.3015 7.41967 13.2402 7.78312C13.1789 8.14618 12.8349 8.39083 12.4719 8.32957C12.1088 8.26831 11.8641 7.92434 11.9254 7.56128C11.9744 7.27083 12 6.97199 12 6.66667C12 6.36134 11.9744 6.06251 11.9254 5.77205C11.8641 5.409 12.1088 5.06502 12.4719 5.00376ZM0.861476 5.00376C1.22453 5.06502 1.46919 5.409 1.40793 5.77206C1.35892 6.06251 1.33333 6.36134 1.33333 6.66667C1.33333 6.97199 1.35892 7.27083 1.40793 7.56128C1.46919 7.92434 1.22453 8.26831 0.861476 8.32957C0.498418 8.39083 0.154441 8.14618 0.0931814 7.78312C0.0318554 7.41967 0 7.04663 0 6.66667C0 6.2867 0.0318554 5.91367 0.0931813 5.55022C0.154441 5.18716 0.498418 4.9425 0.861476 5.00376ZM11.9467 9.59555C12.2468 9.80886 12.3171 10.2251 12.1038 10.5252C11.6699 11.1357 11.1357 11.6699 10.5252 12.1038C10.2251 12.3171 9.80886 12.2468 9.59555 11.9467C9.38223 11.6466 9.45259 11.2304 9.75269 11.0171C10.2416 10.6695 10.6695 10.2416 11.0171 9.75269C11.2304 9.45259 11.6466 9.38223 11.9467 9.59555ZM1.38664 9.59555C1.68674 9.38223 2.10295 9.45259 2.31626 9.75269C2.66379 10.2416 3.09172 10.6695 3.58064 11.0171C3.88075 11.2304 3.9511 11.6466 3.73779 11.9467C3.52447 12.2468 3.10827 12.3171 2.80816 12.1038C2.19764 11.6699 1.66347 11.1357 1.2295 10.5252C1.01618 10.2251 1.08654 9.80886 1.38664 9.59555ZM5.00376 12.4719C5.06502 12.1088 5.409 11.8641 5.77206 11.9254C6.06251 11.9744 6.36134 12 6.66667 12C6.97199 12 7.27083 11.9744 7.56128 11.9254C7.92434 11.8641 8.26831 12.1088 8.32957 12.4719C8.39083 12.8349 8.14618 13.1789 7.78312 13.2402C7.41967 13.3015 7.04663 13.3333 6.66667 13.3333C6.2867 13.3333 5.91367 13.3015 5.55022 13.2402C5.18716 13.1789 4.9425 12.8349 5.00376 12.4719Z"/><path d="M10.6667 6.66667C10.6667 8.87581 8.87581 10.6667 6.66667 10.6667C4.45753 10.6667 2.66667 8.87581 2.66667 6.66667C2.66667 4.45753 4.45753 2.66667 6.66667 2.66667C8.87581 2.66667 10.6667 4.45753 10.6667 6.66667Z"/></svg>'
)}")`;

const FALLBACK_GRADIENTS = [
  'radial-gradient(60% 70% at 30% 20%, #f9c74f 0%, transparent 70%), radial-gradient(60% 60% at 80% 80%, #9d4edd 0%, transparent 70%), linear-gradient(135deg, #f8961e, #e0aaff)',
  'radial-gradient(60% 70% at 25% 25%, #f4acb7 0%, transparent 70%), radial-gradient(60% 60% at 80% 70%, #e5383b 0%, transparent 70%), linear-gradient(135deg, #ffe5d9, #f28482)',
  'radial-gradient(60% 70% at 30% 30%, #caf0f8 0%, transparent 70%), radial-gradient(60% 60% at 75% 75%, #ffd6a5 0%, transparent 70%), linear-gradient(135deg, #bde0fe, #fde2e4)',
  'radial-gradient(60% 70% at 25% 70%, #84a59d 0%, transparent 70%), radial-gradient(60% 60% at 75% 25%, #f7a1c4 0%, transparent 70%), linear-gradient(135deg, #a3c4bc, #bde0fe)',
  'radial-gradient(60% 70% at 30% 30%, #5a189a 0%, transparent 70%), radial-gradient(60% 60% at 70% 75%, #c77dff 0%, transparent 70%), linear-gradient(135deg, #3c096c, #e0aaff)',
  'radial-gradient(60% 70% at 70% 30%, #a3e635 0%, transparent 70%), radial-gradient(60% 60% at 25% 75%, #f0abfc 0%, transparent 70%), linear-gradient(135deg, #bef264, #f5d0fe)',
];

export function Avatar({
  name,
  src,
  size = 16,
  className = '',
}: {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const hash = [...name].reduce((acc, ch) => ((31 * acc + ch.charCodeAt(0)) >>> 0), 7);
  const bg = src
    ? src.startsWith('data:') || /^(https?:|\/)/.test(src)
      ? `url(${src})`
      : src
    : FALLBACK_GRADIENTS[hash % FALLBACK_GRADIENTS.length];

  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 rounded-full bg-cover bg-center shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)] ${className}`}
      style={{ width: size, height: size, backgroundImage: bg }}
    />
  );
}

export function AgentMark({
  hue = 0,
  size = 16,
  className = '',
}: {
  hue?: number;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 bg-no-repeat ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage:
          'url(data:image/webp;base64,UklGRtQAAABXRUJQVlA4IMgAAABwBwCdASogACAAPl0kkEUjoiGYBgA4BcS2AE6ZQjqD0b8YOTMcnqx+ID/AEb85HCGojABe6o7wYoxOAsok0eiAuLhDkAD+9x4RlO08XGFln1y/sAA8M1EFebvr/6L6F0bvuTBpI5SOC+GkIf9vR+onOoPCUivEfO7G7znqlL2q8hXXL/NWefn+OxKDsIH/3vCS70drJcvIbnIT7zbOVf53HNn/lP87VcnAd+ecONk7MZ9QTQmJeFEV1IQAftOVM7N+NpMvlgAAAA==)',
        backgroundSize: '95.24% 95.24%',
        maskImage: AGENT_MASK,
        WebkitMaskImage: AGENT_MASK,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        filter: hue ? `hue-rotate(${hue}deg)` : undefined,
      }}
    />
  );
}

export function ActorAvatar({ m, size = 16 }: { m: ComposerMention; size?: number }) {
  if (m.kind !== 'agent' || m.avatar) {
    return <Avatar name={m.name} src={m.avatar} size={size} />;
  }
  return <AgentMark hue={m.hue} size={size} />;
}

export function SkillBadge({
  skill,
  size = 28,
  className = '',
}: {
  skill: ComposerSkill;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center bg-cover bg-center text-white shadow-[inset_0_0_0_.5px_rgb(0_0_0/.08)] [&_svg]:size-1/2 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: `calc(var(--radius) * ${(size / 40).toFixed(2)})`,
        background: skill.image
          ? `url(${skill.image}) center / cover`
          : skill.color ?? 'var(--primary)',
      }}
    >
      {!skill.image && skill.icon}
    </span>
  );
}

export function ModelStack({ models }: { models: ComposerModel[] }) {
  return (
    <span aria-hidden="true" className="flex items-center">
      {models.slice(0, 3).map((m, i) => (
        <Avatar
          key={m.id}
          name={m.name}
          src={m.avatar}
          className={`border border-background ${i > 0 ? '-ml-1.5' : ''}`}
        />
      ))}
    </span>
  );
}

const HEADING_CLS =
  'm-0 px-2 pt-2 pb-1.5 text-xs leading-4 font-[440] text-muted-foreground first:pt-1.5';
const ROW_CLS =
  'group/row flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm leading-5 text-foreground no-underline outline-none transition-colors duration-[var(--dur-fast)] data-[active]:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)]';
const SUB_CLS =
  'text-xs leading-4 text-muted-foreground group-data-[active]/row:text-foreground group-focus-visible/row:text-foreground';

function SearchInput({
  leading,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { leading: React.ReactNode }) {
  return (
    <div className="flex h-6 items-center gap-2">
      <span
        aria-hidden="true"
        className="grid shrink-0 place-items-center text-muted-foreground [&_svg]:size-4"
      >
        {leading}
      </span>
      <input
        data-focus-caret="true"
        autoComplete="off"
        spellCheck={false}
        {...rest}
        className="min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function MenuSurface({
  variant,
  header,
  footer,
  children,
  closing,
  className = '',
  surfaceRef,
  bodyRef,
  bodyFocusable,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  variant: 'classic' | 'modern';
  header?: React.ReactNode;
  footer?: React.ReactNode;
  closing?: boolean;
  surfaceRef?: React.RefObject<HTMLDivElement | null>;
  bodyRef?: React.RefObject<HTMLDivElement | null>;
  bodyFocusable?: boolean;
}) {
  const isModern = variant === 'modern';
  return (
    <div
      ref={surfaceRef}
      data-style={variant}
      data-closing={closing || undefined}
      className={`flex max-h-[400px] w-[320px] max-w-full origin-top-left flex-col text-sm leading-5 shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)] transition-[opacity,translate,scale] duration-[var(--dur-base)] ease-[var(--ease-out)] starting:-translate-y-1 starting:scale-[.98] starting:opacity-0 data-[closing]:pointer-events-none data-[closing]:-translate-y-1 data-[closing]:scale-[.98] data-[closing]:opacity-0 data-[closing]:duration-[var(--dur-fast)] motion-reduce:transition-none ${
        isModern
          ? 'gap-1 rounded-xl border border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-background'
      } ${className}`}
      {...rest}
    >
      {header && (
        <div
          className={`shrink-0 ${
            isModern ? 'px-2.5 py-1.5' : 'border-b-[0.5px] border-border px-3 py-2.5'
          }`}
        >
          {header}
        </div>
      )}
      <div
        ref={bodyRef}
        tabIndex={bodyFocusable ? 0 : undefined}
        className={`min-h-0 flex-1 overflow-y-auto p-1 outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus)] ${
          isModern ? 'rounded-lg border-[0.5px] border-border bg-background shadow-xs' : ''
        }`}
      >
        {children}
      </div>
      {footer && (
        <div
          className={`flex shrink-0 items-center justify-between gap-2 ${
            isModern ? 'px-2.5 py-1' : 'border-t-[0.5px] border-border px-3 py-1.5'
          }`}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

function handleMenuNav(e: React.KeyboardEvent, onClose?: () => void) {
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-item]'));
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
  } else if (e.key === 'Escape' && onClose) {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey) {
    const ch = e.key.toLowerCase();
    const ordered = [...items.slice(idx + 1), ...items.slice(0, idx + 1)];
    ordered.find((el) => el.textContent?.trim().toLowerCase().startsWith(ch))?.focus();
  }
}

function useScrollIntoView(ref: React.RefObject<HTMLDivElement | null>, activeIdx: number) {
  useEffect(() => {
    const container = ref.current;
    const item = container?.querySelector<HTMLElement>(`[data-index="${activeIdx}"]`);
    if (!item || !container || container.scrollHeight <= container.clientHeight) return;
    const ir = item.getBoundingClientRect();
    const cr = container.getBoundingClientRect();
    if (ir.top < cr.top) {
      container.scrollTop -= cr.top - ir.top;
    } else if (ir.bottom > cr.bottom) {
      container.scrollTop += ir.bottom - cr.bottom;
    }
  }, [ref, activeIdx]);
}

export function AddMenu({
  groups,
  onSelect,
  onClose,
  variant,
  autoFocus = false,
  closing,
  className = '',
}: {
  groups: ComposerActionGroup[];
  onSelect?: (action: ComposerAction) => void;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoFocus?: boolean;
  closing?: boolean;
  className?: string;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(surfaceRef, variant);
  const id = useId();
  let flatIdx = 0;

  return (
    <MenuSurface
      surfaceRef={surfaceRef}
      variant={style}
      closing={closing}
      className={`rui-add w-[248px] ${className}`}
    >
      <div
        ref={(el) => {
          if (el && autoFocus) {
            requestAnimationFrame(() =>
              el.querySelector<HTMLElement>('[data-item]')?.focus({ preventScroll: true })
            );
          }
        }}
        role="menu"
        aria-label="Add"
        onKeyDown={(e) => handleMenuNav(e, onClose)}
        className="flex flex-col"
      >
        {groups.map((g, gi) => (
          <div
            key={g.label ?? gi}
            role="group"
            aria-labelledby={g.label ? `${id}-g${gi}` : undefined}
            className={`flex flex-col gap-0.5 ${
              gi > 0 ? '-mx-1 mt-1 border-t-[0.5px] border-border px-1 pt-1' : ''
            }`}
          >
            {g.label && (
              <p id={`${id}-g${gi}`} className={HEADING_CLS}>
                {g.label}
              </p>
            )}
            {g.items.map((item) => {
              const isFirst = flatIdx++ === 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  data-item="true"
                  tabIndex={isFirst ? 0 : -1}
                  onClick={() => onSelect?.(item)}
                  className={`${ROW_CLS} h-8 hover:bg-muted [&_svg]:size-4 [&_svg]:shrink-0`}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-4 shrink-0 place-items-center text-muted-foreground group-hover/row:text-foreground group-focus-visible/row:text-foreground group-data-[active]/row:text-foreground"
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.trailing}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </MenuSurface>
  );
}

export function MentionMenu({
  mentions,
  agentsLabel = 'Agents',
  peopleLabel = 'People',
  onSelect,
  onClose,
  variant,
  autoFocus = false,
  closing,
  className = '',
}: {
  mentions: ComposerMention[];
  agentsLabel?: string;
  peopleLabel?: string;
  onSelect?: (m: ComposerMention) => void;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoFocus?: boolean;
  closing?: boolean;
  className?: string;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(surfaceRef, variant);
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const { agents, people, order } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = mentions.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q)
    );
    const ag = filtered.filter((m) => m.kind === 'agent');
    const pe = filtered.filter((m) => m.kind === 'person');
    return { agents: ag, people: pe, order: [...ag, ...pe] };
  }, [mentions, query]);

  const clamped = Math.min(active, Math.max(order.length - 1, 0));
  useScrollIntoView(bodyRef, clamped);

  const optId = (i: number) => `${id}-o${i}`;
  const sections = [
    { title: agentsLabel, list: agents, offset: 0 },
    { title: peopleLabel, list: people, offset: agents.length },
  ];

  return (
    <MenuSurface
      surfaceRef={surfaceRef}
      bodyRef={bodyRef}
      bodyFocusable
      variant={style}
      closing={closing}
      role="dialog"
      aria-label="Mention someone"
      className={`rui-mention w-[320px] ${className}`}
      header={
        <SearchInput
          leading={<AtSign strokeWidth={1} absoluteStrokeWidth />}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-l`}
          aria-autocomplete="list"
          aria-activedescendant={order.length ? optId(clamped) : undefined}
          aria-label="Search agents or people"
          placeholder="Search agents or people…"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (order.length) {
                setActive((clamped + (e.key === 'ArrowDown' ? 1 : -1) + order.length) % order.length);
              }
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (order[clamped]) onSelect?.(order[clamped]);
            } else if (e.key === 'Escape' && onClose) {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }
          }}
        />
      }
    >
      <div id={`${id}-l`} role="listbox" aria-label="Agents and people">
        {sections.map(
          (sec) =>
            sec.list.length > 0 && (
              <div
                key={sec.title}
                role="group"
                aria-labelledby={`${id}-${sec.offset}-t`}
                className={`flex flex-col gap-0.5 ${
                  sec.offset > 0 ? '-mx-1 mt-1 border-t-[0.5px] border-border px-1 pt-1' : ''
                }`}
              >
                <p id={`${id}-${sec.offset}-t`} className={HEADING_CLS}>
                  {sec.title}
                </p>
                {sec.list.map((m, i) => {
                  const idx = sec.offset + i;
                  return (
                    <div
                      key={m.id}
                      id={optId(idx)}
                      role="option"
                      aria-selected={idx === clamped}
                      data-index={idx}
                      data-active={idx === clamped || undefined}
                      onPointerMove={() => setActive(idx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelect?.(m)}
                      className={`${ROW_CLS} min-h-8 py-1.5`}
                    >
                      <ActorAvatar m={m} size={18} />
                      <span className="min-w-0 flex-1 text-pretty">{m.name}</span>
                      {m.role && (
                        <span className={`${SUB_CLS} max-w-[55%] text-right text-pretty`}>
                          {m.role}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )
        )}
        {order.length === 0 && (
          <p className="m-0 px-2 py-6 text-center text-sm text-muted-foreground">
            No one called “{query}”.
          </p>
        )}
      </div>
    </MenuSurface>
  );
}

export function SkillsMenu({
  skills,
  value,
  title = 'Skills',
  onSelect,
  onClose,
  variant,
  autoFocus = false,
  closing,
  className = '',
}: {
  skills: ComposerSkill[];
  value?: string;
  title?: string;
  onSelect?: (s: ComposerSkill) => void;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoFocus?: boolean;
  closing?: boolean;
  className?: string;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(surfaceRef, variant);
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter(
      (s) =>
        !q ||
        s.label.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [skills, query]);

  const clamped = Math.min(active, Math.max(filtered.length - 1, 0));
  useScrollIntoView(bodyRef, clamped);
  const optId = (i: number) => `${id}-o${i}`;

  return (
    <MenuSurface
      surfaceRef={surfaceRef}
      bodyRef={bodyRef}
      bodyFocusable
      variant={style}
      closing={closing}
      role="dialog"
      aria-label={title}
      className={`rui-skills w-[340px] ${className}`}
      header={
        <SearchInput
          leading={<Search strokeWidth={1} absoluteStrokeWidth />}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-l`}
          aria-autocomplete="list"
          aria-activedescendant={filtered.length ? optId(clamped) : undefined}
          aria-label="Search skills"
          placeholder="Search skills…"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (filtered.length) {
                setActive(
                  (clamped + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length
                );
              }
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (filtered[clamped]) onSelect?.(filtered[clamped]);
            } else if (e.key === 'Escape' && onClose) {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }
          }}
        />
      }
    >
      <div id={`${id}-l`} role="listbox" aria-labelledby={`${id}-t`} className="flex flex-col gap-0.5">
        <p id={`${id}-t`} className={HEADING_CLS}>
          {title}
        </p>
        {filtered.map((s, i) => {
          const selected = value === s.id;
          return (
            <div
              key={s.id}
              id={optId(i)}
              role="option"
              aria-selected={i === clamped}
              aria-checked={selected}
              data-index={i}
              data-active={i === clamped || undefined}
              onPointerMove={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelect?.(s)}
              className={`${ROW_CLS} py-1.5`}
            >
              <SkillBadge skill={s} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{s.label}</span>
                {s.description && (
                  <span className={`${SUB_CLS} text-pretty`}>{s.description}</span>
                )}
              </span>
              {selected && <Check strokeWidth={1} absoluteStrokeWidth aria-hidden="true" className="size-4 shrink-0" />}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="m-0 px-2 py-6 text-center text-sm text-muted-foreground">
            No skills match “{query}”.
          </p>
        )}
      </div>
    </MenuSurface>
  );
}

export function ModelFusionMenu({
  models,
  value,
  defaultValue = [],
  resetTo,
  onChange,
  title = 'Model Fusion',
  description = 'Pick one or more models. Their answers are fused into one reply.',
  onClose,
  variant,
  autoFocus = false,
  closing,
  className = '',
}: {
  models: ComposerModel[];
  value?: string[];
  defaultValue?: string[];
  resetTo?: string[];
  onChange?: (ids: string[], toggled?: ComposerModel) => void;
  title?: string;
  description?: string;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoFocus?: boolean;
  closing?: boolean;
  className?: string;
}) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(surfaceRef, variant);
  const id = useId();
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const selected = value ?? internal;
  const resetIds = resetTo ?? defaultValue;

  const commit = (next: string[], toggled?: ComposerModel) => {
    if (value === undefined) setInternal(next);
    onChange?.(next, toggled);
  };

  return (
    <MenuSurface
      surfaceRef={surfaceRef}
      variant={style}
      closing={closing}
      role="dialog"
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && onClose) {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      className={`rui-models w-[320px] ${className}`}
      header={
        <div className="py-0.5">
          <p id={`${id}-t`} className="m-0 text-sm leading-5 font-[440] text-foreground">
            {title}
          </p>
          <p id={`${id}-d`} className="m-0 mt-0.5 text-xs leading-[18px] text-pretty text-muted-foreground">
            {description}
          </p>
        </div>
      }
      footer={
        <>
          <span className="text-xs leading-4 text-muted-foreground">
            {selected.length} {selected.length === 1 ? 'model' : 'models'} selected
          </span>
          <button
            type="button"
            onClick={() => commit(resetIds)}
            className="h-7 cursor-pointer rounded-sm px-2 text-xs leading-4 text-foreground outline-none transition-colors duration-[var(--dur-fast)] hover:bg-muted focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
          >
            Reset
          </button>
        </>
      }
    >
      <div
        ref={(el) => {
          if (el && autoFocus) {
            requestAnimationFrame(() =>
              el.querySelector<HTMLElement>('[data-item]')?.focus({ preventScroll: true })
            );
          }
        }}
        role="group"
        aria-labelledby={`${id}-t`}
        onKeyDown={(e) => handleMenuNav(e)}
        className="flex flex-col gap-0.5"
      >
        {models.map((m, i) => {
          const checked = selected.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              data-item="true"
              tabIndex={i === 0 ? 0 : -1}
              onClick={() => {
                const next = checked
                  ? selected.filter((id) => id !== m.id)
                  : [...selected, m.id];
                commit(next, m);
              }}
              className={`${ROW_CLS} py-1.5 hover:bg-muted`}
            >
              <Avatar name={m.name} src={m.avatar} size={28} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{m.name}</span>
                {m.description && (
                  <span className={`${SUB_CLS} text-pretty group-hover/row:text-foreground`}>
                    {m.description}
                  </span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={`grid size-4 shrink-0 place-items-center rounded-xs border transition-colors duration-[var(--dur-fast)] ${
                  checked
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background'
                }`}
              >
                <Check
                  strokeWidth={2.25}
                  className={`size-3 transition-[opacity,scale] duration-[var(--dur-fast)] ${
                    checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </MenuSurface>
  );
}

const ICON_PROPS = { strokeWidth: 1, absoluteStrokeWidth: true };

export const DEFAULT_ACTIONS: ComposerActionGroup[] = [
  {
    label: 'Suggestions',
    items: [
      { id: 'upload', label: 'Upload file', icon: <Upload {...ICON_PROPS} /> },
      { id: 'skills', label: 'Skills & models', icon: <Code {...ICON_PROPS} /> },
      { id: 'tag', label: 'Tag @someone', icon: <AtSign {...ICON_PROPS} /> },
      { id: 'apps', label: 'Upload from apps', icon: <Globe {...ICON_PROPS} /> },
    ],
  },
  {
    label: 'Browse Locally inc.',
    items: [
      { id: 'files', label: 'Files', icon: <Folder {...ICON_PROPS} /> },
      { id: 'documents', label: 'Documents', icon: <FileText {...ICON_PROPS} /> },
      { id: 'tasks', label: 'Tasks', icon: <CheckSquare {...ICON_PROPS} /> },
      { id: 'contracts', label: 'Contracts', icon: <Briefcase {...ICON_PROPS} /> },
    ],
  },
];

export const DEFAULT_MENTIONS: ComposerMention[] = [
  { id: 'rune', name: 'Rune', role: 'CRM assistant', kind: 'agent', hue: 0 },
  { id: 'aether', name: 'Aether', role: 'Research & market intel', kind: 'agent', hue: 300 },
  { id: 'syntax', name: 'Syntax', role: 'Data & reporting', kind: 'agent', hue: 140 },
  { id: 'theo', name: 'Theo', role: 'Finance & billing', kind: 'agent', hue: 200 },
  { id: 'clara', name: 'Clara', role: 'Customer success', kind: 'agent', hue: 250 },
  { id: 'jane', name: 'Jane Moore', role: 'Workspace admin', kind: 'person' },
  { id: 'veronica', name: 'Veronica Han', role: 'Sales lead', kind: 'person' },
  { id: 'john', name: 'John Harry', role: 'Account manager', kind: 'person' },
  { id: 'lily', name: 'Lily Sinh Kang', role: 'Customer success', kind: 'person' },
  { id: 'james', name: 'James Karen Baker', role: 'Finance', kind: 'person' },
];

export const DEFAULT_MODELS: ComposerModel[] = [
  {
    id: 'opus',
    name: 'Claude Opus',
    description: 'Deep reasoning',
    avatar:
      'data:image/webp;base64,UklGRtAAAABXRUJQVlA4IMQAAADQBgCdASogABIAPmEmj0UkIiEYBABABgS2AE6Zcbgbyviw3TuwH6VgN+DzvWjWw6haOW36IKCTgYslRiCakwAA/vPuWM5qQ6l/V+XcckznzYEgLCX+Eb5jEyHUG/XcIH6Pc2Scf/x06OYfyk27hWgmJJu9cXzfQug8spanwe+XD4EnYaera4vVfwf2jGZyz8Qdmnk9Y9TsObBl6jAqAcT2VEmaL1jK2Za98AVW/4Qt/wBVb/hCzEVO+DWM4JwSgGurwAAA',
  },
  {
    id: 'sonnet',
    name: 'Claude Sonnet',
    description: 'Fast and balanced',
    avatar:
      'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAADwBACdASogABIAPlkij0UjoiGYBgA4BYSxAFqLoIDR3hKDEeP7o5BYDEqnODwViAAA/vpH7davwpEyx2us3WihW2IGDpuq8Z3H23NBlf6I70du4DwLBfPv2sKKizkq29yQ2t8cpCdzbrt3R5a3srBgbthyb57wPMI24KwG4maViKUvJWulRAQpp+HAAA==',
  },
  {
    id: 'gpt',
    name: 'GPT-6',
    description: 'General purpose',
    avatar:
      'data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAAAwBgCdASogABIAPmEokEUkIqGYBABABgSxAE6ZQjgb13hCXyATSHYd9aHBOfpuYqR8fz5E9flcRoQAAP77SRc515CMcz9thPNuMM+v/VDbWiaGXLdNkal/8dhHS/0J6saIfybkoesk6S/K8tJFQSYEIe7LdaemVDj+19Coq+uNQCGXW2VLUwkC6x+RiAsOJRms3tGb0ZjCNjCy1DMl+L4MYyAAAA==',
  },
  { id: 'gemini', name: 'Gemini Ultra', description: 'Long documents' },
  { id: 'llama', name: 'Llama 5', description: 'Open weights' },
  { id: 'mistral', name: 'Mistral Large', description: 'Low latency' },
];

export const DEFAULT_SKILLS: ComposerSkill[] = [
  {
    id: 'contract',
    label: 'Summarise contract',
    description: 'Key terms, renewal dates and risks',
    image:
      'data:image/webp;base64,UklGRq4BAABXRUJQVlA4IKIBAADQEQCdASpQAFAAPpE8lUglrSchMfgNEaASCWQAqS1BU14f5qeG0Hp8PAc52AHTNiXJUpIkqZla13OYUGJChKP+KNPRLr4YLe+bnRqi4LYY9Sz0+SFy0E5Mi8Zdqg3PQJW6uLQYe6VrosS8VbvKPV7uKFQS/4QGS/3M2I7qKk0edfXE3ymd4QQ2twzvyZNjYyQw4Yif8e5AAP7H6FbbUtjCWxP84Uvwv/+Iq79oHqSHgsCgcHt7Yc/dD40JRIlBe5Ru170OZeBuSbG5kuqSEq1c0gizLl+gmf4uGvk3pYljzG1HVPmy78vHZwSVgHdjMUSFDXof2EIi3tutw73uR3uB61OxxoI7U7BcHu6epmq1AdV3oo+FDhiGb0NBryowHV0/iEvXGpuiXwSoTUtE/+Ui/Z67yS8y/TE/o3nBseLQxm/Kht5JbrkSRwQbZoHjFzb75k0WeVucZOr4DGyJB8e9DSs0NQqqi4uLgWy27BrerjEsI91CMcmKPz2VMN2RvIfSG8Q5Wf69GrIJn6OOW4FZRiBtB63TgLjlnN7+ZsNwQAAA',
  },
  {
    id: 'sales',
    label: 'Sales report',
    description: 'Quarterly revenue and pipeline summary',
    image:
      'data:image/webp;base64,UklGRlQBAABXRUJQVlA4IEgBAABQCACdASpQAFAAPpVAmEk7tKqhMLJ6q3ASiWYAtc+cyx/UX/Z1UCNi6j3ZQa/9GPbJqQ7MMsAt5W9aqBGrn84TpfCbE8qc6MegXqAA/sOxtnpcHWtP/JbfXRVgmJvGc7JxV37T/oyNAGDBVvK7AWcyTW66lGHQN7Lb8XQ+YPc7VlEOGgmloWNCWxLS9Cg6tBfL9M6AzAVW7c4mtYVtQaHTK5yKOVJHwRRoYEgHNN+9ONONXu4hdBSJZFjhYEfCVVHsuPVyTbu2tWigd2CTs03FbEIg82O0D09hvIKck08IQibYzVQeJBgr5DTT34ZXrrWZvW5jOuQqBk9pyHX07LliwIwnIN+Dinypelp69hEGSHoVbjNwAwNp6NxwFrfg6lumV9pjQi8ZU/xOBOzaYSIpoIIHTUGz8B39QRgQJS5iBTVb1PSTTDQA',
  },
  {
    id: 'email',
    label: 'Draft email',
    description: 'Write a follow-up in your tone',
    image:
      'data:image/webp;base64,UklGRi4BAABXRUJQVlA4ICIBAACwCACdASpQAFAAPpVCm0olsaImqlQLSjASiWIAxFevzHAG03oTLV8z6MT+DsIUu/A7tf910SpM765K3ya2BvFNbJjNJf0p+1P1+8USZBgA/t+9urtSqzPGdmtC5Z5WTPbtSKBekNZzf6jcjGIXpgXq0K9zY1K/TzUG7qvDtJdyHkAVXz3xjel9c6hwvhB0dIxPN8eYD/XNKtnsOlgH1tiBa7mYTa86EDqOIYThAbitHFp/rfiyDz1nvENeM/cpyx0wZEOqHO1cfbO3bJlYGqFuBinG3wGFhK2KFuMDAsMKcamWs5krI4GS0qK/d5bYpMP0nos7dntHf7EcKQciD4qPQLKZEp3J2jqehgw2STj1Dh22rRHsR0qa6fRuBcvGJVQAAA==',
  },
  {
    id: 'churn',
    label: 'Churn risk check',
    description: 'Spot accounts that need attention',
    image:
      'data:image/webp;base64,UklGRooBAABXRUJQVlA4IH4BAAAQDACdASpQAFAAPpVAmUklra2hK5Vc+bASiWQAuzlBVl5pfmOVCFs+A+uNU6DZo0++XxZ8zJ14bqb6soR1Xih85DVa8DDrnKyjlTRJ+CYgdZKIo+ueOQQ7Fs8jXG7O+hI2WMJexDIu3AAA/sU8x1OgAKu1hJD1/xBpSJRFgZ0sNUH+cb2LC7fM8ktkYHeqR50gWQ3i3cdKF3N/dStD9qesKKW1N2A5ExmZVH66iDK+hJnQL1cwysGv/JxiszCTCA0FOGX6hLOhKq+CRJ2ezswRqNBTsNpaJkzeauhP9+iVT4yenf6ivDUOs+Ulp9v5G3fj7Zo40xP2+fYeWsg/WNgnt8O2JcnfOfi0+7Vke/RWj90WuSrka6acTi/UD1WO6l/6G8Rs6as93JQfibyY7TJmUAMsudkEAN/ipoCGeTLiDULuz9aEry9gxv1vLr0Rh7CcjUoFTcG1Haw2mzkSBEqQneFvXyGdbM3CO6fNn9kgL6SXZj7hlB4Iz7B1q9gA',
  },
  {
    id: 'meeting',
    label: 'Meeting prep',
    description: 'Agenda and talking points for a call',
    image:
      'data:image/webp;base64,UklGRiABAABXRUJQVlA4IBQBAACwCACdASpQAFAAPpVEnEs/pzInpTQMM/ASiWMAvNeczJlJtqQBo00noiMiTryOFpvtEjj4/9JBpTU/tjwhPPNR4Wr6H9dFkd8gxygYbQAA/u75l9sjn7j/6+ze2Pbcf+ru5npUdzMYO0UnkEWCHKJRlMXxuO+FhHXf6kNlwZ/M6cIJ9Sx6Qk2FZ/Jiq8hX0YrY8TGGnv3mB+7LCHlmEtQue6PvafnT/Gt35Lr4x/LjV2/vFJqnD/XDkQeWIjAa4+FG6jfioqrfD3UYNr7BELY2L+VV2ta7RX4Ypqw1ATg6i8e/YgwM2Hmw6SNpwFkkgTsYeldhBZPQI+SGZK0sEod0REmK/XGFxA84ALB8ZWpsjAAAAAA=',
  },
  {
    id: 'forecast',
    label: 'Revenue forecast',
    description: 'Project ARR for the next quarters',
    image:
      'data:image/webp;base64,UklGRowBAABXRUJQVlA4IIABAABwEACdASpQAFAAPpVEmEgrsiqhLNmbukASiUAVD0QbC89iKoWUEX3IPu5R1BtA3RsB15yGr6yCatLNSXVlhq2J9lDypF6eFnLCEbKomT/pdR59DvSF+djh+EsbXfSgU/1dwF1gorxZi6us70YKYO1ZJ2UGdRxEcqr2pk6fuO/2tkaON8MxFTF3jpM34AD++hnNjad6SjZdL1vmpYz3G1n441q6PS+YYQXu2BINuspibK70G8zsbBidFldhbZJGBXDIpmNx2gVnFdL9YvfGHM0aIVx6zQtwXv34V2iDGCExz24iLEwOClvUb/S2MAr9dsUHWX0PH1uGdJsfLBVaXU9N9oRWx/+XjkrS5i8dKfNA2gKry4yxW5RymRIns6CUerDx6JyY4f1HqxuwmVIMKU9CqmqMWXR7d7gFIdfvKi07QcSD1Ck1jFu6ng+HW5OMekSk9KyreZaYCy9bUb3huKmfUJDt0uXGNb8o0pHBO8aP02YDcOjR+3spgnyU6goAAAA=',
  },
  {
    id: 'enrich',
    label: 'Enrich company data',
    description: 'Fill in size, funding and founders',
    image:
      'data:image/webp;base64,UklGRgoBAABXRUJQVlA4IP4AAABQCACdASpQAFAAPpVCm0kzpywhLNmaInASiUAYdI7qLi6q/OHQsdKxVz59RBiFc8nUWtaPxsH+aiMM9wgn/BMOYuh8fVz22YiJ+0AA/vORHHZWovxFEli6e/ZKzKiUPb14ocPs0D5seyRTR/ddYUTUirIfqYMEgVhJwVUP4+OZOIxJG1EPpFsz5i6ARqel/6ZXMoolQaknD3DM4pC+u/mQ31NSz3rRGIHag/+o4rxDep5ROjQGPn3U5ioaY9rCH+iwTVm7LtcOZgML+7IMXMtmchUw3XhesljTUrZwAsijBChzeyZS5GNtD2z7yCCH2mNV44iArj6g8HItc0EAAA==',
  },
];
