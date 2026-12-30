import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Archive,
  ArrowUpRight,
  Bot,
  Braces,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePause,
  CirclePlay,
  Copy,
  EllipsisVertical,
  Eye,
  EyeOff,
  Folder,
  Globe,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  List,
  ListChecks,
  ListOrdered,
  LoaderCircle,
  Map as MapIcon,
  Monitor,
  MonitorDot,
  PanelRight,
  Pencil,
  Pilcrow,
  Pin,
  PinOff,
  Plug,
  Plus,
  RefreshCcw,
  RefreshCw,
  Share2,
  Sheet,
  Star,
  TextQuote,
  Trash,
  Video,
  X,
} from 'lucide-react';
import {
  DEFAULT_MENTIONS,
  DEFAULT_MODELS,
  MentionMenu,
  ModelFusionMenu,
  useResolvedStyle,
} from '../composer-menus-1';

export type BatchVariant = 'classic' | 'modern';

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

const DUR = {
  fast: 140,
  base: 240,
  slow: 420,
  spring: 520,
};

const EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  spring:
    'linear(0, 0.015, 0.055, 0.114, 0.186, 0.267, 0.352, 0.438, 0.522, 0.602, 0.677, 0.746, 0.808, 0.862, 0.909, 0.949, 0.982, 1.008, 1.029, 1.045, 1.056, 1.063, 1.067, 1.068, 1.067, 1.064, 1.06, 1.055, 1.05, 1.044, 1.038, 1.032, 1.027, 1.022, 1.017, 1.013, 1.009, 1.006, 1.003, 1.001, 1)',
};

function getScale(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  return el.offsetWidth ? rect.width / el.offsetWidth : 1;
}

function useDemo(
  opts: { demoRef?: React.Ref<DemoHandle>; onDemoChange?: (playing: boolean) => void },
  playing: boolean,
  controls: DemoHandle
) {
  useImperativeHandle(opts.demoRef, () => controls, [controls]);
  useEffect(() => {
    opts.onDemoChange?.(playing);
  }, [playing, opts.onDemoChange]);
}

function useTip(containerRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const activeElRef = useRef<HTMLElement | null>(null);

  const show = useCallback(
    (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      const el = target.closest('[data-tip]') as HTMLElement | null;
      const container = containerRef.current;
      if (!el || !container || !container.contains(el)) {
        activeElRef.current = null;
        setTip(null);
        return;
      }
      const text = el.getAttribute('data-tip');
      if (!text) {
        activeElRef.current = null;
        setTip(null);
        return;
      }
      activeElRef.current = el;
      const r = el.getBoundingClientRect();
      const cr = container.getBoundingClientRect();
      const scale = getScale(container);
      setTip({
        text,
        x: (r.left + r.width / 2 - cr.left) / scale,
        y: (r.top - cr.top) / scale - 6,
      });
    },
    [containerRef]
  );

  const hide = useCallback(() => {
    activeElRef.current = null;
    setTip(null);
  }, []);

  const refresh = useCallback(() => {
    const el = activeElRef.current;
    if (!el || !el.isConnected) {
      setTip(null);
      return;
    }
    const text = el.getAttribute('data-tip');
    const container = containerRef.current;
    if (!text || !container) {
      setTip(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const cr = container.getBoundingClientRect();
    const scale = getScale(container);
    setTip({
      text,
      x: (r.left + r.width / 2 - cr.left) / scale,
      y: (r.top - cr.top) / scale - 6,
    });
  }, [containerRef]);

  const handlers = useMemo(
    () => ({
      onPointerOver: (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse') show(e.target);
      },
      onPointerOut: (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse') {
          const next = e.relatedTarget as HTMLElement | null;
          if (!activeElRef.current || !next || !activeElRef.current.contains(next)) {
            hide();
          }
        }
      },
      onFocusCapture: (e: React.FocusEvent) => show(e.target),
      onBlurCapture: () => hide(),
    }),
    [show, hide]
  );

  const node = tip ? (
    <span
      role="tooltip"
      className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full rounded-control bg-foreground px-2 py-1 text-[11px] leading-4 font-[440] whitespace-nowrap text-background shadow-sm transition-opacity duration-(--dur-fast) starting:opacity-0"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.text}
    </span>
  ) : null;

  return { handlers, node, refresh };
}

const ICON_1PX = { strokeWidth: 1, absoluteStrokeWidth: true };
const FOCUS_RING =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

/* ========================================================================== */
/* 1. gallery-card-4                                                          */
/* ========================================================================== */

interface GalleryCardItem {
  id: string;
  title: string;
  category: string;
  categoryIcon?: React.ReactNode;
  description?: string;
  image: string;
  imageAlt?: string;
  code?: string;
}

const gc4Radius = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const gc4ActionBtn = cn(
  'relative flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-2.5 text-sm leading-5 whitespace-nowrap shadow-xs transition-[background-color,color] duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0',
  FOCUS_RING
);
const gc4LabelSwap =
  'inline-flex items-center gap-2 transition-[opacity,filter,scale] duration-(--dur-base) ease-(--ease-out) starting:scale-95 starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none';

function GalleryCard4({
  item,
  variant,
  lines = 2,
  favorite,
  defaultFavorite = false,
  onFavoriteChange,
  onCopy,
  onDownload,
  headingLevel = 3,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  item: GalleryCardItem;
  variant?: BatchVariant;
  lines?: number;
  favorite?: boolean;
  defaultFavorite?: boolean;
  onFavoriteChange?: (item: GalleryCardItem, fav: boolean) => void;
  onCopy?: (item: GalleryCardItem) => void;
  onDownload?: (item: GalleryCardItem) => Promise<void> | void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTip(rootRef);
  const [live, setLive] = useState('');
  const demoFlag = useRef(false);
  const announce = (msg: string) => {
    if (!demoFlag.current) setLive(msg);
  };
  const [sim, setSim] = useState<'star' | 'copy' | 'download' | null>(null);
  const [favState, setFavState] = useState(defaultFavorite);
  const isFav = favorite ?? favState;

  const toggleFav = () => {
    const next = !isFav;
    setFavState(next);
    onFavoriteChange?.(item, next);
    announce(next ? `${item.title} saved to favourites.` : `${item.title} removed from favourites.`);
  };

  useEffect(() => tip.refresh(), [isFav, tip.refresh]);

  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  const handleCopy = async () => {
    if (!item.code) return;
    try {
      if (!demoFlag.current) await navigator.clipboard?.writeText(item.code);
      setCopied(true);
      onCopy?.(item);
      announce('Code copied.');
    } catch {
      announce("Couldn't copy. Try again.");
      return;
    }
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const [dlState, setDlState] = useState<'idle' | 'busy' | 'done'>('idle');
  const dlTimer = useRef(0);
  const handleDownload = async () => {
    if (dlState === 'busy' || !onDownload) return;
    setDlState('busy');
    try {
      await onDownload(item);
      setDlState('done');
      announce('Downloaded.');
      window.clearTimeout(dlTimer.current);
      dlTimer.current = window.setTimeout(() => setDlState('idle'), 2000);
    } catch {
      setDlState('idle');
      announce("Couldn't download. Try again.");
    }
  };

  useEffect(
    () => () => {
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(dlTimer.current);
    },
    []
  );

  const [demoOn, setDemoOn] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const actionsRef = useRef({ toggleFav, copy: handleCopy, download: handleDownload, fav: isFav });
  useLayoutEffect(() => {
    actionsRef.current = { toggleFav, copy: handleCopy, download: handleDownload, fav: isFav };
  });

  const stopDemo = () => {
    if (demoFlag.current) {
      demoFlag.current = false;
      setDemoOn(false);
      setSim(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoFlag.current = true;
    setDemoOn(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (active && demoFlag.current ? res() : rej('stop')), ms)
      );
    const pulse = async (key: 'star' | 'copy' | 'download') => {
      setSim(key);
      await wait(350);
      setSim(null);
    };
    const cur = () => actionsRef.current;
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          await pulse('star');
          if (!cur().fav) cur().toggleFav();
          await wait(1100);
          await pulse('copy');
          await cur().copy();
          await wait(1600);
          await pulse('download');
          await cur().download();
          await wait(3600);
          if (cur().fav) cur().toggleFav();
          await wait(1400);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      active = false;
      demoFlag.current = false;
      setDemoOn(false);
      setSim(null);
    };
  }, [autoplay, demoTick]);

  const resetDemo = () => {
    stopDemo();
    setFavState(defaultFavorite);
    setCopied(false);
    setDlState('idle');
  };
  const replayDemo = () => {
    resetDemo();
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const media = (
    <span className="relative block h-50 shrink-0 overflow-hidden rounded-lg border-[0.5px] border-background">
      <img
        src={item.image}
        alt={item.imageAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
    </span>
  );

  const HeadingTag = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  const body = (
    <div className="flex flex-col gap-3 p-3.5">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="grid size-3.5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5"
        >
          {item.categoryIcon ?? <ImageIcon {...ICON_1PX} />}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs leading-4 font-[440] text-muted-foreground">
          {item.category}
        </span>
        <button
          type="button"
          aria-pressed={isFav}
          aria-label={`Favourite ${item.title}`}
          data-tip={isFav ? 'Remove from favourites' : 'Add to favourites'}
          data-sim={sim === 'star' ? '' : undefined}
          onClick={() => {
            stopDemo();
            toggleFav();
          }}
          className={cn(
            '-m-1.5 grid size-6.5 shrink-0 cursor-pointer place-items-center rounded-control text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted [&_svg]:size-3.5',
            isFav && 'text-foreground',
            FOCUS_RING
          )}
        >
          <Star
            {...ICON_1PX}
            aria-hidden="true"
            className={cn(
              'transition-[scale,fill] duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none',
              isFav ? 'scale-110 fill-current' : 'fill-transparent'
            )}
          />
        </button>
      </div>
      <div className="flex flex-col gap-2.5">
        <HeadingTag className="m-0 truncate text-sm leading-5 font-[440] text-foreground" data-gc4-title="">
          {item.title}
        </HeadingTag>
        {item.description && (
          <p
            id={`${uid}-d`}
            data-gc4-desc=""
            className="m-0 overflow-hidden text-xs leading-5 text-muted-foreground"
            style={{
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: lines,
            }}
          >
            {item.description}
          </p>
        )}
      </div>
    </div>
  );

  const actions = (item.code || onDownload) && (
    <div className="flex gap-1">
      {item.code && (
        <button
          type="button"
          data-sim={sim === 'copy' ? '' : undefined}
          onClick={() => {
            stopDemo();
            void handleCopy();
          }}
          className={cn(
            gc4ActionBtn,
            'border-[0.5px] border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground data-sim:bg-muted/60',
            copied && 'text-foreground'
          )}
        >
          {copied ? (
            <span key="c" className={gc4LabelSwap}>
              <Check {...ICON_1PX} aria-hidden="true" />
              Copied
            </span>
          ) : (
            <span key="i" className={gc4LabelSwap}>
              Copy code
            </span>
          )}
        </button>
      )}
      {onDownload && (
        <button
          type="button"
          aria-busy={dlState === 'busy'}
          data-sim={sim === 'download' ? '' : undefined}
          onClick={() => {
            stopDemo();
            void handleDownload();
          }}
          className={cn(
            gc4ActionBtn,
            'bg-foreground text-background hover:bg-[color-mix(in_oklab,var(--foreground)_86%,var(--background))] data-sim:bg-[color-mix(in_oklab,var(--foreground)_86%,var(--background))]'
          )}
        >
          {dlState === 'busy' ? (
            <span key="b" className={gc4LabelSwap}>
              <LoaderCircle {...ICON_1PX} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
              Downloading
            </span>
          ) : dlState === 'done' ? (
            <span key="d" className={gc4LabelSwap}>
              <Check {...ICON_1PX} aria-hidden="true" />
              Downloaded
            </span>
          ) : (
            <span key="i" className={gc4LabelSwap}>
              Download
            </span>
          )}
        </button>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-gallery-card-4 relative flex w-full flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('gap-2.5 border-[0.5px] border-border bg-background p-1', gc4Radius),
        className
      )}
    >
      {isModern ? (
        <div className={cn('flex flex-col gap-2.5 border-[0.5px] border-border bg-background p-1 shadow-xs', gc4Radius)}>
          {media}
          {body}
          {actions}
        </div>
      ) : (
        <>
          {media}
          {body}
          {actions}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

function Gallery4({
  items,
  label,
  variant,
  lines,
  onFavoriteChange,
  onCopy,
  onDownload,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  items: GalleryCardItem[];
  label: string;
  variant?: BatchVariant;
  lines?: number;
  onFavoriteChange?: (item: GalleryCardItem, fav: boolean) => void;
  onCopy?: (item: GalleryCardItem) => void;
  onDownload?: (item: GalleryCardItem) => Promise<void> | void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const resolved = useResolvedStyle(listRef, variant);
  return (
    <ul
      ref={listRef}
      aria-label={label}
      data-style={resolved}
      className={cn(
        'rui-gallery-4 m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4 p-0',
        className
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id} className="flex">
          <GalleryCard4
            item={item}
            variant={resolved}
            lines={lines}
            onFavoriteChange={onFavoriteChange}
            onCopy={onCopy}
            onDownload={onDownload}
            {...(idx === 0 ? { autoplay, demoRef, onDemoChange } : {})}
          />
        </li>
      ))}
    </ul>
  );
}

const cssGrad = (cls: string, bg: string) => `.${cls} {\n  background: ${bg};\n}`;

const GALLERY_GRADIENTS: GalleryCardItem[] = [
  {
    id: 'rose',
    title: 'Rose Dawn',
    category: 'Gradient',
    description:
      'A warm mesh of coral and butter yellow with a soft pink glow. Good behind a hero, an empty state or an onboarding card.',
    image:
      'data:image/webp;base64,UklGRn4RAABXRUJQVlA4IHIRAADQlACdASqEA5ABPpFEnEwlrqkiIRBasdASCWdu4TJ2XvSVPuZ//eq3R827vds/ap/2PT/9KVu1uR/Mh/+XzvhLsSwT7P399eTgHj//6On+f7u+QAIOjd4lnQnm1ZKKKKKKSM0A2y8+NuJZ06mzBPbn78DrIqfHNfqXYMBIY3eJbhepsv1g4pp356VdFcHj9X+sA1Mf/HHy6KGaHpSizzPAaH86IYccMBIYUeZ6fm7Us2Cl+6R0QxvV+I07Ybs4L0TVccccdgmfSegRN1FRu8S638TGrc/QKpPSNgxnJ+7Hj/GYrH//VirjVufwBa3Vfhc0Z0CX8E1RHBRftPsLTsXX8O3pNd0dtM9DXwUcFAmVVNmX85bL5udM/WQVXifchNzT4utYJL7wnY5fsa9VTF/R9YAJXyzXI/RRRRRSIgmw7/s/LpQK0m/iN5bi3FuLcW4oh4AKoTzezidtsXQJFCkFmLW/kF7n78FawCbwpSZnPxMwZgm9tHb5Pi3FuL5TIod3gyjOEpiq1jpWvfc3bqyf0mH5ApSD1ozI1UO6f2JbIVKHGNRDTfyZJkXtyHz/Kk6dow/8RcciOaci6lkFuF1cD71XHHHHfxqA04sliuaHkdAQ6KlDeSL9SYhmWwWfoozaiGA/AyUzwZvYYm9XYv6uXBpy3RsW18Bv1A6SFRRvQIvwZO0+jXTqbMFd+oqLngArJubi6e4TcUUUjlUPmeq9PG3Y8ex6/fPIASGRw760o6Bw1ntMb6lnNKntt116mRp7/dt0Nz999+xqZ+TCFd6B155554khrjoCJj4d3Pzobs+LrX3Sp7dAdyP+TUo8hxDb802YJ8BGWEnHiiarjj5dN95S9ioW6E7XTG7by8v9Fgn2Cyx5PW8t++JIgOdVc5TIof7l/9vBiqrjjjjj5V+Vb8BVlW/adCrzWvmbsE+y2WwRyjLU74Oq4y6xpseFS3NUOx0KXedXEWKeq4447/nkI1x0BDoGYU4RCwYPmbv0F+KE/PjcMzf/BBUT496ApRp5FLunDKUeiiimwCmTX6X2SGU/N/b3T0hU+Jds+y2Cz8TYqw/e5uiQO6ltb2FPZuCe/xT1XH8s/bWzHQEOlkf2YSn0J2FLf78TlT4BfytCd9bFJgVtJvKkbx6irbhb8Utl+eeng2Q3wjojXSk73bKekKd+uJiK4ZoF4bfO7EoWLdncBQZTx+10mf2pGy4FKPSEtbIbzl6ESoYDo7YzGVd3eRSBO8dKwf6BCasgu9Q0yw75mmqRVHcPgsFfpO+el9hQWEgQWGerdBW2vh0EZbhM9eKYiAWuRn+EREQ6V8BDbseO/xUGtspwPNoXD/vQwKW51V7fYHVG8MRfC4jDn8/AVk7z/DyBy2VgeVlz+AKex8t9hmU//+tVVNx4Zrf/yPeZwGMxpW3cK1rA3q7BT31wG9vEbehEAQEpX+Kl2tejgj5X+xwQxjiZTIgb0f9n9Ynx0omD2+TP7c/d9vzHy1uvBLXpFFJ3zz0RvwIFOddvzH3YP/gsFQm7BKYfMftHp8BNRHQ2mWCwWB+o4mRPXADtxQTsdiHqv5V/tTBH71N6B30ZOuLfIOxRYXp3/zaDgAD+8ZpxkQAAAB/SiX8mwJqzy5oze+fk1UUerVr0hpB635lHqJ4FhP9NE+Bg4xWyj6AUEems9F1s5470PZ/CwCQMxEbAOQS77KvsB2TzyVhTpkfcZCmzdgKFTmMmP26aB9Hk/AG6XquxdoxakpNHIcPMTd8a2M2r0gbW3nba/O6/WBIFYnj7x1KE8WwSBkZb/zyZ4aT0lKvk+RIPQnNJpdY32oaEcPZZoIRUdc8c3CmnC0zfK7fiaWAAAAJ1Abg7DDcCubKRvyvMcJOcSuu2cyt+zl9Gd1MAxBbgn1dcHKv6EaIpBT1mFMVSBnTpv4Xzb63v/97ll7yib6PluaFA1F9yzHjRQJSUZ0mqpC23owoXZQu4foQmp9ThYHNQ4leyTc+VZrB6pTl+BgDq2Paf1AAAFHgHHWg9NJ3W4zh1UZlUiNXqeapstRvRHFRqcHCXZ4jHRzrIp8+qxR5cstUrWPAdHoNP+cATfIRIdiWDHBSLJPAs1BsiPpSVpkXdz3iKj7Z1TxhAxWW11EvO7GUvDfqRXm0pgd3JfHjoGgAAC4gNDnXynx8AWzzCqkytezCfFYcWDcRCIdms5LFttTwAj1hxtC/3dbRMswhjGbtjfaB2JPdtuQsVeCbewacrakcMXenWoVyG5odHe6jCEujhpGau+6GLI3k4EeU6JVzR7RWVXXBiXycrWb9xtH/jyGvK9HMogBUxVBYCshXDwOZ8hC3JZwbKZrdb7/3pIhPJM8oMIQHK5wEhOcBakD1Jwm22295BP9TVpyAjwaXcsin4bwfmjqYXdNGEeUwRzl1R5NCYT2x/4T4Hx48P5oWIb74Qzf2tHzxPCx3O5DyoMvrddNeTHvagZW2JiFWhmlKDgFIGnQCoSW4pr+BBVIFhItf/Y4TsCkC/FHLusOdhYue1o4BXN/OH8XXiytYaWB6g8xGOpkCe3Hk3yShMnCw8ACNwGi+OwWOtdgsVmCD8cZyh/AhBnDviHbtdLeSANJp0Y09Wz1/O18wl6dtYw0+i6z56wjvytWUeFLn+h2QaEcLO09xC4ifKc8fnmIWGanTlrlLaPyKfRXzW7DZRr3svycHseFI/Tsck5bzHDmi+jbR2cAkB5568eUh2j4HKjAwW0WZjgURoh9Nj+Xnq/w7czz934uRlRSSjvre1O/R5h4lWSX1YK8QTGGDphB+ouA+wVc2K4OkriAX5lyE9yrxBMGJoBdHDmvnlzYbACFT5JggBEBbSkAVP35/89Stv5e3gsm6hkvu6r+JdNXQeFZxGzhD7aCfXV0mhnxx6BI2ITy8bHWtf7illFeAo/r/MQyQEvtTaw1mp7cqIvfSVHP3tSJGRfS2Yx5+SdNpJ5uknM7dZeyB2WM6Vz+n73S3t4HO1eWZRt2CY72YIDttGDIIIDmGwojbvWa/Wdwt9BAH56I8nOmx3B0SahqJ/nUX89/VJvIGYXmHSpAOJrMRsEPXj3FVzOVPhluP5C2/ixM/HCcYcdAfLNP3xmMOxyXy5sFgY/lsEAHCPSmMrs8BDjpEPitm98xP4XA4IYvWXw9qvVst3koMyyr6S68dRUr3UjKQuArRpwptLktPQDnJDSBrprRzEfB1Pi4L2eqvnl7DyeXK7QXrb9yLW2ZVEIizv6ER0URTpN7KECdme2akCtfVX1ip33iPgHyGnolIBxKEeSeL8KtctsVISuDMt6DNe272QrZqHxjjXaU2AhrQ99ImUmUHIPxTXlBhxnV/gQh0xZzu6j0+mKrEhQT8RqXfmxRzYhf4TA7lRx4lDYpjVYRB+cnGRzDCHb1ikBtgcdX9+GuMCPQCBtzLEgYEtWU3xi8AXaC10zZDCZNHp1j3DAZeCHcFjnZl2lapsEAQ4za7a2rJqj1S9k5fMqA4rBR7dHXwhEV+J1tDmRsTPAVIEtBPZaqHW2mMeS5DCxCET4UhpKXJyykXcTz1X+/AcCMFMz3xhWYbOfMaovVS6eHA6ZiLOMzu3awGlTVo4AaC0MiGKf8nEGFpu82YjjvEGJpVClILEwrEL8em+IluU09oiwnz3PP8+FZQi7zYf7tMVW2S3bxoqUt86bkPqae5xYZE6O8DKCUnfK5vrgGe95Sgy+vLJ20uUxB/0S8FUdNWPf9pBBwUz1WaSwl2Ldkd8FVmWqw0b56sMc2hMGhYXM3r2l8tY+dAt9wduhEJwRufUVFCj3+I+QG881MyqhCd5jEDkZBjKOaic2aP2v9wVTOo0qO97sz3+eJKk1K+SLjT8lPh7yj8h4q0suqflTctNxwhGRy1qRQT04dUqc9+5qyLiKezJs8D6xw1ZaRRBdUmFNAQpsKYPpwfMc9xv8tgbvQGXvVeZprSmEsJ3SRlRs9xKV5niYITStppz/rio+p2qsohJWhHlpzIdSSsLvcV6Lz4/9Bc/YDj61e+0tULJwcB6xU3hJNTkw1v9EL9k9gzDlU6O2k2duhaIKJrCrshiYltF4mRidHCIRp17kI/+y0WMDQn72JwFKUxjvozktQBjE1f9vUXngC1pU9lmuOA33kl4vxQipAF12CMnYQcpHL5wmrTzxy/G7L8pSA7JrdY1cthvqcmfUAhlnyzOrr2nBHk9Dr35PJ3kxnn8ukY3u4K0B03MtGWX1bwlJt8nWbDkht0HYqo10RRVukjRRFOPkBE4dY4R3lXIJuGk/zPi14qgnFyfpuph7xpZmf/EAECzi3oiHMWjSGYW2DERDBiyvyiLDw+ZZ1BlVmc1BIu2jLeVmqHSIh68VIEfwBfofITcoAKYD1ko7TjCYmICIu6mNur60/r7k/avbQzqoWkKX1Un+8ripZQdayraqOAUVkkXEngIDX8yy7ObUDShbGva7TZTY9UzPYiginDE2mjy6D5kDqNrlfqwdj2oeBSrKCJYHIz2nP6oUOupgk1MEkyZi97E4S74Mass9TuEdXshYrNLYq4yKkhgxyDnwCRc5BjBKpiACxD4wAkFW9MbkN/daHLi6Vv4kkdbV5bKLUAX6q0h73JwERW4o1sCZA3krXR1SNn68sPblr2W9O0YZxAWlD1Q1tCQ0B5QOWvsqwNSazYx1uyFtk3hnCE+HiNRaSglgovimuqMB1kF4LDoD8Qfyy9BlzGIaIDY4jy5hImATB5yTBm+AVk284rNr4oTsYvqwhHKbMVcVoolArf3AAiBkm4nW0Rt4LmpEhQYBrtypjX0Qq7iQjjxNMhvR/4kyFvch0ZRlYW8hruAzs5KCTDzzTz3wmRW1P1gERLRwrEAUfnHWf+w9pqAHQmRUmg5OoiI3FC3981DjHpgXeR6WXhaFJW33lESwVQQZIJcn3tsVfCzMVJvuU3nAsG1OYEKUFo0z0xPgphKdrHnoMUIR+RUayJUJw7m+SaKcN9SiefJjMTxAa1aIfeBsixhLZTk70kMzyfTthyMVUe4+kwAjVpvGTMFg+xxlSo2vgITcZQutcvhqWetKoJ3fsxG2na4ZgSF2jlz7ZRqBMIFRB82wa+xE8VkZynPTjTW0X7FHE9hVY1o5xWm367bePIs1Krg2D9Joc8wGCHPnim04wAuaMA4IRYqYra0jVWb9Qe6DIG3biigTO/P/D1+JoTmuGYx27SfMcsRD24MjXN48t/2vsUxuNFHp8UjaE6Cc+Pm+kvyivEi2ta1b9Hv4VLXjbYBSrpBr6IIl3/36iDV1cjYB3N3RiFXLEeTrOdMxKhjd9JmUMYxV8ZdtIcwphCZ+eAPsmAJtK+2OdY+Yj1WQML7R+QNPRnnhowcavXH//s+MwEu77K3VC24BXh/r9k+1e0AquiCfmlMhcjgbZDQRISUcOb3O+8DQ66wBZQM4lAMLqKZOHZ6uB/t1WbeJT9rZySKyLHtkCHF585yNG8J0D+PanzV/KDdzP9etfXBz8/gNyGDCUzUn8Z9DhA8qPToYIzi5KvBtbmgdQpdX3mTFMMwhUWyWHj+RVO9qGWxmPvziocxkPkSlLWrTeHXlaZQChM5lyNTjYKZGYZA353gW/klNRKVjdLBESyUx8qYWxR0tmif+LFMph+jW9xnzldJh5GTe8UD44UczgXYZLc1ZEwkLePimvYtbf331ipeisJOkp7lYr9o/BG/yfTulZSyoYBbmvT2kXPbtydx7QZ9rdtGff+V24kcYKLdmMlVHWNcttcrO/Px5dHvZL5cZ7tqcRlLVbM7IvgjcIOODu4iaOpZNV0kfUBXe3YjaEgwLHzaHqkyTulaBwttO5ob124Ua2+GKibodV2vAFLliwU15nF4zp4kMM8kojO3Uid/0bMIhMNnJOgCGfLKSAvQSCJaUBoFpMXhcV+9XzG4AmJ/aRbpBU6eA5BMfSvE88CDebZiZIKVLmcLZP1HWdtPps4AAA==',
    code: cssGrad(
      'rose-dawn',
      'radial-gradient(60% 60% at 80% 20%, #f4566e, transparent), radial-gradient(60% 60% at 20% 80%, #fb7185, transparent), #fdf3c4'
    ),
  },
  {
    id: 'orchid',
    title: 'Orchid Haze',
    category: 'Gradient',
    description: 'Magenta and pink fading into peach, for covers and cards that should feel bright.',
    image:
      'data:image/webp;base64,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',
    code: cssGrad(
      'orchid-haze',
      'radial-gradient(60% 60% at 30% 70%, #e879f9, transparent), radial-gradient(60% 60% at 80% 20%, #f9a8d4, transparent), #fdeee6'
    ),
  },
  {
    id: 'periwinkle',
    title: 'Periwinkle',
    category: 'Gradient',
    description: 'Blue and violet with a ribbon of pink, for AI moments and calm heroes.',
    image:
      'data:image/webp;base64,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',
    code: cssGrad(
      'periwinkle',
      'radial-gradient(60% 60% at 30% 70%, #6b7cf6, transparent), radial-gradient(60% 60% at 70% 30%, #f5b8f0, transparent), #eef0ff'
    ),
  },
  {
    id: 'citrus',
    title: 'Citrus Grove',
    category: 'Gradient',
    description: 'Sunny yellow with a streak of mint, for dashboards and success screens.',
    image:
      'data:image/webp;base64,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',
    code: cssGrad(
      'citrus-grove',
      'radial-gradient(60% 60% at 70% 70%, #fcd34d, transparent), radial-gradient(60% 60% at 40% 30%, #a7f3d0, transparent), #fefce8'
    ),
  },
];

function GalleryCard4Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const onDownload = () => new Promise<void>((res) => setTimeout(res, 1400));
  return (
    <div className="mx-auto w-full max-w-[790px] px-4 py-10">
      <Gallery4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        items={GALLERY_GRADIENTS.slice(0, 2)}
        label="Gradients"
        onDownload={onDownload}
        variant={variant}
      />
    </div>
  );
}

/* ========================================================================== */
/* Shared Brand Icons + integration-dropdown                                  */
/* ========================================================================== */

const BRAND_SVG_PROPS = {
  viewBox: '0 0 24 24',
  'aria-hidden': true as const,
  className: 'size-5',
};

function IntercomIcon() {
  return (
    <svg {...BRAND_SVG_PROPS}>
      <path
        fill="#1F8DED"
        d="M21 0H3C1.343 0 0 1.343 0 3v18c0 1.658 1.343 3 3 3h18c1.658 0 3-1.342 3-3V3c0-1.657-1.342-3-3-3zm-5.801 4.399c0-.44.36-.8.802-.8.44 0 .8.36.8.8v10.688c0 .442-.36.801-.8.801-.443 0-.802-.359-.802-.801V4.399zM11.2 3.994c0-.44.357-.799.8-.799s.8.359.8.799v11.602c0 .44-.357.8-.8.8s-.8-.36-.8-.8V3.994zm-4 .405c0-.44.359-.8.799-.8.443 0 .802.36.802.8v10.688c0 .442-.36.801-.802.801-.44 0-.799-.359-.799-.801V4.399zM3.199 6c0-.442.36-.8.802-.8.44 0 .799.358.799.8v7.195c0 .441-.359.8-.799.8-.443 0-.802-.36-.802-.8V6zM20.52 18.202c-.123.105-3.086 2.593-8.52 2.593-5.433 0-8.397-2.486-8.521-2.593-.335-.288-.375-.792-.086-1.128.285-.334.79-.375 1.125-.09.047.041 2.693 2.211 7.481 2.211 4.848 0 7.456-2.186 7.479-2.207.334-.289.839-.25 1.128.086.289.336.25.84-.086 1.128zm.281-5.007c0 .441-.36.8-.801.8-.441 0-.801-.36-.801-.8V6c0-.442.361-.8.801-.8.441 0 .801.357.801.8v7.195z"
      />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg {...BRAND_SVG_PROPS}>
      <path
        fill="#FF4500"
        d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z"
      />
    </svg>
  );
}

function SlackIcon() {
  return (
    <svg {...BRAND_SVG_PROPS}>
      <path
        fill="#E01E5A"
        d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z"
      />
      <path
        fill="#36C5F0"
        d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z"
      />
      <path
        fill="#2EB67D"
        d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z"
      />
      <path
        fill="#ECB22E"
        d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"
      />
    </svg>
  );
}

function ZendeskIcon() {
  return (
    <svg {...BRAND_SVG_PROPS}>
      <path
        fill="currentColor"
        d="M12.914 2.904V16.29L24 2.905H12.914zM0 2.906C0 5.966 2.483 8.45 5.543 8.45s5.542-2.484 5.543-5.544H0zm11.086 4.807L0 21.096h11.086V7.713zm7.37 7.84c-3.063 0-5.542 2.48-5.542 5.543H24c0-3.06-2.48-5.543-5.543-5.543z"
      />
    </svg>
  );
}

const iddRowClass = cn(
  'flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm leading-5 text-foreground no-underline outline-none transition-colors duration-(--dur-fast)',
  'hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--focus)] data-sim:bg-muted [&>svg]:size-4 [&>svg]:shrink-0'
);
const iddGroupTitleClass = 'm-0 px-2.5 py-2 text-xs leading-4 text-muted-foreground';

function IntegrationDropdown({
  name,
  icon,
  siteUrl,
  instructionsUrl,
  connected = true,
  checkStatus,
  reconnect,
  onConnect,
  onViewReport,
  defaultPaused = false,
  paused,
  onPausedChange,
  onDelete,
  defaultOpen = false,
  open,
  onOpenChange,
  inline = false,
  align = 'end',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
  triggerClassName,
}: {
  name: string;
  icon?: React.ReactNode;
  siteUrl?: string;
  instructionsUrl?: string;
  connected?: boolean;
  checkStatus?: () => Promise<boolean>;
  reconnect?: () => Promise<void>;
  onConnect?: () => void;
  onViewReport?: () => void;
  defaultPaused?: boolean;
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onDelete?: () => void;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  align?: 'start' | 'end';
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
  triggerClassName?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();
  const [openState, setOpenState] = useState(defaultOpen);
  const isOpen = inline || (open ?? openState);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean, refocus = true) => {
    if (inline) return;
    if (open === undefined) setOpenState(next);
    onOpenChange?.(next);
    if (next) {
      requestAnimationFrame(() =>
        (menuRef.current?.querySelector('[role^=menuitem]') as HTMLElement | null)?.focus({
          preventScroll: true,
        })
      );
    } else if (refocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (!isOpen || inline) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false, false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  });

  const [live, setLive] = useState('');
  const [checkState, setCheckState] = useState<'idle' | 'checking' | 'ok' | 'issue'>('idle');
  const [reconnState, setReconnState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [pausedState, setPausedState] = useState(defaultPaused);
  const isPaused = paused ?? pausedState;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const timersRef = useRef<number[]>([]);
  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  const delay = (ms: number) =>
    new Promise<void>((res) =>
      window.setTimeout(res, prefersReducedMotion() ? Math.min(ms, 300) : ms)
    );

  const runCheck = async (silent = false) => {
    if (checkState === 'checking') return;
    setCheckState('checking');
    if (!silent) setLive(`Checking ${name}.`);
    const ok =
      checkStatus && !silent
        ? await checkStatus().catch(() => false)
        : (await delay(1200), true);
    setCheckState(ok ? 'ok' : 'issue');
    if (!silent) {
      setLive(ok ? `${name} is working.` : `${name} has an issue. Try Reconnect.`);
    }
  };

  const runReconnect = async () => {
    if (reconnState === 'busy') return;
    setReconnState('busy');
    setLive(`Reconnecting ${name}.`);
    try {
      await (reconnect ? reconnect() : delay(1200));
      setReconnState('done');
      setCheckState('idle');
      setLive(`${name} reconnected.`);
      timersRef.current.push(window.setTimeout(() => setReconnState('idle'), 2400));
    } catch {
      setReconnState('idle');
      setLive(`${name} couldn't reconnect.`);
    }
  };

  const togglePause = (silent = false) => {
    const next = !isPaused;
    if (paused === undefined) setPausedState(next);
    if (!silent) {
      onPausedChange?.(next);
      setLive(next ? `${name} paused.` : `${name} resumed.`);
    }
  };

  const deleteTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(deleteTimer.current), []);

  const [demoOn, setDemoOn] = useState(autoplay);
  const [demoTick, setDemoTick] = useState(0);
  const [sim, setSim] = useState<string | null>(null);
  const demoActionsRef = useRef({ runCheck, togglePause });
  useEffect(() => {
    demoActionsRef.current = { runCheck, togglePause };
  });

  useEffect(() => {
    if (!demoOn) return;
    const ids: number[] = [];
    const at = (ms: number, fn: () => void) => ids.push(window.setTimeout(fn, ms));
    at(700, () => setSim('check'));
    at(1300, () => void demoActionsRef.current.runCheck(true));
    at(3400, () => setSim('reconnect'));
    at(4100, () => setSim('instructions'));
    at(4800, () => setSim('site'));
    at(5500, () => setSim('pause'));
    at(6100, () => demoActionsRef.current.togglePause(true));
    at(8200, () => demoActionsRef.current.togglePause(true));
    at(8900, () => {
      setSim(null);
      setCheckState('idle');
    });
    at(10200, () => setDemoTick((n) => n + 1));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demoOn, demoTick]);

  const stopDemo = () => {
    if (demoOn) {
      setDemoOn(false);
      setSim(null);
    }
  };
  const playDemo = () => {
    setCheckState('idle');
    setPausedState(defaultPaused);
    setDemoOn(true);
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: playDemo,
    pause: stopDemo,
    replay: playDemo,
    reset: () => {
      setDemoOn(false);
      setSim(null);
      setCheckState('idle');
      setPausedState(defaultPaused);
    },
  });

  const trailingSlot = (node: React.ReactNode) => (
    <span className="ml-auto flex shrink-0 items-center text-muted-foreground [&_svg]:size-4">
      {node}
    </span>
  );

  const statusBadge =
    checkState === 'checking' ? (
      <LoaderCircle {...ICON_1PX} aria-hidden="true" className="rui-idd-spin" />
    ) : checkState === 'ok' || checkState === 'issue' ? (
      <span className="inline-flex items-center gap-1.5 text-xs leading-4 text-muted-foreground transition-opacity duration-(--dur-base) starting:opacity-0">
        <span
          aria-hidden="true"
          className={cn(
            'size-1.5 rounded-full',
            checkState === 'ok' ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
          )}
        />
        {checkState === 'ok' ? 'Healthy' : 'Issue'}
      </span>
    ) : null;

  const renderLinkItem = (key: string, href: string, itemIcon: React.ReactNode, label: string) => (
    <a
      key={key}
      role="menuitem"
      href={href}
      target="_blank"
      rel="noreferrer"
      data-sim={sim === key ? '' : undefined}
      onClick={() => {
        stopDemo();
        setOpen(false, false);
      }}
      className={iddRowClass}
    >
      {itemIcon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailingSlot(<ArrowUpRight {...ICON_1PX} aria-hidden="true" />)}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );

  const hostLabel = (url: string) => {
    try {
      return new URL(url).host.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  const primaryGroup = (
    <>
      <p className={iddGroupTitleClass} aria-hidden="true">
        Integration Options
      </p>
      <div role="group" aria-label="Integration Options" className="flex flex-col gap-0.5">
        {connected ? (
          <>
            <button
              type="button"
              role="menuitem"
              data-sim={sim === 'check' ? '' : undefined}
              onClick={() => {
                stopDemo();
                void runCheck();
              }}
              className={iddRowClass}
            >
              <MonitorDot {...ICON_1PX} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">Check Status</span>
              {trailingSlot(statusBadge)}
            </button>
            <button
              type="button"
              role="menuitem"
              aria-disabled={reconnState === 'busy' || undefined}
              data-sim={sim === 'reconnect' ? '' : undefined}
              onClick={() => {
                stopDemo();
                void runReconnect();
              }}
              className={iddRowClass}
            >
              <RefreshCcw
                {...ICON_1PX}
                aria-hidden="true"
                className={cn(reconnState === 'busy' && 'rui-idd-spin')}
              />
              <span className="min-w-0 flex-1 truncate">
                {reconnState === 'busy' ? 'Reconnecting…' : 'Reconnect'}
              </span>
              {reconnState === 'done' &&
                trailingSlot(
                  <Check {...ICON_1PX} aria-hidden="true" className="text-[var(--success)]" />
                )}
            </button>
          </>
        ) : (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              stopDemo();
              setOpen(false, false);
              onConnect?.();
            }}
            className={iddRowClass}
          >
            <Plug {...ICON_1PX} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">Connect {name}</span>
          </button>
        )}
        {instructionsUrl &&
          renderLinkItem(
            'instructions',
            instructionsUrl,
            <MapIcon {...ICON_1PX} aria-hidden="true" />,
            'View Instructions'
          )}
        {siteUrl &&
          renderLinkItem(
            'site',
            siteUrl,
            <span
              aria-hidden="true"
              className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4"
            >
              {icon}
            </span>,
            `Go to ${hostLabel(siteUrl)}`
          )}
      </div>
    </>
  );

  const secondaryGroup = connected && (
    <>
      <p className={iddGroupTitleClass} aria-hidden="true">
        Other Options
      </p>
      <div role="group" aria-label="Other Options" className="flex flex-col gap-0.5">
        {onViewReport && (
          <button
            type="button"
            role="menuitem"
            data-sim={sim === 'report' ? '' : undefined}
            onClick={() => {
              stopDemo();
              setOpen(false, false);
              onViewReport();
            }}
            className={iddRowClass}
          >
            <Eye {...ICON_1PX} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">View Status Report</span>
          </button>
        )}
        <button
          type="button"
          role="menuitem"
          data-sim={sim === 'pause' ? '' : undefined}
          onClick={() => {
            stopDemo();
            togglePause();
          }}
          className={iddRowClass}
        >
          {isPaused ? (
            <CirclePlay {...ICON_1PX} aria-hidden="true" />
          ) : (
            <CirclePause {...ICON_1PX} aria-hidden="true" />
          )}
          <span
            key={String(isPaused)}
            className="min-w-0 flex-1 truncate transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
          >
            {isPaused ? 'Resume Integration' : 'Pause Integration'}
          </span>
        </button>
        {onDelete && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              stopDemo();
              if (!confirmDelete) {
                setConfirmDelete(true);
                setLive(`Press again to delete ${name}.`);
                window.clearTimeout(deleteTimer.current);
                deleteTimer.current = window.setTimeout(() => setConfirmDelete(false), 3500);
                return;
              }
              window.clearTimeout(deleteTimer.current);
              setConfirmDelete(false);
              onDelete();
              setLive(`${name} deleted.`);
              setOpen(false);
            }}
            className={cn(
              iddRowClass,
              'text-destructive [&>svg]:text-destructive',
              confirmDelete &&
                'bg-destructive-subtle hover:bg-destructive-subtle focus-visible:bg-destructive-subtle'
            )}
          >
            <Trash {...ICON_1PX} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">
              {confirmDelete ? 'Press again to delete' : 'Delete Integration'}
            </span>
          </button>
        )}
      </div>
    </>
  );

  const menuEl = isOpen && (
    <div
      ref={menuRef}
      id={`${uid}-menu`}
      role="menu"
      aria-label={`${name} options`}
      data-style={resolved}
      onKeyDown={(e) => {
        const items = [...(menuRef.current?.querySelectorAll('[role^=menuitem]') ?? [])] as HTMLElement[];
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
        } else if (e.key === 'Escape' && !inline) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        } else if (e.key === 'Tab' && !inline) {
          setOpen(false, false);
        }
      }}
      onPointerDown={stopDemo}
      className={cn(
        'flex w-[248px] max-w-[calc(100vw-32px)] flex-col p-1 text-left',
        'shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar'
          : 'gap-0.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-popover',
        !inline &&
          'absolute top-full z-40 mt-1.5 transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none',
        !inline && (align === 'end' ? 'right-0' : 'left-0'),
        inline && className
      )}
    >
      {primaryGroup}
      {secondaryGroup && !isModern && (
        <hr
          aria-hidden="true"
          className="mx-[-4px] my-0.5 h-0 border-0 border-t-[0.5px] border-border"
        />
      )}
      {secondaryGroup}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      className={cn('rui-integration-dropdown relative inline-flex', !inline && className)}
      {...tip.handlers}
    >
      <style>{`
        @keyframes rui-idd-rotate { to { transform: rotate(360deg); } }
        .rui-idd-spin { animation: rui-idd-rotate .9s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-idd-spin { animation: none; } }
        .rui-integration-dropdown [data-style="modern"] [role="group"] { background: var(--background); border: .5px solid var(--border); border-radius: calc(var(--radius) + 2px * var(--radius-grow)); padding: 4px; box-shadow: 0 1px 2px 0 rgb(0 0 0 / .05); }
      `}</style>
      {!inline && (
        <button
          ref={triggerRef}
          type="button"
          aria-label={`More for ${name}`}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${uid}-menu` : undefined}
          data-tip="More"
          onClick={() => setOpen(!isOpen)}
          className={cn(
            'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted [&_svg]:size-4',
            FOCUS_RING,
            triggerClassName
          )}
        >
          <EllipsisVertical {...ICON_1PX} aria-hidden="true" />
        </button>
      )}
      {menuEl}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

function IntegrationDropdownDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center px-4 py-12">
      <IntegrationDropdown autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        name="Intercom"
        icon={<IntercomIcon />}
        siteUrl="https://www.intercom.com"
        instructionsUrl="#setup-intercom"
        onViewReport={() => {}}
        onDelete={() => {}}
        inline
        variant={variant}
      />
    </div>
  );
}

/* ========================================================================== */
/* 2. integration-cards-1 & 3. integration-cards-2                            */
/* ========================================================================== */

interface IntegrationItem {
  id: string;
  name: string;
  site: string;
  href: string;
  description: string;
  tags?: string[];
  icon: React.ReactNode;
  connected?: boolean;
}

const icBtnClass = cn(
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control border-[0.5px] border-border bg-background text-sm leading-5 whitespace-nowrap text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-4',
  FOCUS_RING
);

function IntegrationStatusButton({
  item,
  status,
  paused,
  onConnect,
  onSettings,
  stopDemo,
  spinClass,
  btnRef,
}: {
  item: IntegrationItem;
  status: 'idle' | 'connecting' | 'connected';
  paused: boolean;
  onConnect: () => void;
  onSettings?: () => void;
  stopDemo: () => void;
  spinClass: string;
  btnRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';
  const toneClass = paused
    ? 'text-muted-foreground [&_svg]:text-muted-foreground'
    : 'text-[var(--success)] [&_svg]:text-[var(--success)]';
  const statusIcon = paused ? (
    <CirclePause {...ICON_1PX} aria-hidden="true" />
  ) : (
    <Check {...ICON_1PX} aria-hidden="true" />
  );
  const statusLabel = paused ? 'Paused' : 'Connected';

  if (isConnected) {
    return onSettings ? (
      <button
        ref={btnRef}
        type="button"
        aria-label={`${statusLabel}, ${item.name} settings`}
        onClick={() => {
          stopDemo();
          onSettings();
        }}
        className={cn(icBtnClass, 'pr-2.5 pl-2', toneClass)}
      >
        {statusIcon}
        {statusLabel}
      </button>
    ) : (
      <span className={cn(icBtnClass, 'cursor-default pr-2.5 pl-2 hover:bg-background', toneClass)}>
        {statusIcon}
        {statusLabel}
      </span>
    );
  }

  return (
    <button
      ref={btnRef}
      type="button"
      aria-label={isConnecting ? `Connecting ${item.name}` : `Connect ${item.name}`}
      aria-disabled={isConnecting || undefined}
      onClick={() => {
        stopDemo();
        if (!isConnecting) onConnect();
      }}
      className={cn(
        icBtnClass,
        'px-2.5 aria-disabled:cursor-default',
        isConnecting && 'pl-2'
      )}
    >
      {isConnecting && <LoaderCircle {...ICON_1PX} aria-hidden="true" className={spinClass} />}
      {isConnecting ? 'Connecting…' : 'Connect'}
    </button>
  );
}

function IntegrationCard1Row({
  item,
  status,
  paused,
  menuOpen,
  onMenuOpenChange,
  onConnect,
  onDisconnect,
  onPausedChange,
  onSettings,
  onViewReport,
  stopDemo,
}: {
  item: IntegrationItem;
  status: 'idle' | 'connecting' | 'connected';
  paused: boolean;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onPausedChange: (paused: boolean) => void;
  onSettings?: () => void;
  onViewReport?: () => void;
  stopDemo: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const isConnected = status === 'connected';
  return (
    <li
      className={cn(
        'relative flex flex-wrap items-start gap-x-4 gap-y-3 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background p-3 shadow-xs',
        menuOpen && 'z-10'
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs"
      >
        {item.icon}
      </span>
      <div className="flex min-w-[11rem] flex-1 flex-col gap-3 py-0.5">
        <div className="flex flex-col gap-1 px-1">
          <p className="m-0 text-sm leading-5 font-medium text-foreground">{item.name}</p>
          <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
            {item.description}
          </p>
        </div>
        {!!item.tags?.length && (
          <ul aria-label="Tags" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex h-[17px] items-center rounded-[calc(var(--radius)-6px*var(--radius-grow))] border-[0.5px] border-border bg-background px-2 text-[10px] leading-[11px] font-medium text-muted-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2" onPointerDown={stopDemo}>
        <span
          key={`${status}-${paused}`}
          className="inline-flex min-w-[115px] justify-end transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
        >
          <IntegrationStatusButton
            item={item}
            status={status}
            paused={paused}
            onConnect={onConnect}
            onSettings={onSettings}
            stopDemo={stopDemo}
            spinClass="rui-ic1-spin"
            btnRef={btnRef}
          />
        </span>
        <IntegrationDropdown
          name={item.name}
          icon={item.icon}
          siteUrl={item.site}
          instructionsUrl={item.href}
          connected={isConnected}
          open={menuOpen}
          onOpenChange={(next) => {
            stopDemo();
            onMenuOpenChange(next);
          }}
          onConnect={() => {
            onConnect();
            requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
          }}
          paused={paused}
          onPausedChange={onPausedChange}
          onViewReport={onViewReport}
          onDelete={() => {
            onDisconnect();
            requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
          }}
        />
      </div>
    </li>
  );
}

function IntegrationCards1({
  integrations,
  onConnect,
  onDisconnect,
  onSettings,
  onPausedChange,
  onViewReport,
  label = 'Integrations',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  integrations: IntegrationItem[];
  onConnect?: (id: string) => Promise<void> | void;
  onDisconnect?: (id: string) => void;
  onSettings?: (id: string) => void;
  onPausedChange?: (id: string, paused: boolean) => void;
  onViewReport?: (id: string) => void;
  label?: string;
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTip(rootRef);

  const initialStatuses = () =>
    Object.fromEntries(integrations.map((it) => [it.id, it.connected ? 'connected' : 'idle'])) as Record<
      string,
      'idle' | 'connecting' | 'connected'
    >;

  const [statuses, setStatuses] = useState(initialStatuses);
  const [live, setLive] = useState('');
  const setOne = (id: string, st: 'idle' | 'connecting' | 'connected') =>
    setStatuses((prev) => ({ ...prev, [id]: st }));
  const nameOf = (id: string) => integrations.find((it) => it.id === id)?.name ?? id;

  const handleConnect = async (id: string, silent = false) => {
    setOne(id, 'connecting');
    if (!silent) setLive(`Connecting ${nameOf(id)}.`);
    try {
      if (onConnect && !silent) {
        await onConnect(id);
      } else {
        await new Promise((res) => window.setTimeout(res, 1400));
      }
      setOne(id, 'connected');
      if (!silent) setLive(`${nameOf(id)} connected.`);
    } catch {
      setOne(id, 'idle');
      if (!silent) setLive(`${nameOf(id)} couldn't connect. Try again.`);
    }
  };

  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleDisconnect = (id: string, silent = false) => {
    setOne(id, 'idle');
    setPausedMap((prev) => ({ ...prev, [id]: false }));
    if (!silent) {
      onDisconnect?.(id);
      setLive(`${nameOf(id)} disconnected.`);
    }
  };

  const demoTarget = integrations.find((it) => !it.connected)?.id ?? integrations[0]?.id ?? '';
  const [demoOn, setDemoOn] = useState(autoplay);
  const [demoTick, setDemoTick] = useState(0);
  const demoActionsRef = useRef({ connect: handleConnect, disconnect: handleDisconnect });
  useEffect(() => {
    demoActionsRef.current = { connect: handleConnect, disconnect: handleDisconnect };
  });

  useEffect(() => {
    if (!demoOn) return;
    const ids = [
      window.setTimeout(() => void demoActionsRef.current.connect(demoTarget, true), 1200),
      window.setTimeout(() => setOpenMenuId(demoTarget), 4400),
      window.setTimeout(() => setOpenMenuId(null), 7200),
      window.setTimeout(() => demoActionsRef.current.disconnect(demoTarget, true), 7800),
      window.setTimeout(() => setDemoTick((n) => n + 1), 9600),
    ];
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demoOn, demoTick, demoTarget]);

  const stopDemo = () => {
    if (demoOn) {
      setDemoOn(false);
      setOpenMenuId(null);
    }
  };
  const playDemo = () => {
    setStatuses(initialStatuses());
    setPausedMap({});
    setDemoOn(true);
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: playDemo,
    pause: stopDemo,
    replay: playDemo,
    reset: () => {
      setDemoOn(false);
      setOpenMenuId(null);
      setPausedMap({});
      setStatuses(initialStatuses());
    },
  });

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-integration-cards-1 relative w-full max-w-[540px] text-left',
        isModern &&
          'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      <style>{`
        @keyframes rui-ic1-rotate { to { transform: rotate(360deg); } }
        .rui-ic1-spin { animation: rui-ic1-rotate .9s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-ic1-spin { animation: none; } }
      `}</style>
      <ul
        aria-label={label}
        className={cn('m-0 flex list-none flex-col p-0', isModern ? 'gap-1' : 'gap-3')}
      >
        {integrations.map((item) => (
          <IntegrationCard1Row
            key={item.id}
            item={item}
            status={statuses[item.id] ?? 'idle'}
            paused={!!pausedMap[item.id]}
            menuOpen={openMenuId === item.id}
            onMenuOpenChange={(open) => setOpenMenuId(open ? item.id : null)}
            onConnect={() => void handleConnect(item.id)}
            onDisconnect={() => handleDisconnect(item.id)}
            onPausedChange={(next) => {
              setPausedMap((prev) => ({ ...prev, [item.id]: next }));
              onPausedChange?.(item.id, next);
            }}
            onSettings={onSettings ? () => onSettings(item.id) : undefined}
            onViewReport={onViewReport ? () => onViewReport(item.id) : undefined}
            stopDemo={stopDemo}
          />
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

const INTEGRATIONS_1: IntegrationItem[] = [
  {
    id: 'zendesk',
    name: 'Zendesk',
    site: 'https://www.zendesk.com',
    href: '#setup-zendesk',
    description: 'Sync tickets to customer profiles and let agents reply with AI drafts.',
    tags: ['Booking'],
    icon: <ZendeskIcon />,
    connected: true,
  },
  {
    id: 'slack',
    name: 'Slack',
    site: 'https://slack.com',
    href: '#setup-slack',
    description: 'Get deal alerts in channels and ask your agent from any thread.',
    tags: ['Messaging', 'Agent'],
    icon: <SlackIcon />,
    connected: true,
  },
  {
    id: 'intercom',
    name: 'Intercom',
    site: 'https://www.intercom.com',
    href: '#setup-intercom',
    description: "Bring conversations into each contact's timeline, with summaries.",
    tags: ['Messaging', 'Booking', 'Support'],
    icon: <IntercomIcon />,
  },
  {
    id: 'reddit',
    name: 'Reddit',
    site: 'https://www.reddit.com',
    href: '#setup-reddit',
    description: 'Track mentions of your brand and route leads to your team.',
    tags: ['Social Media', 'Advertising'],
    icon: <RedditIcon />,
  },
];

function IntegrationCards1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[520px] w-full items-center justify-center px-4 py-12">
      <IntegrationCards1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} integrations={INTEGRATIONS_1} variant={variant} />
    </div>
  );
}

function IntegrationCard2Row({
  item,
  status,
  paused,
  menuOpen,
  onMenuOpenChange,
  onConnect,
  onDisconnect,
  onPausedChange,
  onSettings,
  onViewReport,
  stopDemo,
}: {
  item: IntegrationItem;
  status: 'idle' | 'connecting' | 'connected';
  paused: boolean;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onPausedChange: (paused: boolean) => void;
  onSettings?: () => void;
  onViewReport?: () => void;
  stopDemo: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const isConnected = status === 'connected';
  return (
    <li
      className={cn(
        'relative flex flex-col gap-4 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background p-3 shadow-xs',
        menuOpen && 'z-10'
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs [&_svg]:size-4"
        >
          {item.icon}
        </span>
        <div className="flex shrink-0 items-center gap-2" onPointerDown={stopDemo}>
          <span
            key={`${status}-${paused}`}
            className="inline-flex justify-end transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
          >
            <IntegrationStatusButton
              item={item}
              status={status}
              paused={paused}
              onConnect={onConnect}
              onSettings={onSettings}
              stopDemo={stopDemo}
              spinClass="rui-ic2-spin"
              btnRef={btnRef}
            />
          </span>
          <IntegrationDropdown
            name={item.name}
            icon={item.icon}
            siteUrl={item.site}
            instructionsUrl={item.href}
            connected={isConnected}
            open={menuOpen}
            onOpenChange={(next) => {
              stopDemo();
              onMenuOpenChange(next);
            }}
            onConnect={() => {
              onConnect();
              requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
            }}
            paused={paused}
            onPausedChange={onPausedChange}
            onViewReport={onViewReport}
            onDelete={() => {
              onDisconnect();
              requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true }));
            }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1 px-0.5">
        <p className="m-0 text-sm leading-5 font-medium text-foreground">{item.name}</p>
        <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
          {item.description}
        </p>
        {!!item.tags?.length && (
          <ul aria-label="Tags" className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex h-[17px] items-center rounded-[calc(var(--radius)-6px*var(--radius-grow))] border-[0.5px] border-border bg-background px-2 text-[10px] leading-[11px] font-medium text-muted-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

function IntegrationCards2({
  integrations,
  onConnect,
  onDisconnect,
  onSettings,
  onPausedChange,
  onViewReport,
  label = 'Integrations',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  integrations: IntegrationItem[];
  onConnect?: (id: string) => Promise<void> | void;
  onDisconnect?: (id: string) => void;
  onSettings?: (id: string) => void;
  onPausedChange?: (id: string, paused: boolean) => void;
  onViewReport?: (id: string) => void;
  label?: string;
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTip(rootRef);

  const initialStatuses = () =>
    Object.fromEntries(integrations.map((it) => [it.id, it.connected ? 'connected' : 'idle'])) as Record<
      string,
      'idle' | 'connecting' | 'connected'
    >;

  const [statuses, setStatuses] = useState(initialStatuses);
  const [live, setLive] = useState('');
  const setOne = (id: string, st: 'idle' | 'connecting' | 'connected') =>
    setStatuses((prev) => ({ ...prev, [id]: st }));
  const nameOf = (id: string) => integrations.find((it) => it.id === id)?.name ?? id;

  const handleConnect = async (id: string, silent = false) => {
    setOne(id, 'connecting');
    if (!silent) setLive(`Connecting ${nameOf(id)}.`);
    try {
      if (onConnect && !silent) {
        await onConnect(id);
      } else {
        await new Promise((res) => window.setTimeout(res, 1400));
      }
      setOne(id, 'connected');
      if (!silent) setLive(`${nameOf(id)} connected.`);
    } catch {
      setOne(id, 'idle');
      if (!silent) setLive(`${nameOf(id)} couldn't connect. Try again.`);
    }
  };

  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleDisconnect = (id: string, silent = false) => {
    setOne(id, 'idle');
    setPausedMap((prev) => ({ ...prev, [id]: false }));
    if (!silent) {
      onDisconnect?.(id);
      setLive(`${nameOf(id)} disconnected.`);
    }
  };

  const demoTarget = integrations.find((it) => !it.connected)?.id ?? integrations[0]?.id ?? '';
  const [demoOn, setDemoOn] = useState(autoplay);
  const [demoTick, setDemoTick] = useState(0);
  const demoActionsRef = useRef({ connect: handleConnect, disconnect: handleDisconnect });
  useEffect(() => {
    demoActionsRef.current = { connect: handleConnect, disconnect: handleDisconnect };
  });

  useEffect(() => {
    if (!demoOn) return;
    const ids = [
      window.setTimeout(() => void demoActionsRef.current.connect(demoTarget, true), 1200),
      window.setTimeout(() => setOpenMenuId(demoTarget), 4400),
      window.setTimeout(() => setOpenMenuId(null), 7200),
      window.setTimeout(() => demoActionsRef.current.disconnect(demoTarget, true), 7800),
      window.setTimeout(() => setDemoTick((n) => n + 1), 9600),
    ];
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demoOn, demoTick, demoTarget]);

  const stopDemo = () => {
    if (demoOn) {
      setDemoOn(false);
      setOpenMenuId(null);
    }
  };
  const playDemo = () => {
    setStatuses(initialStatuses());
    setPausedMap({});
    setDemoOn(true);
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: playDemo,
    pause: stopDemo,
    replay: playDemo,
    reset: () => {
      setDemoOn(false);
      setOpenMenuId(null);
      setPausedMap({});
      setStatuses(initialStatuses());
    },
  });

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-integration-cards-2 relative w-full max-w-[400px] text-left',
        isModern &&
          'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      <style>{`
        @keyframes rui-ic2-rotate { to { transform: rotate(360deg); } }
        .rui-ic2-spin { animation: rui-ic2-rotate .9s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-ic2-spin { animation: none; } }
      `}</style>
      <ul
        aria-label={label}
        className={cn('m-0 flex list-none flex-col p-0', isModern ? 'gap-1' : 'gap-3')}
      >
        {integrations.map((item) => (
          <IntegrationCard2Row
            key={item.id}
            item={item}
            status={statuses[item.id] ?? 'idle'}
            paused={!!pausedMap[item.id]}
            menuOpen={openMenuId === item.id}
            onMenuOpenChange={(open) => setOpenMenuId(open ? item.id : null)}
            onConnect={() => void handleConnect(item.id)}
            onDisconnect={() => handleDisconnect(item.id)}
            onPausedChange={(next) => {
              setPausedMap((prev) => ({ ...prev, [item.id]: next }));
              onPausedChange?.(item.id, next);
            }}
            onSettings={onSettings ? () => onSettings(item.id) : undefined}
            onViewReport={onViewReport ? () => onViewReport(item.id) : undefined}
            stopDemo={stopDemo}
          />
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

const INTEGRATIONS_2: IntegrationItem[] = [
  {
    id: 'intercom',
    name: 'Intercom',
    site: 'https://www.intercom.com',
    href: '#setup-intercom',
    description:
      "Bring support conversations into each contact's timeline, with AI summaries.",
    icon: <IntercomIcon />,
    connected: true,
  },
  {
    id: 'reddit',
    name: 'Reddit',
    site: 'https://www.reddit.com',
    href: '#setup-reddit',
    description: 'Track mentions of your brand and route warm leads to your team.',
    icon: <RedditIcon />,
  },
  {
    id: 'slack',
    name: 'Slack',
    site: 'https://slack.com',
    href: '#setup-slack',
    description: 'Get deal alerts in channels and ask your agent from any thread.',
    icon: <SlackIcon />,
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    site: 'https://www.zendesk.com',
    href: '#setup-zendesk',
    description: 'Sync tickets to customer profiles and draft replies with AI.',
    icon: <ZendeskIcon />,
  },
];

function IntegrationCards2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[520px] w-full items-center justify-center px-4 py-12">
      <IntegrationCards2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} integrations={INTEGRATIONS_2} variant={variant} />
    </div>
  );
}

/* ========================================================================== */
/* 5. list-item-card-1                                                        */
/* ========================================================================== */

interface ListItemData {
  id: string;
  title: string;
  label?: string;
  icon?: React.ReactNode;
  description?: string;
  href: string;
  external?: boolean;
}

const licRadius = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';

function ListItemCard({
  item,
  variant,
  lines = 2,
  onSelect,
  simHover,
  className,
}: {
  item: ListItemData;
  variant?: BatchVariant;
  lines?: number;
  onSelect?: (item: ListItemData) => void;
  simHover?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();

  const header = (item.label || item.icon) && (
    <span className="flex items-center gap-2 text-xs leading-4 font-[440] text-muted-foreground">
      {item.icon && (
        <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5">
          {item.icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <ArrowUpRight
        {...ICON_1PX}
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-fast) group-hover/lic:translate-x-px group-hover/lic:-translate-y-px group-has-[a:focus-visible]/lic:translate-x-px group-has-[a:focus-visible]/lic:-translate-y-px group-data-sim/lic:translate-x-px group-data-sim/lic:-translate-y-px motion-reduce:transition-none"
      />
    </span>
  );

  const body = (
    <span className="flex flex-col gap-2.5">
      <a
        href={item.href}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        onClick={() => onSelect?.(item)}
        aria-describedby={item.description ? `${uid}-d` : undefined}
        className="text-sm leading-5 font-[440] text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']"
      >
        {item.title}
        {item.external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
      {item.description && (
        <span
          id={`${uid}-d`}
          data-lic-desc=""
          className="overflow-hidden text-xs leading-5 text-muted-foreground"
          style={{
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: lines,
          }}
        >
          {item.description}
        </span>
      )}
    </span>
  );

  return (
    <div
      ref={rootRef}
      data-focus-ring=""
      data-style={resolved}
      data-sim={simHover ? '' : undefined}
      className={cn(
        'rui-list-item-card group/lic relative flex w-full flex-col text-left no-underline transition-shadow duration-(--dur-base) ease-(--ease-out)',
        'shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        'hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-sim:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('border-[0.5px] border-border bg-background p-3.5', licRadius),
        'has-[a:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
        className
      )}
    >
      {isModern ? (
        <>
          {header && <span className="block px-3.5 pt-2.5 pb-2">{header}</span>}
          <span className={cn('block border-[0.5px] border-border bg-background p-3.5 shadow-xs', licRadius)}>
            {body}
          </span>
        </>
      ) : (
        <span className="flex flex-col gap-3 p-1">
          {header}
          {body}
        </span>
      )}
    </div>
  );
}

function ListItemCards({
  items,
  label,
  variant,
  lines,
  onSelect,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  items: ListItemData[];
  label: string;
  variant?: BatchVariant;
  lines?: number;
  onSelect?: (item: ListItemData) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const resolved = useResolvedStyle(listRef, variant);
  const [hoverIdx, setHoverIdx] = useState(-1);
  const demoFlag = useRef(false);
  const [demoOn, setDemoOn] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const lenRef = useRef(items.length);
  useLayoutEffect(() => {
    lenRef.current = items.length;
  });

  const stopDemo = () => {
    if (demoFlag.current) {
      demoFlag.current = false;
      setDemoOn(false);
      setHoverIdx(-1);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoFlag.current = true;
    setDemoOn(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (active && demoFlag.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1000);
        for (;;) {
          for (let i = 0; i < lenRef.current; i++) {
            setHoverIdx(i);
            await wait(1400);
          }
          setHoverIdx(-1);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      active = false;
      demoFlag.current = false;
      setDemoOn(false);
      setHoverIdx(-1);
    };
  }, [autoplay, demoTick, items.length]);

  const replayDemo = () => {
    stopDemo();
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: stopDemo,
  });

  return (
    <ul
      ref={listRef}
      aria-label={label}
      data-style={resolved}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn(
        'rui-list-item-cards m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4 p-0',
        className
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id} className="flex">
          <ListItemCard
            item={item}
            variant={resolved}
            lines={lines}
            onSelect={onSelect}
            simHover={hoverIdx === idx}
          />
        </li>
      ))}
    </ul>
  );
}

const LIST_ITEMS: ListItemData[] = [
  {
    id: 'suggestion-cards',
    title: 'AI Suggestion Cards',
    label: 'Components',
    icon: <Layers {...ICON_1PX} />,
    description:
      'A stack of AI-drafted suggestions people can accept, dismiss, copy, regenerate and browse. Text streams in as the model writes it, every action has a shortcut.',
    href: '#suggestion-cards',
  },
  {
    id: 'quick-overview',
    title: 'Quick Overview 1',
    label: 'Blocks',
    icon: <LayoutGrid {...ICON_1PX} />,
    description:
      'Revenue, customers and churn at a glance, with a period switch and a chart that eases between ranges.',
    href: '#quick-overview',
  },
  {
    id: 'login-page',
    title: 'Login Page 1',
    label: 'Screens',
    icon: <Monitor {...ICON_1PX} />,
    description: 'Sign in with email or a provider, beside a showcase of live product slides.',
    href: '#login-page',
  },
  {
    id: 'client-globe',
    title: 'CRM Client Globe',
    label: 'Animations',
    icon: <Globe {...ICON_1PX} />,
    description:
      "A turning globe of dots with your customers' cities, and cards that fade in as each comes into view.",
    href: '#client-globe',
  },
];

function ListItemCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-10">
      <ListItemCards autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} items={LIST_ITEMS.slice(0, 3)} label="Featured items" variant={variant} />
    </div>
  );
}

/* ========================================================================== */
/* 6. login-modal-1                                                           */
/* ========================================================================== */

const lmIconProps = { strokeWidth: 1, absoluteStrokeWidth: true, className: 'size-4 shrink-0' };
const lmInputClass =
  'h-9 w-full min-w-0 rounded-md border-[0.5px] border-border bg-background px-3 text-sm leading-5 text-foreground shadow-xs outline-none transition-[border-color,box-shadow] duration-(--dur-fast) placeholder:text-muted-foreground focus-visible:border-(--focus) focus-visible:shadow-[0_0_0_1px_var(--focus)] aria-[invalid=true]:border-destructive';
const lmLinkClass =
  'rounded-xs text-muted-foreground underline underline-offset-[3px] outline-none hover:text-foreground focus-visible:shadow-[0_0_0_2px_var(--focus)]';

function RefinedLogo({ size = 36 }: { size?: number }) {
  const id = `rui-lm-${useId()}`;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 26 26"
      className="block shrink-0 rounded-sm shadow-md"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="24" y1="0" x2="26" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`${id}-pill`} x1="13" y1="8.67" x2="13" y2="17.33" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <rect width="26" height="26" rx="6" fill="#0a0d12" />
      <rect width="26" height="26" rx="6" fill={`url(#${id}-bg)`} />
      <rect x="0.54" y="0.54" width="24.92" height="24.92" rx="5.46" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.08" />
      <rect x="5.35" y="9.68" width="15.3" height="6.64" rx="3.32" fill="none" stroke={`url(#${id}-pill)`} strokeWidth="2.03" />
    </svg>
  );
}

function LoginModal({
  variant,
  appName = 'Refined UI',
  logo,
  title,
  description = "Please enter your work email to get started with our application. If you haven't created an account yet, feel free to explore our demo below.",
  onSubmit,
  forgotPasswordHref = '/forgot-password',
  registerHref = '/register',
  termsHref = '/terms',
  privacyHref = '/privacy',
  open,
  defaultOpen = true,
  onOpenChange,
  inline = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  variant?: BatchVariant;
  appName?: string;
  logo?: React.ReactNode;
  title?: string;
  description?: string;
  onSubmit?: (data: { email: string; password: string }) => Promise<string | void> | string | void;
  forgotPasswordHref?: string;
  registerHref?: string;
  termsHref?: string;
  privacyHref?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const tip = useTip(dialogRef);
  const resolved = useResolvedStyle(dialogRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const ids = {
    title: `${uid}-t`,
    desc: `${uid}-d`,
    email: `${uid}-e`,
    emailErr: `${uid}-ee`,
    pw: `${uid}-p`,
    pwErr: `${uid}-pe`,
  };
  const emailRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const [openState, setOpenState] = useState(defaultOpen);
  const isOpen = open ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [submitState, setSubmitState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [live, setLive] = useState('');
  const [simBtn, setSimBtn] = useState(false);
  const demoFlag = useRef(false);
  const announce = (msg: string) => {
    if (!demoFlag.current) setLive(msg);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    stopDemo();
    if (submitState === 'busy') return;
    const errs: { email?: string; password?: string } = {};
    const trimmed = email.trim();
    if (!trimmed) {
      errs.email = 'Enter your work email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      errs.email = 'Enter an email like name@company.com.';
    }
    if (!password) {
      errs.password = 'Enter your password.';
    }
    setErrors(errs);
    if (errs.email || errs.password) {
      (errs.email ? emailRef : pwRef).current?.focus();
      return;
    }
    setSubmitState('busy');
    announce('Signing in…');
    try {
      const res = await (onSubmit
        ? onSubmit({ email: trimmed, password })
        : new Promise<void>((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) {
        setErrors({ form: res });
        setSubmitState('idle');
        setLive('');
        return;
      }
      setSubmitState('done');
      announce('Signed in.');
    } catch {
      setErrors({ form: 'Something went wrong. Please try again.' });
      setSubmitState('idle');
      setLive('');
    }
  };

  const clearErr = (field: 'email' | 'password') => {
    if (submitState === 'done') setSubmitState('idle');
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const prevActive = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!isOpen || inline) return;
    prevActive.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => emailRef.current?.focus());
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      const prev = prevActive.current;
      requestAnimationFrame(() => prev?.isConnected && prev.focus({ preventScroll: true }));
    };
  }, [isOpen, inline]);

  const closeDialog = () => {
    stopDemo();
    setOpen(false);
    announce('Sign-in closed.');
  };

  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!isOpen || !el) return;
    const reduced = prefersReducedMotion();
    el.animate(
      reduced
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: 'translateY(8px) scale(.97)' },
            { opacity: 1, transform: 'none' },
          ],
      reduced
        ? { duration: DUR.fast, easing: EASE.out }
        : { duration: DUR.spring, easing: EASE.spring }
    );
  }, [isOpen]);

  const [demoOn, setDemoOn] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const stopDemo = () => {
    if (demoFlag.current) {
      demoFlag.current = false;
      setDemoOn(false);
      setSimBtn(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoFlag.current = true;
    setDemoOn(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (active && demoFlag.current ? res() : rej('stop')), ms)
      );
    const typeText = async (text: string, setter: (v: string) => void) => {
      for (let i = 1; i <= text.length; i++) {
        setter(text.slice(0, i));
        await wait(35 + 45 * Math.random());
      }
    };
    (async () => {
      try {
        for (;;) {
          setEmail('');
          setPassword('');
          setSubmitState('idle');
          await wait(1200);
          await typeText('dai@northwind.co', setEmail);
          await wait(500);
          await typeText('correct-horse', setPassword);
          await wait(700);
          setSimBtn(true);
          await wait(350);
          setSimBtn(false);
          setSubmitState('busy');
          await wait(1300);
          setSubmitState('done');
          await wait(2200);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      active = false;
      demoFlag.current = false;
      setDemoOn(false);
      setSimBtn(false);
    };
  }, [autoplay, demoTick]);

  const resetDemo = () => {
    stopDemo();
    setEmail('');
    setPassword('');
    setErrors({});
    setSubmitState('idle');
    setShowPw(false);
    setOpen(true);
  };
  const replayDemo = () => {
    resetDemo();
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  const hydrated = useMemo(() => typeof document !== 'undefined', []);
  const liveNode = (
    <p className="sr-only" aria-live="polite">
      {live}
    </p>
  );

  if (!isOpen) return liveNode;

  const headerNode = (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between">
        {logo ?? <RefinedLogo />}
        <button
          type="button"
          aria-label="Close"
          data-tip="Close"
          onClick={closeDialog}
          className={cn(
            'grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground',
            FOCUS_RING
          )}
        >
          <X {...lmIconProps} />
        </button>
      </div>
      <div className="flex flex-col gap-3.5">
        <h2 id={ids.title} className="m-0 text-base leading-[1.15] font-medium text-foreground">
          {title ?? `Welcome to ${appName}`}
        </h2>
        <p id={ids.desc} className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );

  const formNode = (
    <div className="flex flex-col gap-5">
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={ids.email} className="sr-only">
              Work email
            </label>
            <input
              ref={emailRef}
              id={ids.email}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="Email"
              value={email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? ids.emailErr : undefined}
              onChange={(e) => {
                stopDemo();
                setEmail(e.target.value);
                clearErr('email');
              }}
              className={lmInputClass}
            />
            {errors.email && (
              <p id={ids.emailErr} className="m-0 px-0.5 text-xs leading-4 text-destructive">
                {errors.email}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={ids.pw} className="sr-only">
              Password
            </label>
            <div className="relative">
              <input
                ref={pwRef}
                id={ids.pw}
                name="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? ids.pwErr : undefined}
                onChange={(e) => {
                  stopDemo();
                  setPassword(e.target.value);
                  clearErr('password');
                }}
                className={cn(lmInputClass, 'pr-10')}
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                data-tip={showPw ? 'Hide password' : 'Show password'}
                aria-pressed={showPw}
                onClick={() => {
                  stopDemo();
                  setShowPw((p) => !p);
                }}
                className="absolute top-1/2 right-1.5 grid size-[24px] -translate-y-1/2 cursor-pointer place-items-center rounded-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:shadow-[0_0_0_2px_var(--focus)]"
              >
                {showPw ? <EyeOff {...lmIconProps} /> : <Eye {...lmIconProps} />}
              </button>
            </div>
            {errors.password && (
              <p id={ids.pwErr} className="m-0 px-0.5 text-xs leading-4 text-destructive">
                {errors.password}
              </p>
            )}
          </div>
        </div>
        <button
          type="submit"
          aria-busy={submitState === 'busy'}
          data-sim={simBtn ? '' : undefined}
          className={cn(
            'relative flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-2.5 text-sm leading-5 text-primary-foreground shadow-xs transition-[background-color,scale] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[.99] data-sim:scale-[.98]',
            FOCUS_RING
          )}
        >
          {submitState === 'busy' ? (
            <>
              <LoaderCircle
                {...lmIconProps}
                className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
              />
              Signing in…
            </>
          ) : submitState === 'done' ? (
            <>
              <Check {...lmIconProps} />
              Signed in
            </>
          ) : (
            'Continue'
          )}
        </button>
        {errors.form && (
          <p role="alert" className="m-0 text-center text-xs leading-4 text-destructive">
            {errors.form}
          </p>
        )}
      </form>
      <div className="flex items-center justify-center gap-3 text-xs leading-[18px]">
        <a href={forgotPasswordHref} className={lmLinkClass}>
          Forgot password?
        </a>
        <a href={registerHref} className={lmLinkClass}>
          Register
        </a>
      </div>
    </div>
  );

  const footerNode = (
    <p
      className={cn(
        'm-0 text-center text-xs leading-[18px] text-pretty text-muted-foreground',
        isModern && 'px-4 pb-2'
      )}
    >
      By continuing, you agree to {appName}’s{' '}
      <a href={termsHref} className={lmLinkClass}>
        Terms of Service
      </a>{' '}
      and{' '}
      <a href={privacyHref} className={lmLinkClass}>
        Privacy Policy
      </a>
      .
    </p>
  );

  const dialogNode = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal={!inline || undefined}
      aria-labelledby={ids.title}
      aria-describedby={ids.desc}
      data-style={resolved}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeDialog();
          return;
        }
        if (e.key !== 'Tab' || inline) return;
        const focusables = [
          ...(dialogRef.current?.querySelectorAll(
            'a[href],button:not([disabled]),input:not([disabled])'
          ) ?? []),
        ] as HTMLElement[];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-login-modal relative w-[360px] max-w-full text-left shadow-[0_8px_10px_-6px_rgb(0_0_0/.1),0_20px_25px_-5px_rgb(0_0_0/.1)]',
        isModern
          ? 'flex w-[380px] flex-col gap-2.5 rounded-2xl border border-border bg-sidebar p-1'
          : 'flex flex-col gap-12 rounded-[calc(var(--radius)+6px*var(--radius-grow))] bg-background p-5 dark:ring-[0.5px] dark:ring-border',
        className
      )}
    >
      {isModern ? (
        <>
          <div className="flex flex-col gap-8 rounded-xl border border-border bg-background p-5 shadow-xs">
            {headerNode}
            {formNode}
          </div>
          {footerNode}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-8">
            {headerNode}
            {formNode}
          </div>
          {footerNode}
        </>
      )}
      {tip.node}
    </div>
  );

  const portalNode = (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[rgb(0_0_0/.4)] transition-opacity duration-(--dur-base) starting:opacity-0"
        onClick={closeDialog}
      />
      {dialogNode}
    </div>
  );

  return (
    <>
      {liveNode}
      {inline ? dialogNode : hydrated ? createPortal(portalNode, document.body) : null}
    </>
  );
}

function LoginModal1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid min-h-[620px] w-full place-items-center px-4 py-10">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-9 cursor-pointer rounded-control border-[0.5px] border-border bg-background px-3 text-sm text-foreground shadow-xs hover:bg-muted"
        >
          Sign in
        </button>
      )}
      <LoginModal autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} inline variant={variant} open={open} onOpenChange={setOpen} />
    </div>
  );
}

/* ========================================================================== */
/* 7. marquee-app-dock                                                        */
/* ========================================================================== */

interface DockApp {
  id: string;
  name: string;
  color?: string;
  mark?: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  status?: 'soon';
}

const deg2rad = (d: number) => (d * Math.PI) / 180;

function squirclePath(size: number, radius: number, smooth = 0.6): string {
  const half = size / 2;
  const r = Math.min(Math.max(0, radius), half);
  if (!r) return `M0 0H${size}V${size}H0Z`;
  const s = Math.min(smooth, half / r - 1);
  const p = Math.min((1 + s) * r, half);
  const arcDeg = 90 * (1 - s);
  const chord = Math.sin(deg2rad(arcDeg / 2)) * r * Math.SQRT2;
  const tan = r * Math.tan(deg2rad((90 - arcDeg) / 2 / 2));
  const cornerDeg = 45 * s;
  const dx = tan * Math.cos(deg2rad(cornerDeg));
  const dy = dx * Math.tan(deg2rad(cornerDeg));
  const seg = (p - chord - dx - dy) / 3;
  const seg2 = 2 * seg;
  const [c1, c2, c3] = [+seg2.toFixed(3), +(seg2 + seg).toFixed(3), +(seg2 + seg + dx).toFixed(3)];
  const [hx, hy, hb, hr, hc] = [
    +dx.toFixed(3),
    +dy.toFixed(3),
    +(seg + dx).toFixed(3),
    +r.toFixed(3),
    +chord.toFixed(3),
  ];
  return `M${+(size - p).toFixed(3)} 0c${c1} 0 ${c2} 0 ${c3} ${hy}a${hr} ${hr} 0 0 1 ${hc} ${hc}c${hy} ${hx} ${hy} ${hb} ${hy} ${c3}L${size} ${+(
    size - p
  ).toFixed(3)}c0 ${c1} 0 ${c2} ${-hy} ${c3}a${hr} ${hr} 0 0 1 ${-hc} ${hc}c${-hx} ${hy} ${-hb} ${hy} ${-c3} ${hy}L${+p.toFixed(
    3
  )} ${size}c${-c1} 0 ${-c2} 0 ${-c3} ${-hy}a${hr} ${hr} 0 0 1 ${-hc} ${-hc}c${-hy} ${-hx} ${-hy} ${-hb} ${-hy} ${-c3}L0 ${+p.toFixed(
    3
  )}c0 ${-c1} 0 ${-c2} ${hy} ${-c3}a${hr} ${hr} 0 0 1 ${hc} ${-hc}c${hx} ${-hy} ${hb} ${-hy} ${c3} ${-hy}Z`;
}

const SquircleContext = createContext<string>(squirclePath(48, 12));

function DockAppIcon({ app }: { app: DockApp }) {
  const path = useContext(SquircleContext);
  const gradId = useId();
  const clipStyle = { clipPath: `path("${path}")` };

  if (app.icon) {
    return (
      <span className="block size-[48px] overflow-hidden" style={clipStyle}>
        {app.icon}
      </span>
    );
  }

  return (
    <span
      className="relative grid size-[48px] place-items-center"
      style={{
        ...clipStyle,
        background: `linear-gradient(to bottom, rgb(255 255 255 / 0.3), rgb(255 255 255 / 0)), ${
          app.color ?? 'var(--primary)'
        }`,
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 size-full">
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
        </linearGradient>
        <path d={path} fill="none" stroke={`url(#${gradId})`} strokeWidth="2" />
      </svg>
      <span className="relative drop-shadow-[0_2px_2px_rgb(36_36_36_/_0.1)]">{app.mark}</span>
    </span>
  );
}

function DockTile({ app, active }: { app: DockApp; active: boolean }) {
  return (
    <span
      data-tile=""
      className={cn(
        'block transition-transform duration-(--dur-spring) ease-(--ease-spring)',
        active && 'scale-125'
      )}
      style={{ width: 48, height: 48 }}
    >
      <DockAppIcon app={app} />
    </span>
  );
}

function DockTileItem({
  app,
  copy,
  index,
  active,
  newTab,
  onHover,
  onFocusApp,
}: {
  app: DockApp;
  copy: number;
  index: number;
  active: boolean;
  newTab: boolean;
  onHover: (copy: number, idx: number) => void;
  onFocusApp: (el: HTMLAnchorElement, copy: number, idx: number) => void;
}) {
  const isPrimary = copy === 0;
  const disabled = app.status === 'soon' || !app.href;
  const linkProps = {
    'data-tile-link': '',
    'data-tip': app.name,
    tabIndex: isPrimary ? 0 : -1,
    'aria-label': app.status === 'soon' ? `${app.name}, coming soon` : app.name,
    onPointerEnter: (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'mouse') onHover(copy, index);
    },
    onFocus: (e: React.FocusEvent<HTMLAnchorElement>) =>
      onFocusApp(e.currentTarget, copy, index),
    className: cn(
      'flex justify-center rounded-[calc(var(--radius)+2px*var(--radius-grow))] outline-offset-4',
      disabled ? 'cursor-default' : 'cursor-pointer'
    ),
  };

  return (
    <li
      data-slot={`${copy}-${index}`}
      data-active={active}
      className="flex w-[48px] shrink-0 justify-center transition-[width] duration-(--dur-spring) ease-(--ease-spring) data-[active=true]:w-[60px]"
    >
      {disabled ? (
        <a role="link" aria-disabled="true" {...linkProps}>
          <DockTile active={active} app={app} />
        </a>
      ) : (
        <a
          href={app.href}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noreferrer' : undefined}
          {...linkProps}
        >
          <DockTile active={active} app={app} />
        </a>
      )}
    </li>
  );
}

function MarqueeAppDock({
  apps,
  variant,
  speed = 30,
  direction = 'right',
  newTab = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  label = 'Apps',
  className,
}: {
  apps: DockApp[];
  variant?: BatchVariant;
  speed?: number;
  direction?: 'left' | 'right';
  newTab?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  label?: string;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const listId = useId();
  const [reduced, setReduced] = useState(false);
  const [copies, setCopies] = useState(2);
  const [activeTile, setActiveTile] = useState<{
    copy: number;
    index: number;
    from: 'pointer' | 'focus' | 'demo';
  } | null>(null);
  const [demoOn, setDemoOn] = useState(false);
  const [clipPath, setClipPath] = useState(() => squirclePath(48, 12));

  useEffect(() => {
    const updateClip = () => {
      const el = rootRef.current;
      if (!el) return;
      const cs = getComputedStyle(el);
      const r =
        (parseFloat(cs.getPropertyValue('--radius')) || 0) +
        2 * (parseFloat(cs.getPropertyValue('--radius-grow')) || 0);
      const next = squirclePath(48, r);
      setClipPath((prev) => (prev === next ? prev : next));
    };
    updateClip();
    const id = window.setInterval(updateClip, 500);
    return () => window.clearInterval(id);
  }, []);

  const stateRef = useRef({
    offset: 0,
    rate: 1,
    setW: 0,
    hover: false,
    focus: false,
    touch: false,
    demo: false,
    active: null as typeof activeTile,
  });

  useLayoutEffect(() => {
    stateRef.current.active = activeTile;
    stateRef.current.demo = demoOn;
  });

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    const firstList = track?.firstElementChild as HTMLElement | null;
    if (!track || !viewport || !firstList) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    if (!stateRef.current.active) {
      stateRef.current.setW = firstList.offsetWidth + gap;
    }
    if (reduced) return;
    viewport.style.width = `${stateRef.current.setW - gap}px`;
    const needed = Math.max(2, Math.ceil(viewport.clientWidth / stateRef.current.setW) + 1);
    setCopies((prev) => (prev === needed ? prev : needed));
  }, [reduced]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport.parentElement ?? viewport);
    return () => ro.disconnect();
  }, [measure, apps.length]);

  useEffect(() => {
    const st = stateRef.current;
    let rafId = 0;
    let last = performance.now();
    let visible = true;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });

    function tick(now: number) {
      rafId = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduced && trackRef.current && st.setW) {
        const paused = st.hover || st.focus || st.touch || !!st.active;
        st.rate += ((paused ? 0 : 1) - st.rate) * Math.min(1, 6 * dt);
        if (st.rate < 0.002) st.rate = paused ? 0 : st.rate;
        st.offset =
          (((st.offset + (direction === 'right' ? 1 : -1) * speed * st.rate * dt) % st.setW) +
            st.setW) %
          st.setW;
        trackRef.current.style.transform = `translate3d(${-st.setW + st.offset}px, 0, 0)`;
      }
      const tipEl = tooltipRef.current;
      const rootEl = rootRef.current;
      if (tipEl && rootEl && st.active) {
        const tile = rootEl.querySelector(
          `[data-slot="${st.active.copy}-${st.active.index}"] [data-tile]`
        ) as HTMLElement | null;
        if (tile) {
          const tr = tile.getBoundingClientRect();
          const rr = rootEl.getBoundingClientRect();
          const scale = getScale(rootEl);
          tipEl.style.transform = `translate(${(tr.left + tr.width / 2 - rr.left) / scale}px, ${
            (tr.bottom - rr.top) / scale + 8
          }px) translateX(-50%)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    if (rootRef.current) io.observe(rootRef.current);
    const onVis = () => {
      if (!document.hidden && !rafId && visible) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reduced, speed, direction]);

  const demoTimer = useRef(0);
  const stopDemo = useCallback(() => {
    window.clearTimeout(demoTimer.current);
    setDemoOn(false);
    setActiveTile((prev) => (prev?.from === 'demo' ? null : prev));
  }, []);

  const playDemo = useCallback(() => {
    window.clearTimeout(demoTimer.current);
    setDemoOn(true);
    const step = (pick: boolean) => {
      if (pick) {
        const vp = viewportRef.current;
        if (vp) {
          const targetX =
            vp.getBoundingClientRect().left +
            vp.clientWidth / 2 +
            (Math.random() - 0.5) * vp.clientWidth * 0.5;
          let best: typeof activeTile = null;
          let bestDist = Infinity;
          vp.querySelectorAll('[data-slot]').forEach((el) => {
            const r = el.getBoundingClientRect();
            const d = Math.abs(r.left + r.width / 2 - targetX);
            const [c, i] = (el as HTMLElement).dataset.slot!.split('-').map(Number);
            if (d < bestDist) {
              bestDist = d;
              best = { copy: c, index: i, from: 'demo' };
            }
          });
          setActiveTile(best);
        }
        demoTimer.current = window.setTimeout(() => step(false), 1900);
      } else {
        setActiveTile((prev) => (prev?.from === 'demo' ? null : prev));
        demoTimer.current = window.setTimeout(() => step(true), 2300);
      }
    };
    demoTimer.current = window.setTimeout(() => step(true), 1400);
  }, []);

  useEffect(() => {
    if (autoplay && !reduced) {
      playDemo();
      return () => stopDemo();
    }
  }, [autoplay, reduced, playDemo, stopDemo]);

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: playDemo,
    pause: stopDemo,
    replay: playDemo,
    reset: stopDemo,
  });

  const activeApp = activeTile ? apps[activeTile.index] : null;
  const onHover = (copy: number, index: number) =>
    setActiveTile({ copy, index, from: 'pointer' });
  const onFocusApp = (el: HTMLAnchorElement, copy: number, index: number) => {
    if (demoOn) stopDemo();
    const vp = viewportRef.current;
    if (vp) {
      if (reduced) {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } else {
        const er = el.getBoundingClientRect();
        const vr = vp.getBoundingClientRect();
        const scale = getScale(vp);
        const pad = 44 * scale;
        let delta = 0;
        if (er.left < vr.left + pad) delta = (vr.left + pad - er.left) / scale;
        else if (er.right > vr.right - pad) delta = (vr.right - pad - er.right) / scale;
        if (delta) {
          const st = stateRef.current;
          st.offset = (((st.offset + delta) % st.setW) + st.setW) % st.setW;
          if (trackRef.current) {
            trackRef.current.style.transform = `translate3d(${-st.setW + st.offset}px, 0, 0)`;
          }
        }
      }
    }
    setActiveTile({ copy, index, from: 'focus' });
  };

  const renderCopy = (copy: number) =>
    apps.map((app, index) => (
      <DockTileItem
        key={`${copy}-${index}`}
        app={app}
        copy={copy}
        index={index}
        active={activeTile?.copy === copy && activeTile.index === index}
        newTab={newTab}
        onHover={onHover}
        onFocusApp={onFocusApp}
      />
    ));

  const maskGrad =
    'linear-gradient(to right, transparent, #000 40px, #000 calc(100% - 40px), transparent)';

  const dockShell = (
    <div
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse') return;
        if (demoOn) stopDemo();
        const hit = (e.target as HTMLElement).closest('[data-tile-link]');
        stateRef.current.touch = !!hit || !stateRef.current.touch;
      }}
      className={cn(
        'max-w-full rounded-3xl border-[0.5px] border-border bg-background px-3 py-0.5',
        isModern ? 'shadow-xs' : 'shadow-lg'
      )}
    >
      <div
        ref={viewportRef}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            if (demoOn) stopDemo();
            stateRef.current.hover = true;
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') {
            stateRef.current.hover = false;
            setActiveTile((prev) => (prev?.from === 'pointer' ? null : prev));
          }
        }}
        onFocus={() => {
          stateRef.current.focus = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            stateRef.current.focus = false;
            setActiveTile((prev) => (prev?.from === 'focus' ? null : prev));
          }
        }}
        className={cn('max-w-full py-2.5', reduced ? 'overflow-x-auto' : 'overflow-hidden')}
        style={reduced ? undefined : { maskImage: maskGrad, WebkitMaskImage: maskGrad }}
      >
        <div
          ref={trackRef}
          className="flex w-max gap-4 will-change-transform"
          style={reduced ? undefined : { transform: 'translate3d(-9999px,0,0)' }}
        >
          {Array.from({ length: reduced ? 1 : copies }, (_, idx) =>
            idx === 0 ? (
              <ul
                key={idx}
                id={listId}
                aria-label={label}
                className="m-0 flex list-none gap-4 p-0"
              >
                {renderCopy(0)}
              </ul>
            ) : (
              <ul key={idx} aria-hidden="true" className="m-0 flex list-none gap-4 p-0">
                {renderCopy(idx)}
              </ul>
            )
          )}
        </div>
      </div>
    </div>
  );

  return (
    <SquircleContext.Provider value={clipPath}>
      <div
        ref={rootRef}
        data-style={resolved}
        className={cn('rui-dock relative flex w-full flex-col items-center', className)}
      >
        <div
          className={cn(
            'max-w-full',
            isModern &&
              'rounded-[calc(var(--radius)+18px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-lg'
          )}
        >
          {dockShell}
        </div>
        <div
          ref={tooltipRef}
          aria-hidden="true"
          data-shown={!!activeApp}
          className="pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-(--dur-fast) data-[shown=false]:opacity-0"
        >
          <div
            data-shown={!!activeApp}
            className="relative flex items-center gap-1.5 rounded-control bg-foreground py-1.5 pr-2 pl-2.5 text-xs leading-4 font-[440] whitespace-nowrap text-background transition-transform duration-(--dur-base) ease-(--ease-out) data-[shown=false]:-translate-y-1"
          >
            <span
              aria-hidden="true"
              className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rotate-45 rounded-[min(1px,var(--radius))] bg-foreground"
            />
            {activeApp?.name}
            {activeApp?.status === 'soon' ? (
              <span className="rounded-xs bg-background/15 px-1.5 text-[11px] leading-4 text-background/75">
                Soon
              </span>
            ) : (
              activeApp?.href && (
                <ArrowUpRight className="size-3.5 opacity-75" strokeWidth={1.25} absoluteStrokeWidth />
              )
            )}
          </div>
        </div>
      </div>
    </SquircleContext.Provider>
  );
}

function MarkSvg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" className="block size-[30px]">
      {children}
    </svg>
  );
}

const MARK_STROKE = {
  fill: 'none',
  stroke: '#fff',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const makeDockApp = (
  id: string,
  name: string,
  color: string,
  mark: React.ReactNode,
  soon = false
): DockApp => ({
  id,
  name,
  color,
  mark,
  ...(soon ? { status: 'soon' as const } : { href: `https://example.com/apps/${id}` }),
});

const DOCK_APPS: DockApp[] = [
  makeDockApp(
    'lumen',
    'Lumen',
    '#8b5cf6',
    <MarkSvg>
      <path fill="#fff" d="M12 2.5c.7 5 4.5 8.8 9.5 9.5-5 .7-8.8 4.5-9.5 9.5-.7-5-4.5-8.8-9.5-9.5 5-.7 8.8-4.5 9.5-9.5Z" />
    </MarkSvg>
  ),
  makeDockApp(
    'ledger',
    'Ledger AI',
    '#0a0a0a',
    <MarkSvg>
      <path fill="#fff" d="M7.2 5h13.3l-2.7 3.4H4.5zM7.2 10.3h13.3l-2.7 3.4H4.5zM7.2 15.6h13.3L17.8 19H4.5z" />
    </MarkSvg>
  ),
  makeDockApp(
    'orbit',
    'Orbit',
    '#2563eb',
    <MarkSvg>
      <circle cx="12" cy="12" r="8" {...MARK_STROKE} strokeWidth="3" />
      <circle cx="12" cy="12" r="2.6" fill="#fff" />
    </MarkSvg>
  ),
  makeDockApp(
    'arc',
    'Arc Notes',
    '#4f46e5',
    <MarkSvg>
      <path d="M12 4a8 8 0 0 1 7.4 5" {...MARK_STROKE} strokeWidth="3.2" />
      <path d="M19.6 14.5A8 8 0 1 1 8.5 4.8" {...MARK_STROKE} strokeWidth="3.2" />
    </MarkSvg>
  ),
  makeDockApp(
    'grove',
    'Grove',
    '#087443',
    <MarkSvg>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="3.75" fill="#fff" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="3.75" fill="#fff" opacity=".5" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="3.75" fill="#fff" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="3.75" fill="#fff" />
    </MarkSvg>
  ),
  makeDockApp(
    'venn',
    'Venn',
    '#f97316',
    <MarkSvg>
      <circle cx="9" cy="12" r="5.8" {...MARK_STROKE} strokeWidth="2.4" />
      <circle cx="15" cy="12" r="5.8" {...MARK_STROKE} strokeWidth="2.4" />
    </MarkSvg>
  ),
  makeDockApp(
    'volt',
    'Volt',
    '#155eef',
    <MarkSvg>
      <path fill="#fff" d="M13.5 2.5 4.8 13.4h6.4l-1 8.1 8.7-10.9h-6.4l1-8.1Z" />
    </MarkSvg>,
    true
  ),
  makeDockApp(
    'prism',
    'Prism',
    '#ec4899',
    <MarkSvg>
      <path fill="#fff" d="M7.5 5.6v12.8a1.3 1.3 0 0 0 2 1.1l10.2-6.4a1.3 1.3 0 0 0 0-2.2L9.5 4.5a1.3 1.3 0 0 0-2 1.1Z" />
    </MarkSvg>
  ),
  makeDockApp(
    'wave',
    'Wave',
    '#0891b2',
    <MarkSvg>
      <path d="M3.5 9c2.8-2.8 5.7 2.8 8.5 0s5.7 2.8 8.5 0" {...MARK_STROKE} strokeWidth="2.6" />
      <path d="M3.5 15c2.8-2.8 5.7 2.8 8.5 0s5.7 2.8 8.5 0" {...MARK_STROKE} strokeWidth="2.6" />
    </MarkSvg>,
    true
  ),
  makeDockApp(
    'hexa',
    'Hexa',
    '#0d9488',
    <MarkSvg>
      <path d="M12 3.2 19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6Z" {...MARK_STROKE} strokeWidth="2.8" />
      <path d="M12 3.2v8.8l7.6 4.4M12 12l-7.6 4.4" {...MARK_STROKE} strokeWidth="1.6" opacity=".55" />
    </MarkSvg>
  ),
];

function MarqueeAppDockDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return <MarqueeAppDock autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} apps={DOCK_APPS} variant={variant} newTab className="pb-10" />;
}

/* ========================================================================== */
/* 8. mention-menu-1 & 9. model-fusion-menu-1                                 */
/* ========================================================================== */

function MentionMenu1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center py-8">
      <MentionMenu
        mentions={DEFAULT_MENTIONS}
        peopleLabel="People in Locally inc."
        variant={variant}
      />
    </div>
  );
}

function ModelFusionMenu1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center py-8">
      <ModelFusionMenu
        models={DEFAULT_MODELS}
        defaultValue={['sonnet', 'gpt']}
        variant={variant}
      />
    </div>
  );
}

/* ========================================================================== */
/* 10. note-action-dropdown & 11. note-editor-dropdown                        */
/* ========================================================================== */

const noteRowClass = cn(
  'group/row flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm leading-5 text-muted-foreground no-underline outline-none transition-colors duration-(--dur-fast)',
  'hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:shadow-[inset_0_0_0_1px_var(--focus)] data-on:bg-muted data-on:text-foreground',
  '[&>svg]:size-4 [&>svg]:shrink-0'
);

function NoteMenuPanel({
  modern,
  children,
  className,
  panelRef,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  modern: boolean;
  panelRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={panelRef}
      {...rest}
      data-style={modern ? 'modern' : 'classic'}
      className={cn(
        'flex w-[200px] flex-col p-1 text-left shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
        modern
          ? 'gap-1 rounded-[calc(var(--radius)+4px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar'
          : 'gap-0.5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-popover',
        className
      )}
    >
      {children}
    </div>
  );
}

function NoteMenuItem({
  on,
  icon,
  label,
  after,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  on?: boolean;
  icon: React.ReactNode;
  label: string;
  after?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      data-on={on || undefined}
      className={cn(noteRowClass, className)}
      {...rest}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {after}
    </button>
  );
}

function NoteMenuSection({
  label,
  modern,
  first,
  children,
}: {
  label: string;
  modern: boolean;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      {!first && !modern && (
        <hr
          aria-hidden="true"
          className="mx-[-4px] my-0.5 h-0 border-0 border-t-[0.5px] border-border"
        />
      )}
      <p aria-hidden="true" className="m-0 px-2.5 py-2 text-xs leading-4 text-muted-foreground">
        {label}
      </p>
      <div
        role="group"
        aria-label={label.replace(/:$/, '')}
        className={cn(
          'flex flex-col gap-0.5',
          modern &&
            'rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background p-1 shadow-xs'
        )}
      >
        {children}
      </div>
    </>
  );
}

function useMenuKeyboard({
  open,
  inline,
  close,
  menuEl,
  trigger,
}: {
  open: boolean;
  inline: boolean;
  close: (refocus?: boolean) => void;
  menuEl: React.RefObject<HTMLDivElement | null>;
  trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  useEffect(() => {
    if (!open || inline) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuEl.current?.parentElement?.contains(target) && !trigger.current?.contains(target)) {
        close(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open, inline, close, menuEl, trigger]);

  const typeahead = useRef({ text: '', at: 0 });

  return (e: React.KeyboardEvent, scope: HTMLElement | null = menuEl.current) => {
    const items = [...(scope?.querySelectorAll('[role^=menuitem]') ?? [])] as HTMLElement[];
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
    } else if (e.key === 'Escape' && !inline) {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab' && !inline) {
      close(false);
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = performance.now();
      typeahead.current = {
        text: (now - typeahead.current.at < 700 ? typeahead.current.text : '') + e.key.toLowerCase(),
        at: now,
      };
      const q = typeahead.current.text;
      const ordered = [...items.slice(idx + 1), ...items.slice(0, idx + 1)];
      const match =
        ordered.find((el) => el.textContent?.trim().toLowerCase().startsWith(q)) ??
        ordered.find((el) => el.textContent?.trim().toLowerCase().startsWith(q[0]));
      if (match) {
        e.preventDefault();
        match.focus();
      }
    }
  };
}

interface NoteFolder {
  id: string;
  name: string;
}

function NoteActionDropdown({
  title,
  onOpen,
  onEdit,
  defaultPinned = false,
  pinned,
  onPinnedChange,
  onDuplicate,
  shareUrl,
  onShare,
  folders = [],
  folder,
  defaultFolder = null,
  onFolderChange,
  onArchive,
  onDelete,
  defaultOpen = false,
  open,
  onOpenChange,
  inline = false,
  align = 'end',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  title: string;
  onOpen?: () => void;
  onEdit?: () => void;
  defaultPinned?: boolean;
  pinned?: boolean;
  onPinnedChange?: (pinned: boolean) => void;
  onDuplicate?: () => void;
  shareUrl?: string;
  onShare?: () => void;
  folders?: NoteFolder[];
  folder?: string | null;
  defaultFolder?: string | null;
  onFolderChange?: (folderId: string) => void;
  onArchive?: () => void;
  onDelete?: () => void;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  align?: 'start' | 'end';
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();
  const [openState, setOpenState] = useState(defaultOpen);
  const isOpen = inline || (open ?? openState);
  const menuRef = useRef<HTMLDivElement>(null);
  const subMenuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const folderRowRef = useRef<HTMLButtonElement>(null);
  const [subOpen, setSubOpen] = useState(false);

  const setOpen = (next: boolean, refocus = true) => {
    setSubOpen(false);
    if (inline) return;
    if (open === undefined) setOpenState(next);
    onOpenChange?.(next);
    if (next) {
      requestAnimationFrame(() =>
        (menuRef.current?.querySelector('[role=menuitem]') as HTMLElement | null)?.focus({
          preventScroll: true,
        })
      );
    } else if (refocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const closeMenu = (refocus = true) => setOpen(false, refocus);
  const onMenuKeyDown = useMenuKeyboard({
    open: isOpen,
    inline,
    close: closeMenu,
    menuEl: menuRef,
    trigger: triggerRef,
  });

  const [live, setLive] = useState('');
  const [pinnedState, setPinnedState] = useState(defaultPinned);
  const isPinned = pinned ?? pinnedState;
  const [folderState, setFolderState] = useState<string | null>(defaultFolder);
  const activeFolder = folder !== undefined ? folder : folderState;
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const timersRef = useRef<number[]>([]);
  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  const announce = (msg: string, keepOpen = false) => {
    setLive(msg);
    if (!keepOpen) closeMenu();
  };

  const togglePin = (silent = false) => {
    const next = !isPinned;
    if (pinned === undefined) setPinnedState(next);
    if (!silent) {
      onPinnedChange?.(next);
      announce(next ? `${title} pinned.` : `${title} unpinned.`);
    }
  };

  const handleShare = async () => {
    if (onShare) {
      onShare();
      closeMenu();
      return;
    }
    if (shareUrl) {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // ignore clipboard error
      }
      setCopiedLink(true);
      timersRef.current.push(window.setTimeout(() => setCopiedLink(false), 1600));
      announce('Link copied.', true);
    }
  };

  const moveToFolder = (id: string, silent = false) => {
    if (folder === undefined) setFolderState(id);
    const fname = folders.find((f) => f.id === id)?.name ?? id;
    if (!silent) {
      onFolderChange?.(id);
      announce(`Added to ${fname}.`);
    }
  };

  const [subPos, setSubPos] = useState({ top: 0, beside: true });
  const [fitsBeside, setFitsBeside] = useState(true);

  useEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!inline || !parent || !folders.length) return;
    const ro = new ResizeObserver(() => setFitsBeside(parent.clientWidth >= 420));
    ro.observe(parent);
    return () => ro.disconnect();
  }, [inline, folders.length]);

  useLayoutEffect(() => {
    if (!subOpen || !menuRef.current || !folderRowRef.current) return;
    const right = menuRef.current.getBoundingClientRect().right;
    const beside = inline ? fitsBeside : document.documentElement.clientWidth - right > 216;
    const row = folderRowRef.current;
    const top = row.offsetTop;
    setSubPos({ top: beside ? top - 4 : top + row.offsetHeight + 4, beside });
  }, [subOpen, fitsBeside, inline]);

  const openSubMenu = (focusFirst: boolean) => {
    setSubOpen(true);
    if (focusFirst) {
      requestAnimationFrame(() =>
        (subMenuRef.current?.querySelector('[role^=menuitem]') as HTMLElement | null)?.focus({
          preventScroll: true,
        })
      );
    }
  };

  const [demoOn, setDemoOn] = useState(autoplay);
  const [sim, setSim] = useState<string | null>(null);
  const [demoTick, setDemoTick] = useState(0);
  const demoActionsRef = useRef({ togglePin, moveToFolder });
  useLayoutEffect(() => {
    demoActionsRef.current = { togglePin, moveToFolder };
  });

  useEffect(() => {
    if (!demoOn) return;
    const ids: number[] = [];
    const at = (ms: number, fn: () => void) => ids.push(window.setTimeout(fn, ms));
    at(800, () => setSim('pin'));
    at(1500, () => demoActionsRef.current.togglePin(true));
    at(2600, () => setSim('folder'));
    at(3200, () => setSubOpen(true));
    if (folders[1]) {
      at(3900, () => setSim(`f-${folders[1].id}`));
      at(4700, () => demoActionsRef.current.moveToFolder(folders[1].id, true));
    }
    at(6000, () => {
      setSubOpen(false);
      setSim('pin');
    });
    at(6700, () => demoActionsRef.current.togglePin(true));
    at(7600, () => setSim(null));
    at(8600, () => {
      setFolderState(defaultFolder);
      setDemoTick((n) => n + 1);
    });
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demoOn, demoTick]);

  const stopDemo = () => {
    if (demoOn) {
      setDemoOn(false);
      setSim(null);
    }
  };
  const resetDemo = () => {
    setDemoOn(false);
    setSim(null);
    setSubOpen(false);
    setPinnedState(defaultPinned);
    setFolderState(defaultFolder);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: () => {
      setDemoOn(true);
      setDemoTick((n) => n + 1);
    },
    pause: stopDemo,
    replay: () => {
      resetDemo();
      setDemoOn(true);
      setDemoTick((n) => n + 1);
    },
    reset: resetDemo,
  });

  const activeFolderName = folders.find((f) => f.id === activeFolder)?.name;

  const menuContainer = isOpen && (
    <div
      className={cn(
        'z-40',
        !inline && 'absolute top-full mt-1.5',
        !inline && (align === 'end' ? 'right-0' : 'left-0')
      )}
      onPointerDown={stopDemo}
    >
      <div className="relative">
        <NoteMenuPanel
          panelRef={menuRef}
          modern={isModern}
          id={`${uid}-menu`}
          role="menu"
          aria-label={`${title} actions`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' && document.activeElement === folderRowRef.current) {
              e.preventDefault();
              openSubMenu(true);
              return;
            }
            onMenuKeyDown(e);
          }}
          className={cn(
            !inline &&
              'transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none'
          )}
        >
          <NoteMenuSection label="Note Actions" modern={isModern} first>
            {onOpen && (
              <NoteMenuItem
                on={sim === 'open'}
                icon={<PanelRight {...ICON_1PX} aria-hidden="true" />}
                label="Open"
                onClick={() => {
                  stopDemo();
                  onOpen();
                  closeMenu();
                }}
              />
            )}
            {onEdit && (
              <NoteMenuItem
                on={sim === 'edit'}
                icon={<Pencil {...ICON_1PX} aria-hidden="true" />}
                label="Edit"
                onClick={() => {
                  stopDemo();
                  onEdit();
                  closeMenu();
                }}
              />
            )}
            <NoteMenuItem
              on={sim === 'pin'}
              icon={
                isPinned ? (
                  <PinOff {...ICON_1PX} aria-hidden="true" />
                ) : (
                  <Pin {...ICON_1PX} aria-hidden="true" />
                )
              }
              label={isPinned ? 'Unpin' : 'Pin'}
              onClick={() => {
                stopDemo();
                togglePin();
              }}
            />
            {onDuplicate && (
              <NoteMenuItem
                on={sim === 'duplicate'}
                icon={<Copy {...ICON_1PX} aria-hidden="true" />}
                label="Duplicate"
                onClick={() => {
                  stopDemo();
                  onDuplicate();
                  announce(`${title} duplicated.`);
                }}
              />
            )}
            {(onShare || shareUrl) && (
              <NoteMenuItem
                on={sim === 'share'}
                icon={
                  copiedLink ? (
                    <Check {...ICON_1PX} aria-hidden="true" />
                  ) : (
                    <Share2 {...ICON_1PX} aria-hidden="true" />
                  )
                }
                label={copiedLink ? 'Link copied' : 'Share'}
                onClick={() => {
                  stopDemo();
                  void handleShare();
                }}
              />
            )}
          </NoteMenuSection>
          <NoteMenuSection label="Others" modern={isModern}>
            {folders.length > 0 && (
              <button
                ref={folderRowRef}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={subOpen}
                data-on={sim === 'folder' || subOpen || undefined}
                onClick={() => {
                  stopDemo();
                  if (subOpen) setSubOpen(false);
                  else openSubMenu(false);
                }}
                className={noteRowClass}
              >
                <Folder {...ICON_1PX} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">Add To Folder</span>
                <ChevronRight {...ICON_1PX} aria-hidden="true" className="ml-auto size-3.5" />
              </button>
            )}
            {onArchive && (
              <NoteMenuItem
                on={sim === 'archive'}
                icon={<Archive {...ICON_1PX} aria-hidden="true" />}
                label="Archive"
                onClick={() => {
                  stopDemo();
                  onArchive();
                  announce(`${title} archived.`);
                }}
              />
            )}
            {onDelete && (
              <NoteMenuItem
                on={sim === 'delete'}
                icon={<Trash {...ICON_1PX} aria-hidden="true" />}
                label={confirmDelete ? 'Press again to delete' : 'Delete'}
                onClick={() => {
                  stopDemo();
                  if (!confirmDelete) {
                    setConfirmDelete(true);
                    timersRef.current.push(window.setTimeout(() => setConfirmDelete(false), 3500));
                    announce(`Press again to delete ${title}.`, true);
                    return;
                  }
                  setConfirmDelete(false);
                  onDelete();
                  announce(`${title} deleted.`);
                }}
                className={cn(
                  'text-destructive hover:text-destructive focus-visible:text-destructive data-on:text-destructive',
                  confirmDelete && 'bg-destructive-subtle hover:bg-destructive-subtle'
                )}
              />
            )}
          </NoteMenuSection>
        </NoteMenuPanel>

        {subOpen && folders.length > 0 && (
          <NoteMenuPanel
            panelRef={subMenuRef}
            modern={isModern}
            role="menu"
            aria-label="Folders"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                setSubOpen(false);
                folderRowRef.current?.focus({ preventScroll: true });
              } else {
                onMenuKeyDown(e, subMenuRef.current);
              }
            }}
            className={cn(
              'absolute z-10 transition-[opacity,translate] duration-(--dur-fast) starting:opacity-0 motion-reduce:transition-none',
              subPos.beside
                ? 'left-[calc(100%+8px)] starting:-translate-x-1'
                : 'left-6 starting:-translate-y-1'
            )}
            style={{ top: subPos.top }}
          >
            <NoteMenuSection label="Add to:" modern={isModern} first>
              {folders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeFolder === f.id}
                  data-on={sim === `f-${f.id}` || undefined}
                  onClick={() => {
                    stopDemo();
                    moveToFolder(f.id);
                  }}
                  className={noteRowClass}
                >
                  <Folder {...ICON_1PX} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  {activeFolder === f.id && (
                    <Check {...ICON_1PX} aria-hidden="true" className="ml-auto" />
                  )}
                </button>
              ))}
            </NoteMenuSection>
          </NoteMenuPanel>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      className={cn(
        'rui-note-action-dropdown relative inline-flex',
        inline && fitsBeside && folders.length > 0 && 'pr-[208px]',
        className
      )}
      {...tip.handlers}
    >
      {!inline && (
        <button
          ref={triggerRef}
          type="button"
          aria-label={`More for ${title}`}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${uid}-menu` : undefined}
          data-tip="More"
          onClick={() => setOpen(!isOpen)}
          className={cn(
            'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted [&_svg]:size-4',
            FOCUS_RING
          )}
        >
          <EllipsisVertical {...ICON_1PX} aria-hidden="true" />
        </button>
      )}
      {menuContainer}
      {activeFolderName && <span className="sr-only">In {activeFolderName}.</span>}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

function NoteActionDropdownDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center px-4 py-12">
      <NoteActionDropdown autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        title="Q3 planning"
        onOpen={() => {}}
        onEdit={() => {}}
        onDuplicate={() => {}}
        shareUrl="https://notes.acme.com/n/q3-planning"
        folders={[
          { id: 'product', name: 'Product' },
          { id: 'roadmap', name: 'Roadmap 2027' },
          { id: 'calls', name: 'Customer calls' },
        ]}
        defaultFolder="product"
        onArchive={() => {}}
        onDelete={() => {}}
        inline
        variant={variant}
      />
    </div>
  );
}

const NOTE_EDITOR_GROUPS = [
  {
    label: 'Texts:',
    items: [
      { key: 'heading-1', label: 'Heading 1', icon: <Heading1 {...ICON_1PX} aria-hidden="true" /> },
      { key: 'heading-2', label: 'Heading 2', icon: <Heading2 {...ICON_1PX} aria-hidden="true" /> },
      { key: 'heading-3', label: 'Heading 3', icon: <Heading3 {...ICON_1PX} aria-hidden="true" /> },
      { key: 'paragraph', label: 'Paragraph', icon: <Pilcrow {...ICON_1PX} aria-hidden="true" /> },
    ],
  },
  {
    label: 'Lists:',
    items: [
      { key: 'bulleted-list', label: 'Bulleted List', icon: <List {...ICON_1PX} aria-hidden="true" /> },
      { key: 'numbered-list', label: 'Numbered List', icon: <ListOrdered {...ICON_1PX} aria-hidden="true" /> },
      { key: 'checklist', label: 'Checklist', icon: <ListChecks {...ICON_1PX} aria-hidden="true" /> },
    ],
  },
  {
    label: 'Contents:',
    items: [
      { key: 'image', label: 'Image', icon: <ImageIcon {...ICON_1PX} aria-hidden="true" /> },
      { key: 'video', label: 'Video', icon: <Video {...ICON_1PX} aria-hidden="true" /> },
    ],
  },
  {
    label: 'Others:',
    items: [
      { key: 'table', label: 'Table', icon: <Sheet {...ICON_1PX} aria-hidden="true" /> },
      { key: 'code-block', label: 'Code Block', icon: <Braces {...ICON_1PX} aria-hidden="true" /> },
      { key: 'quote', label: 'Quote', icon: <TextQuote {...ICON_1PX} aria-hidden="true" /> },
    ],
  },
];

function NoteEditorDropdown({
  onSelect,
  hide = [],
  label = 'Insert block',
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
}: {
  onSelect?: (key: string) => void;
  hide?: string[];
  label?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  align?: 'start' | 'end';
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTip(rootRef);
  const uid = useId();
  const [openState, setOpenState] = useState(defaultOpen);
  const isOpen = inline || (open ?? openState);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean, refocus = true) => {
    if (inline) return;
    if (open === undefined) setOpenState(next);
    onOpenChange?.(next);
    if (next) {
      requestAnimationFrame(() =>
        (menuRef.current?.querySelector('[role=menuitem]') as HTMLElement | null)?.focus({
          preventScroll: true,
        })
      );
    } else if (refocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const closeMenu = (refocus = true) => setOpen(false, refocus);
  const onMenuKeyDown = useMenuKeyboard({
    open: isOpen,
    inline,
    close: closeMenu,
    menuEl: menuRef,
    trigger: triggerRef,
  });

  const [live, setLive] = useState('');
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [demoOn, setDemoOn] = useState(autoplay);
  const [simKey, setSimKey] = useState<string | null>(null);
  const [demoTick, setDemoTick] = useState(0);

  useEffect(() => {
    if (!demoOn) return;
    const keys = [
      'heading-1',
      'heading-2',
      'heading-3',
      'paragraph',
      'bulleted-list',
      'numbered-list',
      'checklist',
    ];
    const ids = keys.map((k, idx) =>
      window.setTimeout(() => setSimKey(k), 700 + 420 * idx)
    );
    const endAt = 700 + 420 * keys.length;
    ids.push(window.setTimeout(() => setAddedKey('checklist'), endAt + 300));
    ids.push(
      window.setTimeout(() => {
        setSimKey(null);
        setAddedKey(null);
      }, endAt + 2200)
    );
    ids.push(window.setTimeout(() => setDemoTick((n) => n + 1), endAt + 2800));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demoOn, demoTick]);

  const stopDemo = () => {
    if (demoOn) {
      setDemoOn(false);
      setSimKey(null);
    }
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: () => {
      setDemoOn(true);
      setDemoTick((n) => n + 1);
    },
    pause: stopDemo,
    replay: () => {
      setAddedKey(null);
      setDemoOn(true);
      setDemoTick((n) => n + 1);
    },
    reset: () => {
      setDemoOn(false);
      setSimKey(null);
      setAddedKey(null);
    },
  });

  const groups = NOTE_EDITOR_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((it) => !hide.includes(it.key)),
  })).filter((g) => g.items.length > 0);

  const menuNode = isOpen && (
    <NoteMenuPanel
      panelRef={menuRef}
      modern={isModern}
      id={`${uid}-menu`}
      role="menu"
      aria-label={label}
      onKeyDown={(e) => onMenuKeyDown(e)}
      onPointerDown={stopDemo}
      className={cn(
        !inline && 'max-h-[min(580px,80vh)] overflow-y-auto',
        !inline &&
          'absolute top-full z-40 mt-1.5 transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none',
        !inline && (align === 'end' ? 'right-0' : 'left-0'),
        inline && className
      )}
    >
      {groups.map((grp, idx) => (
        <NoteMenuSection key={grp.label} label={grp.label} modern={isModern} first={idx === 0}>
          {grp.items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              data-on={simKey === item.key || undefined}
              onClick={() => {
                stopDemo();
                setAddedKey(item.key);
                onSelect?.(item.key);
                setLive(`${item.label} added.`);
                closeMenu();
              }}
              className={noteRowClass}
            >
              {item.icon}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {addedKey === item.key && (
                <span className="text-[10px] leading-3 text-current transition-opacity duration-(--dur-base) starting:opacity-0">
                  Added
                </span>
              )}
            </button>
          ))}
        </NoteMenuSection>
      ))}
    </NoteMenuPanel>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      className={cn('rui-note-editor-dropdown relative inline-flex', !inline && className)}
      {...tip.handlers}
    >
      {!inline && (
        <button
          ref={triggerRef}
          type="button"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${uid}-menu` : undefined}
          data-tip={label}
          onClick={() => setOpen(!isOpen)}
          className={cn(
            'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted [&_svg]:size-4',
            FOCUS_RING
          )}
        >
          <Plus {...ICON_1PX} aria-hidden="true" />
        </button>
      )}
      {menuNode}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {tip.node}
    </div>
  );
}

function NoteEditorDropdownDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[620px] w-full items-center justify-center px-4 py-12">
      <NoteEditorDropdown autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} inline variant={variant} />
    </div>
  );
}

/* ========================================================================== */
/* 12. overview-card-1 & 13. overview-card-2                                  */
/* ========================================================================== */

const AI_SPARKLE_URL =
  'url(data:image/webp;base64,UklGRsIDAABXRUJQVlA4TLYDAAAvG8AGEPcHSZIkR0pmdu2iNXyLr/MDjCun1bKrKr8BOZIkRVJkdS8cvu95Up3+AjBDQcKtbVu1so591whtgMpompxB/pV7zzkQamsL29wqKFGQoqCpg0ZBVwU9U7AzBV0dZAo2CTgoc5AogChIp4D4y+82MQogTUVn7bbQf8qvnf1JJwSIoFRKo7FG4v8IW1u5AZo3ml7T0rfKBVHQAUIjZVhRhoQC5VYq8EKCVmmGBemFRi9ZxiNgXBbKzjJpwIGAgSsA/9JDaSpPV0xoSQ5DZjgUrnEQYGXEUaJwxhkFFIEMoJkijcw/HP7rDrbJVAxXDHFJAMEQy12AwzTIASeVkGm7VAMKJRCOUgQJKJjAFkIwEgWQnSzbwkXcQABFqHALp6jEmfV4zsNkktYak0zneaCe7CE0LFSahztwa9wKgVngJgvpNJXOQIRwGPpzpi0Zeccm71npPkfl6YYIzCUs1+HAihcstBpIkGeP1mYump6HF8MYb/yvN2WdlcnroQ4KB8PLi/usevjsGh/LxG9ffPbnmDV+lbuW7urlJsnYt3KsfhGbNCfr8g2oWrHlN8In/BL0mwUt1IA72xVH6l5N0IAlYLAB1WzxqV85CEv670J3YDes/r558sKqEyS35SOvHrm+fjLXHz+/DzzmyqFvulrc25erPbZew/LJ1uFF+/YTYu5489trtVvdujW4vfsZBv3U8V/H7fR/fwuCj0pei4ONK6Q0i4rpxazabVx3pFth07Ye49wMZ+yyKX987Zd+P4dzxPrrhy+Lx4hRfU8+AXnHeQRIlCTZtC3btm3btm3btm3btp6t+2zbtq253HvdP4jo/wQA4stXYBMvXdyM8xfOITt59szpUydw3Lm7zvFjR5eWjhw+dHA/lrnbt26ugavXDuzbu+fG9V1YpmbnF9YB2L1j+07APjk9s7gBbNm2FcfE8NCfjf79BezODU0jg783gP846t0am0cHNsJZl53p7tfS2o+kNi8ny8XDP6ytD9+3mur8XHtHV5+g0PbuX1g4Pn/5qqZeVVBu5+Dk6Rsc0tnR1dMbuQ4LGzuXqIiqRmFZhW1qhpf3WGBAeERU9Pia18ysYtwCwiqaRaWVNilp6XGxMfEJiUnJa4Duxcc3PPxCylrFJYZGxiamZuYWllbWgJHzLZ+gnJK2jp6uvsGPn4D7Ha+0jKyigrzCd0D54ZO4hKSk1HtA+5KegZHpFSCmoaakoqBFBaREhCSAnIyAmBzd82dPn6B79PDBY3Rw/x7gBQ==)';
const AI_GRADIENT_URL =
  'url(data:image/webp;base64,UklGRjQEAABXRUJQVlA4ICgEAADwHACdASrwAIcAPpFCm0qlri8iJzM6ceASCU3Xpg0ktT3xShtgDrrTDXjJvMIwzh1AI///MBof3E23WAazL4BZXrtw2nsT4yF4G7O1VQV977Tq8Hqfs+r546sHaL/n///3DozXOepJtbQJdeSf18b5yJ//6hYmqcf1ZVl2RovOv2F5DjGL1apd0WOquwppP0SUL+KTaHQtxw20rdWE1r3L/b+cSTz6hN5lHC5TmsHYW1w3Tf/+bzoeoVh///VJVHx7v7/6CzoRS5Cyliy0/InaMv/9n/vcoqsRRsn+vnHuf18RdcnXD0PDz6HSvzP0DKAA/udunwXf+dtT/EBlfajTNq7soBIMqByxiOi6i+0bDCMjt8fbuGjOm5SyBfQfJgj0e+UXaY1ZTHC2UK72vlOH+ylvu0EYeLuNUHxy1V7T2zDbMnKo5EfkJ2eERPPS4BrRDTVqG3Q4hWEsa1Ve5b1Ea9Qu6TPsATPt0JIprelxls6oPEoftI8/qr84UrtwqAAMD0gGZT+g6WDSJcC6f3KK/B9IxbumlFIaKLflkScodorBcAw55DgEa/uXj81IPFKeDBSYFE5hdBEXA9OjE+LWEPoziC0QpsXefguwcs4W0sH4Cuo2BXXiJMqVAHc5/nBOrgif9hr1LGpWBGN+sjDBlpRXOOIq3ig0A77ojvHucFqM20p+28CK70tfRo+1OL9A3Z0gcxOnX62APOvKbKKfG1bjARBpjc/SQTotB+OLt5PH7R+euJicOqaNKadqmmJhCSxVGT7zz9kznkuW1JvPy+Ekc9ojpcMQ4AUYyAqNe/cZVpdKOmJ/EaK3ivarWXexNgJZModzKMkHyj1ty8BvReYpVp5i8kYSGOiBotnpvJJ57aQDw+eNkkAbw6XXrxfWKyte/O8rOO8V0NYMyoKsMfhi/siapyWiR0WwVVWM8YLjiiKn9xYAd29FqzQQLp79kBP5MbyC1dG3fcnbkaFSmN6fW0i59xoxGfHePFYbyZnVmxRucJbPdf8kxET+8wDQK07Z08Akt5ZlJQYFlc8ZsI0rqEikUImUG5UPKk6rwiOkauhlNPqMA28xGhTrvzLD9V+rCB91J/vT2pwcaA6iaQ+xHdLIxTjJqVsqeEjGkQWDc8LVqmO1M4eriRtrACoY++qJClp2LFUKDyopbACgZHb3h9/xZD4raQKPq/aAJkFOas9NLlhPKy8SsyjPq+THd733Uy3A9k1OUANI1uwKFDpJnNob1LFsCCPm/t3+szuOH6mpxnWMkBQgfgRKs/9kASs1bhV2rFalvdG+X2eZnkwr07fjIejpI0fBne2vEHGOP8tdWkRfexvCwqnp3TT7yKJ6VztbXXe9DbIdiJFOCrtlAuL0gcKUYGi8mKzMpaqT6U754iUuA6eEV/kwmWv6YVjiSIAAAA==)';

interface PeriodOption {
  id: string;
  label: string;
  name?: string;
}

interface Overview1Metric {
  id: string;
  label: string;
  value: string;
  status?: { label: string; tone: 'good' | 'neutral' | 'warning' | 'bad' };
  description?: string;
  byPeriod?: Record<
    string,
    { value: string; status?: { label: string; tone: 'good' | 'neutral' | 'warning' | 'bad' } }
  >;
  explanation?: string;
}

const oc1TopBtn = cn(
  'grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted disabled:cursor-default [&_svg]:size-3.5',
  FOCUS_RING
);
const oc1NavBtn = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-[background-color,opacity] duration-(--dur-fast) hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background [&_svg]:size-3.5',
  FOCUS_RING
);

const oc1ValueTone = {
  good: 'text-[var(--success)]',
  neutral: 'text-foreground',
  warning: 'text-[var(--warning)]',
  bad: 'text-destructive',
};
const oc1BadgeTone = {
  good: 'text-[var(--success)]',
  neutral: 'text-muted-foreground',
  warning: 'text-[var(--warning)]',
  bad: 'text-destructive',
};

function OverviewCard1({
  metrics,
  periods = [],
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  explain,
  answerLabel = 'AI explanation',
  label = 'Overview',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  metrics: Overview1Metric[];
  periods?: PeriodOption[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: (periodId: string) => Promise<void> | void;
  explain?: (metric: Overview1Metric, periodId: string) => Promise<string>;
  answerLabel?: string;
  label?: string;
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTip(rootRef);
  const [live, setLive] = useState('');
  const demoFlag = useRef(false);
  const announce = (msg: string) => {
    if (!demoFlag.current) setLive(msg);
  };

  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const [activeIdx, setActiveIdx] = useState(0);
  const activeMetric = metrics[Math.min(activeIdx, metrics.length - 1)];

  const metricForPeriod = (m: Overview1Metric) => m.byPeriod?.[period] ?? m;
  const statusForPeriod = (m: Overview1Metric) => metricForPeriod(m).status ?? m.status;

  const goToIdx = (next: number) => {
    const clamped = Math.max(0, Math.min(metrics.length - 1, next));
    if (clamped === activeIdx) return;
    setActiveIdx(clamped);
    const m = metrics[clamped];
    const st = statusForPeriod(m);
    announce(
      `${m.label}: ${metricForPeriod(m).value}${st ? `, ${st.label}` : ''}. ${clamped + 1} of ${
        metrics.length
      }.`
    );
  };

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activePeriodIdx = Math.max(
    periods.findIndex((p) => p.id === period),
    0
  );
  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = tabRefs.current[activePeriodIdx];
    if (el) setPillRect({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activePeriodIdx, periods.length]);

  const selectPeriod = (id: string) => {
    if (id !== period) {
      setPeriod(id);
      onPeriodChange?.(id);
    }
  };

  const [refreshing, setRefreshing] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const handleRefresh = async () => {
    if (refreshing || !onRefresh) return;
    setRefreshing(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity, easing: EASE.inOut }
        );
    try {
      await onRefresh(period);
      announce('Updated.');
    } catch {
      announce("Couldn't refresh. Try again.");
    } finally {
      anim?.cancel();
      setRefreshing(false);
    }
  };

  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const reqIdRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);
  const hasAI = !!explain || metrics.some((m) => m.explanation);

  const askAI = async (metric: Overview1Metric) => {
    const id = ++reqIdRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordCount(0);
    let text = '';
    try {
      text = explain
        ? await explain(metric, period)
        : await new Promise<string>((res) =>
            setTimeout(() => res(metric.explanation ?? 'No explanation for this metric yet.'), 1300)
          );
    } catch {
      text = 'Something went wrong. Please try again.';
    }
    if (id === reqIdRef.current) {
      setAiText(text);
      if (prefersReducedMotion()) {
        setWordCount(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(text);
    }
  };

  const closeAI = () => {
    reqIdRef.current++;
    setAiOpen(false);
    setAiState('idle');
  };

  const lastMetricId = useRef(activeMetric?.id);
  useEffect(() => {
    if (aiOpen && activeMetric && lastMetricId.current !== activeMetric.id) {
      lastMetricId.current = activeMetric.id;
      void askAI(activeMetric);
    }
  }, [activeMetric?.id, aiOpen]);

  useEffect(() => tip.refresh(), [aiOpen, activeIdx, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let count = 0;
    const id = window.setInterval(() => {
      count += 2;
      setWordCount(count);
      if (count >= tokens.length) {
        window.clearInterval(id);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(id);
  }, [aiState, tokens.length]);

  const [demoOn, setDemoOn] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const demoActionsRef = useRef({
    setTop: setActiveIdx,
    choosePeriod: selectPeriod,
    askAI,
    closeAI,
    metrics,
    periods,
  });
  useLayoutEffect(() => {
    demoActionsRef.current = {
      setTop: setActiveIdx,
      choosePeriod: selectPeriod,
      askAI,
      closeAI,
      metrics,
      periods,
    };
  });

  const stopDemo = () => {
    if (demoFlag.current) {
      demoFlag.current = false;
      setDemoOn(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoFlag.current = true;
    setDemoOn(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (active && demoFlag.current ? res() : rej('stop')), ms)
      );
    const cur = () => demoActionsRef.current;
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (let i = 1; i < cur().metrics.length; i++) {
            cur().setTop(i);
            await wait(1500);
          }
          cur().setTop(0);
          await wait(1200);
          for (const p of [...cur().periods.slice(1), cur().periods[0]]) {
            if (!p) break;
            cur().choosePeriod(p.id);
            await wait(900);
          }
          lastMetricId.current = cur().metrics[0]?.id;
          void cur().askAI(cur().metrics[0]);
          await wait(7500);
          cur().closeAI();
          await wait(1500);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      active = false;
      demoFlag.current = false;
      setDemoOn(false);
    };
  }, [autoplay, demoTick]);

  const resetDemo = () => {
    stopDemo();
    closeAI();
    setActiveIdx(0);
    setPeriod(defaultPeriod ?? periods[0]?.id ?? '');
  };
  const replayDemo = () => {
    resetDemo();
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  if (!activeMetric) return null;

  const isThinking = aiState === 'thinking';

  const aiDrawer = hasAI && (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid w-[calc(100%-18px)] transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : '-mt-4 grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="min-h-0 overflow-hidden p-px">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={isThinking || aiState === 'answering'}
          className={cn(
            'shadow-xs',
            isModern
              ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1'
              : 'overflow-hidden rounded-lg border border-border bg-background'
          )}
        >
          <div
            className={cn(
              'flex items-center gap-2 py-2 pr-2 pl-3.5',
              !isModern && 'border-b border-border'
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-4 shrink-0 bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{ backgroundImage: AI_SPARKLE_URL, backgroundSize: '14px 14px' }}
            />
            <h3
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-oc-shimmer'
              )}
              style={{
                backgroundImage: AI_GRADIENT_URL,
                backgroundSize: isThinking ? '300% 100%' : 'cover',
                backgroundPosition: 'center',
              }}
            >
              {answerLabel}
            </h3>
            <button
              type="button"
              aria-label="Close explanation"
              data-tip="Close"
              onClick={() => {
                stopDemo();
                closeAI();
              }}
              className={oc1NavBtn}
            >
              <X {...ICON_1PX} />
            </button>
          </div>
          <div
            className={cn(
              'px-4 py-3.5',
              isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
            )}
          >
            {isThinking ? (
              <div aria-hidden="true" className="flex flex-col gap-2.5 py-1">
                {[94, 100, 62].map((w, i) => (
                  <span
                    key={i}
                    className="rui-oc-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-5 text-pretty text-foreground">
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
        </section>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-overview-card relative flex w-full max-w-[338px] flex-col gap-4 text-left', className)}
    >
      <style>{`
        @keyframes rui-oc-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-oc-shimmer { animation: rui-oc-sweep 1.6s linear infinite; }
        .rui-oc-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-oc-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-oc-shimmer, .rui-oc-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {periods.length > 1 ? (
            <div
              role="tablist"
              aria-label="Period"
              onKeyDown={(e) => {
                stopDemo();
                const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                let next = -1;
                if (dir) next = (activePeriodIdx + dir + periods.length) % periods.length;
                else if (e.key === 'Home') next = 0;
                else if (e.key === 'End') next = periods.length - 1;
                if (next < 0) return;
                e.preventDefault();
                selectPeriod(periods[next].id);
                tabRefs.current[next]?.focus();
              }}
              className="relative inline-flex max-w-full rounded-lg bg-muted p-[3px]"
            >
              {pillRect && (
                <span
                  aria-hidden="true"
                  className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-3px))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
                  style={{ left: pillRect.left, width: pillRect.width }}
                />
              )}
              {periods.map((p, idx) => {
                const selected = idx === activePeriodIdx;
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
                      selectPeriod(p.id);
                    }}
                    className={cn(
                      'relative z-10 h-6 cursor-pointer rounded-[max(0px,calc(var(--radius)-3px))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                      selected
                        ? 'text-foreground'
                        : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                      !pillRect && selected && 'bg-background shadow-xs',
                      FOCUS_RING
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
            {hasAI && (
              <button
                type="button"
                aria-label={`Ask AI about ${activeMetric.label}`}
                data-tip={aiOpen ? 'Hide AI explanation' : 'Ask AI'}
                aria-expanded={aiOpen}
                aria-controls={`${uid}-a`}
                onClick={() => {
                  stopDemo();
                  if (aiOpen) closeAI();
                  else {
                    lastMetricId.current = activeMetric.id;
                    void askAI(activeMetric);
                  }
                }}
                className={oc1TopBtn}
              >
                <Bot {...ICON_1PX} />
              </button>
            )}
            {onRefresh && (
              <button
                type="button"
                aria-label="Refresh"
                data-tip="Refresh"
                aria-busy={refreshing}
                onClick={() => {
                  stopDemo();
                  void handleRefresh();
                }}
                className={oc1TopBtn}
              >
                <RefreshCw ref={refreshIconRef} {...ICON_1PX} />
              </button>
            )}
          </div>
        </div>
        <div role="group" aria-roledescription="carousel" aria-label="Metrics" className="grid" aria-busy={refreshing}>
          {metrics.map((m, idx) => {
            const diff = idx - activeIdx;
            const isFront = diff === 0;
            const mPeriod = metricForPeriod(m);
            const st = statusForPeriod(m);
            const tone = st?.tone ?? 'neutral';

            const cardHeader = (
              <div className={cn('flex items-center gap-2.5', isModern && 'px-3 py-1.5')}>
                <h3 className="m-0 min-w-0 flex-1 text-sm leading-6 font-normal text-muted-foreground">
                  {m.label}
                </h3>
                {isFront && metrics.length > 1 && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous metric"
                      data-tip="Previous"
                      disabled={activeIdx === 0}
                      onClick={() => {
                        stopDemo();
                        goToIdx(activeIdx - 1);
                      }}
                      className={oc1NavBtn}
                    >
                      <ChevronLeft {...ICON_1PX} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next metric"
                      data-tip="Next"
                      disabled={activeIdx === metrics.length - 1}
                      onClick={() => {
                        stopDemo();
                        goToIdx(activeIdx + 1);
                      }}
                      className={oc1NavBtn}
                    >
                      <ChevronRight {...ICON_1PX} />
                    </button>
                  </div>
                )}
              </div>
            );

            const cardBody = (
              <div
                className={cn(
                  'flex flex-col gap-3',
                  isModern &&
                    'rounded-lg border-[0.5px] border-border bg-background px-3.5 py-3 shadow-xs'
                )}
              >
                <p className="m-0 flex flex-wrap items-center gap-3">
                  <span
                    className={cn(
                      'text-2xl leading-8 font-[440] tabular-nums transition-colors duration-(--dur-base)',
                      oc1ValueTone[tone]
                    )}
                  >
                    {mPeriod.value}
                  </span>
                  {st && (
                    <span
                      className={cn(
                        'rounded-full border-[0.5px] border-border bg-background px-2 py-[3px] text-[10px] leading-[14px] shadow-xs',
                        oc1BadgeTone[tone]
                      )}
                    >
                      {st.label}
                    </span>
                  )}
                </p>
                {m.description && (
                  <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
                    {m.description}
                  </p>
                )}
              </div>
            );

            return (
              <div
                key={m.id}
                aria-hidden={!isFront || undefined}
                inert={!isFront || undefined}
                className={cn(
                  'col-start-1 row-start-1 flex w-[calc(100%-18px)] flex-col transition-[translate,opacity,scale] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
                  'transition-[translate,opacity,scale,box-shadow]',
                  isFront
                    ? 'shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]'
                    : 'shadow-none',
                  isModern
                    ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
                    : 'gap-2.5 rounded-lg border-[0.5px] border-border bg-background px-3.5 py-3'
                )}
                style={{
                  zIndex: metrics.length - Math.abs(diff),
                  translate: diff < 0 ? '-24px 0' : `${6 * Math.min(diff, 3)}px 0`,
                  opacity: diff >= 0 && diff <= 3 ? 1 : 0,
                  scale: diff < 0 ? '0.98' : '1',
                }}
              >
                <div
                  className={cn(
                    'flex flex-col transition-opacity duration-(--dur-base)',
                    isModern ? 'gap-1' : 'gap-2.5',
                    !isFront && 'opacity-0'
                  )}
                >
                  {cardHeader}
                  {cardBody}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {aiDrawer}
      {tip.node}
    </div>
  );
}

const OVERVIEW_1_METRICS: Overview1Metric[] = [
  {
    id: 'response',
    label: 'Response Rate',
    value: '92%',
    status: { label: 'Very Good', tone: 'good' },
    description: 'Response rate indicates the percentage of recipients who replied to your outreach.',
    byPeriod: {
      '12m': { value: '89%', status: { label: 'Very Good', tone: 'good' } },
      '3m': { value: '84%', status: { label: 'Good', tone: 'good' } },
      '30d': { value: '71%', status: { label: 'Dipping', tone: 'warning' } },
    },
    explanation:
      'The 92% response rate is a crucial metric: almost everyone you reach out to replies. It has slipped to 71% in the last 30 days, mostly in cold outreach, so check those sequences first.',
  },
  {
    id: 'exchange',
    label: 'Email Exchange Rate',
    value: '1,198',
    status: { label: 'High', tone: 'neutral' },
    description: 'Email exchange rate reflects the percentage of emails that turn into a back-and-forth.',
    byPeriod: {
      '12m': { value: '1,042' },
      '3m': { value: '318' },
      '30d': { value: '96' },
    },
    explanation:
      '1,198 email exchanges is high for your team size. Most come from renewals and support threads, which keeps accounts warm without extra outreach.',
  },
  {
    id: 'nps',
    label: 'Net Promoter Score',
    value: '75',
    status: { label: 'High', tone: 'neutral' },
    description: 'Net Promoter Score gauges customer loyalty by asking how likely they are to recommend you.',
    byPeriod: {
      '12m': { value: '73' },
      '3m': { value: '70' },
      '30d': { value: '68', status: { label: 'Steady', tone: 'neutral' } },
    },
    explanation:
      'An NPS of 75 puts you well above the SaaS average of about 40. Promoters mention support speed most; detractors mention onboarding.',
  },
  {
    id: 'retention',
    label: 'Customer Retention Rate',
    value: '85%',
    status: { label: 'Excellent', tone: 'good' },
    description: 'Customer retention rate measures the percentage of customers who stay with you over time.',
    byPeriod: {
      '12m': { value: '86%' },
      '3m': { value: '88%' },
      '30d': { value: '91%' },
    },
    explanation:
      '85% retention means most customers renew. It has been rising lately (91% in the last 30 days), helped by the new onboarding flow.',
  },
];

const OVERVIEW_PERIODS: PeriodOption[] = [
  { id: 'all', label: 'All Time' },
  { id: '12m', label: '12m', name: 'Last 12 months' },
  { id: '3m', label: '3m', name: 'Last 3 months' },
  { id: '30d', label: '30d', name: 'Last 30 days' },
];

function OverviewCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const onRefresh = () => new Promise<void>((res) => setTimeout(res, 900));
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center px-4 pt-12">
      <OverviewCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        metrics={OVERVIEW_1_METRICS}
        periods={OVERVIEW_PERIODS}
        onRefresh={onRefresh}
        variant={variant}
      />
    </div>
  );
}

/* ========================================================================== */
/* 13. overview-card-2                                                        */
/* ========================================================================== */

interface Overview2Metric {
  id: string;
  label: string;
  value: string;
  unit?: string;
  color: string;
  change?: { label: string; tone: 'up' | 'flat' | 'down' };
  byPeriod?: Record<
    string,
    { value: string; change?: { label: string; tone: 'up' | 'flat' | 'down' } }
  >;
  explanation?: string;
}

const oc2TopBtn = cn(
  'grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  FOCUS_RING
);
const oc2CloseBtn = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
  FOCUS_RING
);
const oc2DotColor = {
  up: 'bg-[var(--success)]',
  flat: 'bg-[var(--warning)]',
  down: 'bg-destructive',
};

function OverviewCard2({
  metrics,
  periods = [],
  defaultPeriod,
  onPeriodChange,
  onRefresh,
  explain,
  answerLabel = 'AI explanation',
  label = 'Overview',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: {
  metrics: Overview2Metric[];
  periods?: PeriodOption[];
  defaultPeriod?: string;
  onPeriodChange?: (periodId: string) => void;
  onRefresh?: (periodId: string) => Promise<void> | void;
  explain?: (metric: Overview2Metric, periodId: string) => Promise<string>;
  answerLabel?: string;
  label?: string;
  variant?: BatchVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTip(rootRef);
  const [live, setLive] = useState('');
  const demoFlag = useRef(false);
  const announce = (msg: string) => {
    if (!demoFlag.current) setLive(msg);
  };

  const [sim, setSim] = useState<string | null>(null);
  const [period, setPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? '');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activePeriodIdx = Math.max(
    periods.findIndex((p) => p.id === period),
    0
  );
  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = tabRefs.current[activePeriodIdx];
    if (el) setPillRect({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activePeriodIdx, periods.length]);

  const selectPeriod = (id: string) => {
    if (id !== period) {
      setPeriod(id);
      onPeriodChange?.(id);
    }
  };

  const [refreshing, setRefreshing] = useState(false);
  const refreshIconRef = useRef<SVGSVGElement>(null);
  const handleRefresh = async () => {
    if (refreshing || !onRefresh) return;
    setRefreshing(true);
    const anim = prefersReducedMotion()
      ? undefined
      : refreshIconRef.current?.animate(
          [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
          { duration: 800, iterations: Infinity, easing: EASE.inOut }
        );
    try {
      await onRefresh(period);
      announce('Updated.');
    } catch {
      announce("Couldn't refresh. Try again.");
    } finally {
      anim?.cancel();
      setRefreshing(false);
    }
  };

  const [selectedId, setSelectedId] = useState(metrics[0]?.id);
  const activeMetric = metrics.find((m) => m.id === selectedId) ?? metrics[0];
  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const reqIdRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);
  const hasAI = !!explain || metrics.some((m) => m.explanation);

  const askAI = async (metric: Overview2Metric) => {
    const id = ++reqIdRef.current;
    setSelectedId(metric.id);
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordCount(0);
    let text = '';
    try {
      text = explain
        ? await explain(metric, period)
        : await new Promise<string>((res) =>
            setTimeout(() => res(metric.explanation ?? 'No explanation for this metric yet.'), 1300)
          );
    } catch {
      text = 'Something went wrong. Please try again.';
    }
    if (id === reqIdRef.current) {
      setAiText(text);
      if (prefersReducedMotion()) {
        setWordCount(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(text);
    }
  };

  const closeAI = () => {
    reqIdRef.current++;
    setAiOpen(false);
    setAiState('idle');
  };

  const toggleMetricAI = (metric: Overview2Metric) => {
    stopDemo();
    if (aiOpen && selectedId === metric.id) closeAI();
    else void askAI(metric);
  };

  useEffect(() => tip.refresh(), [aiOpen, selectedId, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let count = 0;
    const id = window.setInterval(() => {
      count += 2;
      setWordCount(count);
      if (count >= tokens.length) {
        window.clearInterval(id);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(id);
  }, [aiState, tokens.length]);

  const [demoOn, setDemoOn] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const demoActionsRef = useRef({
    choosePeriod: selectPeriod,
    askAI,
    closeAI,
    metrics,
    periods,
  });
  useLayoutEffect(() => {
    demoActionsRef.current = {
      choosePeriod: selectPeriod,
      askAI,
      closeAI,
      metrics,
      periods,
    };
  });

  const stopDemo = () => {
    if (demoFlag.current) {
      demoFlag.current = false;
      setDemoOn(false);
      setSim(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoFlag.current = true;
    setDemoOn(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (active && demoFlag.current ? res() : rej('stop')), ms)
      );
    const pulse = async (key: string) => {
      setSim(key);
      await wait(450);
      setSim(null);
    };
    const cur = () => demoActionsRef.current;
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (const p of [...cur().periods.slice(1), cur().periods[0]]) {
            if (!p) break;
            cur().choosePeriod(p.id);
            await wait(1100);
          }
          const [first, , third] = cur().metrics;
          if (first) {
            await pulse('ai');
            void cur().askAI(first);
            await wait(6500);
          }
          if (third) {
            await pulse(`card:${third.id}`);
            void cur().askAI(third);
            await wait(6500);
          }
          cur().closeAI();
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      active = false;
      demoFlag.current = false;
      setDemoOn(false);
      setSim(null);
    };
  }, [autoplay, demoTick]);

  const resetDemo = () => {
    stopDemo();
    closeAI();
    setSelectedId(metrics[0]?.id);
    setPeriod(defaultPeriod ?? periods[0]?.id ?? '');
  };
  const replayDemo = () => {
    resetDemo();
    setDemoTick((n) => n + 1);
  };

  useDemo({ demoRef, onDemoChange }, demoOn, {
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: resetDemo,
  });

  if (!activeMetric) return null;

  const isThinking = aiState === 'thinking';

  const aiDrawer = hasAI && (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : '-mt-4 grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="min-h-0 overflow-hidden p-px">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={isThinking || aiState === 'answering'}
          className={cn(
            'shadow-xs',
            isModern
              ? 'rounded-xl border-[0.5px] border-border bg-sidebar p-1'
              : 'overflow-hidden rounded-lg border-[0.5px] border-border bg-background'
          )}
        >
          <div
            className={cn(
              'flex items-center gap-2 py-2 pr-2 pl-3.5',
              !isModern && 'border-b-[0.5px] border-border'
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-4 shrink-0 bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{ backgroundImage: AI_SPARKLE_URL, backgroundSize: '14px 14px' }}
            />
            <h3
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-oc2-shimmer'
              )}
              style={{
                backgroundImage: AI_GRADIENT_URL,
                backgroundSize: isThinking ? '300% 100%' : 'cover',
                backgroundPosition: 'center',
              }}
            >
              {answerLabel}
              <span className="sr-only">: {activeMetric.label}</span>
            </h3>
            <button
              type="button"
              aria-label="Close explanation"
              data-tip="Close"
              onClick={() => {
                stopDemo();
                closeAI();
              }}
              className={oc2CloseBtn}
            >
              <X {...ICON_1PX} />
            </button>
          </div>
          <div
            className={cn(
              'px-4 py-3.5',
              isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
            )}
          >
            {isThinking ? (
              <div aria-hidden="true" className="flex flex-col gap-2.5 py-1">
                {[94, 100, 62].map((w, i) => (
                  <span
                    key={i}
                    className="rui-oc2-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-5 text-pretty text-foreground">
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
        </section>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      data-style={resolved}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn(
        'rui-overview-card-2 @container/oc2 relative flex w-full max-w-[640px] flex-col gap-4 text-left',
        className
      )}
    >
      <style>{`
        @keyframes rui-oc2-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-oc2-shimmer { animation: rui-oc2-sweep 1.6s linear infinite; }
        .rui-oc2-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-oc2-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-oc2-shimmer, .rui-oc2-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {periods.length > 1 ? (
          <div
            role="tablist"
            aria-label="Period"
            onKeyDown={(e) => {
              stopDemo();
              const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              let next = -1;
              if (dir) next = (activePeriodIdx + dir + periods.length) % periods.length;
              else if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = periods.length - 1;
              if (next < 0) return;
              e.preventDefault();
              selectPeriod(periods[next].id);
              tabRefs.current[next]?.focus();
            }}
            className="relative inline-flex max-w-full rounded-lg bg-muted p-[3px]"
          >
            {pillRect && (
              <span
                aria-hidden="true"
                className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-3px))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
                style={{ left: pillRect.left, width: pillRect.width }}
              />
            )}
            {periods.map((p, idx) => {
              const selected = idx === activePeriodIdx;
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
                    selectPeriod(p.id);
                  }}
                  className={cn(
                    'relative z-10 h-6 cursor-pointer rounded-[max(0px,calc(var(--radius)-3px))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                    selected
                      ? 'text-foreground'
                      : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground',
                    !pillRect && selected && 'bg-background shadow-xs',
                    FOCUS_RING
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
          {hasAI && (
            <button
              type="button"
              aria-label={`Ask AI about ${activeMetric.label}`}
              data-tip={aiOpen ? 'Hide AI explanation' : 'Ask AI'}
              aria-expanded={aiOpen}
              aria-controls={`${uid}-a`}
              data-sim={sim === 'ai' ? '' : undefined}
              onClick={() => (aiOpen ? (stopDemo(), closeAI()) : toggleMetricAI(activeMetric))}
              className={oc2TopBtn}
            >
              <Bot {...ICON_1PX} />
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              aria-label="Refresh"
              data-tip="Refresh"
              aria-busy={refreshing}
              onClick={() => {
                stopDemo();
                void handleRefresh();
              }}
              className={oc2TopBtn}
            >
              <RefreshCw ref={refreshIconRef} {...ICON_1PX} />
            </button>
          )}
        </div>
      </div>

      <ul
        aria-label="Metrics"
        aria-busy={refreshing}
        className="m-0 grid list-none grid-cols-1 gap-3 p-0 @[480px]/oc2:grid-cols-2"
      >
        {metrics.map((m) => {
          const mPeriod = m.byPeriod?.[period] ?? m;
          const isSelected = aiOpen && selectedId === m.id;
          const content = (
            <>
              <span
                className={cn(
                  'block text-xs leading-4 font-[440] text-pretty text-muted-foreground',
                  isModern && 'px-2.5 pt-1.5 pb-1'
                )}
              >
                {m.label}
              </span>{' '}
              <span
                className={cn(
                  'flex items-center gap-3',
                  isModern && 'rounded-lg border-[0.5px] border-border bg-background px-3 py-2.5 shadow-xs'
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-xs"
                  style={{ background: m.color }}
                />
                <span
                  key={`${period}-${mPeriod.value}`}
                  className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5 text-sm leading-5 transition-[opacity,filter] duration-(--dur-base) ease-(--ease-out) starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none"
                >
                  <span className="font-mono text-foreground tabular-nums">{mPeriod.value}</span>{' '}
                  {m.unit && <span className="text-muted-foreground">{m.unit}</span>}
                </span>{' '}
                {mPeriod.change && (
                  <span className="flex shrink-0 items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
                    <span
                      aria-hidden="true"
                      className={cn('size-1.5 rounded-full', oc2DotColor[mPeriod.change.tone])}
                    />
                    {mPeriod.change.label}
                    <span className="sr-only">, {mPeriod.change.tone}</span>
                  </span>
                )}
              </span>
            </>
          );

          const cardBase = cn(
            'flex w-full flex-col text-left transition-[background-color,border-color,box-shadow] duration-(--dur-fast)',
            isModern
              ? 'gap-0 rounded-xl border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
              : 'gap-3 rounded-lg border-[0.5px] border-border bg-card px-3.5 py-3 shadow-xs'
          );

          return (
            <li key={m.id} className="min-w-0">
              {hasAI ? (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-controls={`${uid}-a`}
                  data-sim={sim === `card:${m.id}` ? '' : undefined}
                  onClick={() => toggleMetricAI(m)}
                  className={cn(
                    cardBase,
                    'cursor-pointer',
                    isModern
                      ? 'hover:bg-muted data-sim:bg-muted'
                      : 'hover:bg-muted/50 data-sim:bg-muted/50',
                    isSelected &&
                      'border-[color-mix(in_oklab,var(--foreground)_30%,var(--border))] shadow-sm',
                    FOCUS_RING
                  )}
                >
                  {content}
                </button>
              ) : (
                <div className={cardBase}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>

      {aiDrawer}
      {tip.node}
    </div>
  );
}

const OVERVIEW_2_METRICS: Overview2Metric[] = [
  {
    id: 'companies',
    label: 'Total Companies in Portfolio',
    value: '430',
    unit: 'Companies',
    color: '#8b5cf6',
    change: { label: '+10.5%', tone: 'up' },
    byPeriod: {
      '12m': { value: '412', change: { label: '+8.1%', tone: 'up' } },
      '3m': { value: '398', change: { label: '+2.4%', tone: 'up' } },
      '30d': { value: '391', change: { label: '0.0%', tone: 'flat' } },
    },
    explanation:
      '430 companies is 10.5% more than a year ago: 52 new investments against 11 exits. Most of the growth is seed-stage software, so expect more follow-on requests next year.',
  },
  {
    id: 'tech',
    label: 'Total Technology Companies',
    value: '312',
    unit: 'Companies',
    color: '#22c55e',
    change: { label: '-1.3%', tone: 'down' },
    byPeriod: {
      '12m': { value: '305', change: { label: '-0.6%', tone: 'down' } },
      '3m': { value: '301', change: { label: '+1.1%', tone: 'up' } },
      '30d': { value: '298', change: { label: '-0.3%', tone: 'down' } },
    },
    explanation:
      "Technology is 73% of the portfolio, slightly down (1.3%) as four hardware companies were sold. The share is still well above the 60% target, so there's room to add healthcare and climate.",
  },
  {
    id: 'growth',
    label: 'Average Quarter Growth',
    value: '+2.02%',
    unit: 'vs Last Quarter',
    color: '#ef4444',
    change: { label: '+20.1%', tone: 'up' },
    byPeriod: {
      '12m': { value: '+1.84%', change: { label: '+12.4%', tone: 'up' } },
      '3m': { value: '+2.31%', change: { label: '+14.3%', tone: 'up' } },
      '30d': { value: '+0.72%', change: { label: '-4.0%', tone: 'down' } },
    },
    explanation:
      'Companies grew 2.02% a quarter on average, a fifth faster than before. Ten companies drive half of it; the rest are flat, so the average hides a long tail worth reviewing.',
  },
  {
    id: 'invested',
    label: 'Total Investment',
    value: '$71,920,430',
    unit: 'Invested',
    color: '#3b82f6',
    change: { label: '-11.6%', tone: 'down' },
    byPeriod: {
      '12m': { value: '$18,402,000', change: { label: '-6.2%', tone: 'down' } },
      '3m': { value: '$4,110,500', change: { label: '-15.0%', tone: 'down' } },
      '30d': { value: '$1,250,000', change: { label: '0.0%', tone: 'flat' } },
    },
    explanation:
      '$71.9M invested so far, with new deployment down 11.6% as the fund keeps reserves for follow-ons. At this pace the remaining capital lasts about two more years.',
  },
];

function OverviewCard2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const onRefresh = () => new Promise<void>((res) => setTimeout(res, 900));
  return (
    <div className="flex min-h-[470px] w-full items-start justify-center px-4 pt-12 pb-8">
      <OverviewCard2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        metrics={OVERVIEW_2_METRICS}
        periods={OVERVIEW_PERIODS}
        onRefresh={onRefresh}
        variant={variant}
      />
    </div>
  );
}

/* ========================================================================== */
/* Batch 4 Export                                                             */
/* ========================================================================== */

export const BATCH_4: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'gallery-card-4': GalleryCard4Demo,
  'integration-cards-1': IntegrationCards1Demo,
  'integration-cards-2': IntegrationCards2Demo,
  'integration-dropdown': IntegrationDropdownDemo,
  'list-item-card-1': ListItemCard1Demo,
  'login-modal-1': LoginModal1Demo,
  'marquee-app-dock': MarqueeAppDockDemo,
  'mention-menu-1': MentionMenu1Demo,
  'model-fusion-menu-1': ModelFusionMenu1Demo,
  'note-action-dropdown': NoteActionDropdownDemo,
  'note-editor-dropdown': NoteEditorDropdownDemo,
  'overview-card-1': OverviewCard1Demo,
  'overview-card-2': OverviewCard2Demo,
};
