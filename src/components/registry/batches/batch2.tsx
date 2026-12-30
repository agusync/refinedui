import React, {
  createElement,
  Fragment,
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
import { createPortal } from 'react-dom';
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Blocks,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  CirclePlus,
  Clapperboard,
  Code,
  Component,
  Copy,
  CornerDownLeft,
  Download,
  Ellipsis,
  File,
  FileText,
  Hammer,
  Hash,
  Image,
  Info,
  Link,
  Link2,
  ListFilter,
  LoaderCircle,
  Mail,
  MapPin,
  MessageCircle,
  PanelsTopLeft,
  Plus,
  RectangleHorizontal,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Search,
  Share,
  Share2,
  Sparkles,
  SquareUser,
  Store,
  Undo2,
  UserRound,
  Users,
  X,
} from 'lucide-react';

// ============================================================================
// Shared foundation helpers (1:1 from RefinedUI bundle)
// ============================================================================

function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(' ');
}

const SPRING_EASE =
  'linear(0, 0.015, 0.055, 0.114, 0.186, 0.267, 0.352, 0.438, 0.522, 0.602, 0.677, 0.746, 0.808, 0.862, 0.909, 0.949, 0.982, 1.008, 1.029, 1.045, 1.056, 1.063, 1.067, 1.068, 1.067, 1.064, 1.06, 1.055, 1.05, 1.044, 1.038, 1.032, 1.027, 1.022, 1.017, 1.013, 1.009, 1.006, 1.003, 1.001, 1)';

const MOTION_DUR = { fast: 140, base: 240, slow: 420, spring: 520 };
const MOTION_EASE = {
  out: 'cubic-bezier(.22,1,.36,1)',
  layout: 'cubic-bezier(.32,.72,0,1)',
  inOut: 'cubic-bezier(.65,0,.35,1)',
  get spring() {
    return typeof CSS !== 'undefined' &&
      CSS.supports('transition-timing-function', 'linear(0, 1)')
      ? SPRING_EASE
      : 'cubic-bezier(.34,1.36,.64,1)';
  },
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const subscribeStyle = (cb: () => void) => {
  if (typeof MutationObserver === 'undefined') return () => {};
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-style'],
    subtree: true,
  });
  return () => obs.disconnect();
};

function useResolvedStyle(
  ref: React.RefObject<HTMLElement | null>,
  variant?: 'classic' | 'modern'
): 'classic' | 'modern' {
  const getSnapshot = useCallback(() => {
    const s = ref.current?.parentElement
      ?.closest('[data-style]')
      ?.getAttribute('data-style');
    return s === 'modern' || s === 'classic' ? s : null;
  }, [ref]);
  const inherited = useSyncExternalStore(subscribeStyle, getSnapshot, () => null);
  return variant ?? inherited ?? 'classic';
}

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset: () => void;
}

function useDemoHandle(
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
  const onChangeRef = useRef(onDemoChange);
  useLayoutEffect(() => {
    actionsRef.current = actions;
    onChangeRef.current = onDemoChange;
  });
  useImperativeHandle(
    demoRef,
    () => ({
      play: () => actionsRef.current.play(),
      pause: () => actionsRef.current.pause(),
      replay: () => actionsRef.current.replay(),
      reset: () => actionsRef.current.reset(),
    }),
    []
  );
  useEffect(() => {
    onChangeRef.current?.(playing);
  }, [playing]);
}

function getScale(el: HTMLElement | null): number {
  return (el && el.offsetWidth && el.getBoundingClientRect().width / el.offsetWidth) || 1;
}

function useTooltip(containerRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState({
    text: '',
    x: 0,
    y: 0,
    below: false,
    align: 'center' as 'start' | 'center' | 'end',
    show: false,
  });
  const targetRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef(0);
  const lastHideRef = useRef(0);

  const measure = useCallback(
    (el: HTMLElement, show: boolean) => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;
      const scale = getScale(containerRef.current);
      const rect = el.getBoundingClientRect();
      const rel = {
        left: (rect.left - containerRect.left) / scale,
        right: (rect.right - containerRect.left) / scale,
        top: (rect.top - containerRect.top) / scale,
        bottom: (rect.bottom - containerRect.top) / scale,
      };
      const width = containerRect.width / scale;
      const below = rel.top < 36;
      const align = width - rel.right < 48 ? 'end' : rel.left < 48 ? 'start' : 'center';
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
    [containerRef]
  );

  const showTip = (el: HTMLElement, immediate = false) => {
    window.clearTimeout(timerRef.current);
    const fast = tip.show || performance.now() - lastHideRef.current < 400;
    const run = () => {
      targetRef.current = el;
      measure(el, true);
    };
    if (immediate || fast) run();
    else timerRef.current = window.setTimeout(run, 450);
  };

  const hideTip = () => {
    window.clearTimeout(timerRef.current);
    if (targetRef.current) lastHideRef.current = performance.now();
    targetRef.current = null;
    setTip((prev) => ({ ...prev, show: false }));
  };

  const refresh = useCallback(() => {
    if (targetRef.current) measure(targetRef.current, true);
  }, [measure]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const tx = tip.align === 'end' ? '-100%' : tip.align === 'start' ? '0' : '-50%';

  return {
    handlers: {
      onPointerOver: (e: React.PointerEvent) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
        if (el && !(el as HTMLButtonElement).disabled) showTip(el);
        else hideTip();
      },
      onPointerLeave: hideTip,
      onFocus: (e: React.FocusEvent) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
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

const iconProps = { strokeWidth: 1, absoluteStrokeWidth: true };
const focusRing =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';

const AI_BADGE_IMG =
  'url(data:image/webp;base64,UklGRsIDAABXRUJQVlA4TLYDAAAvG8AGEPcHSZIkR0pmdu2iNXyLr/MDjCun1bKrKr8BOZIkRVJkdS8cvu95Up3+AjBDQcKtbVu1so591whtgMpompxB/pV7zzkQamsL29wqKFGQoqCpg0ZBVwU9U7AzBV0dZAo2CTgoc5AogChIp4D4y+82MQogTUVn7bbQf8qvnf1JJwSIoFRKo7FG4v8IW1u5AZo3ml7T0rfKBVHQAUIjZVhRhoQC5VYq8EKCVmmGBemFRi9ZxiNgXBbKzjJpwIGAgSsA/9JDaSpPV0xoSQ5DZjgUrnEQYGXEUaJwxhkFFIEMoJkijcw/HP7rDrbJVAxXDHFJAMEQy12AwzTIASeVkGm7VAMKJRCOUgQJKJjAFkIwEgWQnSzbwkXcQABFqHALp6jEmfV4zsNkktYak0zneaCe7CE0LFSahztwa9wKgVngJgvpNJXOQIRwGPpzpi0Zeccm71npPkfl6YYIzCUs1+HAihcstBpIkGeP1mYump6HF8MYb/yvN2WdlcnroQ4KB8PLi/usevjsGh/LxG9ffPbnmDV+lbuW7urlJsnYt3KsfhGbNCfr8g2oWrHlN8In/BL0mwUt1IA72xVH6l5N0IAlYLAB1WzxqV85CEv670J3YDes/r558sKqEyS35SOvHrm+fjLXHz+/DzzmyqFvulrc25erPbZew/LJ1uFF+/YTYu5489trtVvdujW4vfsZBv3U8V/H7fR/fwuCj0pei4ONK6Q0i4rpxazabVx3pFth07Ye49wMZ+yyKX987Zd+P4dzxPrrhy+Lx4hRfU8+AXnHeQRIlCTZtC3btm3btm3btm3btp6t+2zbtq253HvdP4jo/wQA4stXYBMvXdyM8xfOITt59szpUydw3Lm7zvFjR5eWjhw+dHA/lrnbt26ugavXDuzbu+fG9V1YpmbnF9YB2L1j+07APjk9s7gBbNm2FcfE8NCfjf79BezODU0jg783gP846t0am0cHNsJZl53p7tfS2o+kNi8ny8XDP6ytD9+3mur8XHtHV5+g0PbuX1g4Pn/5qqZeVVBu5+Dk6Rsc0tnR1dMbuQ4LGzuXqIiqRmFZhW1qhpf3WGBAeERU9Pia18ysYtwCwiqaRaWVNilp6XGxMfEJiUnJa4Duxcc3PPxCylrFJYZGxiamZuYWllbWgJHzLZ+gnJK2jp6uvsGPn4D7Ha+0jKyigrzCd0D54ZO4hKSk1HtA+5KegZHpFSCmoaakoqBFBaREhCSAnIyAmBzd82dPn6B79PDBY3Rw/x7gBQ==)';

const AI_TEXT_IMG_CW =
  'url(data:image/webp;base64,UklGRpwEAABXRUJQVlA4IJAEAAAQIgCdASrwAIcAPm0ylUgkJbCjpzM6chANiUl/737gJX4g8HxMjQOZMjifJzL598JyR+3ov125d/5gND64ned07iBEeUw4iOJ85PmqipEqXICkyJs7laZCkntz+6eOFdCDqfs+r5ZkqiU2JN2T//8oAD0jaXWOEDSY8WrrY9npN//bDFL8nS/5Tq+CNpSddoODqmJHk+IJ+XE/aJw00YxaMLrs8Czp9UCNdWnEIA/6S2vvZao9VZrjiflqRbI1/BEmnXlHlMr8T8oSbMWOJ4+wu+eve4e63sV5kw3ddZrLDFK/yf7//OjltqP2/IZ6WxxbwSoaLihnSBtQvMXHk7mH6KN0ZgdMG26lLNN6EpZvmz/HiemqjuwmQAD+64LtWy3+Sn+IL27yz/I+N+W9cPk7lDH4HApj9I2UKuqZKOm/2QDtxP+POT/CFWfH1bRvwInAQLfi4gr0nQXZr2RyinaeMZhcVEsjM+AHgxHMyLtiNoApL/t6iD6ZoIcfn0tV4+v9tSIUosRtz/2c0jT2Gp/W6PRZrzOyS6FPiKhMF67eOu9c2LUp0ArMCfqLzzoQwKUyDotdp9dDEFEgSqJWHUSU7adgSKbn61E2dR1TM4GqoNZjgw9S6TpcOEgTNF8DaPZEjJwxUbYJNEIusw/KnDTiXtI4RdxX2IXsyYHu88bnEwxladppjPAunYLBWgb0JCiugjzEtmB/Ngmife/C/eE5FoHunl8qDKT8DDWPBkSmWm35sUBvcadHTpdDZkTpmhBJ1cnR0/NVnKnu7f1YB9SLBob0z1l50BusMu0xHf2cWFhlYldq+1o3UoLYXt6DQNvE1EJnIBC51jUwbjEx61cS6O80gS4gczErxuFkA5M1CIFXazhT6LsQjHmmM2CPfXGFPaarvxWBpZfwZURplKDupdnpgRmigMcHXSlbJUdyggEvUIgcEPosoWjMUewJRUwEr5Qu54UlKNjaGkZtx3yWNWjbqei0sfQuJqgeB+d2Suo4B15bWTXDN3Iah3l2XNLNlljmZQI/9J2tIVXnX4pq7QZYJIQGFxpPegY8jmCAllkdHe5Lt8bNALNLyH8a3Z4f7FcnqxyACn9m10Z5qgxQNSLbtNXzJZM9qcEo9oMSColJoYPXv2Oq6UonFgCZXZhBQ5cmUwGWPVYuGO44TJcaqy6mPlhiztS0CG+xppFcqIV4dd3+gsHzL0NPfzX7t3X4mUGXwTFxh7jHN9cjtMzGysjTlb6A98yOGA0ythZ9kczIy+CbDjM0Lnntl1s9Cg7ToG5eItkbVYKXto+/wEQ1LqfO7eDCbprOh7EFZtsnOJHl834UbgCf3lvQQeQ0U5F5wFQqwtsuhmDcR1niQATBj4Q5XBW1BdCC2a9h0PJtBtxJUBgyyA2oqBF1fKUcnYOYJbRESHUiXy9xvVbESvD/SOPbBMqVqoETDRCElfBWBvutA0/85LasqRdTjFoOdHmoqB3I52NDKIZ5HcF1gbhbWHE4PCgEpSjFcru3H2qACb2CvX9rSYN3Ma5EOSNbs2Sjb15jlL1HLNAy/XAEpeQA)';

const AI_TEXT_IMG_CRM =
  'url(data:image/webp;base64,UklGRjQEAABXRUJQVlA4ICgEAADwHACdASrwAIcAPpFCm0qlri8iJzM6ceASCU3Xpg0ktT3xShtgDrrTDXjJvMIwzh1AI///MBof3E23WAazL4BZXrtw2nsT4yF4G7O1VQV977Tq8Hqfs+r546sHaL/n///3DozXOepJtbQJdeSf18b5yJ//6hYmqcf1ZVl2RovOv2F5DjGL1apd0WOquwppP0SUL+KTaHQtxw20rdWE1r3L/b+cSTz6hN5lHC5TmsHYW1w3Tf/+bzoeoVh///VJVHx7v7/6CzoRS5Cyliy0/InaMv/9n/vcoqsRRsn+vnHuf18RdcnXD0PDz6HSvzP0DKAA/udunwXf+dtT/EBlfajTNq7soBIMqByxiOi6i+0bDCMjt8fbuGjOm5SyBfQfJgj0e+UXaY1ZTHC2UK72vlOH+ylvu0EYeLuNUHxy1V7T2zDbMnKo5EfkJ2eERPPS4BrRDTVqG3Q4hWEsa1Ve5b1Ea9Qu6TPsATPt0JIprelxls6oPEoftI8/qr84UrtwqAAMD0gGZT+g6WDSJcC6f3KK/B9IxbumlFIaKLflkScodorBcAw55DgEa/uXj81IPFKeDBSYFE5hdBEXA9OjE+LWEPoziC0QpsXefguwcs4W0sH4Cuo2BXXiJMqVAHc5/nBOrgif9hr1LGpWBGN+sjDBlpRXOOIq3ig0A77ojvHucFqM20p+28CK70tfRo+1OL9A3Z0gcxOnX62APOvKbKKfG1bjARBpjc/SQTotB+OLt5PH7R+euJicOqaNKadqmmJhCSxVGT7zz9kznkuW1JvPy+Ekc9ojpcMQ4AUYyAqNe/cZVpdKOmJ/EaK3ivarWXexNgJZModzKMkHyj1ty8BvReYpVp5i8kYSGOiBotnpvJJ57aQDw+eNkkAbw6XXrxfWKyte/O8rOO8V0NYMyoKsMfhi/siapyWiR0WwVVWM8YLjiiKn9xYAd29FqzQQLp79kBP5MbyC1dG3fcnbkaFSmN6fW0i59xoxGfHePFYbyZnVmxRucJbPdf8kxET+8wDQK07Z08Akt5ZlJQYFlc8ZsI0rqEikUImUG5UPKk6rwiOkauhlNPqMA28xGhTrvzLD9V+rCB91J/vT2pwcaA6iaQ+xHdLIxTjJqVsqeEjGkQWDc8LVqmO1M4eriRtrACoY++qJClp2LFUKDyopbACgZHb3h9/xZD4raQKPq/aAJkFOas9NLlhPKy8SsyjPq+THd733Uy3A9k1OUANI1uwKFDpJnNob1LFsCCPm/t3+szuOH6mpxnWMkBQgfgRKs/9kASs1bhV2rFalvdG+X2eZnkwr07fjIejpI0fBne2vEHGOP8tdWkRfexvCwqnp3TT7yKJ6VztbXXe9DbIdiJFOCrtlAuL0gcKUYGi8mKzMpaqT6U754iUuA6eEV/kwmWv6YVjiSIAAAA==)';

// ============================================================================
// 1. code-window-1
// ============================================================================

const cwBtnClass = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted [&_svg]:size-3.5',
  focusRing
);

interface CodeWindow1Props {
  title: string;
  code: string;
  icon?: React.ReactNode;
  explain?: (code: string) => Promise<string>;
  explanation?: string;
  answerLabel?: string;
  onCopy?: (code: string) => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CodeWindow1({
  title,
  code,
  icon,
  explain,
  explanation,
  answerLabel = 'AI explanation',
  onCopy,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CodeWindow1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const lines = code.split('\n');
  const tip = useTooltip(rootRef);
  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);
  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    onCopy?.(code);
    announce('Code copied.');
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [scanLine, setScanLine] = useState(-1);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);

  const askAI = async () => {
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = explain
        ? await explain(code)
        : await new Promise<string>((r) => setTimeout(() => r(explanation ?? ''), 1400));
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(res);
    }
  };

  const closeAI = () => {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
    setScanLine(-1);
  };

  useEffect(() => tip.refresh(), [copied, aiOpen, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'thinking' || prefersReducedMotion()) return;
    let i = 0;
    const t = window.setInterval(() => {
      setScanLine((i++ % (lines.length + 3)) - 1);
    }, 90);
    return () => {
      window.clearInterval(t);
      setScanLine(-1);
    };
  }, [aiState, lines.length]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ askAI, close: closeAI });
  useLayoutEffect(() => {
    demoActionsRef.current = { askAI, close: closeAI };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          demoActionsRef.current.askAI();
          await wait(9000);
          demoActionsRef.current.close();
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, playNonce]);

  const replay = () => {
    stopAuto();
    closeAI();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset: () => {
      stopAuto();
      closeAI();
    },
  });

  const isThinking = aiState === 'thinking';

  const header = (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-3 pr-3 pl-4',
        isModern ? 'min-h-10 py-2' : 'min-h-11 border-b-[0.5px] border-border bg-background py-2.5'
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-4"
        >
          {icon ?? <Code {...iconProps} />}
        </span>
        <h3
          id={`${uid}-t`}
          className="m-0 text-sm leading-5 font-[440] break-words text-foreground"
        >
          {title}
        </h3>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {(explain || explanation) && (
          <button
            type="button"
            aria-label="Explain this code with AI"
            data-tip={aiOpen ? 'Hide explanation' : 'Explain with AI'}
            aria-expanded={aiOpen}
            aria-controls={`${uid}-a`}
            onClick={() => {
              stopAuto();
              if (aiOpen) closeAI();
              else askAI();
            }}
            className={cwBtnClass}
          >
            <Bot {...iconProps} />
          </button>
        )}
        <button
          type="button"
          aria-label={copied ? 'Copied' : 'Copy code'}
          data-tip={copied ? 'Copied' : 'Copy'}
          onClick={() => {
            stopAuto();
            void handleCopy();
          }}
          className={cwBtnClass}
        >
          {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
        </button>
      </div>
    </div>
  );

  const pre = (
    <pre
      aria-labelledby={`${uid}-t`}
      tabIndex={0}
      className={cn(
        'm-0 overflow-x-auto p-5 font-mono text-sm leading-[1.8] break-words whitespace-pre-wrap text-foreground',
        focusRing,
        isModern ? 'rounded-lg border-[0.5px] border-border bg-background shadow-xs' : 'bg-sidebar'
      )}
    >
      <code className="block">
        {lines.map((line, idx) => (
          <span
            key={idx}
            className={cn(
              '-mx-2 block rounded-xs px-2 transition-[background-color] duration-300 ease-(--ease-out)',
              scanLine >= 0 &&
                Math.abs(scanLine - idx) <= 1 &&
                'bg-[color-mix(in_oklab,var(--ai)_9%,transparent)]'
            )}
          >
            {line || ' '}
          </span>
        ))}
      </code>
    </pre>
  );

  const aiPanel = (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        isModern && '-mt-1'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={aiState === 'thinking' || aiState === 'answering'}
          className={cn(
            'bg-background',
            isModern ? 'mt-1 rounded-lg border-[0.5px] border-border' : 'border-t-[0.5px] border-border'
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-contain bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h4
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cw-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CW,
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
              onClick={() => {
                stopAuto();
                closeAI();
              }}
              className={cwBtnClass}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-2.5 py-1.5">
                {[92, 100, 64].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cw-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-code-window relative flex w-full max-w-[600px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-sidebar',
        className
      )}
    >
      <style>{`
        @keyframes rui-cw-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cw-shimmer { animation: rui-cw-sweep 1.6s linear infinite; }
        .rui-cw-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cw-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cw-shimmer, .rui-cw-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {header}
      {pre}
      {aiPanel}
      {tip.node}
    </div>
  );
}

const CW1_DEMO_CODE = `import { SuggestionCards } from "@/refined/components/ai-suggestion-cards"
import { useSuggestions } from "@/lib/agents"

export function AgentInbox() {
  const { items, accept, dismiss } = useSuggestions("sales")

  return (
    <SuggestionCards
      items={items}
      onAccept={(item) => accept(item.id)}
      onDismiss={(item) => dismiss(item.id)}
    />
  )
}`;

const CW1_DEMO_EXPLANATION =
  "AgentInbox shows what your sales agent has drafted as a stack of suggestion cards. useSuggestions loads the drafts and gives back accept and dismiss; each card's buttons call them with that suggestion's id, so accepting applies the draft and dismissing removes it. SuggestionCards handles the rest: browsing, copying, regenerating and the keyboard shortcuts.";

function CodeWindow1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[620px] w-full items-start justify-center px-4 pt-10">
      <CodeWindow1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        title="agent-inbox.tsx"
        code={CW1_DEMO_CODE}
        explanation={CW1_DEMO_EXPLANATION}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 2. code-window-2
// ============================================================================

export interface CodeWindow2File {
  name: string;
  code: string;
  icon?: React.ReactNode;
  explanation?: string;
}

interface CodeWindow2Props {
  files: CodeWindow2File[];
  value?: string;
  defaultValue?: string;
  onChange?: (file: CodeWindow2File) => void;
  lineNumbers?: boolean;
  explain?: (file: CodeWindow2File) => Promise<string>;
  answerLabel?: string;
  onCopy?: (file: CodeWindow2File) => void;
  label?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

function GutterSpacer() {
  return (
    <>
      <span aria-hidden className="h-5 border-r-[0.5px] border-border select-none" />
      <span aria-hidden className="h-5 select-none" />
    </>
  );
}

export function CodeWindow2({
  files,
  value,
  defaultValue,
  onChange,
  lineNumbers = true,
  explain,
  answerLabel = 'AI explanation',
  onCopy,
  label = 'Files',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CodeWindow2Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTooltip(rootRef);

  const [ownValue, setOwnValue] = useState(defaultValue ?? files[0]?.name);
  const activeIdx = Math.max(
    0,
    files.findIndex((f) => f.name === (value ?? ownValue))
  );
  const activeFile = files[activeIdx] ?? { name: '', code: '' };
  const code = activeFile.code;
  const lines = code.split('\n');
  const canExplain = !!(explain || files.some((f) => f.explanation));

  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);
  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    onCopy?.(activeFile);
    announce(`${activeFile.name} copied.`);
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [scanLine, setScanLine] = useState(-1);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);

  const askAI = async () => {
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = explain
        ? await explain(activeFile)
        : await new Promise<string>((r) =>
            setTimeout(() => r(activeFile.explanation ?? ''), 1400)
          );
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(res);
    }
  };

  const closeAI = () => {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
    setScanLine(-1);
  };

  useEffect(() => tip.refresh(), [copied, aiOpen, tip.refresh]);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const choose = (idx: number, focus = false) => {
    const f = files[idx];
    if (!f) return;
    if (focus) tabRefs.current[idx]?.focus();
    if (idx !== activeIdx) {
      if (aiOpen) closeAI();
      setOwnValue(f.name);
      onChange?.(f);
    }
  };

  const panelRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const h = el.offsetHeight;
    if (prevHeightRef.current !== null && !prefersReducedMotion()) {
      if (prevHeightRef.current !== h) {
        el.style.overflow = 'hidden';
        el.animate([{ height: `${prevHeightRef.current}px` }, { height: `${h}px` }], {
          duration: MOTION_DUR.base,
          easing: MOTION_EASE.layout,
        }).onfinish = () => {
          el.style.overflow = '';
        };
      }
      el.firstElementChild?.animate(
        [
          { opacity: 0.2, transform: 'translateY(3px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: MOTION_DUR.base, easing: MOTION_EASE.out }
      );
    }
    prevHeightRef.current = h;
  }, [activeIdx]);

  useEffect(() => {
    if (aiState !== 'thinking' || prefersReducedMotion()) return;
    let i = 0;
    const t = window.setInterval(() => {
      setScanLine((i++ % (lines.length + 3)) - 1);
    }, 90);
    return () => {
      window.clearInterval(t);
      setScanLine(-1);
    };
  }, [aiState, lines.length]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({
    askAI,
    close: closeAI,
    choose,
    count: files.length,
    canExplain,
  });
  useLayoutEffect(() => {
    demoActionsRef.current = {
      askAI,
      close: closeAI,
      choose,
      count: files.length,
      canExplain,
    };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (let i = 0; i < demoActionsRef.current.count; i++) {
            demoActionsRef.current.choose(i);
            await wait(1400);
            if (i === 0 && demoActionsRef.current.canExplain) {
              demoActionsRef.current.askAI();
              await wait(8500);
              demoActionsRef.current.close();
              await wait(900);
            } else {
              await wait(1400);
            }
          }
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, playNonce]);

  const replay = () => {
    stopAuto();
    closeAI();
    setOwnValue(defaultValue ?? files[0]?.name);
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset: () => {
      stopAuto();
      closeAI();
      setOwnValue(defaultValue ?? files[0]?.name);
    },
  });

  const isThinking = aiState === 'thinking';

  const header = (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-3 pr-3 pl-2',
        isModern ? 'min-h-10 py-1.5' : 'min-h-11 border-b-[0.5px] border-border bg-background py-2'
      )}
    >
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          let next = -1;
          if (dir) next = (activeIdx + dir + files.length) % files.length;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = files.length - 1;
          if (next < 0) return;
          e.preventDefault();
          stopAuto();
          choose(next, true);
        }}
        className="flex min-w-0 flex-wrap items-center gap-1"
      >
        {files.map((f, idx) => {
          const selected = idx === activeIdx;
          return (
            <button
              key={f.name}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab${idx}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                stopAuto();
                choose(idx);
              }}
              className={cn(
                'flex h-7 max-w-full cursor-pointer items-center gap-2 rounded-md border-[0.5px] px-2 text-[13px] leading-5 transition-colors duration-(--dur-fast) [&_svg]:size-3.5',
                selected
                  ? 'border-border bg-sidebar text-foreground'
                  : 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
                focusRing
              )}
            >
              <span aria-hidden className="grid shrink-0 place-items-center text-muted-foreground">
                {f.icon ?? <Code {...iconProps} />}
              </span>
              <span className="truncate">{f.name}</span>
            </button>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {canExplain && (
          <button
            type="button"
            aria-label={`Explain ${activeFile.name} with AI`}
            data-tip={aiOpen ? 'Hide explanation' : 'Explain with AI'}
            aria-expanded={aiOpen}
            aria-controls={`${uid}-a`}
            onClick={() => {
              stopAuto();
              if (aiOpen) closeAI();
              else askAI();
            }}
            className={cwBtnClass}
          >
            <Bot {...iconProps} />
          </button>
        )}
        <button
          type="button"
          aria-label={copied ? `Copied ${activeFile.name}` : `Copy ${activeFile.name}`}
          data-tip={copied ? 'Copied' : 'Copy'}
          onClick={() => {
            stopAuto();
            void handleCopy();
          }}
          className={cwBtnClass}
        >
          {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
        </button>
      </div>
    </div>
  );

  const panel = (
    <div
      ref={panelRef}
      id={`${uid}-panel`}
      role="tabpanel"
      aria-labelledby={`${uid}-tab${activeIdx}`}
      className={cn(
        isModern ? 'rounded-lg border-[0.5px] border-border bg-background shadow-xs' : 'bg-sidebar'
      )}
    >
      <pre
        key={activeFile.name}
        aria-label={activeFile.name}
        tabIndex={0}
        className={cn(
          'm-0 overflow-x-auto font-mono text-sm leading-[1.8] text-foreground',
          !lineNumbers && 'py-5',
          isModern && 'rounded-lg',
          focusRing
        )}
      >
        <code className={cn('grid', lineNumbers ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-1')}>
          {lineNumbers && <GutterSpacer />}
          {lines.map((line, idx) => (
            <Fragment key={idx}>
              {lineNumbers && (
                <span
                  aria-hidden
                  className="border-r-[0.5px] border-border pr-4 pl-5 text-right text-muted-foreground tabular-nums select-none"
                >
                  {idx + 1}
                </span>
              )}
              <span
                className={cn(
                  'mr-3 rounded-xs pr-2 break-words whitespace-pre-wrap transition-[background-color] duration-300 ease-(--ease-out)',
                  'ml-3 pl-2',
                  scanLine >= 0 &&
                    Math.abs(scanLine - idx) <= 1 &&
                    'bg-[color-mix(in_oklab,var(--ai)_9%,transparent)]'
                )}
              >
                {line || ' '}
              </span>
            </Fragment>
          ))}
          {lineNumbers && <GutterSpacer />}
        </code>
      </pre>
    </div>
  );

  const aiPanel = (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        isModern && '-mt-1'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={aiState === 'thinking' || aiState === 'answering'}
          className={cn(
            'bg-background',
            isModern ? 'mt-1 rounded-lg border-[0.5px] border-border' : 'border-t-[0.5px] border-border'
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-contain bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h4
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cw2-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CW,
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
              onClick={() => {
                stopAuto();
                closeAI();
              }}
              className={cwBtnClass}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-2.5 py-1.5">
                {[92, 100, 64].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cw2-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-code-window-2 relative flex w-full max-w-[600px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-sidebar',
        className
      )}
    >
      <style>{`
        @keyframes rui-cw2-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cw2-shimmer { animation: rui-cw2-sweep 1.6s linear infinite; }
        .rui-cw2-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cw2-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cw2-shimmer, .rui-cw2-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {header}
      {panel}
      {aiPanel}
      {tip.node}
    </div>
  );
}

const CW2_DEMO_FILES: CodeWindow2File[] = [
  {
    name: 'layout.tsx',
    code: `import "./globals.css"

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-style="modern" data-radius="round" data-brand>
      <body>{children}</body>
    </html>
  )
}`,
    explanation:
      'This is the app\'s root layout, and it\'s where Refined UI\'s customization lives. The data attributes on <html> apply to every item at once: data-style="modern" switches surfaces to the layered Modern style, data-radius="round" makes corners rounder, and data-brand turns on the brand colour set in globals.css.',
  },
  {
    name: 'globals.css',
    code: `@import "tailwindcss";
@import "../refined/foundation/tokens.css";

/* Brand: violet. Needs data-brand on <html>. */
:root {
  --brand-400: var(--color-violet-400);
  --brand-700: var(--color-violet-700);
  --brand-950: var(--color-violet-950);
}`,
    explanation:
      "Loads Tailwind, then Refined UI's design tokens: colours, type, radius and motion. The three brand variables pick violet from Tailwind's palette; with data-brand on <html>, primary buttons, focus rings and text selection all use it, in light and dark.",
  },
  {
    name: 'pricing/page.tsx',
    code: `import { PricingCardSwitcher } from "@/refined/components/pricing-card-1"
import { plans } from "./plans"

export default function PricingPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <PricingCardSwitcher plans={plans} />
    </main>
  )
}`,
    explanation:
      'A pricing page in a few lines: it imports the plan switcher and your plans, and centres the switcher on the page. Tabs flip between plans, and the featured one shows first with its mesh-gradient border.',
  },
];

function CodeWindow2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[640px] w-full items-start justify-center px-4 pt-10">
      <CodeWindow2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} files={CW2_DEMO_FILES} variant={variant || 'classic'} />
    </div>
  );
}

// ============================================================================
// 3. code-window-3
// ============================================================================

const cw3BtnClass = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted aria-expanded:bg-muted [&_svg]:size-3.5',
  focusRing
);

function splitPath(path: string) {
  const idx = path.lastIndexOf('/');
  return { dir: idx >= 0 ? path.slice(0, idx + 1) : '', name: path.slice(idx + 1) };
}

export interface CodeWindow3File {
  path: string;
  code: string;
  icon?: React.ReactNode;
  explanation?: string;
}

interface CodeWindow3Props {
  files: CodeWindow3File[];
  defaultOpen?: string[];
  lineNumbers?: boolean;
  explain?: (file: CodeWindow3File) => Promise<string>;
  answerLabel?: string;
  onCopy?: (file: CodeWindow3File) => void;
  onClose?: () => void;
  onReload?: (file: CodeWindow3File) => void;
  onDownload?: (file: CodeWindow3File) => void;
  onShare?: (file: CodeWindow3File) => void;
  footer?: boolean;
  label?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CodeWindow3({
  files,
  defaultOpen,
  lineNumbers = true,
  explain,
  answerLabel = 'AI explanation',
  onCopy,
  onClose,
  onReload,
  onDownload,
  onShare,
  footer = true,
  label = 'Open files',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CodeWindow3Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTooltip(rootRef);

  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const initialOpen = defaultOpen ?? (files[0] ? [files[0].path] : []);
  const [openPaths, setOpenPaths] = useState<string[]>(initialOpen);
  const [activePath, setActivePath] = useState<string | null>(initialOpen[0] ?? null);

  const openFiles = openPaths
    .map((p) => files.find((f) => f.path === p))
    .filter((f): f is CodeWindow3File => !!f);
  const activeIdx = Math.max(
    0,
    openFiles.findIndex((f) => f.path === activePath)
  );
  const activeFile = openFiles[activeIdx];
  const code = activeFile?.code ?? '';
  const lines = code.split('\n');
  const canExplain = !!(explain || files.some((f) => f.explanation));

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);
  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    onCopy?.(activeFile);
    announce(`${activeFile.path} copied.`);
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [scanLine, setScanLine] = useState(-1);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);

  const askAI = async () => {
    if (!activeFile) return;
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = explain
        ? await explain(activeFile)
        : await new Promise<string>((r) =>
            setTimeout(() => r(activeFile.explanation ?? ''), 1400)
          );
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(res);
    }
  };

  const closeAI = () => {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
    setScanLine(-1);
  };

  useEffect(() => tip.refresh(), [copied, aiOpen, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'thinking' || prefersReducedMotion()) return;
    let i = 0;
    const t = window.setInterval(() => {
      setScanLine((i++ % (lines.length + 3)) - 1);
    }, 90);
    return () => {
      window.clearInterval(t);
      setScanLine(-1);
    };
  }, [aiState, lines.length]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const showFile = (path: string, focus = false) => {
    if (path !== activePath && aiOpen) closeAI();
    setActivePath(path);
    if (focus) {
      requestAnimationFrame(() => tabRefs.current[openPaths.indexOf(path)]?.focus());
    }
  };

  const openFile = (path: string) => {
    if (!openPaths.includes(path)) setOpenPaths((prev) => [...prev, path]);
    showFile(path);
    announce(`${path} opened.`);
    requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)
        ?.focus({ preventScroll: true });
    });
  };

  const plusRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuHi, setMenuHi] = useState(0);

  const closeTab = (path: string) => {
    const idx = openPaths.indexOf(path);
    const next = openPaths.filter((p) => p !== path);
    setOpenPaths(next);
    if (aiOpen && path === activePath) closeAI();
    const fallback = next[Math.max(0, idx - 1)] ?? null;
    if (path === activePath) setActivePath(fallback);
    announce(`${path} closed.`);
    requestAnimationFrame(() => {
      const btn = fallback
        ? rootRef.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(fallback)}"]`)
        : null;
      (btn ?? plusRef.current)?.focus({ preventScroll: true });
    });
  };

  const closeMenu = (focusPlus = true) => {
    setMenuOpen(false);
    if (focusPlus) plusRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (
        menuRef.current?.contains(e.target as Node) ||
        plusRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setMenuOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [menuOpen]);

  const panelRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);
  const animateContent = () => {
    panelRef.current?.firstElementChild?.animate(
      [
        { opacity: 0.2, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: MOTION_DUR.base, easing: MOTION_EASE.out }
    );
  };

  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const h = el.offsetHeight;
    if (prevHeightRef.current !== null && !prefersReducedMotion()) {
      if (prevHeightRef.current !== h) {
        el.style.overflow = 'hidden';
        el.animate([{ height: `${prevHeightRef.current}px` }, { height: `${h}px` }], {
          duration: MOTION_DUR.base,
          easing: MOTION_EASE.layout,
        }).onfinish = () => {
          el.style.overflow = '';
        };
      }
      animateContent();
    }
    prevHeightRef.current = h;
  }, [activePath]);

  const handleShare = async () => {
    if (!activeFile) return;
    if (onShare) return onShare(activeFile);
    try {
      if (navigator.share) {
        await navigator.share({ title: activeFile.path, text: activeFile.code });
      } else {
        await navigator.clipboard?.writeText(activeFile.code);
        announce(`${activeFile.path} copied to share.`);
      }
    } catch {
      // ignore
    }
  };

  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({
    files,
    openFile,
    closeTab,
    show: showFile,
    askAI,
    close: closeAI,
    setMenu: setMenuOpen,
    setHi: setMenuHi,
    canExplain,
  });
  useLayoutEffect(() => {
    demoActionsRef.current = {
      files,
      openFile,
      closeTab,
      show: showFile,
      askAI,
      close: closeAI,
      setMenu: setMenuOpen,
      setHi: setMenuHi,
      canExplain,
    };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || files.length < 2) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const pulse = async (target: string, ms = 450) => {
      setSimTarget(target);
      await wait(ms);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          const cur = demoActionsRef.current;
          const [, p1, p2] = cur.files.map((f) => f.path);
          await pulse('plus');
          cur.setMenu(true);
          cur.setHi(1);
          await wait(900);
          cur.setMenu(false);
          cur.openFile(p1);
          await wait(1600);
          if (cur.canExplain) {
            await pulse('ai');
            demoActionsRef.current.askAI();
            await wait(8000);
            demoActionsRef.current.close();
            await wait(900);
          }
          await pulse('plus');
          cur.setMenu(true);
          cur.setHi(2);
          await wait(900);
          cur.setMenu(false);
          demoActionsRef.current.openFile(p2);
          await wait(1600);
          await pulse(`x:${p2}`, 700);
          demoActionsRef.current.closeTab(p2);
          await wait(900);
          await pulse(`x:${p1}`, 700);
          demoActionsRef.current.closeTab(p1);
          await wait(1400);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
      setMenuOpen(false);
    };
  }, [autoplay, playNonce, files.length]);

  const reset = () => {
    stopAuto();
    closeAI();
    setMenuOpen(false);
    setOpenPaths(initialOpen);
    setActivePath(initialOpen[0] ?? null);
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const isThinking = aiState === 'thinking';

  const header = (
    <div
      className={cn(
        'relative z-10 flex shrink-0 items-center justify-between gap-3 pr-3 pl-2',
        isModern ? 'min-h-11 py-1.5' : 'min-h-12 rounded-t-xl border-b-[0.5px] border-border bg-sidebar py-2'
      )}
    >
      <div className="relative flex min-w-0 flex-wrap items-center gap-1.5">
        <div
          role="tablist"
          aria-label={label}
          onKeyDown={(e) => {
            if (!openFiles.length) return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              stopAuto();
              if (activeFile) closeTab(activeFile.path);
              return;
            }
            const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            let next = -1;
            if (dir) next = (activeIdx + dir + openFiles.length) % openFiles.length;
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = openFiles.length - 1;
            if (next < 0) return;
            e.preventDefault();
            stopAuto();
            showFile(openFiles[next].path, true);
          }}
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          {openFiles.map((f, idx) => {
            const selected = idx === activeIdx;
            const { dir, name } = splitPath(f.path);
            return (
              <button
                key={f.path}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                data-path={f.path}
                id={`${uid}-tab${idx}`}
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                aria-describedby={`${uid}-closehint`}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  stopAuto();
                  showFile(f.path);
                }}
                className={cn(
                  'group/tab flex h-7 max-w-full cursor-pointer items-center gap-2 rounded-md border-[0.5px] pr-1.5 pl-2 font-mono text-[13px] leading-5 transition-colors duration-(--dur-fast) [&_svg]:size-3.5',
                  selected ? 'border-border bg-background shadow-xs' : 'border-transparent hover:bg-muted',
                  focusRing
                )}
              >
                <span aria-hidden className="grid shrink-0 place-items-center text-muted-foreground">
                  {f.icon ?? <Code {...iconProps} />}
                </span>
                <span className="truncate">
                  <span className="text-muted-foreground">{dir}</span>
                  <span className={selected ? 'text-foreground' : 'text-muted-foreground'}>{name}</span>
                </span>
                <span
                  aria-hidden
                  onClick={(e) => {
                    e.stopPropagation();
                    stopAuto();
                    closeTab(f.path);
                  }}
                  data-sim={simTarget === `x:${f.path}` || undefined}
                  className="grid size-5 shrink-0 place-items-center rounded-xs text-muted-foreground opacity-0 transition-[opacity,background-color] duration-(--dur-fast) group-hover/tab:opacity-100 group-focus-visible/tab:opacity-100 hover:bg-muted hover:text-foreground data-sim:bg-muted data-sim:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <X {...iconProps} />
                </span>
              </button>
            );
          })}
        </div>
        <span id={`${uid}-closehint`} className="sr-only">
          Press Delete to close this file.
        </span>
        <button
          ref={plusRef}
          type="button"
          aria-label="Open a file"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? `${uid}-menu` : undefined}
          data-tip="Open a file"
          data-sim={simTarget === 'plus' || undefined}
          onClick={() => {
            stopAuto();
            if (menuOpen) closeMenu();
            else {
              setMenuOpen(true);
              setMenuHi(0);
              requestAnimationFrame(() =>
                menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
              );
            }
          }}
          className={cn(
            'grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground data-sim:bg-muted aria-expanded:bg-muted [&_svg]:size-4',
            focusRing
          )}
        >
          <Plus {...iconProps} />
        </button>
        {menuOpen && (
          <div
            ref={menuRef}
            id={`${uid}-menu`}
            role="menu"
            aria-label="Open a file"
            onKeyDown={(e) => {
              const items = Array.from(
                menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []
              );
              let next = -1;
              if (e.key === 'ArrowDown') next = (menuHi + 1) % items.length;
              else if (e.key === 'ArrowUp') next = (menuHi - 1 + items.length) % items.length;
              else if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = items.length - 1;
              else if (e.key === 'Escape' || e.key === 'Tab') {
                if (e.key === 'Escape') e.preventDefault();
                closeMenu(e.key === 'Escape');
                return;
              }
              if (next < 0) return;
              e.preventDefault();
              setMenuHi(next);
              items[next]?.focus();
            }}
            className="absolute top-full left-0 z-30 mt-1.5 flex w-64 max-w-[calc(100vw-48px)] flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] starting:-translate-y-1 starting:opacity-0 transition-[opacity,translate] duration-(--dur-fast) motion-reduce:transition-none"
          >
            {files.map((f, idx) => {
              const { dir, name } = splitPath(f.path);
              const isOpen = openPaths.includes(f.path);
              return (
                <button
                  key={f.path}
                  type="button"
                  role="menuitem"
                  tabIndex={idx === menuHi ? 0 : -1}
                  data-hi={idx === menuHi || undefined}
                  onPointerEnter={() => setMenuHi(idx)}
                  onClick={() => {
                    stopAuto();
                    closeMenu(false);
                    openFile(f.path);
                  }}
                  className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left font-mono text-[13px] leading-5 text-popover-foreground outline-none data-hi:bg-muted [&_svg]:size-3.5"
                >
                  <span aria-hidden className="grid shrink-0 place-items-center text-muted-foreground">
                    {f.icon ?? <Code {...iconProps} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-muted-foreground">{dir}</span>
                    {name}
                  </span>
                  {isOpen && (
                    <Check {...iconProps} aria-label="open" className="shrink-0 text-muted-foreground" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {canExplain && activeFile && (
          <button
            type="button"
            aria-label={`Explain ${activeFile.path} with AI`}
            data-tip={aiOpen ? 'Hide explanation' : 'Explain with AI'}
            aria-expanded={aiOpen}
            aria-controls={`${uid}-a`}
            data-sim={simTarget === 'ai' || undefined}
            onClick={() => {
              stopAuto();
              if (aiOpen) closeAI();
              else askAI();
            }}
            className={cw3BtnClass}
          >
            <Bot {...iconProps} />
          </button>
        )}
        {activeFile && (
          <button
            type="button"
            aria-label={copied ? `Copied ${activeFile.path}` : `Copy ${activeFile.path}`}
            data-tip={copied ? 'Copied' : 'Copy'}
            onClick={() => {
              stopAuto();
              void handleCopy();
            }}
            className={cw3BtnClass}
          >
            {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            aria-label="Close window"
            data-tip="Close"
            onClick={() => {
              stopAuto();
              onClose();
            }}
            className={cw3BtnClass}
          >
            <X {...iconProps} />
          </button>
        )}
      </div>
    </div>
  );

  const panel = activeFile ? (
    <div
      ref={panelRef}
      id={`${uid}-panel`}
      role="tabpanel"
      aria-labelledby={`${uid}-tab${activeIdx}`}
      className={cn(
        'bg-background',
        isModern
          ? 'rounded-lg border-[0.5px] border-border shadow-xs'
          : !footer && !aiOpen && 'rounded-b-xl'
      )}
    >
      <pre
        key={activeFile.path}
        aria-label={activeFile.path}
        tabIndex={0}
        className={cn(
          'm-0 overflow-x-auto font-mono text-sm leading-[1.8] text-foreground',
          !lineNumbers && 'py-5',
          isModern && 'rounded-lg',
          focusRing
        )}
      >
        <code className={cn('grid', lineNumbers ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-1')}>
          {lineNumbers && <GutterSpacer />}
          {lines.map((line, idx) => (
            <Fragment key={idx}>
              {lineNumbers && (
                <span
                  aria-hidden
                  className="border-r-[0.5px] border-border pr-4 pl-5 text-right text-muted-foreground tabular-nums select-none"
                >
                  {idx + 1}
                </span>
              )}
              <span
                className={cn(
                  'mr-3 ml-3 rounded-xs pr-2 pl-2 break-words whitespace-pre-wrap transition-[background-color] duration-300 ease-(--ease-out)',
                  scanLine >= 0 &&
                    Math.abs(scanLine - idx) <= 1 &&
                    'bg-[color-mix(in_oklab,var(--ai)_9%,transparent)]'
                )}
              >
                {line || ' '}
              </span>
            </Fragment>
          ))}
          {lineNumbers && <GutterSpacer />}
        </code>
      </pre>
    </div>
  ) : (
    <div
      ref={panelRef}
      className={cn(
        'grid min-h-40 place-items-center bg-background p-6 text-center',
        isModern && 'rounded-lg border-[0.5px] border-border shadow-xs'
      )}
    >
      <p className="m-0 text-sm leading-5 text-muted-foreground">
        No files open. Use + to open one.
      </p>
    </div>
  );

  const aiPanel = (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        isModern && '-mt-1'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={aiState === 'thinking' || aiState === 'answering'}
          className={cn(
            'bg-background',
            isModern
              ? 'mt-1 rounded-lg border-[0.5px] border-border'
              : cn('border-t-[0.5px] border-border', !footer && 'rounded-b-xl')
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-contain bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h4
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cw3-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CW,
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
              onClick={() => {
                stopAuto();
                closeAI();
              }}
              className={cw3BtnClass}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-2.5 py-1.5">
                {[92, 100, 64].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cw3-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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

  const renderFooterBtn = (
    idx: number,
    btnLabel: string,
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { strokeWidth?: number; absoluteStrokeWidth?: boolean }>,
    action: 'reload' | 'download' | 'share'
  ) => (
    <button
      type="button"
      disabled={!activeFile}
      aria-label={activeFile ? `${btnLabel} ${activeFile.path}` : btnLabel}
      onClick={() => {
        stopAuto();
        if (action === 'reload') {
          if (activeFile) {
            onReload?.(activeFile);
            if (!prefersReducedMotion()) animateContent();
            announce(`${activeFile.path} reloaded.`);
          }
        } else if (action === 'download') {
          if (activeFile) {
            if (onDownload) {
              onDownload(activeFile);
            } else {
              const url = URL.createObjectURL(new Blob([activeFile.code], { type: 'text/plain' }));
              const a = document.createElement('a');
              a.href = url;
              a.download = splitPath(activeFile.path).name;
              document.body.append(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
            announce(`${activeFile.path} downloaded.`);
          }
        } else {
          void handleShare();
        }
      }}
      className={cn(
        'flex h-9 min-w-0 cursor-pointer items-center justify-center gap-2 px-2 text-sm leading-5 text-foreground transition-colors duration-(--dur-fast) hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent [&_svg]:size-4 [&_svg]:shrink-0',
        idx > 0 && 'border-l-[0.5px] border-border',
        isModern && idx === 0 && 'rounded-l-lg',
        isModern && idx === 2 && 'rounded-r-lg',
        focusRing
      )}
    >
      <Icon {...iconProps} aria-hidden className="hidden text-muted-foreground @[380px]/cw3:block" />
      <span>{btnLabel}</span>
    </button>
  );

  const footerEl = footer && (
    <div
      className={cn(
        'grid grid-cols-3 bg-background',
        isModern
          ? 'rounded-lg border-[0.5px] border-border shadow-xs'
          : 'rounded-b-xl border-t-[0.5px] border-border'
      )}
    >
      {renderFooterBtn(0, 'Reload', RotateCw, 'reload')}
      {renderFooterBtn(1, 'Download', Download, 'download')}
      {renderFooterBtn(2, 'Share', Share, 'share')}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-code-window-3 @container/cw3 relative flex w-full max-w-[640px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'rounded-xl border-[0.5px] border-border bg-background',
        className
      )}
    >
      <style>{`
        @keyframes rui-cw3-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cw3-shimmer { animation: rui-cw3-sweep 1.6s linear infinite; }
        .rui-cw3-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cw3-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cw3-shimmer, .rui-cw3-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {header}
      {panel}
      {aiPanel}
      {footerEl}
      {tip.node}
    </div>
  );
}

const CW3_DEMO_FILES: CodeWindow3File[] = [
  {
    path: 'app/layout.tsx',
    code: CW2_DEMO_FILES[0].code,
    explanation: CW2_DEMO_FILES[0].explanation,
  },
  {
    path: 'app/globals.css',
    code: CW2_DEMO_FILES[1].code,
    explanation: CW2_DEMO_FILES[1].explanation,
  },
  {
    path: 'app/pricing/page.tsx',
    code: CW2_DEMO_FILES[2].code,
    explanation: CW2_DEMO_FILES[2].explanation,
  },
  {
    path: 'components/agent-inbox.tsx',
    code: CW1_DEMO_CODE,
    explanation: CW1_DEMO_EXPLANATION,
  },
];

function CodeWindow3Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex min-h-[680px] w-full items-start justify-center px-4 pt-10">
      {open ? (
        <CodeWindow3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
          files={CW3_DEMO_FILES}
          onClose={() => setOpen(false)}
          variant={variant || 'classic'}
        />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-24 h-8 cursor-pointer rounded-md border-[0.5px] border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none hover:bg-muted focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]"
        >
          Open the code window again
        </button>
      )}
    </div>
  );
}

// ============================================================================
// 4. code-window-4
// ============================================================================

interface DiffLine {
  kind: 'same' | 'add' | 'del';
  text: string;
  old?: number;
  new?: number;
}

interface DiffHunk {
  header: string;
  lines: DiffLine[];
}

function parseDiff(diff: string): DiffHunk[] {
  const hunks: DiffHunk[] = [];
  let cur: DiffHunk | null = null;
  let oldNum = 0;
  let newNum = 0;
  for (const line of diff.replace(/\r\n/g, '\n').split('\n')) {
    if (
      line.startsWith('---') ||
      line.startsWith('+++') ||
      line.startsWith('diff ') ||
      line.startsWith('index ')
    ) {
      continue;
    }
    const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/.exec(line);
    if (m) {
      oldNum = Number(m[1]);
      newNum = Number(m[2]);
      cur = { header: line.trim(), lines: [] };
      hunks.push(cur);
      continue;
    }
    if (!cur || line.startsWith('\\')) continue;
    const ch = line[0];
    const text = line.slice(1);
    if (ch === '+') cur.lines.push({ kind: 'add', text, new: newNum++ });
    else if (ch === '-') cur.lines.push({ kind: 'del', text, old: oldNum++ });
    else cur.lines.push({ kind: 'same', text: ch === ' ' ? text : line, old: oldNum++, new: newNum++ });
  }
  const last = hunks.at(-1);
  if (last && last.lines.at(-1)?.kind === 'same' && last.lines.at(-1)?.text === '') {
    last.lines.pop();
  }
  return hunks;
}

function extractVersion(hunks: DiffHunk[], which: 'new' | 'old'): string {
  return hunks
    .flatMap((h) =>
      h.lines.filter((l) => l.kind === 'same' || l.kind === (which === 'new' ? 'add' : 'del'))
    )
    .map((l) => l.text)
    .join('\n');
}

const cw4BtnClass = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
  focusRing
);
const cw4NumDim = 'text-[color-mix(in_oklab,var(--muted-foreground)_80%,var(--foreground))]';
const cw4FooterBtn =
  'flex h-9 min-w-0 cursor-pointer items-center justify-center gap-2 px-3 text-sm leading-5 transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted [&_svg]:size-4 [&_svg]:shrink-0';

type DiffDecision = 'accepted' | 'rejected' | null;

interface CodeWindow4Props {
  path: string;
  diff: string;
  onDecision?: (decision: DiffDecision) => void;
  decision?: DiffDecision;
  defaultDecision?: DiffDecision;
  onCopy?: (content: string) => void;
  actions?: boolean;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CodeWindow4({
  path,
  diff,
  onDecision,
  decision,
  defaultDecision = null,
  onCopy,
  actions = true,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CodeWindow4Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId();

  const hunks = useMemo(() => parseDiff(diff), [diff]);
  const addedCount = hunks.reduce(
    (sum, h) => sum + h.lines.filter((l) => l.kind === 'add').length,
    0
  );
  const removedCount = hunks.reduce(
    (sum, h) => sum + h.lines.filter((l) => l.kind === 'del').length,
    0
  );
  const slashIdx = path.lastIndexOf('/');
  const dir = path.slice(0, slashIdx + 1);
  const name = path.slice(slashIdx + 1);

  const [ownDecision, setOwnDecision] = useState<DiffDecision>(defaultDecision);
  const curDecision = decision !== undefined ? decision : ownDecision;

  const [liveMsg, setLiveMsg] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const footerRef = useRef<HTMLDivElement>(null);
  const decide = (next: DiffDecision) => {
    setOwnDecision(next);
    onDecision?.(next);
    announce(
      next === 'accepted'
        ? `Accepted ${addedCount} added and ${removedCount} removed lines in ${name}.`
        : next === 'rejected'
          ? `Rejected the changes to ${name}.`
          : 'Undone. The change is waiting for review.'
    );
    requestAnimationFrame(() =>
      footerRef.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    );
  };

  const copyTimerRef = useRef(0);
  const handleCopy = async () => {
    const text =
      curDecision === 'accepted'
        ? extractVersion(hunks, 'new')
        : curDecision === 'rejected'
          ? extractVersion(hunks, 'old')
          : diff;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    onCopy?.(text);
    announce('Copied.');
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);
  useEffect(() => tip.refresh(), [copied, curDecision, tip.refresh]);

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ setOwn: setOwnDecision });
  useLayoutEffect(() => {
    demoActionsRef.current = { setOwn: setOwnDecision };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || !actions) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const pulse = async (target: string, next: DiffDecision) => {
      setSimTarget(target);
      await wait(450);
      demoActionsRef.current.setOwn(next);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1800);
        for (;;) {
          await pulse('accept', 'accepted');
          await wait(2600);
          await pulse('undo', null);
          await wait(1800);
          await pulse('reject', 'rejected');
          await wait(2600);
          await pulse('undo', null);
          await wait(2200);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, playNonce, actions]);

  const reset = () => {
    stopAuto();
    setOwnDecision(defaultDecision);
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const isLineHidden = (l: DiffLine) =>
    (curDecision === 'accepted' && l.kind === 'del') ||
    (curDecision === 'rejected' && l.kind === 'add');
  const isLineHighlighted = (l: DiffLine) => !curDecision && l.kind !== 'same';

  const header = (
    <div
      className={cn(
        'flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-2 pr-2 pl-3.5',
        !isModern && 'rounded-t-[inherit] border-b-[0.5px] border-border bg-sidebar'
      )}
    >
      <File {...iconProps} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <h3
        id={`${uid}-t`}
        className="m-0 flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 font-mono text-[13px] leading-5 font-normal"
      >
        <span className="min-w-0 break-all">
          <span className="text-muted-foreground">{dir}</span>
          <span className="text-foreground">{name}</span>
        </span>
        <span className="shrink-0 tabular-nums">
          <span className="text-success">+{addedCount}</span>{' '}
          <span className="text-destructive">−{removedCount}</span>
          <span className="sr-only">
            : {addedCount} {addedCount === 1 ? 'line' : 'lines'} added, {removedCount} removed
          </span>
        </span>
      </h3>
      {curDecision && (
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-[11px] leading-4',
            curDecision === 'accepted'
              ? 'bg-success-subtle text-success'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {curDecision === 'accepted' ? 'Accepted' : 'Rejected'}
        </span>
      )}
      <button
        type="button"
        aria-label={copied ? 'Copied' : curDecision ? `Copy ${name}` : 'Copy diff'}
        data-tip={copied ? 'Copied' : curDecision ? 'Copy file' : 'Copy diff'}
        onClick={() => {
          stopAuto();
          void handleCopy();
        }}
        className={cw4BtnClass}
      >
        {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
      </button>
    </div>
  );

  const body = (
    <div
      role="region"
      aria-labelledby={`${uid}-t`}
      tabIndex={0}
      className={cn(
        'overflow-x-auto bg-background font-mono text-[13px] leading-6',
        isModern
          ? 'rounded-lg border-[0.5px] border-border shadow-xs'
          : !actions && 'rounded-b-[inherit]',
        focusRing
      )}
    >
      <div className="grid min-w-max grid-cols-[auto_auto_auto_minmax(0,1fr)]">
        {hunks.map((hunk, hIdx) => (
          <Fragment key={hIdx}>
            <div
              className={cn(
                'col-span-4 bg-muted/60 py-1.5 pr-4 pl-[calc(6.75rem+2px)] text-muted-foreground',
                hIdx > 0 && 'border-t-[0.5px] border-border',
                isModern && hIdx === 0 && 'rounded-t-lg'
              )}
            >
              {hunk.header}
            </div>
            {hunk.lines.map((l, lIdx) => {
              const isAdd = isLineHighlighted(l) && l.kind === 'add';
              const isDel = isLineHighlighted(l) && l.kind === 'del';
              return (
                <div
                  key={lIdx}
                  inert={isLineHidden(l) || undefined}
                  className={cn(
                    'col-span-4 grid grid-cols-subgrid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
                    isLineHidden(l) ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
                  )}
                >
                  <div
                    className={cn(
                      'col-span-4 grid min-h-0 grid-cols-subgrid overflow-hidden border-l-2 transition-colors duration-(--dur-slow)',
                      isAdd
                        ? 'border-l-success bg-success-subtle'
                        : isDel
                          ? 'border-l-destructive bg-destructive-subtle'
                          : 'border-l-transparent'
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'w-10 pr-2 text-right tabular-nums select-none',
                        isAdd || isDel ? cw4NumDim : 'text-muted-foreground'
                      )}
                    >
                      {curDecision
                        ? (curDecision === 'accepted' ? l.new : l.old) ?? ''
                        : l.old ?? ''}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        'w-10 pr-2 text-right tabular-nums select-none',
                        isAdd || isDel ? cw4NumDim : 'text-muted-foreground',
                        curDecision && 'invisible'
                      )}
                    >
                      {l.kind === 'del' ? '' : l.new ?? ''}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        'w-6 text-center select-none',
                        isAdd ? 'text-success' : isDel ? 'text-destructive' : 'text-transparent'
                      )}
                    >
                      {l.kind === 'add' ? '+' : l.kind === 'del' ? '−' : ' '}
                    </span>
                    <span className="pr-4 pl-1 whitespace-pre text-foreground">
                      {isAdd && <span className="sr-only">Added: </span>}
                      {isDel && <span className="sr-only">Removed: </span>}
                      {l.text || ' '}
                    </span>
                  </div>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );

  const footerEl = actions && (
    <div
      ref={footerRef}
      className={cn(
        'bg-background',
        isModern
          ? 'rounded-lg border-[0.5px] border-border shadow-xs'
          : 'rounded-b-[inherit] border-t-[0.5px] border-border'
      )}
    >
      {curDecision ? (
        <div className="flex min-h-9 items-center gap-3 pr-1 pl-3.5">
          <p className="m-0 flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-muted-foreground">
            {curDecision === 'accepted' ? (
              <Check {...iconProps} aria-hidden className="size-4 shrink-0 text-success" />
            ) : (
              <X {...iconProps} aria-hidden className="size-4 shrink-0" />
            )}
            {curDecision === 'accepted' ? 'Changes accepted' : 'Changes rejected'}
          </p>
          <button
            type="button"
            data-sim={simTarget === 'undo' || undefined}
            onClick={() => {
              stopAuto();
              decide(null);
            }}
            className={cn(
              cw4FooterBtn,
              'h-7 rounded-md px-2 text-foreground',
              isModern ? 'rounded-md' : '',
              focusRing
            )}
          >
            <Undo2 {...iconProps} aria-hidden className="text-muted-foreground" />
            Undo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          <button
            type="button"
            aria-label={`Reject changes to ${name}`}
            data-sim={simTarget === 'reject' || undefined}
            onClick={() => {
              stopAuto();
              decide('rejected');
            }}
            className={cn(
              cw4FooterBtn,
              'text-foreground',
              isModern ? 'rounded-l-lg' : 'rounded-bl-[inherit]',
              focusRing
            )}
          >
            <X {...iconProps} aria-hidden className="text-muted-foreground" />
            Reject
          </button>
          <button
            type="button"
            aria-label={`Accept changes to ${name}`}
            data-sim={simTarget === 'accept' || undefined}
            onClick={() => {
              stopAuto();
              decide('accepted');
            }}
            className={cn(
              cw4FooterBtn,
              'border-l-[0.5px] border-border font-[440] text-foreground',
              isModern ? 'rounded-r-lg' : 'rounded-br-[inherit]',
              focusRing
            )}
          >
            <Check {...iconProps} aria-hidden className="text-success" />
            Accept
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-code-window-4 relative flex w-full max-w-[640px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'rounded-xl border-[0.5px] border-border bg-background',
        className
      )}
    >
      {header}
      {body}
      {footerEl}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

const CW4_DEMO_DIFF = `@@ -8,5 +8,6 @@ function nextReminder
 function nextReminder(inv: Invoice) {
   const days = daysUntil(inv.due);
-  if (days > 3) return null;
+  if (days > 5) return null;
+  if (inv.autopay) return null;
   return schedule(inv, days);
 }
@@ -21,4 +22,4 @@ function reminderCopy
 function reminderCopy(inv: Invoice) {
-  return \`Invoice \${inv.number} is due soon.\`;
+  return \`Invoice \${inv.number} is due on \${formatDate(inv.due)}.\`;
 }
`;

function CodeWindow4Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <CodeWindow4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        path="src/billing/reminders.ts"
        diff={CW4_DEMO_DIFF}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 5. code-window-5
// ============================================================================

const cw5BtnClass = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  focusRing
);
const cw5Mask = 'linear-gradient(to bottom, #000 calc(100% - 56px), transparent)';

interface CodeWindow5Props {
  path: string;
  code: string;
  icon?: React.ReactNode;
  collapsedLines?: number;
  explain?: (code: string) => Promise<string>;
  explanation?: string;
  answerLabel?: string;
  onCopy?: (code: string) => void;
  onClose?: () => void;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CodeWindow5({
  path,
  code,
  icon,
  collapsedLines = 8,
  explain,
  explanation,
  answerLabel = 'AI explanation',
  onCopy,
  onClose,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CodeWindow5Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTooltip(rootRef);

  const lines = code.split('\n');
  const slashIdx = path.lastIndexOf('/');
  const dir = slashIdx >= 0 ? path.slice(0, slashIdx + 1) : '';
  const name = path.slice(slashIdx + 1);
  const canFold = lines.length > collapsedLines;

  const [liveMsg, setLiveMsg] = useState('');
  const [simTarget, setSimTarget] = useState<string | null>(null);
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const [expanded, setExpanded] = useState(false);
  const codeGroupRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState({ full: 0, folded: 0 });

  useLayoutEffect(() => {
    const el = codeGroupRef.current;
    if (!el) return;
    const measure = () => {
      const lineEls = el.querySelectorAll<HTMLElement>('[data-line]');
      const lastFolded = lineEls[Math.min(collapsedLines, lineEls.length) - 1];
      const padBottom = parseFloat(getComputedStyle(el).paddingBottom) || 0;
      setHeights({
        full: el.scrollHeight,
        folded: lastFolded ? lastFolded.offsetTop + lastFolded.offsetHeight + padBottom : el.scrollHeight,
      });
    };
    measure();
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    return () => obs.disconnect();
  }, [code, collapsedLines, isModern]);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);
  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    onCopy?.(code);
    announce('Code copied.');
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const [closed, setClosed] = useState(false);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [scanLine, setScanLine] = useState(-1);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);

  const askAI = async () => {
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = explain
        ? await explain(code)
        : await new Promise<string>((r) => setTimeout(() => r(explanation ?? ''), 1400));
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(res);
    }
  };

  function closeAI() {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
    setScanLine(-1);
  }

  useEffect(() => tip.refresh(), [copied, aiOpen, tip.refresh]);

  const visibleCount = expanded || !canFold ? lines.length : collapsedLines;
  useEffect(() => {
    if (aiState !== 'thinking' || prefersReducedMotion()) return;
    let i = 0;
    const t = window.setInterval(() => {
      setScanLine((i++ % (visibleCount + 3)) - 1);
    }, 90);
    return () => {
      window.clearInterval(t);
      setScanLine(-1);
    };
  }, [aiState, visibleCount]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ askAI, closeAI });
  useLayoutEffect(() => {
    demoActionsRef.current = { askAI, closeAI };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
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
          await pulse('more', () => setExpanded(true));
          await wait(2400);
          await pulse('more', () => setExpanded(false));
          await wait(1000);
          await pulse('ai', () => void demoActionsRef.current.askAI());
          await wait(8600);
          demoActionsRef.current.closeAI();
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, playNonce]);

  const reset = () => {
    stopAuto();
    closeAI();
    setExpanded(false);
    setClosed(false);
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const isThinking = aiState === 'thinking';
  const isFolded = canFold && !expanded;

  const badge = (
    <span className="flex h-7 min-w-0 items-center gap-2 rounded-md border-[0.5px] border-border bg-background px-2 font-mono text-xs leading-none">
      <span aria-hidden className="grid shrink-0 place-items-center text-foreground [&_svg]:size-3.5">
        {icon ?? <Code {...iconProps} />}
      </span>
      <span id={`${uid}-t`} className="min-w-0 truncate" title={path}>
        <span className="text-muted-foreground">{dir}</span>
        <span className="text-foreground">{name}</span>
      </span>
    </span>
  );

  const header = (
    <div
      className={cn(
        'flex min-h-11 shrink-0 items-center justify-between gap-3 p-2',
        !isModern && 'border-b-[0.5px] border-border bg-sidebar'
      )}
    >
      {badge}
      <div className="flex shrink-0 items-center gap-1.5 px-1">
        {(explain || explanation) && (
          <button
            type="button"
            aria-label="Explain this code with AI"
            data-tip={aiOpen ? 'Hide explanation' : 'Explain with AI'}
            aria-expanded={aiOpen}
            aria-controls={`${uid}-a`}
            data-sim={simTarget === 'ai' || undefined}
            onClick={() => {
              stopAuto();
              if (aiOpen) closeAI();
              else askAI();
            }}
            className={cw5BtnClass}
          >
            <Bot {...iconProps} />
          </button>
        )}
        <button
          type="button"
          aria-label={copied ? 'Copied' : 'Copy code'}
          data-tip={copied ? 'Copied' : 'Copy'}
          onClick={() => {
            stopAuto();
            void handleCopy();
          }}
          className={cw5BtnClass}
        >
          {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
        </button>
        <button
          ref={closeBtnRef}
          type="button"
          aria-label={`Close ${name}`}
          data-tip="Close"
          onClick={() => {
            stopAuto();
            closeAI();
            onClose?.();
            if (!onClose) {
              setClosed(true);
              announce(`${name} closed.`);
              requestAnimationFrame(() => reopenRef.current?.focus({ preventScroll: true }));
            }
          }}
          className={cw5BtnClass}
        >
          <X {...iconProps} />
        </button>
      </div>
    </div>
  );

  const codeBlock = (
    <div
      id={`${uid}-code`}
      className={cn(
        'relative overflow-hidden transition-[max-height] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        isModern ? 'rounded-lg border-[0.5px] border-border bg-background shadow-xs' : 'bg-background'
      )}
      style={{
        maxHeight: heights.full ? (isFolded ? heights.folded : heights.full) : undefined,
        maskImage: isFolded ? cw5Mask : undefined,
        WebkitMaskImage: isFolded ? cw5Mask : undefined,
      }}
    >
      <div
        ref={codeGroupRef}
        role="group"
        aria-labelledby={`${uid}-t`}
        className="py-5 font-mono text-sm leading-[1.8]"
      >
        {lines.map((line, idx) => (
          <div key={idx} data-line className="grid grid-cols-[1fr_auto]">
            <code
              aria-hidden={(isFolded && idx >= collapsedLines) || undefined}
              className={cn(
                'block min-w-0 px-5 break-words whitespace-pre-wrap text-foreground transition-[background-color] duration-300 ease-(--ease-out)',
                scanLine >= 0 &&
                  Math.abs(scanLine - idx) <= 1 &&
                  'bg-[color-mix(in_oklab,var(--ai)_9%,transparent)]'
              )}
            >
              {line || ' '}
            </code>
            <span
              aria-hidden
              className="min-w-12 border-l-[0.5px] border-border px-4 text-center font-light text-muted-foreground tabular-nums select-none"
            >
              {idx + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const foldBtn = canFold && (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={`${uid}-code`}
      data-sim={simTarget === 'more' || undefined}
      onClick={() => {
        stopAuto();
        const next = !expanded;
        setExpanded(next);
        announce(next ? `Showing all ${lines.length} lines.` : `Showing the first ${collapsedLines} lines.`);
      }}
      className={cn(
        'flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-2 pr-2.5 pl-2 text-sm leading-5 text-foreground transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
        isModern ? 'rounded-lg' : 'border-t-[0.5px] border-border bg-sidebar',
        focusRing
      )}
    >
      {expanded ? <ChevronsUp {...iconProps} aria-hidden /> : <ChevronsDown {...iconProps} aria-hidden />}
      {expanded ? 'Show fewer lines' : `Show all ${lines.length} lines`}
    </button>
  );

  const aiPanel = (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        isModern && '-mt-1'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={aiState === 'thinking' || aiState === 'answering'}
          className={cn(
            'bg-background',
            isModern ? 'mt-1 rounded-lg border-[0.5px] border-border' : 'border-t-[0.5px] border-border'
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-contain bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h4
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cw5-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CW,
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
              onClick={() => {
                stopAuto();
                closeAI();
              }}
              className={cw5BtnClass}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-2.5 py-1.5">
                {[92, 100, 64].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cw5-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-code-window-5 relative flex w-full max-w-[640px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : 'overflow-hidden rounded-xl border-[0.5px] border-border bg-sidebar',
        className
      )}
    >
      <style>{`
        @keyframes rui-cw5-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cw5-shimmer { animation: rui-cw5-sweep 1.6s linear infinite; }
        .rui-cw5-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cw5-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cw5-shimmer, .rui-cw5-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {closed ? (
        <div className="flex min-h-11 items-center justify-between gap-3 p-2">
          {badge}
          <button
            ref={reopenRef}
            type="button"
            onClick={() => {
              setClosed(false);
              announce(`${name} opened.`);
              requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));
            }}
            className={cn(
              'flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-[0.5px] border-border bg-background px-2 text-sm text-foreground shadow-xs hover:bg-muted [&_svg]:size-3.5',
              focusRing
            )}
          >
            <RotateCcw {...iconProps} aria-hidden />
            Reopen
          </button>
        </div>
      ) : (
        <>
          {header}
          {codeBlock}
          {foldBtn}
          {aiPanel}
        </>
      )}
      {tip.node}
    </div>
  );
}

const CW5_DEMO_DATA = {
  path: 'src/next/components.json',
  code: `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "registries": {
    "@refined": {
      "url": "https://registry.example.com/r/{style}/{name}.json",
      "headers": {
        "X-License-Key": "\${REFINED_LICENSE_KEY}"
      }
    }
  },
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}`,
  explanation:
    "This config points the CLI at a private registry called @refined. Every request to it sends your licence key in an X-License-Key header, read from the REFINED_LICENSE_KEY environment variable, so the key never lands in the repo. The rest tells the CLI where your CSS and folders live, so installed items import cleanly.",
};

function CodeWindow5Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center px-4 pt-12 pb-8">
      <CodeWindow5 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        {...CW5_DEMO_DATA}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 6. command-k-panel-1
// ============================================================================

export interface CommandKItem {
  id: string;
  title: string;
  category: string;
  hint?: string;
  href?: string;
  icon?: React.ReactNode;
  keywords?: string[];
}

export interface CommandKCategory {
  id: string;
  label: string;
  icon?: React.ReactNode;
  divider?: boolean;
}

export interface CommandKAskResult {
  answer: string;
  sources?: CommandKItem[];
}

function scoreCommandKItem(item: CommandKItem, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = item.title.toLowerCase();
  if (t.startsWith(q)) return 1;
  if (t.split(/\s+/).some((w) => w.startsWith(q))) return 0.9;
  if (t.includes(q)) return 0.7;
  if (item.hint?.toLowerCase().includes(q)) return 0.5;
  return item.keywords?.some((k) => k.toLowerCase().includes(q)) ? 0.3 : 0;
}

function scrollOptionIntoView(opt: HTMLElement | null, list: HTMLElement | null) {
  if (!opt || !list || list.scrollHeight <= list.clientHeight) return;
  const oRect = opt.getBoundingClientRect();
  const lRect = list.getBoundingClientRect();
  const scale = getScale(list);
  if (oRect.top < lRect.top) list.scrollTop -= (lRect.top - oRect.top) / scale;
  else if (oRect.bottom > lRect.bottom) list.scrollTop += (oRect.bottom - lRect.bottom) / scale;
}

const cmdk1KbdSmall =
  'inline-flex h-4 font-sans min-w-4 items-center justify-center rounded-xs bg-sidebar px-1 text-[10px] leading-4 font-[440] text-muted-foreground';
const cmdk1KbdKey =
  'inline-flex h-6 font-sans min-w-6 shrink-0 items-center justify-center rounded-control border-[0.5px] border-border bg-background px-2 text-[10px] leading-none text-muted-foreground shadow-xs';

function AgentAvatar({
  agent,
  className,
}: {
  agent?: { name: string; avatar?: string };
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-4 shrink-0 rounded-full border border-background bg-cover bg-center',
        className
      )}
      style={{
        backgroundImage: agent?.avatar
          ? `url(${agent.avatar})`
          : 'radial-gradient(circle at 30% 70%, #8b7cf6 0%, transparent 55%), radial-gradient(circle at 75% 30%, #ffb86b 0%, transparent 55%), radial-gradient(circle at 70% 80%, #ff6fa8 0%, transparent 60%), linear-gradient(135deg, #ff9ec7, #fcd34d)',
      }}
    />
  );
}

const cmdk1ShadowBase = '0 20px 25px -5px rgb(0 0 0 / .1), 0 8px 10px -6px rgb(0 0 0 / .1)';
const cmdk1GlowLo = `0 0 0 1px color-mix(in oklab, var(--ai) 35%, transparent), 0 0 18px -6px var(--ai), ${cmdk1ShadowBase}`;
const cmdk1GlowHi = `0 0 0 1px color-mix(in oklab, var(--ai) 70%, transparent), 0 0 36px -4px var(--ai), ${cmdk1ShadowBase}`;

function ShimmerText({ children, on }: { children: React.ReactNode; on?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on || prefersReducedMotion()) return;
    const anim = ref.current?.animate(
      [{ backgroundPosition: '200% 0' }, { backgroundPosition: '0% 0' }],
      { duration: 1400, iterations: Infinity }
    );
    return () => anim?.cancel();
  }, [on]);
  return (
    <span
      ref={ref}
      className="bg-clip-text text-transparent"
      style={{ backgroundImage: 'var(--ai-gradient)', backgroundSize: '200% 100%' }}
    >
      {children}
    </span>
  );
}

function StreamedAnswer({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    ref.current?.querySelectorAll('[data-w]').forEach((el, idx) => {
      el.animate(
        [
          { opacity: 0, filter: 'blur(4px)', transform: 'translateY(2px)' },
          { opacity: 1, filter: 'blur(0)', transform: 'none' },
        ],
        { duration: 420, delay: 22 * idx, easing: MOTION_EASE.out, fill: 'backwards' }
      );
    });
  }, [text]);
  return (
    <p ref={ref} className="m-0 text-sm leading-6 text-pretty text-foreground">
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span data-w className="inline-block">
            {w}
          </span>{' '}
        </Fragment>
      ))}
    </p>
  );
}

function AiTopSweep() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const anim = ref.current?.animate(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }],
      { duration: 1300, iterations: Infinity, easing: MOTION_EASE.inOut }
    );
    return () => anim?.cancel();
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden">
      <div
        ref={ref}
        className="h-full w-full"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent, var(--ai) 30%, #e48ad6 50%, var(--ai) 70%, transparent)',
        }}
      />
    </div>
  );
}

interface CommandKPanel1Props {
  items: CommandKItem[];
  categories?: CommandKCategory[];
  variant?: 'classic' | 'modern';
  agent?: { name: string; avatar?: string };
  onAsk?: (query: string) => Promise<CommandKAskResult>;
  askSteps?: string[];
  onSelect?: (item: CommandKItem) => void;
  onClose?: () => void;
  autoFocus?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  listHeight?: number;
  className?: string;
}

export function CommandKPanel1({
  items,
  categories = [],
  variant,
  agent,
  onAsk,
  askSteps = ['Searching everything', 'Reading the best matches', 'Writing an answer'],
  onSelect,
  onClose,
  autoFocus = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  listHeight = 320,
  className,
}: CommandKPanel1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tip = useTooltip(rootRef);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  const [query, setQuery] = useState('');
  const [catId, setCatId] = useState<string | null>(null);
  const [hi, setHi] = useState(0);
  const [liveMsg, setLiveMsg] = useState('');
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const autoRef = useRef(false);
  const interactedRef = useRef(false);
  const [askState, setAskState] = useState<{
    query: string;
    step: number;
    done: boolean;
    answer?: string;
    sources: CommandKItem[];
  } | null>(null);
  const askReqRef = useRef(0);
  const glowAnimRef = useRef<Animation | null>(null);
  const agentName = agent?.name ?? 'your agent';
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  useEffect(() => {
    setIsMac(
      typeof navigator !== 'undefined' &&
        /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
    );
  }, []);

  const filteredItems = useMemo(
    () =>
      (catId ? items.filter((it) => it.category === catId) : items)
        .map((it, idx) => ({ item: it, s: scoreCommandKItem(it, query), k: idx }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.k - b.k)
        .map((x) => x.item),
    [items, catId, query]
  );

  type Row = { kind: 'item'; id: string; item: CommandKItem } | { kind: 'ask'; id: string };
  const rows = useMemo<Row[]>(() => {
    if (askState) return askState.sources.map((it) => ({ kind: 'item', id: it.id, item: it }));
    const r: Row[] = filteredItems.map((it) => ({ kind: 'item', id: it.id, item: it }));
    if (onAsk && query.trim()) r.unshift({ kind: 'ask', id: '__ask' });
    return r;
  }, [askState, filteredItems, onAsk, query]);

  const activeIdx = Math.min(hi, Math.max(0, rows.length - 1));
  const activeCatLabel = categories.find((c) => c.id === catId)?.label;

  useLayoutEffect(() => {
    scrollOptionIntoView(document.getElementById(optId(activeIdx)), listRef.current);
  }, [activeIdx, rows.length]);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const check = () => setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 4);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const obs = new ResizeObserver(check);
    obs.observe(el);
    return () => {
      el.removeEventListener('scroll', check);
      obs.disconnect();
    };
  }, [rows.length]);

  useEffect(() => {
    if (autoRef.current || askState || !interactedRef.current) return;
    const t = window.setTimeout(() => {
      if (autoRef.current) return;
      const n = filteredItems.length;
      setLiveMsg(
        `${activeCatLabel ? `${activeCatLabel}: ` : ''}${
          n === 0 ? 'No results' : n === 1 ? '1 result' : `${n} results`
        }.`
      );
    }, 450);
    return () => window.clearTimeout(t);
  }, [filteredItems.length, activeCatLabel, query, askState]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const startAsk = async (q: string) => {
    if (!onAsk || !q) return;
    const req = ++askReqRef.current;
    const p = onAsk(q);
    if (!p || typeof p.then !== 'function') return;
    setAskState({ query: q, step: 0, done: false, sources: [] });
    setHi(0);
    announce(`Asking ${agentName}…`);
    if (!prefersReducedMotion()) {
      glowAnimRef.current =
        rootRef.current?.animate([{ boxShadow: cmdk1GlowLo }, { boxShadow: cmdk1GlowHi }], {
          duration: 1100,
          iterations: Infinity,
          direction: 'alternate',
          easing: MOTION_EASE.inOut,
        }) ?? null;
    }
    const stepDelay = prefersReducedMotion() ? 150 : 800;
    const stepsPromise = (async () => {
      for (let i = 1; i < askSteps.length; i++) {
        await new Promise((r) => setTimeout(r, stepDelay));
        if (req !== askReqRef.current) return;
        setAskState((prev) => prev && { ...prev, step: i });
      }
      await new Promise((r) => setTimeout(r, stepDelay));
    })();
    let res: CommandKAskResult | undefined;
    try {
      [res] = await Promise.all([p, stepsPromise]);
    } catch {
      res = { answer: 'Something went wrong. Please try again.' };
    }
    glowAnimRef.current?.cancel();
    glowAnimRef.current = null;
    if (req === askReqRef.current) {
      if (!res) return setAskState(null);
      setAskState(
        (prev) =>
          prev && {
            ...prev,
            step: askSteps.length,
            done: true,
            answer: res!.answer,
            sources: res!.sources ?? [],
          }
      );
      setHi(0);
      announce(res.answer);
    }
  };

  const leaveAsk = () => {
    askReqRef.current++;
    glowAnimRef.current?.cancel();
    glowAnimRef.current = null;
    setAskState(null);
    setHi(0);
  };

  useEffect(() => () => glowAnimRef.current?.cancel(), []);

  const chooseRow = (row: Row | undefined) => {
    if (!row) return;
    if (row.kind === 'ask') {
      void startAsk(query.trim());
      return;
    }
    if (onSelect) onSelect(row.item);
    else if (row.item.href) window.location.assign(row.item.href);
  };

  const stepHi = (delta: number) => {
    if (rows.length) setHi((activeIdx + delta + rows.length) % rows.length);
  };

  const demoActionsRef = useRef({ startAsk, leaveAsk, canAsk: !!onAsk });
  useLayoutEffect(() => {
    demoActionsRef.current = { startAsk, leaveAsk, canAsk: !!onAsk };
  });

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
    }
  };
  const replay = () => {
    stopAuto();
    leaveAsk();
    setQuery('');
    setCatId(null);
    setHi(0);
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset: () => {
      stopAuto();
      leaveAsk();
      interactedRef.current = false;
      setQuery('');
      setCatId(null);
      setHi(0);
    },
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const typeText = async (txt: string) => {
      for (let i = 1; i <= txt.length; i++) {
        setQuery(txt.slice(0, i));
        setHi(0);
        await wait(90);
      }
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          if (demoActionsRef.current.canAsk) {
            await typeText('How do I install a component?');
            await wait(900);
            void demoActionsRef.current.startAsk('How do I install a component?');
            await wait(6500);
            for (let i = 0; i < 2; i++) {
              setHi((h) => h + 1);
              await wait(500);
            }
            await wait(1600);
            demoActionsRef.current.leaveAsk();
            setQuery('');
            await wait(700);
          }
          await typeText('red');
          await wait(1300);
          setQuery('');
          await wait(500);
          for (const d of [1, 1]) {
            setCatId((prev) => {
              const ids = [null, ...categories.map((c) => c.id)];
              return ids[(ids.indexOf(prev) + d) % ids.length];
            });
            setHi(0);
            await wait(1100);
          }
          for (let i = 0; i < 3; i++) {
            setHi((h) => h + 1);
            await wait(450);
          }
          await wait(900);
          setCatId(null);
          setHi(0);
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, categories, playNonce]);

  const itemRows = rows.filter((r): r is { kind: 'item'; id: string; item: CommandKItem } => r.kind === 'item');
  const durLayout = 'transition-[padding,background-color,border-color,border-radius] duration-(--dur-slow) ease-(--ease-layout)';

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      onFocus={(e) => {
        stopAuto();
        tip.handlers.onFocus(e);
      }}
      className={cn(
        'rui-cmdk @container relative flex w-full max-w-[640px] flex-col overflow-hidden border-[0.5px] border-border shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
        durLayout,
        isModern ? 'rounded-xl bg-sidebar p-1' : 'rounded-xl bg-background',
        className
      )}
    >
      {tip.node}
      <div
        className={cn(
          'flex h-12 shrink-0 items-center gap-3 px-3.5',
          durLayout,
          isModern ? 'rounded-t-lg' : 'border-b-[0.5px] border-border'
        )}
      >
        <Search {...iconProps} aria-hidden className="size-3.5 shrink-0 text-foreground" />
        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            ref={inputRef}
            data-focus-caret
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={rows.length ? optId(activeIdx) : undefined}
            aria-label={onAsk ? `Search or ask ${agent?.name ?? 'your agent'}` : 'Search'}
            value={query}
            onChange={(e) => {
              stopAuto();
              if (askState) leaveAsk();
              interactedRef.current = true;
              setQuery(e.target.value);
              setHi(0);
            }}
            onKeyDown={(e) => {
              stopAuto();
              const digitMatch = /^Digit([1-9])$/.exec(e.code);
              if (digitMatch && e.altKey && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                chooseRow(itemRows[Number(digitMatch[1]) - 1]);
                return;
              }
              if (!e.metaKey && !e.ctrlKey && !e.altKey) {
                if (askState && e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  leaveAsk();
                  announce('Back to results.');
                  return;
                }
                if (askState && e.key === 'Tab') {
                  e.preventDefault();
                  return;
                }
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  stepHi(e.key === 'ArrowDown' ? 1 : -1);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  chooseRow(rows[activeIdx]);
                } else if (e.key === 'Tab' && categories.length) {
                  const ids = [null, ...categories.map((c) => c.id)];
                  const cur = ids.indexOf(catId);
                  if (e.shiftKey ? cur === 0 : cur === ids.length - 1) {
                    if (!e.shiftKey) setCatId(null);
                    return;
                  }
                  e.preventDefault();
                  interactedRef.current = true;
                  const delta = e.shiftKey ? -1 : 1;
                  setCatId(ids[(cur + delta + ids.length) % ids.length]);
                  setHi(0);
                } else if (e.key === '/' && !query && categories.length) {
                  e.preventDefault();
                  toolbarRef.current?.querySelector<HTMLElement>('[aria-pressed="true"], button')?.focus();
                } else if (e.key === 'Escape' && onClose) {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose();
                }
              }
            }}
            spellCheck={false}
            autoComplete="off"
            className="h-8 w-full min-w-0 bg-transparent text-sm leading-[18px] text-foreground outline-none"
          />
          {!query && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 flex min-w-0 items-center gap-1.5 overflow-hidden text-sm leading-[18px] whitespace-nowrap text-muted-foreground"
            >
              {agent ? (
                <>
                  Search anything or ask {agent.name}
                  <AgentAvatar agent={agent} />
                  <span className="truncate">a new question…</span>
                </>
              ) : (
                'Search anything…'
              )}
            </span>
          )}
        </div>
        <span aria-hidden className="hidden shrink-0 items-center gap-0.5 @sm:flex">
          <kbd className={cmdk1KbdSmall}>{isMac ? '⌘' : 'Ctrl'}</kbd>
          <kbd className={cmdk1KbdSmall}>K</kbd>
        </span>
      </div>

      {categories.length > 0 && (
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label="Filter results"
          tabIndex={-1}
          onKeyDown={(e) => {
            const btns = Array.from(toolbarRef.current?.querySelectorAll('button') ?? []);
            const idx = btns.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              btns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length]?.focus();
            } else if (
              idx >= 0 &&
              (e.key === 'ArrowDown' || e.key === 'Escape' || e.key === 'Tab')
            ) {
              e.preventDefault();
              e.stopPropagation();
              inputRef.current?.focus();
            }
          }}
          className={cn(
            'flex shrink-0 items-center gap-2 overflow-x-auto px-3 py-3 [mask-image:linear-gradient(90deg,#000_calc(100%-32px),transparent)] pr-8',
            durLayout,
            isModern ? 'pt-0.5' : 'border-b-[0.5px] border-border'
          )}
        >
          {categories.map((cat, idx) => {
            const pressed = catId === cat.id;
            return (
              <Fragment key={cat.id}>
                <button
                  type="button"
                  aria-pressed={pressed}
                  tabIndex={-1}
                  onClick={() => {
                    stopAuto();
                    interactedRef.current = true;
                    setCatId(pressed ? null : cat.id);
                    setHi(0);
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  className={cn(
                    'flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-full border-[0.5px] pr-2.5 pl-2 text-xs leading-4 whitespace-nowrap shadow-xs outline-none transition-colors duration-(--dur-fast) focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0',
                    pressed
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {cat.icon}
                  {cat.label}
                </button>
                {cat.divider && idx < categories.length - 1 && (
                  <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
                )}
              </Fragment>
            );
          })}
        </div>
      )}

      <div
        className={cn(
          'relative flex min-h-0 flex-col',
          durLayout,
          isModern &&
            'rounded-lg bg-background shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
        )}
        style={{ height: listHeight + 38 }}
      >
        {askState && !askState.done && <AiTopSweep />}
        {askState ? (
          <div className="mx-3 mt-3 mb-3 flex max-h-[75%] shrink-0 flex-col gap-3 overflow-y-auto rounded-xl border-[0.5px] border-border bg-sidebar px-3.5 py-3">
            <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
              <button
                type="button"
                aria-label="Back to results"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  stopAuto();
                  leaveAsk();
                  inputRef.current?.focus({ preventScroll: true });
                }}
                className="-ml-1.5 grid size-6 cursor-pointer place-items-center rounded-control text-muted-foreground outline-none hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft {...iconProps} className="size-3.5" />
              </button>
              <AgentAvatar agent={agent} className="size-3.5 border-0" />
              <span className="truncate">
                {askState.done ? (
                  `${agentName[0].toUpperCase()}${agentName.slice(1)} answered`
                ) : (
                  <ShimmerText on>{`Asking ${agentName}`}</ShimmerText>
                )}
              </span>
            </div>
            {!askState.done && (
              <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
                {askSteps.map((step, i) => {
                  const status =
                    askState.done || i < askState.step
                      ? 'done'
                      : i === askState.step
                        ? 'now'
                        : 'next';
                  return (
                    <li
                      key={step}
                      className={cn(
                        'flex items-center gap-2 text-xs leading-4 transition-[opacity,transform,translate,scale,rotate] duration-(--dur-slow) ease-(--ease-out)',
                        status === 'next' ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100',
                        status === 'done' ? 'text-muted-foreground' : 'text-foreground'
                      )}
                    >
                      {status === 'done' ? (
                        <Check {...iconProps} aria-hidden className="size-3.5 shrink-0 text-success" />
                      ) : (
                        <LoaderCircle
                          {...iconProps}
                          aria-hidden
                          className="size-3.5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
                        />
                      )}
                      {status === 'now' ? <ShimmerText on>{step}…</ShimmerText> : step}
                    </li>
                  );
                })}
              </ol>
            )}
            {askState.done && askState.answer && <StreamedAnswer text={askState.answer} />}
            {askState.done && askState.sources.length > 0 && (
              <p className="m-0 pt-1 text-xs leading-4 text-muted-foreground">
                Sources ({askState.sources.length})
              </p>
            )}
          </div>
        ) : (
          <p className="m-0 px-5 pt-3 pb-2.5 text-xs leading-4 text-muted-foreground" aria-hidden>
            {activeCatLabel ?? 'Results'} ({itemRows.length})
          </p>
        )}

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={
            askState ? 'Sources' : activeCatLabel ? `${activeCatLabel} results` : 'Results'
          }
          className="m-0 flex min-h-0 flex-1 list-none flex-col gap-1 overflow-y-auto px-3 pb-3"
        >
          {rows.map((row, idx) => {
            const selected = idx === activeIdx;
            const num = row.kind === 'item' ? itemRows.indexOf(row) + 1 : 0;
            return (
              <li
                key={row.id}
                id={optId(idx)}
                role="option"
                aria-selected={selected}
                onPointerMove={() => idx !== activeIdx && setHi(idx)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  stopAuto();
                  chooseRow(row);
                }}
                className={cn(
                  'group flex min-h-8 cursor-pointer items-center gap-3 rounded-control px-2 py-1.5 transition-colors duration-(--dur-fast)',
                  selected ? 'bg-muted' : 'bg-transparent'
                )}
              >
                {row.kind === 'ask' ? (
                  <>
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-foreground">
                      <AgentAvatar agent={agent} className="size-3.5 border-0" />
                      <span className="truncate">
                        Ask {agent?.name ?? 'your agent'}:{' '}
                        <span className="text-muted-foreground group-aria-selected:text-foreground">
                          “{query.trim()}”
                        </span>
                      </span>
                    </span>
                    <Sparkles
                      {...iconProps}
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  </>
                ) : (
                  <>
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
                      {row.item.icon}
                      <span className="truncate">{row.item.title}</span>
                    </span>
                    <span className="flex min-w-0 items-center justify-end gap-3.5">
                      {row.item.hint && (
                        <span className="hidden truncate text-xs leading-4 font-light text-muted-foreground group-aria-selected:text-foreground @md:inline">
                          {row.item.hint}
                        </span>
                      )}
                      {num > 0 && num <= 9 && (
                        <span aria-hidden className="flex shrink-0 gap-0.5">
                          <kbd className={cmdk1KbdSmall}>{isMac ? '⌥' : 'Alt'}</kbd>
                          <kbd className={cmdk1KbdSmall}>{num}</kbd>
                        </span>
                      )}
                    </span>
                  </>
                )}
              </li>
            );
          })}
          {rows.length === 0 && !askState && (
            <li role="presentation" className="px-2 py-8 text-center text-sm text-muted-foreground">
              No results{query ? ` for “${query.trim()}”` : ''}.
            </li>
          )}
        </ul>
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-[inherit] bg-gradient-to-b from-transparent to-background transition-opacity duration-(--dur-base)',
            canScrollDown ? 'opacity-100' : 'opacity-0'
          )}
        />
      </div>

      <div
        className={cn(
          'flex shrink-0 items-center justify-between gap-3 p-2.5',
          durLayout,
          isModern ? 'px-2 pt-2 pb-1.5' : 'border-t-[0.5px] border-border bg-sidebar'
        )}
      >
        <div
          aria-hidden
          className="flex min-w-0 items-center gap-3 overflow-hidden text-xs leading-4 whitespace-nowrap text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <span className={cmdk1KbdKey}>
              <CornerDownLeft {...iconProps} className="size-3.5" />
            </span>
            Select
          </span>
          {categories.length > 0 && (
            <>
              <span className="hidden items-center gap-2 @md:flex">
                <span className={cmdk1KbdKey}>/</span>Filter
              </span>
              <span className="hidden items-center gap-2 @md:flex">
                <span className={cmdk1KbdKey}>TAB</span>Browse
              </span>
            </>
          )}
          {(onClose || askState) && (
            <span className="flex items-center gap-2">
              <span className={cmdk1KbdKey}>ESC</span>
              {askState ? 'Back' : 'Close'}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {[
            { d: -1, label: 'Previous result', Icon: ChevronUp, off: activeIdx <= 0 },
            { d: 1, label: 'Next result', Icon: ChevronDown, off: activeIdx >= rows.length - 1 },
          ].map(({ d, label: btnLabel, Icon, off }) => (
            <button
              key={btnLabel}
              type="button"
              aria-label={btnLabel}
              data-tip={btnLabel}
              tabIndex={-1}
              disabled={off || rows.length === 0}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                stopAuto();
                stepHi(d);
              }}
              className="grid size-6 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background"
            >
              <Icon {...iconProps} className="size-3.5" />
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}

const CMDK1_CATEGORIES: CommandKCategory[] = [
  { id: 'docs', label: 'Docs', icon: <FileText {...iconProps} />, divider: true },
  { id: 'components', label: 'Components', icon: <Component {...iconProps} /> },
  { id: 'blocks', label: 'Blocks', icon: <Blocks {...iconProps} /> },
  { id: 'screens', label: 'Screens', icon: <AppWindow {...iconProps} /> },
  { id: 'app-shells', label: 'App shells', icon: <PanelsTopLeft {...iconProps} /> },
  { id: 'animations', label: 'Animations', icon: <Clapperboard {...iconProps} /> },
  { id: 'illustrations', label: 'Illustrations', icon: <Image {...iconProps} /> },
];

const docItem = (title: string, slug: string): CommandKItem => ({
  id: slug,
  title,
  category: 'docs',
  hint: `/docs/${slug}`,
  href: `/docs/${slug}`,
  icon: <FileText {...iconProps} />,
});

const CMDK1_ITEMS: CommandKItem[] = [
  docItem('Introduction', 'introduction'),
  docItem('Installation', 'installation'),
  docItem('Project structure', 'project-structure'),
  docItem('Theming and tokens', 'theming'),
  docItem('Customization', 'customization'),
  docItem('Typography', 'typography'),
  docItem('Motion', 'motion'),
  docItem('Accessibility', 'accessibility'),
  docItem('FAQ', 'faq'),
  {
    id: 'ai-suggestion-cards',
    title: 'AI Suggestion Cards',
    category: 'components',
    hint: '/components/ai-suggestion-cards',
    href: '/components/ai-suggestion-cards',
    icon: <Component {...iconProps} />,
    keywords: ['ai', 'agent'],
  },
  {
    id: 'ai-suggested-redline',
    title: 'AI Suggested Redline',
    category: 'components',
    hint: '/components/ai-suggested-redline',
    href: '/components/ai-suggested-redline',
    icon: <Component {...iconProps} />,
    keywords: ['diff', 'legal'],
  },
  {
    id: 'marquee-app-dock',
    title: 'Marquee App Dock',
    category: 'components',
    hint: '/components/marquee-app-dock',
    href: '/components/marquee-app-dock',
    icon: <Component {...iconProps} />,
  },
  {
    id: 'command-k-panel-1',
    title: 'Command K Panel 1',
    category: 'components',
    hint: '/components/command-k-panel-1',
    href: '/components/command-k-panel-1',
    icon: <Component {...iconProps} />,
    keywords: ['search', 'palette'],
  },
  {
    id: 'login-page-1',
    title: 'Login Page 1',
    category: 'screens',
    hint: '/screens/login-page-1',
    href: '/screens/login-page-1',
    icon: <AppWindow {...iconProps} />,
    keywords: ['sign in', 'auth'],
  },
  {
    id: 'crm-client-globe',
    title: 'CRM Client Globe',
    category: 'animations',
    hint: '/animations/crm-client-globe',
    href: '/animations/crm-client-globe',
    icon: <Clapperboard {...iconProps} />,
    keywords: ['map', 'world'],
  },
];

const pickCmdk1 = (...ids: string[]) =>
  ids.map((id) => CMDK1_ITEMS.find((it) => it.id === id)).filter((x): x is CommandKItem => !!x);

async function cmdk1Ask(q: string): Promise<CommandKAskResult> {
  await new Promise((r) => setTimeout(r, 1600));
  const lower = q.toLowerCase();
  if (/install|set ?up|add|copy/.test(lower)) {
    return {
      answer:
        "Set up the foundation once (tokens, cn and motion), then copy the item's folder from your Refined UI repo into src/refined and install lucide-react. Import it and it's ready: every item follows the Style, Density and Radius you set on <html>.",
      sources: pickCmdk1('installation', 'project-structure', 'customization'),
    };
  }
  if (/dark|theme|colou?r|brand|token/.test(lower)) {
    return {
      answer:
        'Colours come from tokens.css. Switch light and dark with data-theme, and set a brand colour with data-brand plus the three --brand variables. Every item reads the same tokens.',
      sources: pickCmdk1('theming', 'customization'),
    };
  }
  const matches = CMDK1_ITEMS.filter((it) => scoreCommandKItem(it, q) > 0).slice(0, 3);
  return {
    answer: matches.length
      ? `Here's what I found for “${q}”. The closest match is ${matches[0].title}; the pages below cover the rest.`
      : `I couldn't find anything about “${q}” in these pages. Try a component's name, or ask about installation or theming.`,
    sources: matches.length ? matches : pickCmdk1('introduction', 'faq'),
  };
}

function CommandKPanel1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex justify-center">
      <CommandKPanel1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        items={CMDK1_ITEMS}
        categories={CMDK1_CATEGORIES}
        agent={{ name: 'your agent' }}
        onAsk={cmdk1Ask}
        onSelect={() => {}}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 7. command-k-panel-2
// ============================================================================

const cmdk2KbdSmall =
  'inline-flex h-4 min-w-4 items-center justify-center rounded-xs px-1 font-sans text-[10px] leading-4 font-medium text-muted-foreground';
const cmdk2KbdKey =
  'inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-control border-[0.5px] border-border bg-background px-2 font-sans text-[10px] leading-none text-muted-foreground shadow-xs';

interface CommandKPanel2Props {
  items: CommandKItem[];
  recent?: CommandKItem[];
  recentTotal?: number;
  categories?: CommandKCategory[];
  placeholder?: string;
  hotkeyHint?: string[];
  variant?: 'classic' | 'modern';
  onSelect?: (item: CommandKItem) => void;
  onClose?: () => void;
  autoFocus?: boolean;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  listHeight?: number;
  className?: string;
}

export function CommandKPanel2({
  items,
  recent = [],
  recentTotal,
  categories = [],
  placeholder = 'Search anything…',
  hotkeyHint = ['⌘', 'K'],
  variant,
  onSelect,
  onClose,
  autoFocus = false,
  autoplay = false,
  demoRef,
  onDemoChange,
  listHeight = 312,
  className,
}: CommandKPanel2Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId();
  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-o${i}`;

  const [isMac, setIsMac] = useState(true);
  useEffect(() => {
    setIsMac(
      typeof navigator !== 'undefined' &&
        /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
    );
  }, []);

  const [query, setQuery] = useState('');
  const [catId, setCatId] = useState<string | null>(null);
  const [pickingCat, setPickingCat] = useState(false);
  const [hi, setHi] = useState(0);
  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const activeCat = categories.find((c) => c.id === catId);

  type Row2 =
    | { kind: 'filter'; id: string; cat: CommandKCategory }
    | { kind: 'item'; id: string; item: CommandKItem };

  const rows = useMemo<Row2[]>(() => {
    if (pickingCat) {
      return categories.map((cat) => ({ kind: 'filter', id: `f-${cat.id}`, cat }));
    }
    const base =
      query.trim() || catId
        ? items.filter((it) => !catId || it.category === catId)
        : recent;
    return base
      .map((it) => ({ item: it, s: scoreCommandKItem(it, query) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map(({ item }) => ({ kind: 'item', id: item.id, item }));
  }, [pickingCat, categories, query, catId, recent, items]);

  const activeIdx = Math.min(hi, Math.max(rows.length - 1, 0));
  const heading = pickingCat
    ? 'Filter by'
    : query.trim()
      ? `${activeCat ? activeCat.label : 'Results'} (${rows.length})`
      : activeCat
        ? `${activeCat.label} (${rows.length})`
        : `Recent (${recentTotal ?? recent.length})`;

  useEffect(() => {
    scrollOptionIntoView(
      listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optId(activeIdx))}`) ?? null,
      listRef.current
    );
  }, [activeIdx, rows.length]);

  const [canScrollDown, setCanScrollDown] = useState(false);
  const checkScroll = () => {
    const el = listRef.current;
    setCanScrollDown(!!el && el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  };
  useLayoutEffect(checkScroll, [rows.length]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const applyFilter = (id: string | null, silent = false) => {
    setCatId(id);
    setPickingCat(false);
    setHi(0);
    const found = categories.find((c) => c.id === id);
    if (!silent) announce(found ? `Filtered by ${found.label}.` : 'Filter cleared.');
  };

  const chooseRow = (row: Row2 | undefined) => {
    if (!row) return;
    if (row.kind === 'filter') return applyFilter(row.cat.id);
    if (onSelect) onSelect(row.item);
    else if (row.item.href) window.location.assign(row.item.href);
    announce(`Opening ${row.item.title}.`);
  };

  const stepHi = (d: number) => {
    if (rows.length) setHi((prev) => (Math.min(prev, rows.length - 1) + d + rows.length) % rows.length);
  };

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ setFilter: applyFilter, categories });
  useLayoutEffect(() => {
    demoActionsRef.current = { setFilter: applyFilter, categories };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
    }
  };
  const reset = () => {
    stopAuto();
    setQuery('');
    setCatId(null);
    setPickingCat(false);
    setHi(0);
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const typeText = async (txt: string) => {
      for (let i = 1; i <= txt.length; i++) {
        setQuery(txt.slice(0, i));
        setHi(0);
        await wait(110);
      }
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          for (let i = 0; i < 3; i++) {
            setHi((h) => h + 1);
            await wait(480);
          }
          await wait(500);
          setHi(0);
          await typeText('acc');
          await wait(1400);
          setQuery('');
          setHi(0);
          await wait(600);
          setPickingCat(true);
          setHi(0);
          await wait(700);
          setHi(1);
          await wait(700);
          const second = demoActionsRef.current.categories[1];
          if (second) demoActionsRef.current.setFilter(second.id, true);
          await wait(900);
          for (let i = 0; i < 2; i++) {
            setHi((h) => h + 1);
            await wait(500);
          }
          await typeText('sim');
          await wait(1400);
          setQuery('');
          demoActionsRef.current.setFilter(null, true);
          await wait(1400);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
    };
  }, [autoplay, playNonce]);

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      onFocus={(e) => {
        stopAuto();
        tip.handlers.onFocus(e);
      }}
      className={cn(
        'rui-cmdk2 @container relative flex w-full max-w-[580px] flex-col overflow-hidden rounded-xl border-[0.5px] border-border shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
        'transition-[padding,background-color,border-color,border-radius] duration-(--dur-slow) ease-(--ease-layout)',
        isModern ? 'bg-sidebar p-1' : 'bg-background',
        className
      )}
    >
      {tip.node}
      <div
        className={cn(
          'flex h-12 shrink-0 items-center gap-3 px-3.5',
          isModern ? '' : 'border-b-[0.5px] border-border bg-sidebar'
        )}
      >
        <Search {...iconProps} aria-hidden className="size-3.5 shrink-0 text-foreground" />
        {activeCat && (
          <span className="flex h-6 shrink-0 items-center gap-1 rounded-control border-[0.5px] border-border bg-background pr-0.5 pl-1.5 text-xs leading-4 text-foreground shadow-xs [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
            {activeCat.icon}
            {activeCat.label}
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Clear the ${activeCat.label} filter`}
              data-tip="Clear filter"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                stopAuto();
                applyFilter(null);
                inputRef.current?.focus();
              }}
              className="grid size-5 cursor-pointer place-items-center rounded-xs text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X {...iconProps} className="size-3" />
            </button>
          </span>
        )}
        <input
          ref={inputRef}
          data-focus-caret
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={rows.length ? optId(activeIdx) : undefined}
          aria-label={activeCat ? `Search ${activeCat.label}` : 'Search'}
          aria-describedby={`${uid}-hint`}
          placeholder={
            pickingCat
              ? 'Pick a category…'
              : activeCat
                ? `Search ${activeCat.label.toLowerCase()}…`
                : placeholder
          }
          value={query}
          onChange={(e) => {
            stopAuto();
            setPickingCat(false);
            setQuery(e.target.value);
            setHi(0);
          }}
          onKeyDown={(e) => {
            stopAuto();
            const digitMatch = /^Digit([1-9])$/.exec(e.code);
            if (digitMatch && e.altKey && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              chooseRow(rows[Number(digitMatch[1]) - 1]);
              return;
            }
            if (!e.metaKey && !e.ctrlKey && !e.altKey) {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                stepHi(e.key === 'ArrowDown' ? 1 : -1);
              } else if (e.key === 'Home' && !query) {
                e.preventDefault();
                setHi(0);
              } else if (e.key === 'End' && !query) {
                e.preventDefault();
                setHi(rows.length - 1);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                chooseRow(rows[activeIdx]);
              } else if (e.key === '/' && !query && categories.length) {
                e.preventDefault();
                setPickingCat((p) => !p);
                setHi(Math.max(categories.findIndex((c) => c.id === catId), 0));
                if (!pickingCat) announce(`Filter by: ${categories.length} categories.`);
              } else if (e.key === 'Tab' && categories.length && !pickingCat) {
                const ids = [null, ...categories.map((c) => c.id)];
                const cur = ids.indexOf(catId);
                if (e.shiftKey ? cur === 0 : cur === ids.length - 1) {
                  if (!e.shiftKey) applyFilter(null, true);
                  return;
                }
                e.preventDefault();
                const delta = e.shiftKey ? -1 : 1;
                applyFilter(ids[(ids.indexOf(catId) + delta + ids.length) % ids.length]);
              } else if (e.key === 'Backspace' && !query && catId) {
                e.preventDefault();
                applyFilter(null);
              } else if (e.key === 'Escape') {
                if (pickingCat) {
                  e.preventDefault();
                  e.stopPropagation();
                  setPickingCat(false);
                  setHi(0);
                  announce('Back to results.');
                } else if (catId || query) {
                  e.preventDefault();
                  e.stopPropagation();
                  setQuery('');
                  applyFilter(null);
                } else if (onClose) {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose();
                }
              }
            }
          }}
          spellCheck={false}
          autoComplete="off"
          className="h-8 min-w-0 flex-1 bg-transparent text-sm leading-[18px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <span id={`${uid}-hint`} className="sr-only">
          Arrow keys move through the results. Slash filters by category; Tab steps through
          categories. Option and a number opens a result.
        </span>
        {hotkeyHint.length > 0 && (
          <span aria-hidden className="hidden shrink-0 gap-0.5 @xs:flex">
            {hotkeyHint.map((k) => (
              <kbd key={k} className={cn(cmdk2KbdSmall, 'bg-background')}>
                {k}
              </kbd>
            ))}
          </span>
        )}
      </div>

      <div
        className={cn(
          'relative flex min-h-0 flex-col',
          isModern && 'rounded-lg border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        <p
          aria-hidden
          className="m-0 flex h-4 items-center gap-1.5 px-5 pt-3 pb-2.5 text-xs leading-none text-muted-foreground [box-sizing:content-box]"
        >
          {pickingCat && <ListFilter {...iconProps} className="size-3" />}
          {heading}
        </p>
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={
            pickingCat ? 'Categories' : activeCat ? `${activeCat.label} results` : query.trim() ? 'Results' : 'Recent'
          }
          onScroll={checkScroll}
          className="m-0 flex list-none flex-col gap-1 overflow-y-auto px-3 pb-3"
          style={{ height: listHeight }}
        >
          {rows.map((row, idx) => {
            const selected = idx === activeIdx;
            const num = idx + 1;
            return (
              <li
                key={row.id}
                id={optId(idx)}
                role="option"
                aria-selected={selected}
                aria-keyshortcuts={num <= 9 ? `Alt+${num}` : undefined}
                onPointerMove={() => idx !== activeIdx && setHi(idx)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  stopAuto();
                  chooseRow(row);
                }}
                className={cn(
                  'group flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-control px-2 transition-colors duration-(--dur-fast)',
                  selected ? 'bg-muted' : 'bg-transparent'
                )}
              >
                {row.kind === 'filter' ? (
                  <>
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
                      {row.cat.icon}
                      <span className="truncate">{row.cat.label}</span>
                    </span>
                    <span className="shrink-0 text-xs leading-4 font-light text-muted-foreground group-aria-selected:text-foreground">
                      {items.filter((it) => it.category === row.cat.id).length}
                    </span>
                    <ChevronRight
                      {...iconProps}
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  </>
                ) : (
                  <>
                    <span className="flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
                      {row.item.icon}
                      <span className="truncate">{row.item.title}</span>
                    </span>
                    {row.item.hint && (
                      <span className="hidden min-w-0 truncate text-xs leading-4 font-light text-muted-foreground group-aria-selected:text-foreground @md:inline">
                        {row.item.hint}
                      </span>
                    )}
                  </>
                )}
                {num <= 9 && (
                  <span aria-hidden className="ml-1.5 flex shrink-0 gap-0.5">
                    {selected && (
                      <kbd className={cn(cmdk2KbdSmall, 'bg-sidebar')}>{isMac ? '⌥' : 'Alt'}</kbd>
                    )}
                    <kbd className={cn(cmdk2KbdSmall, 'bg-muted group-aria-selected:bg-background')}>
                      {num}
                    </kbd>
                  </span>
                )}
              </li>
            );
          })}
          {rows.length === 0 && (
            <li role="presentation" className="px-2 py-8 text-center text-sm text-muted-foreground">
              No results{query ? ` for “${query.trim()}”` : ''}
              {activeCat ? ` in ${activeCat.label}` : ''}.
            </li>
          )}
        </ul>
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-[inherit] bg-gradient-to-b from-transparent to-background transition-opacity duration-(--dur-base)',
            canScrollDown ? 'opacity-100' : 'opacity-0'
          )}
        />
      </div>

      <div
        className={cn(
          'flex shrink-0 items-center justify-between gap-3 p-2.5',
          isModern ? 'px-2 pt-2 pb-1.5' : 'border-t-[0.5px] border-border bg-background'
        )}
      >
        <div
          aria-hidden
          className="flex min-w-0 items-center gap-3 overflow-hidden text-xs leading-4 whitespace-nowrap text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <span className={cmdk2KbdKey}>
              <CornerDownLeft {...iconProps} className="size-3.5" />
            </span>
            Select
          </span>
          {categories.length > 0 && (
            <span className="hidden items-center gap-2 @sm:flex">
              <span className={cmdk2KbdKey}>/</span>Filter
            </span>
          )}
          {(onClose || catId || pickingCat) && (
            <span className="flex items-center gap-2">
              <span className={cmdk2KbdKey}>ESC</span>
              {pickingCat || catId ? 'Back' : 'Close'}
            </span>
          )}
          {categories.length > 0 && (
            <span className="hidden items-center gap-2 @md:flex">
              <span className={cmdk2KbdKey}>TAB</span>Browse
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {[
            { d: -1, label: 'Previous result', Icon: ChevronUp, off: activeIdx <= 0 },
            { d: 1, label: 'Next result', Icon: ChevronDown, off: activeIdx >= rows.length - 1 },
          ].map(({ d, label: btnLabel, Icon, off }) => (
            <button
              key={btnLabel}
              type="button"
              aria-label={btnLabel}
              data-tip={btnLabel}
              tabIndex={-1}
              disabled={off || rows.length === 0}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                stopAuto();
                stepHi(d);
              }}
              className="grid size-6 cursor-pointer place-items-center rounded-control border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background"
            >
              <Icon {...iconProps} className="size-3.5" />
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}

const CMDK2_CATEGORIES: CommandKCategory[] = [
  { id: 'docs', label: 'Docs', icon: <FileText {...iconProps} /> },
  { id: 'components', label: 'Components', icon: <Component {...iconProps} /> },
  { id: 'blocks', label: 'Blocks', icon: <Blocks {...iconProps} /> },
  { id: 'screens', label: 'Screens', icon: <AppWindow {...iconProps} /> },
  { id: 'animations', label: 'Animations', icon: <Clapperboard {...iconProps} /> },
  { id: 'illustrations', label: 'Illustrations', icon: <Image {...iconProps} /> },
];

const cmdk2Doc = (title: string, slug: string): CommandKItem => ({
  id: slug,
  title,
  category: 'docs',
  hint: `/docs/${slug}`,
  href: `/docs/${slug}`,
  icon: <FileText {...iconProps} />,
});

const cmdk2Item = (
  title: string,
  cat: string,
  slug: string,
  keywords: string[] = []
): CommandKItem => ({
  id: slug,
  title,
  category: cat,
  hint: `/${cat}/${slug}`,
  href: `/${cat}/${slug}`,
  icon:
    cat === 'screens' ? (
      <AppWindow {...iconProps} />
    ) : cat === 'animations' ? (
      <Clapperboard {...iconProps} />
    ) : cat === 'blocks' ? (
      <Blocks {...iconProps} />
    ) : cat === 'illustrations' ? (
      <Image {...iconProps} />
    ) : (
      <Component {...iconProps} />
    ),
  keywords,
});

const CMDK2_ITEMS: CommandKItem[] = [
  cmdk2Doc('Introduction', 'introduction'),
  cmdk2Doc('Installation', 'installation'),
  cmdk2Doc('Project structure', 'project-structure'),
  cmdk2Doc('Theming and tokens', 'theming'),
  cmdk2Doc('Customization', 'foundations/customization'),
  cmdk2Doc('Typography', 'foundations/typography'),
  cmdk2Doc('Motion', 'foundations/motion'),
  cmdk2Doc('Accessibility', 'foundations/accessibility'),
  cmdk2Doc('FAQ', 'faq'),
  cmdk2Item('AI Suggestion Cards', 'components', 'ai-suggestion-cards', ['ai', 'agent']),
  cmdk2Item('AI Suggested Redline', 'components', 'ai-suggested-redline', ['diff', 'legal']),
  cmdk2Item('Command K Panel 1', 'components', 'command-k-panel-1', ['search', 'palette']),
  cmdk2Item('Simple Composer 1', 'components', 'simple-composer-1', ['prompt', 'input', 'chat']),
  cmdk2Item('Overview Card 2', 'components', 'overview-card-2', ['metrics', 'dashboard']),
  cmdk2Item('Overview Card 3', 'components', 'overview-card-3', ['metrics', 'dashboard', 'kpi']),
  cmdk2Item('Gallery Card 4', 'components', 'gallery-card-4', [
    'card',
    'asset',
    'download',
    'gradient',
  ]),
  cmdk2Item('Paywall 4', 'components', 'paywall-4', ['paywall', 'upgrade', 'pricing', 'email']),
  cmdk2Item('Overview Card 4', 'components', 'overview-card-4', ['metrics', 'dashboard', 'trend', 'sparkline']),
  cmdk2Item('Document Card 1', 'components', 'document-card-1', ['file', 'document', 'share', 'download']),
  cmdk2Item('Sidebar 3', 'components', 'sidebar-3', ['rail', 'navigation']),
  cmdk2Item('Sidebar 4', 'components', 'sidebar-4', ['navigation', 'appearance', 'checklist']),
  cmdk2Item('FAQ Accordion 3', 'components', 'faq-accordion-3', ['faq', 'accordion', 'questions']),
  cmdk2Item('Quick Overview 1', 'blocks', 'quick-overview-1', ['dashboard']),
  cmdk2Item('Quick Overview 2', 'blocks', 'quick-overview-2', ['dashboard', 'trend', 'metrics']),
  cmdk2Item('CRM Customer 1', 'app-shells', 'crm-customer-1', ['app shell', 'crm', 'layout', 'sidebar']),
  cmdk2Item('AI Prompt Section 1', 'blocks', 'ai-prompt-section-1', ['chat', 'greeting']),
  cmdk2Item('Login Page 1', 'screens', 'login-page-1', ['sign in', 'auth']),
  cmdk2Item('CRM Client Globe', 'animations', 'crm-client-globe', ['map', 'world']),
  cmdk2Item('AI Agent Orb', 'animations', 'ai-agent-orb', ['voice', 'avatar']),
  cmdk2Item('Agent Avatar Stack', 'illustrations', 'agent-avatar-stack', ['avatars']),
];

const CMDK2_RECENT = [
  'installation',
  'theming',
  'foundations/accessibility',
  'ai-suggested-redline',
  'simple-composer-1',
  'foundations/customization',
  'login-page-1',
  'foundations/motion',
  'ai-agent-orb',
]
  .map((id) => CMDK2_ITEMS.find((it) => it.id === id))
  .filter((x): x is CommandKItem => !!x);

function CommandKPanel2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex justify-center px-4 py-10">
      <CommandKPanel2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        items={CMDK2_ITEMS}
        recent={CMDK2_RECENT}
        recentTotal={129}
        categories={CMDK2_CATEGORIES}
        placeholder="Search anything within Refined UI…"
        onSelect={() => {}}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 8. connect-integration
// ============================================================================

export interface IntegrationTool {
  id: string;
  name: string;
  description: string;
  defaultOn?: boolean;
}

const ciBtnBase = cn(
  'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control text-sm leading-5 whitespace-nowrap transition-[background-color,opacity] duration-(--dur-fast) [&_svg]:size-4',
  focusRing
);
const ciRowBox =
  'flex min-h-9 items-start gap-2 rounded-[calc(var(--radius)+1px*var(--radius-grow))] border-[0.5px] border-border bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))] px-3 py-2 shadow-xs';

interface ConnectIntegrationProps {
  name: string;
  icon: React.ReactNode;
  domain: string;
  tools: IntegrationTool[];
  description?: string;
  signIn?: () => Promise<void>;
  checkConnection?: () => Promise<boolean>;
  onDone?: (enabledTools: string[]) => void;
  onCancel?: () => void;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  inline?: boolean;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function ConnectIntegration({
  name,
  icon,
  domain,
  tools,
  description,
  signIn,
  checkConnection,
  onDone,
  onCancel,
  defaultOpen = true,
  open,
  onOpenChange,
  inline = false,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: ConnectIntegrationProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = inline || (open ?? ownOpen);
  const setIsOpen = (v: boolean) => {
    if (open === undefined) setOwnOpen(v);
    onOpenChange?.(v);
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [timestamps, setTimestamps] = useState<Array<string | null>>([null, null, null]);
  const [expandedStep, setExpandedStep] = useState<number | null>(0);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(tools.map((t) => [t.id, t.defaultOn ?? true]))
  );
  const [checkStatus, setCheckStatus] = useState<'idle' | 'checking' | 'ok' | 'fail'>('idle');
  const [liveMsg, setLiveMsg] = useState('');

  const waitDelay = (ms: number) =>
    new Promise<void>((r) => window.setTimeout(r, prefersReducedMotion() ? Math.min(ms, 300) : ms));

  const reqRef = useRef(0);
  const markDone = (idx: number) => {
    setTimestamps((prev) =>
      prev.map((v, i) => {
        if (i !== idx) return v;
        const d = new Date();
        return `${d.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })} - ${d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}`;
      })
    );
  };

  const enabledCount = Object.values(enabled).filter(Boolean).length;
  const stepTitles = [`Sign in ${name}`, 'Approve what it can do', 'Check the connection'];

  const runCheck = async (silent: boolean, reqId: number) => {
    setCheckStatus('checking');
    setBusy(true);
    if (!silent) setLiveMsg(`Checking the ${name} connection.`);
    const ok =
      checkConnection && !silent
        ? await checkConnection().catch(() => false)
        : (await waitDelay(1500), true);
    if (reqId === reqRef.current) {
      setBusy(false);
      setCheckStatus(ok ? 'ok' : 'fail');
      if (ok) {
        markDone(2);
        setStep(3);
      }
      if (!silent) {
        setLiveMsg(
          ok
            ? `${name} is connected. ${enabledCount} tools are ready.`
            : `The ${name} connection didn't respond. Try again.`
        );
      }
    }
  };

  const nextStep = async (silent = false) => {
    if (busy) return;
    const reqId = ++reqRef.current;
    if (step === 0) {
      setBusy(true);
      if (!silent) setLiveMsg(`Waiting for ${name} sign-in.`);
      try {
        await (signIn && !silent ? signIn() : waitDelay(1400));
      } catch {
        if (reqId !== reqRef.current) return;
        setBusy(false);
        if (!silent) setLiveMsg(`${name} sign-in didn't finish. Try again.`);
        return;
      }
      if (reqId !== reqRef.current) return;
      setBusy(false);
      markDone(0);
      setStep(1);
      setExpandedStep(1);
      if (!silent) setLiveMsg(`Signed in to ${name}. Next: approve what it can do.`);
    } else if (step === 1) {
      markDone(1);
      setStep(2);
      setExpandedStep(2);
      await runCheck(silent, reqId);
    } else if (step === 2) {
      await runCheck(silent, reqId);
    } else {
      onDone?.(tools.filter((t) => enabled[t.id]).map((t) => t.id));
      if (!silent) setLiveMsg(`${name} connected.`);
      if (!inline) setIsOpen(false);
    }
  };

  const cancel = () => {
    stopAuto();
    reqRef.current++;
    onCancel?.();
    if (!inline) setIsOpen(false);
  };

  const prevFocusRef = useRef<HTMLElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen || inline) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => primaryBtnRef.current?.focus());
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      const prev = prevFocusRef.current;
      requestAnimationFrame(() => prev?.isConnected && prev.focus({ preventScroll: true }));
    };
  }, [isOpen, inline]);

  const [playing, setPlaying] = useState(autoplay);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ next: nextStep, setOn: setEnabled });
  useEffect(() => {
    demoActionsRef.current = { next: nextStep, setOn: setEnabled };
  });

  const resetAll = () => {
    reqRef.current++;
    setStep(0);
    setBusy(false);
    setTimestamps([null, null, null]);
    setExpandedStep(0);
    setCheckStatus('idle');
    setEnabled(Object.fromEntries(tools.map((t) => [t.id, t.defaultOn ?? true])));
  };

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    schedule(1400, () => void demoActionsRef.current.next(true));
    const secondTool = tools[1]?.id;
    if (secondTool) {
      schedule(4600, () =>
        demoActionsRef.current.setOn((prev) => ({ ...prev, [secondTool]: false }))
      );
      schedule(5600, () =>
        demoActionsRef.current.setOn((prev) => ({ ...prev, [secondTool]: true }))
      );
    }
    schedule(6800, () => void demoActionsRef.current.next(true));
    schedule(12000, () => resetAll());
    schedule(13200, () => setPlayNonce((n) => n + 1));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [playing, playNonce]);

  const stopAuto = () => {
    if (playing) setPlaying(false);
  };
  const replay = () => {
    resetAll();
    setPlaying(true);
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset: () => {
      setPlaying(false);
      resetAll();
    },
  });

  const stepBodies = [
    <>
      <p className="m-0 px-2 text-xs leading-5 text-muted-foreground">
        Authorization happens on {name}’s side. Takes about a minute.
      </p>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {[
          `A new tab opens at ${domain}.`,
          `${name} asks you to allow access to your workspace.`,
          'You choose which tools agents can use.',
        ].map((txt, idx) => (
          <li key={idx} className={ciRowBox}>
            <span className="flex w-[90px] shrink-0 items-center gap-2 text-xs leading-5 text-muted-foreground [&_svg]:size-3.5">
              <Hash {...iconProps} aria-hidden />
              Step {idx + 1}
            </span>
            <span className="min-w-0 flex-1 text-xs leading-5 text-foreground">{txt}</span>
          </li>
        ))}
      </ol>
    </>,
    <>
      <p className="m-0 px-2 text-xs leading-5 text-muted-foreground">
        Choose what agents can use in {name}. You can change this later.
      </p>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {tools.map((t) => (
          <li key={t.id}>
            <label className={cn(ciRowBox, 'cursor-pointer items-center gap-3')}>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xs leading-5 font-medium text-foreground">{t.name}</span>
                <span className="text-xs leading-5 text-muted-foreground">{t.description}</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={!!enabled[t.id]}
                aria-label={t.name}
                data-no-tip
                disabled={step > 1}
                onClick={() => {
                  stopAuto();
                  setEnabled((prev) => ({ ...prev, [t.id]: !prev[t.id] }));
                  setLiveMsg(`${t.name} ${enabled[t.id] ? 'off' : 'on'}.`);
                }}
                className={cn(
                  'relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-(--dur-base) disabled:cursor-default disabled:opacity-60',
                  enabled[t.id]
                    ? 'bg-primary'
                    : 'bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))]',
                  focusRing
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-0.5 left-0.5 size-4 rounded-full bg-background shadow-xs transition-transform duration-(--dur-base) ease-(--ease-out)',
                    enabled[t.id] && 'translate-x-4'
                  )}
                />
              </button>
            </label>
          </li>
        ))}
      </ul>
    </>,
    <>
      <p className="m-0 px-2 text-xs leading-5 text-muted-foreground">
        We send a test request to {name} to make sure everything works.
      </p>
      <div
        className={cn(
          ciRowBox,
          'items-center text-xs leading-5 [&_svg]:size-4 [&_svg]:shrink-0',
          checkStatus === 'ok' &&
            'border-[color-mix(in_oklab,var(--success)_40%,transparent)] bg-success-subtle text-success',
          checkStatus === 'fail' &&
            'border-[color-mix(in_oklab,var(--warning)_40%,transparent)] bg-warning-subtle text-warning',
          (checkStatus === 'idle' || checkStatus === 'checking') && 'text-foreground'
        )}
      >
        {checkStatus === 'checking' ? (
          <LoaderCircle {...iconProps} aria-hidden className="rui-ci-spin text-muted-foreground" />
        ) : checkStatus === 'ok' ? (
          <CircleCheck {...iconProps} aria-hidden />
        ) : checkStatus === 'fail' ? (
          <CircleAlert {...iconProps} aria-hidden />
        ) : (
          <Hash {...iconProps} aria-hidden className="text-muted-foreground" />
        )}
        <span
          key={checkStatus}
          className="min-w-0 flex-1 transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
        >
          {checkStatus === 'checking'
            ? 'Testing the connection…'
            : checkStatus === 'ok'
              ? `Connected. ${enabledCount} ${enabledCount === 1 ? 'tool is' : 'tools are'} ready for your agents.`
              : checkStatus === 'fail'
                ? `${name} didn't respond. Try again in a moment.`
                : 'Waiting for the steps above.'}
        </span>
      </div>
    </>,
  ];

  const stepsEl = (
    <ol className="m-0 flex list-none flex-col p-0 px-2">
      {stepTitles.map((title, idx) => {
        const done = timestamps[idx] != null;
        const isCurrent = idx === step;
        const unlocked = idx <= step;
        const isExpanded = expandedStep === idx && unlocked;
        const isLast = idx === stepTitles.length - 1;
        return (
          <li key={title} aria-current={isCurrent ? 'step' : undefined} className="flex">
            <span aria-hidden className="flex w-5 shrink-0 flex-col items-center self-stretch">
              <span
                aria-hidden
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded-[calc(var(--radius)-4px*var(--radius-grow))] [&_svg]:size-3',
                  done
                    ? 'rui-ci-done border-[0.5px] border-[color-mix(in_oklab,var(--foreground)_80%,transparent)] text-background'
                    : 'border-[0.5px] border-border bg-background shadow-xs',
                  !done &&
                    (isCurrent
                      ? 'border-[color-mix(in_oklab,var(--foreground)_35%,var(--border))] text-foreground'
                      : 'text-muted-foreground')
                )}
              >
                {isCurrent && busy ? (
                  <LoaderCircle {...iconProps} className="rui-ci-spin" />
                ) : done ? (
                  <Check
                    strokeWidth={1.5}
                    absoluteStrokeWidth
                    className="transition-[scale] duration-(--dur-base) ease-(--ease-spring) starting:scale-50"
                  />
                ) : (
                  <Check {...iconProps} />
                )}
              </span>
              {!isLast && <span className="w-[0.5px] flex-1 bg-border" />}
            </span>
            <div className={cn('flex min-w-0 flex-1 flex-col', !isLast && 'pb-5')}>
              <h3 className="m-0">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`${uid}-s${idx}`}
                  aria-disabled={!unlocked || undefined}
                  onClick={() => {
                    stopAuto();
                    if (unlocked) setExpandedStep(isExpanded ? null : idx);
                  }}
                  className={cn(
                    'group flex min-h-5 w-full cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 rounded-xs pr-0.5 pl-3 text-left aria-disabled:cursor-default',
                    focusRing
                  )}
                >
                  <span className="text-sm leading-[14px] font-medium text-foreground">{title}</span>
                  {timestamps[idx] && (
                    <span className="inline-flex h-[18px] items-center gap-1.5 rounded-full border-[0.5px] border-border bg-background pr-2 pl-[7px] text-[10px] leading-[11px] text-muted-foreground shadow-xs transition-opacity duration-(--dur-base) starting:opacity-0">
                      <span aria-hidden className="size-1.5 rounded-full bg-success" />
                      Completed at {timestamps[idx]}
                    </span>
                  )}
                  {!timestamps[idx] && isCurrent && busy && (
                    <span className="text-xs leading-4 text-muted-foreground">
                      {idx === 0 ? `Waiting for ${name}…` : 'Checking…'}
                    </span>
                  )}
                  {unlocked && (
                    <ChevronDown
                      {...iconProps}
                      aria-hidden
                      className={cn(
                        'ml-auto size-3 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:text-foreground',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  )}
                </button>
              </h3>
              <div
                id={`${uid}-s${idx}`}
                inert={!isExpanded || undefined}
                className="grid transition-[grid-template-rows] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none"
                style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr' }}
              >
                <div
                  className={cn(
                    'min-h-0 overflow-hidden transition-[visibility] duration-0',
                    !isExpanded && 'invisible delay-(--dur-base)'
                  )}
                >
                  <div className={cn('flex flex-col gap-5 px-1.5 pt-6', isLast ? 'pb-1' : 'pb-3')}>
                    {stepBodies[idx]}
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );

  const headerEl = (
    <div className="flex flex-col gap-4">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-control border-[0.5px] border-border bg-background shadow-xs"
      >
        {icon}
      </span>
      <div className="flex flex-col gap-2 px-0.5">
        <h2 id={`${uid}-t`} className="m-0 text-lg leading-7 font-medium text-foreground">
          Connect {name}
        </h2>
        <p id={`${uid}-d`} className="m-0 text-xs leading-5 text-muted-foreground">
          {description ??
            `Your agents get ${tools.length} new ${tools.length === 1 ? 'tool' : 'tools'} once this is connected.`}
        </p>
      </div>
    </div>
  );

  const nextLabel =
    step === 3
      ? 'Done'
      : step === 2
        ? busy
          ? 'Checking…'
          : 'Try Again'
        : step === 0 && busy
          ? 'Waiting…'
          : 'Next Step';

  const footerEl = (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <button
        type="button"
        onClick={cancel}
        className={cn(
          ciBtnBase,
          'border-[0.5px] border-border bg-background px-2.5 text-foreground shadow-xs hover:bg-muted'
        )}
      >
        Cancel
      </button>
      <button
        ref={primaryBtnRef}
        type="button"
        aria-disabled={busy || undefined}
        onClick={() => {
          stopAuto();
          void nextStep();
        }}
        className={cn(
          ciBtnBase,
          'bg-primary pr-2 pl-2.5 text-primary-foreground shadow-xs hover:opacity-90 aria-disabled:cursor-default aria-disabled:opacity-70'
        )}
      >
        {nextLabel}
        {busy ? (
          <LoaderCircle {...iconProps} aria-hidden className="rui-ci-spin" />
        ) : step === 3 ? (
          <Check {...iconProps} aria-hidden />
        ) : (
          <ArrowRight {...iconProps} aria-hidden />
        )}
      </button>
    </div>
  );

  const dialog = (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal={!inline || undefined}
      aria-labelledby={`${uid}-t`}
      aria-describedby={`${uid}-d`}
      data-style={resolved}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !inline) {
          e.stopPropagation();
          cancel();
          return;
        }
        if (e.key !== 'Tab' || inline) return;
        const focusables = Array.from(
          rootRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]),[href]') ?? []
        ).filter((el) => !el.closest('[inert]'));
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
      onPointerDown={stopAuto}
      className={cn(
        'rui-connect-integration relative w-[540px] max-w-full text-left shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]',
        isModern
          ? 'flex flex-col gap-1 rounded-[calc(var(--radius)+8px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1'
          : 'flex flex-col gap-10 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-background p-7',
        !inline &&
          'transition-[opacity,scale] duration-(--dur-base) ease-(--ease-out) starting:scale-[.98] starting:opacity-0',
        className
      )}
    >
      <style>{`
        @keyframes rui-ci-rotate { to { transform: rotate(360deg); } }
        .rui-ci-spin { animation: rui-ci-rotate .9s linear infinite; }
        .rui-ci-done {
          background: linear-gradient(180deg, color-mix(in oklab, var(--foreground) 40%, var(--background)), color-mix(in oklab, var(--foreground) 75%, var(--background)));
          box-shadow: inset 0 -0.5px 0 0 color-mix(in oklab, var(--background) 60%, transparent), 0 1px 2px 0 rgb(0 0 0 / .05);
        }
        @media (prefers-reduced-motion: reduce) { .rui-ci-spin { animation: none; } }
      `}</style>
      {isModern ? (
        <>
          <div className="flex flex-col gap-10 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-background p-6 shadow-xs">
            {headerEl}
            {stepsEl}
          </div>
          <div className="px-3 py-2.5">{footerEl}</div>
        </>
      ) : (
        <>
          {headerEl}
          {stepsEl}
          {footerEl}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );

  if (inline) return dialog;
  if (!isOpen || !mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
      <div
        aria-hidden
        className="fixed inset-0 bg-[rgb(0_0_0/.4)] transition-opacity duration-(--dur-base) starting:opacity-0"
        onClick={cancel}
      />
      {dialog}
    </div>,
    document.body
  );
}

function SlackLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5">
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

const SLACK_TOOLS: IntegrationTool[] = [
  {
    id: 'send',
    name: 'Send messages',
    description: 'Post updates to the channels you choose.',
  },
  {
    id: 'read',
    name: 'Read channels',
    description: 'Search and summarize conversations for context.',
  },
];

function ConnectIntegrationDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[680px] w-full items-start justify-center px-4 py-12">
      <ConnectIntegration autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        name="Slack"
        icon={<SlackLogo />}
        domain="app.slack.com"
        tools={SLACK_TOOLS}
        inline
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 9. crm-customer-drawer
// ============================================================================

const crmRadiusOuter = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const crmTopBtn = cn(
  'flex h-[30px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm leading-5 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0',
  focusRing
);
const crmActionBtn = cn(
  'flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border-[0.5px] border-border bg-background text-sm leading-5 text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground [&_svg]:size-4 [&_svg]:shrink-0',
  focusRing
);
const crmCloseBtnClass = cn(
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
  focusRing
);

export interface CrmCustomerAction {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface CrmCustomerField {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  href?: string;
  avatar?: string;
}

export interface CrmCustomer {
  name: string;
  logo?: string;
  website?: { label: string; href: string };
  team?: Array<{ name: string; avatar?: string }>;
  fields: CrmCustomerField[];
}

interface CrmCustomerDrawerProps {
  customer: CrmCustomer;
  breadcrumb?: string[];
  onBreadcrumb?: (crumb: string, idx: number) => void;
  topAction?: CrmCustomerAction;
  actions?: CrmCustomerAction[];
  onAction?: (action: CrmCustomerAction) => void;
  onExpand?: () => void;
  onMenu?: () => void;
  onClose?: () => void;
  onFieldMenu?: (field: CrmCustomerField) => void;
  explain?: (customer: CrmCustomer) => Promise<string>;
  explanation?: string;
  answerLabel?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CrmCustomerDrawer({
  customer,
  breadcrumb = ['Customers'],
  onBreadcrumb,
  topAction,
  actions = [],
  onAction,
  onExpand,
  onMenu,
  onClose,
  onFieldMenu,
  explain,
  explanation,
  answerLabel = 'AI explanation',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CrmCustomerDrawerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTooltip(rootRef);

  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);

  const askAI = async () => {
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = explain
        ? await explain(customer)
        : await new Promise<string>((r) => setTimeout(() => r(explanation ?? ''), 1400));
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      if (!autoRef.current) setLiveMsg(res);
    }
  };

  const closeAI = () => {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
  };

  useEffect(() => tip.refresh(), [aiOpen, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const [simTarget, setSimTarget] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ askAI, closeAI, fields: customer.fields });
  useLayoutEffect(() => {
    demoActionsRef.current = { askAI, closeAI, fields: customer.fields };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1000);
        for (;;) {
          const cur = demoActionsRef.current;
          for (const f of cur.fields.slice(0, 4)) {
            setSimTarget(f.id);
            await wait(650);
          }
          setSimTarget('ai');
          await wait(500);
          setSimTarget(null);
          void cur.askAI();
          await wait(9000);
          cur.closeAI();
          await wait(1600);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, playNonce]);

  const replay = () => {
    stopAuto();
    closeAI();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset: () => {
      stopAuto();
      closeAI();
    },
  });

  const canExplain = !!(explain || explanation);
  const isThinking = aiState === 'thinking';

  const topBar = (
    <div
      className={cn(
        'flex min-h-12 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3.5 py-2',
        !isModern && 'border-b border-border bg-sidebar'
      )}
    >
      <div className="min-w-0">
        <ol
          aria-label="Breadcrumb"
          className="m-0 flex min-w-0 list-none flex-wrap items-center gap-x-2 p-2 text-sm leading-5"
        >
          {breadcrumb.map((crumb, i) => (
            <li key={crumb} className="flex items-center gap-2">
              {onBreadcrumb ? (
                <button
                  type="button"
                  onClick={() => onBreadcrumb(crumb, i)}
                  className={cn('cursor-pointer rounded-xs text-muted-foreground hover:text-foreground', focusRing)}
                >
                  {crumb}
                </button>
              ) : (
                <span className="text-muted-foreground">{crumb}</span>
              )}
              <span aria-hidden className="text-muted-foreground">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="min-w-0 font-[440] break-words text-foreground">
            {customer.name}
          </li>
        </ol>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {topAction && (
          <button
            type="button"
            onClick={() => onAction?.(topAction)}
            className={cn(crmTopBtn, 'pr-2.5 pl-2')}
          >
            {topAction.icon}
            {topAction.label}
          </button>
        )}
        {topAction && (onExpand || onMenu || onClose) && (
          <span aria-hidden className="h-[18px] w-px bg-border" />
        )}
        <div className="flex items-center gap-1">
          {onExpand && (
            <button
              type="button"
              aria-label="Expand"
              data-tip="Expand"
              onClick={onExpand}
              className={cn(crmTopBtn, 'w-[30px]')}
            >
              <RectangleHorizontal {...iconProps} />
            </button>
          )}
          {onMenu && (
            <button
              type="button"
              aria-label="More actions"
              data-tip="More actions"
              onClick={onMenu}
              className={cn(crmTopBtn, 'w-[30px]')}
            >
              <Ellipsis {...iconProps} />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              aria-label="Close"
              data-tip="Close"
              onClick={onClose}
              className={cn(
                crmTopBtn,
                'w-[30px] hover:border-[0.5px] hover:border-border hover:bg-background hover:shadow-xs'
              )}
            >
              <X {...iconProps} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const heroSection = (
    <div className={cn('px-2 py-3', !isModern && 'border-b border-border')}>
      <div className="flex flex-col gap-6 px-2 pt-2 pb-4">
        <div className="flex items-start justify-between gap-2.5 px-1">
          <span
            aria-hidden
            className={cn(
              'block size-[60px] shrink-0 border border-background bg-cover bg-center shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
              crmRadiusOuter,
              !customer.logo && 'bg-muted'
            )}
            style={customer.logo ? { backgroundImage: `url(${customer.logo})` } : undefined}
          />
          {customer.team && customer.team.length > 0 && (
            <ul
              aria-label={`Team: ${customer.team.map((m) => m.name).join(', ')}`}
              className="m-0 flex list-none p-0 opacity-80"
            >
              {customer.team.map((m, i) => (
                <li
                  key={m.name}
                  title={m.name}
                  className={cn(
                    'size-4 rounded-full border border-background bg-muted bg-cover bg-center',
                    i > 0 && '-ml-1.5'
                  )}
                  style={m.avatar ? { backgroundImage: `url(${m.avatar})` } : undefined}
                />
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-[3px] px-1.5">
            <h2 id={`${uid}-n`} className="m-0 text-xl leading-7 font-[440] break-words text-foreground">
              {customer.name}
            </h2>
            {customer.website && (
              <a
                href={customer.website.href}
                className={cn(
                  'flex w-fit items-center gap-2 rounded-xs text-sm leading-5 text-muted-foreground no-underline hover:text-foreground [&_svg]:size-4',
                  focusRing
                )}
              >
                <Link {...iconProps} aria-hidden />
                {customer.website.label}
              </a>
            )}
          </div>
          {(actions.length > 0 || canExplain) && (
            <div className="flex flex-wrap items-center gap-2">
              {actions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onAction?.(act)}
                  className={cn(crmActionBtn, 'pr-2.5 pl-2')}
                >
                  {act.icon}
                  {act.label}
                </button>
              ))}
              {canExplain && (
                <button
                  type="button"
                  aria-label={`Ask AI about ${customer.name}`}
                  data-tip={aiOpen ? 'Hide AI explanation' : 'Ask AI'}
                  aria-expanded={aiOpen}
                  aria-controls={`${uid}-a`}
                  data-sim={simTarget === 'ai' || undefined}
                  onClick={() => {
                    stopAuto();
                    if (aiOpen) closeAI();
                    else void askAI();
                  }}
                  className={cn(crmActionBtn, 'w-8 data-sim:bg-muted data-sim:text-foreground')}
                >
                  <Bot {...iconProps} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const fieldsList = (
    <dl
      aria-label={`${customer.name} details`}
      className="@container m-0 flex flex-col gap-1 px-4 py-5"
    >
      {customer.fields.map((f) => (
        <div
          key={f.id}
          data-sim={simTarget === f.id || undefined}
          className="group/row flex min-h-9 flex-col gap-x-2 gap-y-0.5 rounded-md px-2 py-2 transition-colors duration-(--dur-fast) hover:bg-muted focus-within:bg-muted data-sim:bg-muted @sm:flex-row @sm:items-center"
        >
          <dt className="flex w-32 shrink-0 items-center gap-2 text-sm leading-5 text-muted-foreground group-hover/row:text-foreground group-focus-within/row:text-foreground group-data-sim/row:text-foreground [&_svg]:size-4 [&_svg]:shrink-0">
            <span aria-hidden className="grid place-items-center">
              {f.icon}
            </span>
            <span data-field-label className="min-w-0 truncate">
              {f.label}
            </span>
          </dt>
          <dd className="m-0 flex min-w-0 flex-1 items-center gap-2 text-sm leading-5 text-foreground">
            {f.avatar && (
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full bg-cover bg-center"
                style={{ backgroundImage: `url(${f.avatar})` }}
              />
            )}
            {f.href ? (
              <a
                href={f.href}
                data-field-value
                title={typeof f.value === 'string' ? f.value : undefined}
                className={cn(
                  'min-w-0 truncate rounded-xs text-foreground no-underline hover:underline',
                  focusRing
                )}
              >
                {f.value}
              </a>
            ) : (
              <span
                data-field-value
                title={typeof f.value === 'string' ? f.value : undefined}
                className="min-w-0 truncate"
              >
                {f.value}
              </span>
            )}
            {onFieldMenu && (
              <button
                type="button"
                aria-label={`More for ${f.label}`}
                data-tip="More"
                onClick={() => onFieldMenu(f)}
                className={cn(
                  '-my-1 ml-auto grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-foreground opacity-0 transition-opacity duration-(--dur-fast) group-hover/row:opacity-100 group-focus-within/row:opacity-100 group-data-sim/row:opacity-100 hover:bg-background [&_svg]:size-4',
                  focusRing
                )}
              >
                <Ellipsis {...iconProps} />
              </button>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );

  const aiPanel = canExplain && (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={isThinking || aiState === 'answering'}
          className={cn(
            'bg-background',
            isModern ? 'rounded-lg border-[0.5px] border-border' : 'border-t border-border'
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b border-border pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h3
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cd-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CRM,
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
                stopAuto();
                closeAI();
              }}
              className={crmCloseBtnClass}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-2.5 py-1.5">
                {[94, 100, 58].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cd-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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
    <article
      ref={rootRef}
      aria-labelledby={`${uid}-n`}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-customer-drawer relative flex w-full max-w-[528px] flex-col text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-1 rounded-xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('overflow-hidden border-[0.5px] border-border bg-background', crmRadiusOuter),
        className
      )}
    >
      <style>{`
        @keyframes rui-cd-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cd-shimmer { animation: rui-cd-sweep 1.6s linear infinite; }
        .rui-cd-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cd-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cd-shimmer, .rui-cd-skeleton { animation: none; } }
      `}</style>
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {topBar}
      {isModern ? (
        <div className="flex flex-col rounded-lg border-[0.5px] border-border bg-background shadow-xs">
          {heroSection}
          <div className="border-t-[0.5px] border-border">{fieldsList}</div>
        </div>
      ) : (
        <>
          {heroSection}
          {fieldsList}
        </>
      )}
      {aiPanel}
      {tip.node}
    </article>
  );
}

const CRM_TEAM_AVATARS = [
  'data:image/webp;base64,UklGRsIAAABXRUJQVlA4ILYAAACwBgCdASogACAAPpU8mEglo6KhMBgMALASiWwAnTKEcDeq7MDJK6mHqAAlTfeZ0QmDmLUDPY9fPYPAdtyLAAD++M/Y5XO1h9SJN+H3/xQ1ErdWjdZrxVCHT/gkMZ+MXLxl0CM1CluBR0c9a8Sry8ZEaMhLiDYkF7If2tdCfRWWfIsqsrTzIsmZLrZ4mzLmPBLiadpVZ8DNb+tNNFfSjnrEPPVh/Pt+71RjTyrNwlYl2uzC7bAAAA==',
  'data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAACQBwCdASogACAAPpU6mUiloyKhMBgMALASiWwAnTKEdJegcWNp82GcCDgEZ8j7hxkuQN1atKC2ZdIVXBOvkj66Wbx80gAA/qEG4wty8t9YwR6p56f/5mNmMJwQ6cAlde1y519HLBHZXRze66/m6j4uKUuulGDE8V7P27ygmGW7bdFUqoe7B0QLAlC5pvvxQtZlCrjZqW+qZ4rElbiDWzTWw+98Tj7ogON05jjzhGFwAA==',
  'data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAABwBQCdASogACAAPpU4mkgloyKhMBgMALASiWYAnS+gAtCWVtbR+dmzJ0Bues37CnP9eD0gAP78E7elxqp3Ob6e4XuL7VVNgwQfkkPTnfs9M5MLyciZgqksYkalInS5LaVrhsJYCOzFXb9lZ9WmX1APYJbOAAAA',
  'data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAACQBQCdASogACAAPpVCmkglpCKhMAgAsBKJagCdMoRwN6MAV12ea0Cz/vmX6gs/W49vK5u2aAD+jTiUTlJ9t6h99LnA5yaL3Ug4kzpV1Y9dFKOVKbwuMEZKa1qKzD6XwiPOZbvqiLhET2U05AJ5BdJcvF0oF/W55jg4WDqg0MwdO6r0WAI7UAAA',
  'data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAABwBQCdASogACAAPok8lUglI6IhN/qoAKARCWoAnTKDPCBJoHOKjJAulPrqfjb+BRMO+vYAAP75hKdXhjzcdax3Uo0q+RULV7amidN1w3ahfpauKrBQFsAYodnf6lEg5wzV7G5/KCil3uihJTm7fNzbyQE7yTLFSXcd53GlOm4tF829UAAAAA==',
];

const CRM_DEMO_CUSTOMER: CrmCustomer = {
  name: 'Vertex Financial',
  logo: 'data:image/webp;base64,UklGRqYCAABXRUJQVlA4IJoCAAAwFQCdASp4AHgAPpU+mUm/sLCmrJPc6/ASiUDfHKHbgwwMvrcD8Wu/pcYFwnH3dvTDMStHygngDThedzCC+rCopAzhhD1jE9onlF0j4RBgBg30a4QplboaSDx0Dtse3nQvHy0HfZle4IF1tE344nzccd+lwO9eoOVx42/X2+CsSpTZ+PGK+rUOfA8UmlXu3iiemkwoXR//u+4O2zlq21K8xmu5FamPj/tntB1Z9GQonnkAAP7nyjj8HbcS/+Zo/eb/j/dn1cECRlh0pbBiyMc4p6+sUPoo9HtLA4ClvF7z9KsH4FzCrgJdhLJ9F4wnA3gKHA8l8idL6rCodgjv++VU1X/zRzYhAuejvsd8Xn/PVGGVJGt5oVoCwqQFVqmXWKQyfG1lYh//93GKM8uC4ourqA2t+0XoB3kOJnaPGeGs+wQ4oJ27oT7f/C/OrpSmnKG/8tFQZR4JrK7/9u3NLa4U3VmF0ymtHDpmAFpfc0pXl6zm8KKPQ2FX5PWg2R7WxSEfYsRZp/zFk8Y0hurVpQOMx2QR6iKFakGM7ivQ3JRtXoYUwf5ElvH+0ymbP0HRKVUzZaE+xU4tKVnpifsuLBHdTHC1TUTEwgur0r13Z10RtN6XCMNJXukMyt67vXKzfMEKwl6I9DauhZ/HLd+MvuPdkTjuijTfpRnSCzoss23KWmYp4cQ319ArcoK+BhFSBxg9vtlo8AhIJHZ9z7hWmW6NKSljL6oBf+Pm3DlYYXG+8XT4zI1eKIFA3cUPwvkkPp81wuAqc7ztAwPWU88loo2LGdzIG5e6AgLQlisb3s7b+dAkFbZ3ojpeH1BnXSjsy+BRRZQ8CM58716CgeKhkmftlykvQ44CKGuNL8wtELPRyEoOBJXReUWAAAA=',
  website: { label: 'vertexfin.com', href: 'https://vertexfin.com' },
  team: ['Jane Moore', 'Veronica Han', 'John Harry', 'Lily Sinh Kang', 'Theo Park'].map(
    (name, i) => ({ name, avatar: CRM_TEAM_AVATARS[i] })
  ),
  fields: [
    {
      id: 'legal',
      label: 'Legal Name',
      icon: <Store {...iconProps} />,
      value: 'Vertex Financial Services, Inc',
    },
    {
      id: 'email',
      label: 'Email',
      icon: <Mail {...iconProps} />,
      value: 'lee@vertexfin.com',
      href: 'mailto:lee@vertexfin.com',
    },
    {
      id: 'website',
      label: 'Website',
      icon: <Link {...iconProps} />,
      value: 'vertexfin.com',
      href: 'https://vertexfin.com',
    },
    {
      id: 'location',
      label: 'Location',
      icon: <MapPin {...iconProps} />,
      value: 'San Francisco, California, United States of America',
    },
    {
      id: 'founded',
      label: 'Founded',
      icon: <Hammer {...iconProps} />,
      value: 'April 2012',
    },
    {
      id: 'founders',
      label: 'Founders',
      icon: <UserRound {...iconProps} />,
      value: 'James Karen Lee',
      avatar:
        'data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAADQBQCdASogACAAPo00lkglIqIhN/qoAKARiWgAsR80MDC0QmkIO1CKCdMt77KkTe19GVURRt4AAP7369KPC2V0KocgBWYXkZKVs6bqlXej0lEsSJwIIXhTbETgxQWqOppG/MCkTQu83WujIvMJXESU+DXRypE/ZrQBMFdLygAAAA==',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      icon: <SquareUser {...iconProps} />,
      value: 'Vertex Financial',
      href: 'https://www.linkedin.com/company/vertex-financial',
    },
    {
      id: 'employees',
      label: 'Employees',
      icon: <Users {...iconProps} />,
      value: '200-500',
    },
  ],
};

const CRM_ACTIONS: CrmCustomerAction[] = [
  { id: 'message', label: 'Message', icon: <MessageCircle {...iconProps} /> },
  { id: 'email', label: 'Email', icon: <Mail {...iconProps} /> },
  { id: 'note', label: 'Add Note', icon: <CirclePlus {...iconProps} /> },
];
const CRM_TOP_ACTION: CrmCustomerAction = {
  id: 'contract',
  label: 'Contract',
  icon: <CirclePlus {...iconProps} />,
};
const CRM_EXPLANATION =
  'Vertex Financial is a mid-sized fintech in San Francisco, founded in 2012 by James Karen Lee, with 200–500 people. Lee is your main contact. Five teammates work the account, so check recent notes before reaching out, and keep the contract terms handy if they ask about renewal.';

function CrmCustomerDrawerDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[920px] w-full items-start justify-center px-4 pt-10">
      <CrmCustomerDrawer autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        customer={CRM_DEMO_CUSTOMER}
        actions={CRM_ACTIONS}
        topAction={CRM_TOP_ACTION}
        explanation={CRM_EXPLANATION}
        onBreadcrumb={() => {}}
        onExpand={() => {}}
        onMenu={() => {}}
        onClose={() => {}}
        onFieldMenu={() => {}}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 10. customer-ai-summary
// ============================================================================

const casActionBtn = cn(
  'flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-md border-[0.5px] border-border bg-background pr-2.5 pl-2 text-sm leading-5 text-muted-foreground no-underline shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground data-sim:bg-muted [&_svg]:size-4 [&_svg]:shrink-0',
  focusRing
);
const casTeamGradients = [
  'linear-gradient(135deg, #f472b6, #a78bfa)',
  'linear-gradient(135deg, #e879f9, #fb7185)',
  'linear-gradient(135deg, #fde68a, #f0abfc)',
  'linear-gradient(135deg, #a3e635, #22d3ee)',
  'linear-gradient(135deg, #a5f3fc, #c4b5fd)',
];

export interface CustomerAiSummaryCustomer {
  name: string;
  logo?: string;
  website?: string;
  team?: Array<{ name: string; avatar?: string }>;
  summary?: string;
}

interface CustomerAiSummaryProps {
  customer: CustomerAiSummaryCustomer;
  summarize?: (customer: CustomerAiSummaryCustomer) => Promise<string>;
  onMessage?: () => void;
  onEmail?: () => void;
  email?: string;
  onAddNote?: () => void;
  onContract?: () => void;
  answerLabel?: string;
  defaultOpen?: boolean;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function CustomerAiSummary({
  customer,
  summarize,
  onMessage,
  onEmail,
  email,
  onAddNote,
  onContract,
  answerLabel = 'AI summary',
  defaultOpen = false,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: CustomerAiSummaryProps) {
  const rootRef = useRef<HTMLElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();
  const tip = useTooltip(rootRef);

  const [liveMsg, setLiveMsg] = useState('');
  const [simAi, setSimAi] = useState(false);
  const autoRef = useRef(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const reqRef = useRef(0);
  const tokens = aiText.split(/(\s+)/).filter(Boolean);
  const canSummarize = !!summarize || !!customer.summary;

  const askAI = async () => {
    const id = ++reqRef.current;
    setAiOpen(true);
    setAiState('thinking');
    setAiText('');
    setWordIdx(0);
    let res = '';
    try {
      res = summarize
        ? await summarize(customer)
        : await new Promise<string>((r) => setTimeout(() => r(customer.summary ?? ''), 1300));
    } catch {
      res = 'Something went wrong. Please try again.';
    }
    if (id === reqRef.current) {
      setAiText(res);
      if (prefersReducedMotion()) {
        setWordIdx(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      if (!autoRef.current) setLiveMsg(res);
    }
  };

  const closeAI = () => {
    reqRef.current++;
    setAiOpen(false);
    setAiState('idle');
  };

  useEffect(() => {
    if (defaultOpen && canSummarize) void askAI();
  }, []);

  useEffect(() => tip.refresh(), [aiOpen, tip.refresh]);

  useEffect(() => {
    if (aiState !== 'answering') return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 2;
      setWordIdx(i);
      if (i >= tokens.length) {
        window.clearInterval(t);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [aiState, tokens.length]);

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ askAI, closeAI });
  useLayoutEffect(() => {
    demoActionsRef.current = { askAI, closeAI };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimAi(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || !canSummarize) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          setSimAi(true);
          await wait(450);
          setSimAi(false);
          void demoActionsRef.current.askAI();
          await wait(9000);
          setSimAi(true);
          await wait(450);
          setSimAi(false);
          demoActionsRef.current.closeAI();
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimAi(false);
    };
  }, [autoplay, playNonce, canSummarize]);

  const reset = () => {
    stopAuto();
    closeAI();
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const isThinking = aiState === 'thinking';
  const team = customer.team ?? [];
  const siteHref =
    customer.website && (/^https?:/.test(customer.website) ? customer.website : `https://${customer.website}`);
  const mailHref = !onEmail && email ? `mailto:${email}` : undefined;

  const topRow = (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className="block size-[60px] shrink-0 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border border-background bg-cover bg-center shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]"
        style={{
          backgroundImage: customer.logo
            ? `url(${customer.logo})`
            : 'radial-gradient(60% 60% at 20% 25%, #7c3aed 0%, transparent 70%), radial-gradient(55% 55% at 45% 35%, #f0f 0%, transparent 70%), radial-gradient(60% 60% at 85% 20%, #f9a8d4 0%, transparent 70%), radial-gradient(60% 60% at 70% 90%, #93c5fd 0%, transparent 70%), linear-gradient(135deg, #e879f9, #f5d0fe)',
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-[3px] px-1.5">
        <h3 id={`${uid}-n`} className="m-0 text-xl leading-7 font-[440] text-pretty text-foreground">
          {customer.name}
        </h3>
        {siteHref && (
          <a
            href={siteHref}
            target="_blank"
            rel="noreferrer"
            className={cn(
              'flex w-fit max-w-full min-w-0 items-center gap-2 rounded-xs text-sm leading-5 text-muted-foreground no-underline hover:text-foreground hover:underline',
              focusRing
            )}
          >
            <Link2 {...iconProps} aria-hidden className="size-4 shrink-0" />
            <span className="min-w-0 break-all">{customer.website}</span>{' '}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      {team.length > 0 && (
        <div
          role="img"
          aria-label={`Account team: ${team.map((m) => m.name).join(', ')}`}
          className="flex shrink-0 self-start pt-2 opacity-90"
        >
          {team.slice(0, 5).map((m, i) => (
            <span
              key={m.name}
              title={m.name}
              className="-mr-1.5 block size-4 rounded-full border border-background bg-cover bg-center last:mr-0"
              style={{
                backgroundImage: m.avatar
                  ? `url(${m.avatar})`
                  : casTeamGradients[i % casTeamGradients.length],
              }}
            />
          ))}
        </div>
      )}
    </div>
  );

  const actionRow = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => {
          stopAuto();
          onMessage?.();
        }}
        className={casActionBtn}
      >
        <MessageCircle {...iconProps} aria-hidden />
        Message
      </button>
      {mailHref ? (
        <a href={mailHref} className={casActionBtn}>
          <Mail {...iconProps} aria-hidden />
          Email
        </a>
      ) : (
        <button
          type="button"
          onClick={() => {
            stopAuto();
            onEmail?.();
          }}
          className={casActionBtn}
        >
          <Mail {...iconProps} aria-hidden />
          Email
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          stopAuto();
          onAddNote?.();
        }}
        className={casActionBtn}
      >
        <CirclePlus {...iconProps} aria-hidden />
        Add Note
      </button>
      <button
        type="button"
        onClick={() => {
          stopAuto();
          onContract?.();
        }}
        className={casActionBtn}
      >
        <CirclePlus {...iconProps} aria-hidden />
        Contract
      </button>
      {canSummarize && (
        <button
          type="button"
          aria-label={`AI summary of ${customer.name}`}
          data-tip={aiOpen ? 'Hide AI summary' : 'AI summary'}
          aria-expanded={aiOpen}
          aria-controls={`${uid}-a`}
          data-sim={simAi || undefined}
          onClick={() => {
            stopAuto();
            if (aiOpen) closeAI();
            else void askAI();
          }}
          className={cn(casActionBtn, 'w-8 justify-center px-0')}
        >
          <Bot {...iconProps} />
        </button>
      )}
    </div>
  );

  const summaryPanel = canSummarize && (
    <div
      id={`${uid}-a`}
      inert={!aiOpen || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section
          aria-labelledby={`${uid}-l`}
          aria-busy={isThinking || aiState === 'answering'}
          className={cn(
            isModern
              ? 'mt-1 rounded-lg border-[0.5px] border-border bg-background shadow-xs'
              : 'border-t-[0.5px] border-border'
          )}
        >
          <div className="flex h-11 items-center gap-2 border-b-[0.5px] border-border py-2 pr-3 pl-4">
            <span
              aria-hidden
              className={cn(
                'size-4 shrink-0 bg-center bg-no-repeat',
                isThinking && 'animate-pulse motion-reduce:animate-none'
              )}
              style={{
                backgroundImage: AI_BADGE_IMG,
                backgroundSize: '14px 14px',
              }}
            />
            <h4
              id={`${uid}-l`}
              className={cn(
                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                isThinking && 'rui-cas-shimmer'
              )}
              style={{
                backgroundImage: AI_TEXT_IMG_CRM,
                backgroundSize: isThinking ? '300% 100%' : 'cover',
                backgroundPosition: 'center',
              }}
            >
              {answerLabel}
              <span className="sr-only">: {customer.name}</span>
            </h4>
            <button
              type="button"
              aria-label="Close summary"
              data-tip="Close"
              onClick={() => {
                stopAuto();
                closeAI();
              }}
              className={cn(
                'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
                focusRing
              )}
            >
              <X {...iconProps} />
            </button>
          </div>
          <div className="px-4 py-3.5">
            {isThinking ? (
              <div aria-hidden className="flex flex-col gap-3 py-1.5">
                {[96, 100, 88, 54].map((w, i) => (
                  <span
                    key={i}
                    className="rui-cas-skeleton block h-3 rounded-full"
                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs leading-6 text-pretty text-foreground">
                {tokens.slice(0, wordIdx).map((tok, i) =>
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
    <article
      ref={rootRef}
      aria-labelledby={`${uid}-n`}
      data-style={resolved}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-customer-summary relative flex w-full max-w-[540px] flex-col overflow-hidden text-left shadow-xs',
        isModern
          ? 'rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-background',
        className
      )}
    >
      <style>{`
        @keyframes rui-cas-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-cas-shimmer { animation: rui-cas-sweep 1.6s linear infinite; }
        .rui-cas-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-cas-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-cas-shimmer, .rui-cas-skeleton { animation: none; } }
      `}</style>
      <div
        className={cn(
          'flex flex-col gap-6 p-4',
          isModern && 'rounded-xl border-[0.5px] border-border bg-background shadow-xs'
        )}
      >
        {topRow}
        {actionRow}
      </div>
      {summaryPanel}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </article>
  );
}

const CAS_DEMO_CUSTOMER: CustomerAiSummaryCustomer = {
  name: 'Vertex Financial',
  website: 'vertexfin.com',
  team: [
    { name: 'Jane Moore' },
    { name: 'Liam Chen' },
    { name: 'Ava Patel' },
    { name: 'Noah Kim' },
    { name: 'Mia Rossi' },
  ],
  summary:
    'Vertex Financial is a mid-market wealth manager on the Growth plan since 2023, with 42 seats across three offices. Usage is up 18% this quarter, mostly in reporting. Their contract renews on 14 March; Jane last spoke with their COO two weeks ago about adding the compliance module. One open ticket (SSO setup) is waiting on their IT team.',
};

function CustomerAiSummaryDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center px-4 pt-12 pb-8">
      <CustomerAiSummary autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        customer={CAS_DEMO_CUSTOMER}
        email="ops@vertexfin.com"
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 11. dns-instruction
// ============================================================================

export interface DnsRecord {
  type: string;
  name: string;
  value: string;
}

const DNS_FIELDS: Array<{ key: keyof DnsRecord; label: string }> = [
  { key: 'type', label: 'Type' },
  { key: 'name', label: 'Name / Domain' },
  { key: 'value', label: 'Value / Target' },
];

interface DnsInstructionProps {
  records: DnsRecord[];
  title?: string;
  description?: string;
  validate?: () => Promise<boolean>;
  onRefresh?: () => Promise<void> | void;
  onCopy?: (field: keyof DnsRecord, value: string) => void;
  note?: string;
  validNote?: string;
  invalidNote?: string;
  variant?: 'classic' | 'modern';
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function DnsInstruction({
  records,
  title = 'DNS Instruction:',
  description = 'To use your tracking domain, add the following CNAME record to your DNS settings through your current domain provider.',
  validate,
  onRefresh,
  onCopy,
  note = 'Once you have completed this step click “Validate Domain”.',
  validNote = 'Domain validated. Your records are in place.',
  invalidNote = "We couldn't find the record yet. DNS changes can take a few minutes; try again soon.",
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: DnsInstructionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const tip = useTooltip(rootRef);

  const [status, setStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');

  const autoTimersRef = useRef<number[]>([]);
  const schedule = (ms: number, fn: () => void) =>
    autoTimersRef.current.push(window.setTimeout(fn, ms));
  const clearAutoTimers = () => {
    autoTimersRef.current.forEach((t) => window.clearTimeout(t));
    autoTimersRef.current = [];
  };
  useEffect(() => clearAutoTimers, []);

  const copyTimerRef = useRef(0);
  const copyField = async (rowIdx: number, field: keyof DnsRecord, silent = false) => {
    const val = records[rowIdx]?.[field] ?? '';
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // ignore
    }
    onCopy?.(field, val);
    setCopiedKey(`${rowIdx}-${field}`);
    const fieldWord = DNS_FIELDS.find((f) => f.key === field)?.label.split(' ')[0];
    if (!silent) setLiveMsg(`${fieldWord} copied.`);
    requestAnimationFrame(tip.refresh);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      requestAnimationFrame(tip.refresh);
    }, 1600);
  };
  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const valReqRef = useRef(0);
  const runValidate = async (silent = false) => {
    if (status === 'checking') return;
    const reqId = ++valReqRef.current;
    setStatus('checking');
    if (!silent) setLiveMsg('Checking your DNS records.');
    const ok = validate
      ? await validate().catch(() => false)
      : await new Promise<boolean>((r) => window.setTimeout(() => r(true), 1600));
    if (reqId === valReqRef.current) {
      setStatus(ok ? 'valid' : 'invalid');
      if (!silent) setLiveMsg(ok ? validNote : invalidNote);
    }
  };

  const handleRefresh = async () => {
    stopAuto();
    valReqRef.current++;
    setRefreshing(true);
    setStatus('idle');
    try {
      await Promise.all([
        onRefresh?.(),
        new Promise<void>((r) =>
          window.setTimeout(r, 600 * Number(!prefersReducedMotion()))
        ),
      ]);
    } finally {
      setRefreshing(false);
      setLiveMsg('Records refreshed.');
    }
  };

  const [playing, setPlaying] = useState(autoplay);
  const [playNonce, setPlayNonce] = useState(0);

  useEffect(() => {
    if (!playing) return;
    valReqRef.current++;
    setStatus('idle');
    schedule(1200, () => void copyField(0, 'name', true));
    schedule(2600, () => void copyField(0, 'value', true));
    schedule(4200, () => void runValidate(true));
    schedule(9200, () => setPlayNonce((n) => n + 1));
    return clearAutoTimers;
  }, [playing, playNonce]);

  const stopAuto = () => {
    if (playing) {
      clearAutoTimers();
      setPlaying(false);
    }
  };
  const play = () => {
    setPlaying(true);
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play,
    pause: stopAuto,
    replay: play,
    reset: () => {
      stopAuto();
      valReqRef.current++;
      setStatus('idle');
      setCopiedKey(null);
    },
  });

  const handleCopyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopAuto();
    void copyField(
      Number(e.currentTarget.dataset.row),
      e.currentTarget.dataset.field as keyof DnsRecord
    );
  };

  const recordsBox = (
    <div className="overflow-hidden rounded-[var(--radius)] border-[0.5px] border-border bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))] shadow-xs">
      {records.map((rec, rIdx) => (
        <dl
          key={rIdx}
          className={cn(
            'm-0 flex flex-wrap gap-x-6 gap-y-3 p-4',
            rIdx > 0 && 'border-t-[0.5px] border-border'
          )}
        >
          {DNS_FIELDS.map((field) => {
            const val = rec[field.key];
            const isCopied = copiedKey === `${rIdx}-${field.key}`;
            const lowerWord = field.label.split(' ')[0].toLowerCase();
            return (
              <div key={field.key} className="flex min-w-0 flex-col gap-2.5">
                <dt className="text-xs leading-4 text-muted-foreground">{field.label}</dt>
                <dd className="m-0 flex min-w-0 items-center gap-2.5">
                  <span className="min-w-0 font-mono text-xs leading-5 break-all text-foreground">
                    {val}
                  </span>
                  <button
                    type="button"
                    aria-label={isCopied ? 'Copied' : `Copy ${lowerWord} ${val}`}
                    data-tip={isCopied ? 'Copied' : 'Copy'}
                    data-row={rIdx}
                    data-field={field.key}
                    onClick={handleCopyClick}
                    className={cn(
                      'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[calc(var(--radius)-4px*var(--radius-grow))] border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
                      focusRing
                    )}
                  >
                    {isCopied ? (
                      <Check {...iconProps} aria-hidden />
                    ) : (
                      <Copy {...iconProps} aria-hidden />
                    )}
                  </button>
                </dd>
              </div>
            );
          })}
        </dl>
      ))}
    </div>
  );

  const statusIcon =
    status === 'valid' ? (
      <CircleCheck {...iconProps} />
    ) : status === 'invalid' ? (
      <CircleAlert {...iconProps} />
    ) : status === 'checking' ? (
      <LoaderCircle {...iconProps} className="rui-dns-spin" />
    ) : (
      <Info {...iconProps} />
    );

  const noteBox = (
    <p
      className={cn(
        'm-0 flex items-start gap-4 rounded-[var(--radius)] border-[0.5px] px-3 py-2 text-xs leading-[1.8] transition-colors duration-(--dur-base) motion-reduce:transition-none',
        '[&_svg]:mt-[3px] [&_svg]:size-4 [&_svg]:shrink-0',
        status === 'valid'
          ? 'border-[color-mix(in_oklab,var(--success)_45%,transparent)] bg-success-subtle text-success'
          : status === 'invalid'
            ? 'border-[color-mix(in_oklab,var(--warning)_45%,transparent)] bg-warning-subtle text-warning'
            : 'border-[color-mix(in_oklab,var(--info)_45%,transparent)] bg-info-subtle text-info'
      )}
    >
      <span aria-hidden className="contents">
        {statusIcon}
      </span>
      <span
        key={status}
        className="min-w-0 transition-opacity duration-(--dur-base) starting:opacity-0 motion-reduce:transition-none"
      >
        {status === 'valid'
          ? validNote
          : status === 'invalid'
            ? invalidNote
            : status === 'checking'
              ? 'Looking for your record…'
              : note}
      </span>
    </p>
  );

  const dnsBtn = cn(
    'inline-flex h-8 w-full min-w-0 cursor-pointer @[340px]:w-auto @[340px]:flex-1 items-center justify-center gap-2 rounded-control pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap transition-[background-color,opacity] duration-(--dur-fast) [&_svg]:size-4 [&_svg]:shrink-0',
    focusRing
  );

  const actionRow = (
    <div className="flex flex-col gap-2 @[340px]:flex-row">
      <button
        type="button"
        onClick={() => {
          stopAuto();
          void runValidate();
        }}
        aria-disabled={status === 'checking' || status === 'valid' || undefined}
        className={cn(
          dnsBtn,
          'bg-primary text-primary-foreground hover:opacity-90 aria-disabled:cursor-default aria-disabled:hover:opacity-100'
        )}
      >
        {status === 'checking' ? (
          <LoaderCircle {...iconProps} aria-hidden className="rui-dns-spin" />
        ) : (
          <Check {...iconProps} aria-hidden />
        )}
        {status === 'checking'
          ? 'Validating…'
          : status === 'valid'
            ? 'Domain Validated'
            : 'Validate Domain'}
      </button>
      <button
        type="button"
        onClick={() => void handleRefresh()}
        className={cn(
          dnsBtn,
          'border-[0.5px] border-border bg-background text-foreground shadow-xs hover:bg-muted'
        )}
      >
        <RefreshCcw {...iconProps} aria-hidden className={cn(refreshing && 'rui-dns-spin-back')} />
        Refresh
      </button>
    </div>
  );

  const headerEl = (
    <div className="flex flex-col gap-2.5 p-0.5">
      <p className="m-0 text-sm leading-5 font-medium text-foreground">{title}</p>
      {description && (
        <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">{description}</p>
      )}
    </div>
  );

  const innerContent = (
    <>
      <div className="flex flex-col gap-4 pb-1.5">
        {recordsBox}
        {noteBox}
      </div>
      {actionRow}
    </>
  );

  return (
    <div
      ref={rootRef}
      data-style={resolved}
      role="group"
      aria-label={title.replace(/:$/, '')}
      onPointerDown={stopAuto}
      {...tip.handlers}
      className={cn(
        'rui-dns-instruction @container relative w-full max-w-[540px] text-left',
        isModern
          ? 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs'
          : 'flex flex-col gap-5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background p-4 shadow-lg',
        className
      )}
    >
      <style>{`
        @keyframes rui-dns-rotate { to { transform: rotate(360deg); } }
        @keyframes rui-dns-rotate-back { to { transform: rotate(-360deg); } }
        .rui-dns-spin { animation: rui-dns-rotate .9s linear infinite; }
        .rui-dns-spin-back { animation: rui-dns-rotate-back .6s var(--ease-out) 1; }
        @media (prefers-reduced-motion: reduce) { .rui-dns-spin, .rui-dns-spin-back { animation: none; } }
      `}</style>
      {isModern ? (
        <>
          <div className="px-3 pt-3 pb-3.5">{headerEl}</div>
          <div className="flex flex-col gap-5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border-[0.5px] border-border bg-background p-4 shadow-xs">
            {innerContent}
          </div>
        </>
      ) : (
        <>
          {headerEl}
          {innerContent}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

const DNS_DEMO_RECORDS: DnsRecord[] = [
  { type: 'CNAME', name: 'trx.yourcompany.com', value: 'key.refinedui.com' },
];

function DnsInstructionDemo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[440px] w-full items-center justify-center px-4 py-12">
      <DnsInstruction autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        records={DNS_DEMO_RECORDS}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 12. document-card-1
// ============================================================================

export interface DocumentCardFile {
  id: string;
  name: string;
  description?: string;
  url?: string;
  cover?: string;
}

const docRadius = 'rounded-[calc(var(--radius)+4px*var(--radius-grow))]';
const docBtn = cn(
  'flex h-7 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg pr-2.5 pl-2 text-xs leading-none whitespace-nowrap shadow-xs transition-[background-color,scale] duration-(--dur-fast) active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-3.5 [&_svg]:shrink-0',
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
);
const docBtnLabel =
  'inline-flex items-center gap-2 transition-[opacity,filter,scale] duration-(--dur-base) ease-(--ease-out) starting:scale-95 starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none';

interface DocumentCardProps {
  file: DocumentCardFile;
  variant?: 'classic' | 'modern';
  lines?: number;
  onShare?: (file: DocumentCardFile) => void;
  onDownload?: (file: DocumentCardFile) => Promise<void> | void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

export function DocumentCard1({
  file,
  variant,
  lines = 2,
  onShare,
  onDownload,
  headingLevel = 3,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: DocumentCardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();

  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const [simTarget, setSimTarget] = useState<'share' | 'download' | null>(null);
  const [shared, setShared] = useState(false);
  const shareTimerRef = useRef(0);

  const handleShare = async () => {
    if (onShare) return onShare(file);
    if (file.url) {
      try {
        if (!autoRef.current) await navigator.clipboard?.writeText(file.url);
        setShared(true);
        announce('Link copied.');
      } catch {
        announce("Couldn't copy the link. Try again.");
        return;
      }
      window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(() => setShared(false), 1800);
    }
  };

  const [dlState, setDlState] = useState<'idle' | 'busy' | 'done'>('idle');
  const dlTimerRef = useRef(0);
  const handleDownload = async () => {
    if (dlState === 'busy' || !onDownload) return;
    setDlState('busy');
    try {
      await onDownload(file);
      setDlState('done');
      announce('Downloaded.');
      window.clearTimeout(dlTimerRef.current);
      dlTimerRef.current = window.setTimeout(() => setDlState('idle'), 2000);
    } catch {
      setDlState('idle');
      announce("Couldn't download. Try again.");
    }
  };

  useEffect(
    () => () => {
      window.clearTimeout(shareTimerRef.current);
      window.clearTimeout(dlTimerRef.current);
    },
    []
  );

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ share: handleShare, download: handleDownload });
  useLayoutEffect(() => {
    demoActionsRef.current = { share: handleShare, download: handleDownload };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const pulse = async (t: 'share' | 'download') => {
      setSimTarget(t);
      await wait(350);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          await pulse('share');
          void demoActionsRef.current.share();
          await wait(2000);
          await pulse('download');
          void demoActionsRef.current.download();
          await wait(4200);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, playNonce]);

  const reset = () => {
    stopAuto();
    setShared(false);
    setDlState('idle');
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const canShare = !!onShare || !!file.url;

  const coverEl = (
    <span
      aria-hidden
      className="relative block h-36 shrink-0 overflow-hidden rounded-lg border-[0.5px] border-background bg-cover bg-center @[480px]/doc:aspect-square @[480px]/doc:h-auto @[480px]/doc:w-[134px]"
      style={
        file.cover
          ? { backgroundImage: `url(${file.cover})` }
          : {
              background:
                'radial-gradient(55% 55% at 10% 10%, #f3e08a 0%, transparent 70%), radial-gradient(60% 60% at 60% 30%, #f0a6cf 0%, transparent 70%), radial-gradient(50% 50% at 50% 100%, #a7f0e4 0%, transparent 70%), radial-gradient(45% 55% at 100% 70%, #f1e18b 0%, transparent 70%), radial-gradient(45% 45% at 0% 80%, #ec9fc8 0%, transparent 70%), #eeb4d6',
            }
      }
    />
  );

  const detailsEl = (
    <div className="flex min-w-0 flex-1 flex-col gap-4 px-1 pb-1 @[480px]/doc:py-2.5 @[480px]/doc:pr-3 @[480px]/doc:pl-0">
      <div className="flex flex-col gap-2.5">
        {createElement(
          `h${headingLevel}`,
          {
            id: `${uid}-n`,
            className: 'm-0 truncate text-base leading-6 font-[440] text-foreground',
            title: file.name,
            'data-doc-name': '',
          },
          file.name
        )}
        {file.description && (
          <p
            id={`${uid}-d`}
            data-doc-desc
            className="m-0 overflow-hidden text-xs leading-5 text-muted-foreground"
            style={{
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: lines,
            }}
          >
            {file.description}
          </p>
        )}
      </div>
      {(canShare || onDownload) && (
        <div className="flex flex-wrap items-center gap-2">
          {canShare && (
            <button
              type="button"
              data-sim={simTarget === 'share' || undefined}
              onClick={() => {
                stopAuto();
                void handleShare();
              }}
              className={cn(
                docBtn,
                'border-[0.5px] border-border bg-background text-foreground hover:bg-muted data-sim:bg-muted'
              )}
            >
              {shared ? (
                <span key="c" className={docBtnLabel}>
                  <Check {...iconProps} aria-hidden />
                  Link copied
                </span>
              ) : (
                <span key="i" className={docBtnLabel}>
                  <Share2 {...iconProps} aria-hidden />
                  Share
                </span>
              )}
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              aria-busy={dlState === 'busy'}
              data-sim={simTarget === 'download' || undefined}
              onClick={() => {
                stopAuto();
                void handleDownload();
              }}
              className={cn(
                docBtn,
                'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] data-sim:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]'
              )}
            >
              {dlState === 'busy' ? (
                <span key="b" className={docBtnLabel}>
                  <LoaderCircle
                    {...iconProps}
                    aria-hidden
                    className="animate-spin motion-reduce:animate-none"
                  />
                  Downloading
                </span>
              ) : dlState === 'done' ? (
                <span key="d" className={docBtnLabel}>
                  <Check {...iconProps} aria-hidden />
                  Downloaded
                </span>
              ) : (
                <span key="i" className={docBtnLabel}>
                  <Download {...iconProps} aria-hidden />
                  Download
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );

  const inner = (
    <div className="flex flex-col gap-4 @[480px]/doc:flex-row @[480px]/doc:items-start @[480px]/doc:gap-7">
      {coverEl}
      {detailsEl}
    </div>
  );

  return (
    <article
      ref={rootRef}
      aria-labelledby={`${uid}-n`}
      data-style={resolved}
      onPointerDown={stopAuto}
      className={cn(
        'rui-document-card-1 @container/doc relative flex w-full max-w-[592px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+8px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1'
          : cn('border-[0.5px] border-border bg-card p-3.5', docRadius),
        className
      )}
    >
      {isModern ? (
        <div className={cn('border-[0.5px] border-border bg-card p-3 shadow-xs', docRadius)}>
          {inner}
        </div>
      ) : (
        inner
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </article>
  );
}

const DOC1_DEMO_FILE: DocumentCardFile = {
  id: 'q3-report',
  name: 'Quarterly sales report for Acme Corp.pdf',
  description:
    'Revenue, pipeline and churn for the third quarter, with the regions that grew fastest and the deals that slipped. Prepared by your agent from Stripe and HubSpot data.',
  url: 'https://example.com/files/q3-report',
};

function DocumentCard1Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-4 px-4 py-12">
      <DocumentCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        file={DOC1_DEMO_FILE}
        onDownload={() => new Promise((r) => setTimeout(r, 1400))}
        variant={variant || 'classic'}
      />
    </div>
  );
}

// ============================================================================
// 13. document-card-2
// ============================================================================

export function DocumentCard2({
  file,
  variant,
  lines = 2,
  onShare,
  onDownload,
  headingLevel = 3,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: DocumentCardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const resolved = useResolvedStyle(rootRef, variant);
  const isModern = resolved === 'modern';
  const uid = useId();

  const [liveMsg, setLiveMsg] = useState('');
  const autoRef = useRef(false);
  const announce = (msg: string) => {
    if (!autoRef.current) setLiveMsg(msg);
  };

  const [simTarget, setSimTarget] = useState<'share' | 'download' | null>(null);
  const [shared, setShared] = useState(false);
  const shareTimerRef = useRef(0);

  const handleShare = async () => {
    if (onShare) return onShare(file);
    if (file.url) {
      try {
        if (!autoRef.current) await navigator.clipboard?.writeText(file.url);
        setShared(true);
        announce('Link copied.');
      } catch {
        announce("Couldn't copy the link. Try again.");
        return;
      }
      window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(() => setShared(false), 1800);
    }
  };

  const [dlState, setDlState] = useState<'idle' | 'busy' | 'done'>('idle');
  const dlTimerRef = useRef(0);
  const handleDownload = async () => {
    if (dlState === 'busy' || !onDownload) return;
    setDlState('busy');
    try {
      await onDownload(file);
      setDlState('done');
      announce('Downloaded.');
      window.clearTimeout(dlTimerRef.current);
      dlTimerRef.current = window.setTimeout(() => setDlState('idle'), 2000);
    } catch {
      setDlState('idle');
      announce("Couldn't download. Try again.");
    }
  };

  useEffect(
    () => () => {
      window.clearTimeout(shareTimerRef.current);
      window.clearTimeout(dlTimerRef.current);
    },
    []
  );

  const [playing, setPlaying] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const demoActionsRef = useRef({ share: handleShare, download: handleDownload });
  useLayoutEffect(() => {
    demoActionsRef.current = { share: handleShare, download: handleDownload };
  });

  const stopAuto = () => {
    if (autoRef.current) {
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    autoRef.current = true;
    setPlaying(true);
    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        setTimeout(() => (alive && autoRef.current ? res() : rej('stop')), ms)
      );
    const pulse = async (t: 'share' | 'download') => {
      setSimTarget(t);
      await wait(350);
      setSimTarget(null);
    };
    (async () => {
      try {
        await wait(1200);
        for (;;) {
          await pulse('share');
          void demoActionsRef.current.share();
          await wait(2000);
          await pulse('download');
          void demoActionsRef.current.download();
          await wait(4200);
        }
      } catch {
        // stopped
      }
    })();
    return () => {
      alive = false;
      autoRef.current = false;
      setPlaying(false);
      setSimTarget(null);
    };
  }, [autoplay, playNonce]);

  const reset = () => {
    stopAuto();
    setShared(false);
    setDlState('idle');
  };
  const replay = () => {
    reset();
    setPlayNonce((n) => n + 1);
  };

  useDemoHandle({ demoRef, onDemoChange }, playing, {
    play: replay,
    pause: stopAuto,
    replay,
    reset,
  });

  const canShare = !!onShare || !!file.url;

  const coverEl = (
    <span
      aria-hidden
      className="relative block h-[160px] w-full shrink-0 overflow-hidden rounded-[calc(var(--radius)-2px*var(--radius-grow))] border-[0.5px] border-white/80 bg-cover bg-center dark:border-white/10"
      style={
        file.cover
          ? { backgroundImage: `url(${file.cover})` }
          : {
              background:
                'radial-gradient(40% 60% at 50% 50%, #ffffff 0%, transparent 70%), radial-gradient(45% 70% at 0% 50%, #86d39a 0%, transparent 70%), radial-gradient(50% 60% at 35% 25%, #7fd3f2 0%, transparent 70%), radial-gradient(45% 60% at 75% 70%, #f2a7cf 0%, transparent 70%), radial-gradient(40% 70% at 100% 50%, #f7b16b 0%, transparent 70%), #f6c6dc',
            }
      }
    />
  );

  const detailsEl = (
    <div className="flex min-w-0 flex-col gap-4 p-3.5">
      <div className="flex flex-col gap-2.5 px-0.5">
        {createElement(
          `h${headingLevel}`,
          {
            id: `${uid}-n`,
            className: 'm-0 truncate text-base leading-6 font-medium text-foreground',
            title: file.name,
            'data-doc-name': '',
          },
          file.name
        )}
        {file.description && (
          <p
            id={`${uid}-d`}
            data-doc-desc
            className="m-0 overflow-hidden text-xs leading-5 text-muted-foreground"
            style={{
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: lines,
            }}
          >
            {file.description}
          </p>
        )}
      </div>
      {(canShare || onDownload) && (
        <div className="flex flex-wrap items-center gap-2">
          {canShare && (
            <button
              type="button"
              data-sim={simTarget === 'share' || undefined}
              onClick={() => {
                stopAuto();
                void handleShare();
              }}
              className={cn(
                docBtn,
                'border-[0.5px] border-border bg-background text-foreground hover:bg-muted data-sim:bg-muted'
              )}
            >
              {shared ? (
                <span key="c" className={docBtnLabel}>
                  <Check {...iconProps} aria-hidden />
                  Link copied
                </span>
              ) : (
                <span key="i" className={docBtnLabel}>
                  <Share2 {...iconProps} aria-hidden />
                  Share
                </span>
              )}
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              aria-busy={dlState === 'busy'}
              data-sim={simTarget === 'download' || undefined}
              onClick={() => {
                stopAuto();
                void handleDownload();
              }}
              className={cn(
                docBtn,
                'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] data-sim:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]'
              )}
            >
              {dlState === 'busy' ? (
                <span key="b" className={docBtnLabel}>
                  <LoaderCircle
                    {...iconProps}
                    aria-hidden
                    className="animate-spin motion-reduce:animate-none"
                  />
                  Downloading
                </span>
              ) : dlState === 'done' ? (
                <span key="d" className={docBtnLabel}>
                  <Check {...iconProps} aria-hidden />
                  Downloaded
                </span>
              ) : (
                <span key="i" className={docBtnLabel}>
                  <Download {...iconProps} aria-hidden />
                  Download
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );

  const inner = (
    <div className="flex flex-col gap-2">
      {coverEl}
      {detailsEl}
    </div>
  );

  return (
    <article
      ref={rootRef}
      aria-labelledby={`${uid}-n`}
      data-style={resolved}
      onPointerDown={stopAuto}
      className={cn(
        'rui-document-card-2 relative flex w-full max-w-[540px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+8px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1'
          : cn('border-[0.5px] border-border bg-card p-2', docRadius),
        className
      )}
    >
      {isModern ? (
        <div className={cn('border-[0.5px] border-border bg-card p-2 shadow-xs', docRadius)}>
          {inner}
        </div>
      ) : (
        inner
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </article>
  );
}

const DOC2_DEMO_FILE: DocumentCardFile = {
  id: 'acme-q3-sales',
  name: 'Quarterly sales report for Acme Corp.pdf',
  description:
    'Q3 results by region and product line: revenue up 14% to $4.2M, with EMEA leading new bookings. Includes the pipeline review and the Q4 forecast the board asked for.',
  cover:
    'data:image/webp;base64,UklGRhYDAABXRUJQVlA4IAoDAABwFwCdASoAAZAAPpVCnEyltSMlovFL6qASiWNu4AK5lvSBZlthngijwAp1UlJ3sAFvgHs2+6eukaOnG3woofESxN/hvVPHhieQ1heYKx4nQvNOecOwp6T0mtuLF6nPlhWZzjkJn+uf//EMN4myCf2sH5zLhlY9YRjtm7JFrZno7sdX/5wdKKA0ynRXekBzw/RPVCq03S8QDll39aaC89cPGTXEo4KExAqqqxVflty5TIMIYvX36YuOqOGEGJoNatb3/97AAP7pVj1Z//tLSHiSdP8o6/6/QSfGP7fcR9so6O4wqK4GC2ePIk9IM2BoPsbb09XY4CDqvDehOJ8pqz0hmtoQYXuTlQ9jtkAI4LWftJAMV7CpCEmmQTo2pddxykumuZcQ7DqtzttXwEZWVwKnmrBfdrkWllWZG0CJwCM9MtbY6pTZbVfeMcFwlXHMKFm2iYHHIRqk+arKAIjycplwUgPKMkHBWq/b4PmzPn3h39TYvpt9bc/6tEi/mYyztwHiO55n5PZ5AwHXbtrSG7KiWFs/qPXwqW2T49RMx2mTR2UTqbMAja5y6zVxwrMU9Xs7bJL2d4QPdGZxoCUXYgTWd/Ba2cLSyYomlvqpeu3NdLljvEKHqFMIuDBsqpKD7mgqI/3cEOWNOqSTRPnkkWzVGE1azTq/k2p2OairrhnhOQ9SNrSiY9yOdsnkO5MxWCv+eZacUSTuw9HZ4HhIvSO2e1bnvBpjklTwC4PqCOycH7HISd0dLsDYdXhUBSUoxQ0vP2dD99kC0MO4iJg5H0i7bfwJ/QuMpSjGlsUfNXhfjt1GSNemzedAa7ZxYFtVyKUWWxJsjTSMnrtg3Mw5NxkFlKho3zila7zJNeewkNl2Bjfc2cXH8Vx32luke9Bv/o6VLjfmz52OlAknb+mG5mEBV+382dupHUnRYQ1BpTyRupqJmXCURqaG41T3jGyKs7fkygNw77uLNKmO983f5z21JvtzpjAEl2t5Qi2m8ct+E3sE7R4x6DofgFsWKEWMl0tP/q9WdJ05NIAA',
  url: 'https://files.acme.com/reports/q3-sales.pdf',
};

function DocumentCard2Demo({ variant, autoplay, demoRef, onDemoChange }: { variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }) {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center px-4 py-12">
      <DocumentCard2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
        file={DOC2_DEMO_FILE}
        onDownload={() => new Promise((r) => setTimeout(r, 1400))}
        variant={variant === 'modern' ? 'modern' : 'classic'}
      />
    </div>
  );
}

// ============================================================================
// Registry export
// ============================================================================

export const BATCH_2: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'code-window-1': CodeWindow1Demo,
  'code-window-2': CodeWindow2Demo,
  'code-window-3': CodeWindow3Demo,
  'code-window-4': CodeWindow4Demo,
  'code-window-5': CodeWindow5Demo,
  'command-k-panel-1': CommandKPanel1Demo,
  'command-k-panel-2': CommandKPanel2Demo,
  'connect-integration': ConnectIntegrationDemo,
  'crm-customer-drawer': CrmCustomerDrawerDemo,
  'customer-ai-summary': CustomerAiSummaryDemo,
  'dns-instruction': DnsInstructionDemo,
  'document-card-1': DocumentCard1Demo,
  'document-card-2': DocumentCard2Demo,
};
