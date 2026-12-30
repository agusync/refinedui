import React, {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Archive,
  ArrowUpRight,
  ArrowUpToLine,
  BadgeDollarSign,
  Blocks,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  CirclePlus,
  Clapperboard,
  Component,
  Copy,
  CreativeCommons,
  Ellipsis,
  FileText,
  Link2,
  LoaderCircle,
  LogIn,
  Mail,
  MailOpen,
  Mailbox,
  Maximize,
  PanelsTopLeft,
  Play,
  Plus,
  RefreshCw,
  Settings2,
  ShoppingCart,
  Star,
  TicketPlus,
  UsersRound,
  X,
} from 'lucide-react';

export type StyleVariant = 'classic' | 'modern';

export interface DemoHandle {
  play: () => void;
  pause: () => void;
  replay: () => void;
  reset: () => void;
}

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const subscribeStyle = (cb: () => void) => {
  if (typeof MutationObserver === 'undefined') return () => {};
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-style'],
    subtree: true,
  });
  return () => observer.disconnect();
};

function useResolvedStyle(
  ref: React.RefObject<HTMLElement | null>,
  variant?: StyleVariant
): StyleVariant {
  const getSnapshot = useCallback((): StyleVariant | null => {
    const val = ref.current?.parentElement?.closest('[data-style]')?.getAttribute('data-style');
    return val === 'modern' || val === 'classic' ? val : null;
  }, [ref]);

  const inherited = useSyncExternalStore(subscribeStyle, getSnapshot, () => null);
  return variant ?? inherited ?? 'classic';
}

function useDemo(
  {
    demoRef,
    onDemoChange,
  }: { demoRef?: React.Ref<DemoHandle>; onDemoChange?: (playing: boolean) => void },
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
  const [tip, setTip] = useState<{
    text: string;
    x: number;
    y: number;
    below: boolean;
    align: 'start' | 'center' | 'end';
    show: boolean;
  }>({
    text: '',
    x: 0,
    y: 0,
    below: false,
    align: 'center',
    show: false,
  });

  const activeElRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number>(0);
  const lastClosedRef = useRef<number>(0);

  const positionTip = useCallback(
    (target: HTMLElement, show: boolean) => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;
      const scale = getScale(containerRef.current);
      const targetRect = target.getBoundingClientRect();
      const rel = {
        left: (targetRect.left - containerRect.left) / scale,
        right: (targetRect.right - containerRect.left) / scale,
        top: (targetRect.top - containerRect.top) / scale,
        bottom: (targetRect.bottom - containerRect.top) / scale,
      };
      const containerWidth = containerRect.width / scale;
      const below = rel.top < 36;
      const align: 'start' | 'center' | 'end' =
        containerWidth - rel.right < 48 ? 'end' : rel.left < 48 ? 'start' : 'center';
      const x =
        align === 'end' ? rel.right : align === 'start' ? rel.left : (rel.left + rel.right) / 2;
      setTip({
        text: target.dataset.tip ?? '',
        x,
        y: below ? rel.bottom + 8 : rel.top - 8,
        below,
        align,
        show,
      });
    },
    [containerRef]
  );

  const showTip = (target: HTMLElement, immediate = false) => {
    window.clearTimeout(timerRef.current);
    const fast = tip.show || performance.now() - lastClosedRef.current < 400;
    const run = () => {
      activeElRef.current = target;
      positionTip(target, true);
    };
    if (immediate || fast) {
      run();
    } else {
      timerRef.current = window.setTimeout(run, 450);
    }
  };

  const hideTip = () => {
    window.clearTimeout(timerRef.current);
    if (activeElRef.current) {
      lastClosedRef.current = performance.now();
    }
    activeElRef.current = null;
    setTip((prev) => ({ ...prev, show: false }));
  };

  const refresh = useCallback(() => {
    if (activeElRef.current) {
      positionTip(activeElRef.current, true);
    }
  }, [positionTip]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const tx = tip.align === 'end' ? '-100%' : tip.align === 'start' ? '0' : '-50%';

  return {
    handlers: {
      onPointerOver: (e: React.PointerEvent) => {
        const target = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
        if (target && !(target as HTMLButtonElement).disabled) {
          showTip(target);
        } else {
          hideTip();
        }
      },
      onPointerLeave: hideTip,
      onFocus: (e: React.FocusEvent) => {
        const target = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
        if (target && target.matches(':focus-visible')) {
          showTip(target, true);
        }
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
          transform: `translate(${tx}, ${tip.below ? `${tip.show ? 0 : -3}px` : `calc(-100% + ${3 * (!tip.show ? 1 : 0)}px)`}) scale(${tip.show ? 1 : 0.96})`,
          opacity: tip.show ? 1 : 0,
        }}
      >
        {tip.text}
      </div>
    ),
    refresh,
  };
}

const ICON_PROPS = { strokeWidth: 1, absoluteStrokeWidth: true } as const;

const AI_SPARKLE_URI =
  'url(data:image/webp;base64,UklGRsIDAABXRUJQVlA4TLYDAAAvG8AGEPcHSZIkR0pmdu2iNXyLr/MDjCun1bKrKr8BOZIkRVJkdS8cvu95Up3+AjBDQcKtbVu1so591whtgMpompxB/pV7zzkQamsL29wqKFGQoqCpg0ZBVwU9U7AzBV0dZAo2CTgoc5AogChIp4D4y+82MQogTUVn7bbQf8qvnf1JJwSIoFRKo7FG4v8IW1u5AZo3ml7T0rfKBVHQAUIjZVhRhoQC5VYq8EKCVmmGBemFRi9ZxiNgXBbKzjJpwIGAgSsA/9JDaSpPV0xoSQ5DZjgUrnEQYGXEUaJwxhkFFIEMoJkijcw/HP7rDrbJVAxXDHFJAMEQy12AwzTIASeVkGm7VAMKJRCOUgQJKJjAFkIwEgWQnSzbwkXcQABFqHALp6jEmfV4zsNkktYak0zneaCe7CE0LFSahztwa9wKgVngJgvpNJXOQIRwGPpzpi0Zeccm71npPkfl6YYIzCUs1+HAihcstBpIkGeP1mYump6HF8MYb/yvN2WdlcnroQ4KB8PLi/usevjsGh/LxG9ffPbnmDV+lbuW7urlJsnYt3KsfhGbNCfr8g2oWrHlN8In/BL0mwUt1IA72xVH6l5N0IAlYLAB1WzxqV85CEv670J3YDes/r558sKqEyS35SOvHrm+fjLXHz+/DzzmyqFvulrc25erPbZew/LJ1uFF+/YTYu5489trtVvdujW4vfsZBv3U8V/H7fR/fwuCj0pei4ONK6Q0i4rpxazabVx3pFth07Ye49wMZ+yyKX987Zd+P4dzxPrrhy+Lx4hRfU8+AXnHeQRIlCTZtC3btm3btm3btm3btp6t+2zbtq253HvdP4jo/wQA4stXYBMvXdyM8xfOITt59szpUydw3Lm7zvFjR5eWjhw+dHA/lrnbt26ugavXDuzbu+fG9V1YpmbnF9YB2L1j+07APjk9s7gBbNm2FcfE8NCfjf79BezODU0jg783gP846t0am0cHNsJZl53p7tfS2o+kNi8ny8XDP6ytD9+3mur8XHtHV5+g0PbuX1g4Pn/5qqZeVVBu5+Dk6Rsc0tnR1dMbuQ4LGzuXqIiqRmFZhW1qhpf3WGBAeERU9Pia18ysYtwCwiqaRaWVNilp6XGxMfEJiUnJa4Duxcc3PPxCylrFJYZGxiamZuYWllbWgJHzLZ+gnJK2jp6uvsGPn4D7Ha+0jKyigrzCd0D54ZO4hKSk1HtA+5KegZHpFSCmoaakoqBFBaREhCSAnIyAmBzd82dPn6B79PDBY3Rw/x7gBQ==)';

const AI_TEXT_GRADIENT_URI =
  'url(data:image/webp;base64,UklGRjQEAABXRUJQVlA4ICgEAADwHACdASrwAIcAPpFCm0qlri8iJzM6ceASCU3Xpg0ktT3xShtgDrrTDXjJvMIwzh1AI///MBof3E23WAazL4BZXrtw2nsT4yF4G7O1VQV977Tq8Hqfs+r546sHaL/n///3DozXOepJtbQJdeSf18b5yJ//6hYmqcf1ZVl2RovOv2F5DjGL1apd0WOquwppP0SUL+KTaHQtxw20rdWE1r3L/b+cSTz6hN5lHC5TmsHYW1w3Tf/+bzoeoVh///VJVHx7v7/6CzoRS5Cyliy0/InaMv/9n/vcoqsRRsn+vnHuf18RdcnXD0PDz6HSvzP0DKAA/udunwXf+dtT/EBlfajTNq7soBIMqByxiOi6i+0bDCMjt8fbuGjOm5SyBfQfJgj0e+UXaY1ZTHC2UK72vlOH+ylvu0EYeLuNUHxy1V7T2zDbMnKo5EfkJ2eERPPS4BrRDTVqG3Q4hWEsa1Ve5b1Ea9Qu6TPsATPt0JIprelxls6oPEoftI8/qr84UrtwqAAMD0gGZT+g6WDSJcC6f3KK/B9IxbumlFIaKLflkScodorBcAw55DgEa/uXj81IPFKeDBSYFE5hdBEXA9OjE+LWEPoziC0QpsXefguwcs4W0sH4Cuo2BXXiJMqVAHc5/nBOrgif9hr1LGpWBGN+sjDBlpRXOOIq3ig0A77ojvHucFqM20p+28CK70tfRo+1OL9A3Z0gcxOnX62APOvKbKKfG1bjARBpjc/SQTotB+OLt5PH7R+euJicOqaNKadqmmJhCSxVGT7zz9kznkuW1JvPy+Ekc9ojpcMQ4AUYyAqNe/cZVpdKOmJ/EaK3ivarWXexNgJZModzKMkHyj1ty8BvReYpVp5i8kYSGOiBotnpvJJ57aQDw+eNkkAbw6XXrxfWKyte/O8rOO8V0NYMyoKsMfhi/siapyWiR0WwVVWM8YLjiiKn9xYAd29FqzQQLp79kBP5MbyC1dG3fcnbkaFSmN6fW0i59xoxGfHePFYbyZnVmxRucJbPdf8kxET+8wDQK07Z08Akt5ZlJQYFlc8ZsI0rqEikUImUG5UPKk6rwiOkauhlNPqMA28xGhTrvzLD9V+rCB91J/vT2pwcaA6iaQ+xHdLIxTjJqVsqeEjGkQWDc8LVqmO1M4eriRtrACoY++qJClp2LFUKDyopbACgZHb3h9/xZD4raQKPq/aAJkFOas9NLlhPKy8SsyjPq+THd733Uy3A9k1OUANI1uwKFDpJnNob1LFsCCPm/t3+szuOH6mpxnWMkBQgfgRKs/9kASs1bhV2rFalvdG+X2eZnkwr07fjIejpI0fBne2vEHGOP8tdWkRfexvCwqnp3TT7yKJ6VztbXXe9DbIdiJFOCrtlAuL0gcKUYGi8mKzMpaqT6U754iUuA6eEV/kwmWv6YVjiSIAAAA==)';

// ============================================================================
// 1. email-card-1
// ============================================================================

export type EmailStatus = 'unread' | 'read' | 'replied' | 'completed';

export interface EmailItem {
  id: string;
  from: string;
  avatar?: string;
  labels?: string[];
  preview: string;
  status: EmailStatus;
  time: string;
  summary?: string;
}

export interface EmailCard1Props {
  emails: EmailItem[];
  label?: string;
  onOpen?: (email: EmailItem) => void;
  onStarChange?: (email: EmailItem, starred: boolean) => void;
  onStatusChange?: (email: EmailItem, status: EmailStatus) => void;
  onArchive?: (email: EmailItem) => void;
  summarize?: (email: EmailItem) => Promise<string>;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
  starred?: boolean;
}

const EC1_ICON_BTN = cn(
  'relative z-10 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-foreground transition-[background-color,opacity] duration-(--dur-fast) hover:bg-muted aria-expanded:bg-muted data-sim:bg-muted [&_svg]:size-3.5',
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
);

const EC1_MENU_ITEM =
  'flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm leading-5 text-popover-foreground outline-none hover:bg-muted focus-visible:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground';

const EC1_STATUS_META: Record<EmailStatus, { label: string; dot: string }> = {
  unread: { label: 'Unread', dot: 'bg-warning' },
  read: { label: 'Read', dot: 'bg-muted-foreground' },
  replied: { label: 'Replied', dot: 'bg-[#2563eb]' },
  completed: { label: 'Completed', dot: 'bg-success' },
};

const AVATAR_GRADIENTS = [
  'linear-gradient(160deg, #7c3aed, #f472b6 60%, #fbbf24)',
  'linear-gradient(160deg, #f0f, #fb7185 55%, #fde047)',
  'linear-gradient(160deg, #a5f3fc, #f0abfc 55%, #fde68a)',
];

const DEFAULT_EMAILS: EmailItem[] = [
  {
    id: 'e1',
    from: 'John Bouder',
    labels: ['Inbox', 'Updates'],
    preview:
      "Introducing FinBot, your personal AI assistant for managing finances. With FinBot you can track expenses, watch your investments and get advice tailored to you, all in one app. We'd love your team to try it before launch.",
    status: 'unread',
    time: '12:15 PM · Dec 7, 2027',
    summary:
      'John is inviting your team to try FinBot, an AI finance assistant, before its launch. No deadline is mentioned; a short reply would get you early access.',
  },
  {
    id: 'e2',
    from: 'Hannah Liz',
    labels: ['Inbox'],
    preview:
      "Thanks for the quick call this morning. I've attached the revised quote with the 12% volume discount we discussed, valid until Friday. Let me know if legal needs anything else from us.",
    status: 'replied',
    time: '12:03 PM · Dec 7, 2027',
    summary:
      "Hannah sent the revised quote with a 12% volume discount, valid until Friday, and offered help for legal review. You've already replied.",
  },
  {
    id: 'e3',
    from: 'Lisa Kate',
    labels: ['Inbox'],
    preview:
      "The onboarding checklist is done: SSO is live, the team's seats are assigned and the Salesforce import finished overnight with no errors. Closing the ticket on our side.",
    status: 'completed',
    time: '12:00 PM · Dec 7, 2027',
    summary:
      'Lisa confirms onboarding is finished: SSO is live, seats are assigned and the Salesforce import ran cleanly. Nothing left to do.',
  },
];

export function EmailCard1({
  emails,
  label = 'Emails',
  onOpen,
  onStarChange,
  onStatusChange,
  onArchive,
  summarize,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: Omit<EmailCard1Props, 'starred'>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId();

  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<string | null>(null);
  const [simRow, setSimRow] = useState<string | null>(null);
  const demoRunningRef = useRef(false);

  const announce = (msg: string) => {
    if (!demoRunningRef.current) setLiveMsg(msg);
  };

  const [starredMap, setStarredMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(emails.map((e) => [e.id, false]))
  );
  const [statusMap, setStatusMap] = useState<Record<string, EmailStatus>>(() =>
    Object.fromEntries(emails.map((e) => [e.id, e.status]))
  );
  const [archivedIds, setArchivedIds] = useState<string[]>([]);

  const updateStatus = (email: EmailItem, next: EmailStatus) => {
    setStatusMap((prev) => ({ ...prev, [email.id]: next }));
    onStatusChange?.(email, next);
    announce(`Marked as ${EC1_STATUS_META[next].label.toLowerCase()}.`);
  };

  const [menuId, setMenuId] = useState<string | null>(null);
  const menuElRef = useRef<HTMLDivElement>(null);
  const menuTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeMenu = (restoreFocus = true) => {
    setMenuId(null);
    if (restoreFocus && menuId) {
      menuTriggerRefs.current[menuId]?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (!menuId) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuElRef.current?.contains(target) && !menuTriggerRefs.current[menuId]?.contains(target)) {
        setMenuId(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [menuId]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const items = [...(menuElRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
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

  const [aiId, setAiId] = useState<string | null>(null);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [aiWordCount, setAiWordCount] = useState(0);
  const aiReqRef = useRef(0);

  const aiWords = aiText.split(/(\s+)/).filter(Boolean);
  const canSummarize = (email: EmailItem) => Boolean(summarize || email.summary);

  const askAI = async (email: EmailItem) => {
    const reqId = ++aiReqRef.current;
    setAiId(email.id);
    setAiState('thinking');
    setAiText('');
    setAiWordCount(0);
    let result = '';
    try {
      result = summarize
        ? await summarize(email)
        : await new Promise<string>((resolve) => setTimeout(() => resolve(email.summary ?? ''), 1200));
    } catch {
      result = 'Something went wrong. Please try again.';
    }
    if (reqId === aiReqRef.current) {
      setAiText(result);
      if (prefersReducedMotion()) {
        setAiWordCount(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(result);
    }
  };

  function closeAI() {
    aiReqRef.current++;
    setAiId(null);
    setAiState('idle');
  }

  useEffect(() => {
    if (aiState !== 'answering') return;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 2;
      setAiWordCount(count);
      if (count >= aiWords.length) {
        window.clearInterval(timer);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(timer);
  }, [aiState, aiWords.length]);

  useEffect(() => {
    tip.refresh();
  }, [starredMap, statusMap, aiId, menuId, tip.refresh]);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const demoHelpersRef = useRef({ emails, askAI, closeAI });
  useLayoutEffect(() => {
    demoHelpersRef.current = { emails, askAI, closeAI };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setSimRow(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || emails.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );
    const simClick = async (key: string, fn: () => void) => {
      setSimBtn(key);
      await wait(420);
      fn();
      setSimBtn(null);
    };

    (async () => {
      try {
        await wait(1200);
        while (true) {
          const list = demoHelpersRef.current.emails;
          for (const item of list.slice(1)) {
            setSimRow(item.id);
            await wait(1100);
          }
          const first = list[0];
          if (first) {
            setSimRow(first.id);
            await wait(900);
            await simClick(`star:${first.id}`, () =>
              setStarredMap((prev) => ({ ...prev, [first.id]: !prev[first.id] }))
            );
            await wait(900);
            await simClick(`ai:${first.id}`, () => void demoHelpersRef.current.askAI(first));
            await wait(6200);
            demoHelpersRef.current.closeAI();
            await wait(700);
            await simClick(`read:${first.id}`, () =>
              setStatusMap((prev) => ({
                ...prev,
                [first.id]: prev[first.id] === 'unread' ? 'read' : 'unread',
              }))
            );
            await wait(1600);
            setStatusMap((prev) => ({ ...prev, [first.id]: first.status }));
            setStarredMap((prev) => ({ ...prev, [first.id]: false }));
            setSimRow(null);
            await wait(1400);
          }
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setSimRow(null);
    };
  }, [autoplay, demoRunKey, emails.length]);

  const resetDemo = () => {
    stopDemo();
    setStarredMap(Object.fromEntries(emails.map((e) => [e.id, false])));
    setStatusMap(Object.fromEntries(emails.map((e) => [e.id, e.status])));
    setArchivedIds([]);
    closeAI();
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const isThinking = aiState === 'thinking';

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      className={cn('rui-email-card-1 relative w-full max-w-[480px] text-left', className)}
    >
      <style>{`
        @keyframes rui-ec1-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-ec1-shimmer { animation: rui-ec1-sweep 1.6s linear infinite; }
        .rui-ec1-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-ec1-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-ec1-shimmer, .rui-ec1-skeleton { animation: none; } }
      `}</style>
      <ul aria-label={label} className="m-0 flex list-none flex-col p-0">
        {emails.map((email, index) => {
          const isArchived = archivedIds.includes(email.id);
          const status = statusMap[email.id] ?? email.status;
          const isUnread = status === 'unread';
          const isActive = simRow === email.id || aiId === email.id || menuId === email.id;
          const aiOpen = aiId === email.id;

          return (
            <li
              key={email.id}
              inert={isArchived || undefined}
              className={cn(
                'grid transition-[grid-template-rows,opacity,margin] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
                isArchived ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
                !isArchived && index > 0 && 'mt-3.5'
              )}
            >
              <div className="min-h-0 overflow-hidden p-px pb-4 -mb-4">
                <article
                  aria-labelledby={`${uid}-${email.id}-n`}
                  data-active={isActive || undefined}
                  data-focus-ring={true}
                  className={cn(
                    'group/email relative flex flex-col border-[0.5px] border-border transition-[background-color,box-shadow] duration-(--dur-base) ease-(--ease-out)',
                    'has-[[data-open]:focus-visible]:outline-2 has-[[data-open]:focus-visible]:outline-offset-2 has-[[data-open]:focus-visible]:outline-[var(--focus)]',
                    isModern
                      ? cn(
                          'rounded-2xl bg-sidebar p-1',
                          'shadow-xs hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] focus-within:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-active:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
                        )
                      : cn(
                          'rounded-[calc(var(--radius)+2px*var(--radius-grow))] bg-card p-3.5 shadow-xs',
                          'hover:bg-sidebar focus-within:bg-sidebar data-active:bg-sidebar',
                          'hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] focus-within:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-active:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
                        )
                  )}
                >
                  <div
                    className={cn(
                      'flex flex-col gap-3',
                      isModern && 'rounded-xl border-[0.5px] border-border bg-background p-3 shadow-xs'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="block size-5 shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
                        style={{
                          backgroundImage: email.avatar
                            ? `url(${email.avatar})`
                            : AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length],
                        }}
                      />
                      <div
                        id={`${uid}-${email.id}-n`}
                        className="m-0 min-w-0 shrink truncate text-sm leading-5 font-[440] text-foreground"
                      >
                        <button
                          type="button"
                          data-open={email.id}
                          onClick={() => {
                            stopDemo();
                            onOpen?.(email);
                          }}
                          className="cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-[inherit]"
                        >
                          {email.from}
                          <span className="sr-only">
                            , {EC1_STATUS_META[status].label}
                            {starredMap[email.id] ? ', starred' : ''}, {email.time}
                          </span>
                        </button>
                      </div>

                      {email.labels && email.labels.length > 0 && (
                        <ul
                          aria-label="Labels"
                          className="m-0 flex min-w-0 list-none gap-1.5 overflow-hidden p-0 max-[400px]:hidden"
                        >
                          {email.labels.map((lbl) => (
                            <li
                              key={lbl}
                              className="shrink-0 rounded-full border-[0.5px] border-border bg-background px-2 py-[3px] text-[10px] leading-[11px] text-muted-foreground shadow-xs"
                            >
                              {lbl}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="ml-auto flex shrink-0 items-center gap-1">
                        <div className="flex items-center gap-1 opacity-0 transition-opacity duration-(--dur-fast) group-focus-within/email:opacity-100 group-hover/email:opacity-100 group-data-active/email:opacity-100 [@media(hover:none)]:opacity-100">
                          <button
                            type="button"
                            aria-label={`Star email from ${email.from}`}
                            aria-pressed={!!starredMap[email.id]}
                            data-tip={starredMap[email.id] ? 'Unstar' : 'Star'}
                            data-sim={simBtn === `star:${email.id}` || undefined}
                            onClick={() => {
                              stopDemo();
                              const next = !starredMap[email.id];
                              setStarredMap((prev) => ({ ...prev, [email.id]: next }));
                              onStarChange?.(email, next);
                              announce(next ? 'Starred.' : 'Star removed.');
                            }}
                            className={EC1_ICON_BTN}
                          >
                            <Star
                              {...ICON_PROPS}
                              className={cn(starredMap[email.id] && 'fill-warning text-warning')}
                            />
                          </button>

                          {canSummarize(email) && (
                            <button
                              type="button"
                              aria-label={`AI summary of the email from ${email.from}`}
                              aria-expanded={aiId === email.id}
                              aria-controls={`${uid}-${email.id}-ai`}
                              data-tip={aiId === email.id ? 'Hide AI summary' : 'AI summary'}
                              data-sim={simBtn === `ai:${email.id}` || undefined}
                              onClick={() => {
                                stopDemo();
                                if (aiId === email.id) closeAI();
                                else void askAI(email);
                              }}
                              className={EC1_ICON_BTN}
                            >
                              <Bot {...ICON_PROPS} />
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label={
                              isUnread
                                ? `Mark email from ${email.from} as read`
                                : `Mark email from ${email.from} as unread`
                            }
                            data-tip={isUnread ? 'Mark as read' : 'Mark as unread'}
                            data-sim={simBtn === `read:${email.id}` || undefined}
                            onClick={() => {
                              stopDemo();
                              updateStatus(email, isUnread ? 'read' : 'unread');
                            }}
                            className={EC1_ICON_BTN}
                          >
                            {isUnread ? <MailOpen {...ICON_PROPS} /> : <Mail {...ICON_PROPS} />}
                          </button>
                        </div>

                        <div className="relative">
                          <button
                            ref={(el) => {
                              menuTriggerRefs.current[email.id] = el;
                            }}
                            type="button"
                            aria-label={`More for the email from ${email.from}`}
                            aria-haspopup="menu"
                            aria-expanded={menuId === email.id}
                            aria-controls={menuId === email.id ? `${uid}-menu` : undefined}
                            data-tip="More"
                            onClick={() => {
                              stopDemo();
                              if (menuId === email.id) {
                                closeMenu();
                              } else {
                                setMenuId(email.id);
                                requestAnimationFrame(() =>
                                  menuElRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
                                );
                              }
                            }}
                            className={EC1_ICON_BTN}
                          >
                            <Ellipsis {...ICON_PROPS} />
                          </button>

                          {menuId === email.id && (
                            <div
                              ref={menuElRef}
                              id={`${uid}-menu`}
                              role="menu"
                              aria-label={`Email from ${email.from}`}
                              onKeyDown={onMenuKeyDown}
                              className="absolute top-full right-0 z-30 mt-1.5 flex w-48 flex-col gap-0.5 rounded-lg border-[0.5px] border-border bg-popover p-1 shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] transition-[opacity,translate] duration-(--dur-fast) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
                            >
                              {status !== 'completed' && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    stopDemo();
                                    closeMenu();
                                    updateStatus(email, 'completed');
                                  }}
                                  className={EC1_MENU_ITEM}
                                >
                                  <CircleCheck {...ICON_PROPS} aria-hidden="true" />
                                  Mark as completed
                                </button>
                              )}
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  stopDemo();
                                  closeMenu(false);
                                  setArchivedIds((prev) => [...prev, email.id]);
                                  if (aiId === email.id) closeAI();
                                  onArchive?.(email);
                                  announce(`Archived the email from ${email.from}.`);
                                  requestAnimationFrame(() => {
                                    const openers = [
                                      ...(rootRef.current?.querySelectorAll<HTMLElement>(
                                        '[data-open]:not([inert] *)'
                                      ) ?? []),
                                    ];
                                    openers
                                      .find((el) => el.dataset.open !== email.id)
                                      ?.focus({ preventScroll: true });
                                  });
                                }}
                                className={EC1_MENU_ITEM}
                              >
                                <Archive {...ICON_PROPS} aria-hidden="true" />
                                Archive
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <p
                      data-preview={true}
                      className="m-0 line-clamp-2 px-0.5 text-xs leading-5 text-muted-foreground"
                    >
                      {email.preview}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] text-muted-foreground shadow-xs">
                        <span
                          aria-hidden="true"
                          className={cn('size-1.5 shrink-0 rounded-full', EC1_STATUS_META[status].dot)}
                        />
                        {EC1_STATUS_META[status].label}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] leading-4 tracking-wide uppercase',
                          isUnread ? 'font-[440] text-foreground' : 'text-muted-foreground'
                        )}
                      >
                        {email.time}
                      </span>
                    </div>
                  </div>

                  {canSummarize(email) && (
                    <div className={cn(isModern && 'px-0')}>
                      <div
                        id={`${uid}-${email.id}-ai`}
                        inert={!aiOpen || undefined}
                        className={cn(
                          'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
                          aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        )}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <section
                            aria-labelledby={`${uid}-${email.id}-ail`}
                            aria-busy={aiOpen && (isThinking || aiState === 'answering')}
                            className="mt-3 rounded-lg border-[0.5px] border-border bg-background px-3 py-2.5 shadow-xs"
                          >
                            <p id={`${uid}-${email.id}-ail`} className="m-0 flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'size-3.5 shrink-0 bg-center bg-no-repeat',
                                  aiOpen && isThinking && 'animate-pulse motion-reduce:animate-none'
                                )}
                                style={{
                                  backgroundImage: AI_SPARKLE_URI,
                                  backgroundSize: '12px 12px',
                                }}
                              />
                              <span
                                className={cn(
                                  'bg-clip-text text-[10px] leading-4 font-[440] tracking-wide text-transparent uppercase',
                                  aiOpen && isThinking && 'rui-ec1-shimmer'
                                )}
                                style={{
                                  backgroundImage: AI_TEXT_GRADIENT_URI,
                                  backgroundSize: aiOpen && isThinking ? '300% 100%' : 'cover',
                                  backgroundPosition: 'center',
                                }}
                              >
                                AI summary
                              </span>
                            </p>
                            {aiOpen && isThinking ? (
                              <div aria-hidden="true" className="mt-2.5 flex flex-col gap-2 pb-1">
                                {[100, 62].map((w, i) => (
                                  <span
                                    key={i}
                                    className="rui-ec1-skeleton block h-2.5 rounded-full"
                                    style={{ width: `${w}%`, animationDelay: `${120 * i}ms` }}
                                  />
                                ))}
                              </div>
                            ) : (
                              <p className="m-0 mt-1.5 min-h-5 text-xs leading-5 text-pretty text-foreground">
                                {aiOpen &&
                                  aiWords.slice(0, aiWordCount).map((word, i) =>
                                    /^\s+$/.test(word) ? (
                                      word
                                    ) : (
                                      <span
                                        key={i}
                                        className="inline-block transition-[opacity,filter,translate] duration-300 ease-(--ease-out) starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"
                                      >
                                        {word}
                                      </span>
                                    )
                                  )}
                              </p>
                            )}
                          </section>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              </div>
            </li>
          );
        })}
      </ul>

      {archivedIds.length === emails.length && emails.length > 0 && (
        <p className="m-0 py-10 text-center text-sm text-muted-foreground">
          You&apos;re all caught up.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 2. empty-state-1
// ============================================================================

export interface EmptyState1PreviewItem {
  name: string;
  avatar?: string;
  labels?: string[];
  text: string;
  status?: { label: string; color: string };
  time?: string;
}

export interface EmptyState1Props {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel: string;
  actionIcon?: React.ReactNode;
  busyLabel?: string;
  onAction?: () => Promise<string | void> | void;
  previewItems?: EmptyState1PreviewItem[];
  preview?: React.ReactNode;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const ES1_MASK =
  'linear-gradient(to right, #000 62%, transparent 98%), linear-gradient(to bottom, #000 58%, transparent 96%)';

function EmptyState1PreviewCard({
  item,
  index,
  front,
}: {
  item: EmptyState1PreviewItem;
  index: number;
  front: boolean;
}) {
  const bg = item.avatar
    ? /^(url|linear|radial|conic)/.test(item.avatar)
      ? item.avatar
      : `url(${item.avatar})`
    : AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

  return (
    <div
      className={cn(
        'relative flex w-full flex-col gap-3 border-[0.5px] border-border p-3.5 transition-[background-color,box-shadow,translate] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none',
        'rounded-[calc(var(--radius)+2px*var(--radius-grow))]',
        front
          ? 'z-[2] -translate-y-0.5 bg-background shadow-[0_20px_25px_-5px_rgb(0_0_0/.1),0_8px_10px_-6px_rgb(0_0_0/.1)]'
          : 'bg-card shadow-xs'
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
                front ? 'font-[440] text-foreground' : 'text-muted-foreground'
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

const DEFAULT_EMPTY_STATE_1: Omit<EmptyState1Props, 'variant' | 'autoplay' | 'demoRef' | 'onDemoChange'> = {
  title: 'No email inbox connected',
  description: 'Read and write directly to your company inbox.',
  actionLabel: 'Connect email',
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

export function EmptyState1({
  title,
  description,
  icon,
  actionLabel,
  actionIcon,
  busyLabel = 'Connecting…',
  onAction,
  previewItems = [],
  preview,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EmptyState1Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [activePreview, setActivePreview] = useState(0);
  const [liveMsg, setLiveMsg] = useState('');
  const [simActive, setSimActive] = useState(false);
  const demoRunningRef = useRef(false);

  const runAction = async (fromDemo = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!fromDemo) setLiveMsg(busyLabel);
    try {
      const res = await (onAction ? onAction() : new Promise<void>((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw new Error(res);
      setStatus('idle');
      if (!fromDemo && !demoRunningRef.current) setLiveMsg('');
    } catch (err) {
      setStatus('idle');
      setLiveMsg('');
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
    }
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ act: runAction, rows: previewItems.length });
  useLayoutEffect(() => {
    helpersRef.current = { act: runAction, rows: previewItems.length };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimActive(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1400);
        while (true) {
          const count = Math.min(helpersRef.current.rows, 3);
          for (let i = 1; i <= count; i++) {
            setActivePreview(i % Math.max(count, 1));
            await wait(1500);
          }
          setSimActive(true);
          await wait(420);
          setSimActive(false);
          void helpersRef.current.act(true);
          await wait(2600);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimActive(false);
    };
  }, [autoplay, demoRunKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
    setActivePreview(0);
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const isBusy = status === 'busy';
  const resolvedIcon = icon ?? <Mailbox {...ICON_PROPS} />;

  const leftCol = (
    <div
      className={cn(
        'relative z-[1] flex min-w-0 flex-col justify-center gap-9',
        isModern
          ? 'p-6 @[680px]:p-10'
          : 'pt-2 @[680px]:w-[361px] @[680px]:shrink-0 @[680px]:pb-6'
      )}
    >
      <div className="flex flex-col gap-7">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-card text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
        >
          {resolvedIcon}
        </span>
        <div className="flex flex-col gap-3 px-0.5">
          <h2
            id={`${uid}-t`}
            className="m-0 text-base leading-6 font-[440] text-balance text-foreground"
          >
            {title}
          </h2>
          {description && (
            <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          aria-busy={isBusy}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simActive || undefined}
          onClick={() => {
            stopDemo();
            void runAction();
          }}
          className={cn(
            'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap text-primary-foreground shadow-xs transition-[background-color,scale] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4',
            'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
          )}
        >
          {isBusy ? (
            <LoaderCircle {...ICON_PROPS} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <span aria-hidden="true" className="grid place-items-center">
              {actionIcon ?? resolvedIcon}
            </span>
          )}
          {isBusy ? busyLabel : actionLabel}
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
      aria-hidden="true"
      inert={true}
      className={cn(
        'pointer-events-none relative h-[260px] min-w-0 select-none @[680px]:h-auto @[680px]:flex-1 @[680px]:self-stretch',
        isModern
          ? 'mx-2 mb-2 @[680px]:mx-0 @[680px]:mt-6 @[680px]:mb-0'
          : '-mr-6 -mb-7 @[680px]:-mr-8 @[680px]:-mt-px'
      )}
    >
      <div
        className="absolute -top-6 right-0 bottom-0 -left-6"
        style={{
          maskImage: ES1_MASK,
          WebkitMaskImage: ES1_MASK,
          maskComposite: 'intersect',
          WebkitMaskComposite: 'source-in',
        }}
      >
        <div className="absolute top-6 right-0 bottom-0 left-6">
          {preview ?? (
            <div className="absolute top-0 left-0 flex w-[480px] flex-col gap-3 pt-px pl-px">
              {previewItems.map((item, idx) => (
                <EmptyState1PreviewCard
                  key={idx}
                  item={item}
                  index={idx}
                  front={activePreview === idx}
                />
              ))}
            </div>
          )}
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
      className={cn('rui-empty-state-1 @container relative w-full max-w-[826px] text-left', className)}
    >
      <div
        className={cn(
          'relative flex flex-col overflow-hidden shadow-xs @[680px]:min-h-[371px] @[680px]:flex-row',
          isModern
            ? 'gap-1 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border border-border bg-sidebar p-1 @[680px]:gap-6 @[680px]:pr-0'
            : 'gap-8 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card px-6 py-7 @[680px]:gap-5 @[680px]:pr-8 @[680px]:pl-12'
        )}
      >
        {isModern ? (
          <div className="rounded-[calc(var(--radius)+2px*var(--radius-grow))] flex flex-col justify-center border border-border bg-card shadow-xs @[680px]:w-[400px] @[680px]:shrink-0">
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
// 3. empty-state-2
// ============================================================================

export interface EmptyState2Props {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel: string;
  actionIcon?: React.ReactNode;
  busyLabel?: string;
  onAction?: () => Promise<string | void> | void;
  cover?: [string, string, string, string] | { image: string };
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const DEFAULT_ES2_COVER: [string, string, string, string] = [
  '#e7e5ea',
  '#fb7185',
  '#818cf8',
  '#f9a8d4',
];

function MeshCover({ colors }: { colors: [string, string, string, string] }) {
  const [c0, c1, c2, c3] = colors;
  const blobCls = 'absolute rounded-full';
  return (
    <span className="absolute inset-0" style={{ background: c0 }}>
      <span
        className={cn(blobCls, 'rui-es2-b1 -bottom-[35%] -left-[20%] h-[90%] w-[80%]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-es2-b2 -top-[30%] left-[15%] h-[75%] w-[55%]')}
        style={{ background: `radial-gradient(closest-side, ${c2}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-es2-b3 -top-[20%] -right-[15%] h-[85%] w-[65%]')}
        style={{ background: `radial-gradient(closest-side, ${c3}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-es2-b2 -right-[20%] -bottom-[30%] h-[70%] w-[60%] [animation-delay:-7s]')}
        style={{ background: `radial-gradient(closest-side, ${c2}, transparent)` }}
      />
      <span
        className={cn(blobCls, 'rui-es2-b1 top-[25%] -right-[25%] h-[60%] w-[45%] [animation-delay:-4s]')}
        style={{ background: `radial-gradient(closest-side, ${c1}, transparent)` }}
      />
    </span>
  );
}

const DEFAULT_EMPTY_STATE_2: Omit<EmptyState2Props, 'variant' | 'autoplay' | 'demoRef' | 'onDemoChange'> = {
  title: 'No customers yet',
  description: 'Add your first customer to start your CRM.',
  actionLabel: 'Add customer',
  cover: ['#e7e5ea', '#fb7185', '#818cf8', '#f9a8d4'],
};

export function EmptyState2({
  title,
  description,
  icon,
  actionLabel,
  actionIcon,
  busyLabel = 'Adding…',
  onAction,
  cover = DEFAULT_ES2_COVER,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EmptyState2Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [status, setStatus] = useState<'idle' | 'busy'>('idle');
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simActive, setSimActive] = useState(false);
  const demoRunningRef = useRef(false);

  const runAction = async (fromDemo = false) => {
    if (status === 'busy') return;
    setError('');
    setStatus('busy');
    if (!fromDemo) setLiveMsg(busyLabel);
    try {
      const res = await (onAction ? onAction() : new Promise<void>((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw new Error(res);
      setStatus('idle');
    } catch (err) {
      setStatus('idle');
      setLiveMsg('');
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
    }
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ act: runAction });
  useLayoutEffect(() => {
    helpersRef.current = { act: runAction };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimActive(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(2600);
        while (true) {
          setSimActive(true);
          await wait(420);
          setSimActive(false);
          void helpersRef.current.act(true);
          await wait(4800);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimActive(false);
    };
  }, [autoplay, demoRunKey]);

  const resetDemo = () => {
    stopDemo();
    setStatus('idle');
    setError('');
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const isBusy = status === 'busy';

  const leftCol = (
    <div
      className={cn(
        'flex min-w-0 flex-col justify-center gap-9 p-3',
        isModern && 'p-5',
        '@[640px]:w-[320px] @[640px]:shrink-0'
      )}
    >
      <div className="flex flex-col gap-7">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-card text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
        >
          {icon ?? <UsersRound {...ICON_PROPS} />}
        </span>
        <div className="flex flex-col gap-2.5 px-0.5">
          <h2
            id={`${uid}-t`}
            className="m-0 text-base leading-6 font-[440] text-balance text-foreground"
          >
            {title}
          </h2>
          {description && (
            <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          aria-busy={isBusy}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simActive || undefined}
          onClick={() => {
            stopDemo();
            void runAction();
          }}
          className={cn(
            'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap text-primary-foreground shadow-xs transition-[background-color,scale] duration-(--dur-fast) hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4',
            'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
          )}
        >
          {isBusy ? (
            <LoaderCircle {...ICON_PROPS} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <span aria-hidden="true" className="grid place-items-center">
              {actionIcon ?? <CirclePlus {...ICON_PROPS} />}
            </span>
          )}
          {isBusy ? busyLabel : actionLabel}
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
      aria-hidden="true"
      className={cn(
        'relative order-first h-40 shrink-0 overflow-hidden rounded-lg border-[0.5px] border-background @[640px]:order-none @[640px]:h-auto @[640px]:min-h-[226px] @[640px]:w-[320px] @[640px]:self-stretch',
        isBusy && 'rui-es2-busy'
      )}
    >
      {Array.isArray(cover) ? (
        <MeshCover colors={cover} />
      ) : (
        <span
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${cover.image})` }}
        />
      )}
      {Array.isArray(cover) && (
        <span
          className="absolute inset-0 mix-blend-soft-light"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at 30% -180%, transparent 0 2px, rgb(255 255 255 / .35) 2px 2.6px)',
          }}
        />
      )}
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      className={cn('rui-empty-state-2 @container relative w-full max-w-[692px] text-left', className)}
    >
      <style>{`
        @keyframes rui-es2-p1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(16%,-12%) scale(1.12); } }
        @keyframes rui-es2-p2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-18%,14%) scale(.9); } }
        @keyframes rui-es2-p3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-12%,16%) scale(1.1); } }
        .rui-es2-b1 { animation: rui-es2-p1 13s ease-in-out infinite; }
        .rui-es2-b2 { animation: rui-es2-p2 16s ease-in-out infinite; }
        .rui-es2-b3 { animation: rui-es2-p3 11s ease-in-out infinite; }
        .rui-es2-busy [class*="rui-es2-b"] { animation-duration: 3s; }
        @media (prefers-reduced-motion: reduce) { [class*="rui-es2-b"] { animation: none !important; } }
      `}</style>
      <div
        className={cn(
          'flex flex-col gap-4 rounded-[calc(var(--radius)+6px*var(--radius-grow))] shadow-xs @[640px]:flex-row @[640px]:gap-5',
          isModern
            ? 'border border-border bg-sidebar p-1 @[640px]:gap-1'
            : 'border-[0.5px] border-border bg-card p-4'
        )}
      >
        {isModern ? (
          <div className="flex flex-1 rounded-[calc(var(--radius)+2px*var(--radius-grow))] border border-border bg-card shadow-xs">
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
// 4. empty-state-3
// ============================================================================

export interface EmptyState3Action {
  label: string;
  busyLabel?: string;
  icon?: React.ReactNode;
  onAction?: () => Promise<string | void> | void;
}

export interface EmptyState3PreviewRow {
  name: string;
  logo?: string;
  status?: { label: string; color: string };
  description: string;
}

export interface EmptyState3Props {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action: EmptyState3Action;
  secondaryAction?: EmptyState3Action;
  previewColumns?: [string, string, string];
  previewRows?: EmptyState3PreviewRow[];
  previewFooter?: string;
  preview?: React.ReactNode;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const ES3_MASK = 'linear-gradient(to right, #000 calc(100% - 72px), transparent)';
const ES3_CELL = 'flex h-11 items-center border-b-[0.5px] border-border px-4';
const ES3_MINI_BTN =
  'grid size-6 shrink-0 place-items-center rounded-md border-[0.5px] border-border bg-background shadow-xs [&_svg]:size-3.5';

function EmptyState3Grid({
  columns,
  rows,
  footer,
  lit,
}: {
  columns: [string, string, string];
  rows: EmptyState3PreviewRow[];
  footer?: string;
  lit: number;
}) {
  const headerCls =
    'flex h-10 items-center gap-1 border-b-[0.5px] border-border px-4 text-xs leading-5 font-[440] tracking-wide text-secondary-foreground uppercase';
  const rowBg = (i: number) => (lit === i ? 'bg-muted/60' : '');

  return (
    <div className="w-[641px] overflow-hidden rounded-lg border-[0.5px] border-border bg-background shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]">
      <div className="flex">
        <div className="w-[222px] shrink-0 border-r-[0.5px] border-border">
          <div className={cn(headerCls, 'justify-between')}>
            {columns[0]}
            <ChevronsUpDown {...ICON_PROPS} className="size-3.5 text-muted-foreground" />
          </div>
          {rows.map((row, idx) => (
            <div
              key={idx}
              className={cn(ES3_CELL, 'gap-2.5 transition-colors duration-(--dur-base)', rowBg(idx))}
            >
              <span
                className="size-4 shrink-0 rounded-full border-[0.5px] border-background bg-cover bg-center shadow-xs"
                style={{
                  backgroundImage: row.logo
                    ? /^(url|linear|radial|conic)/.test(row.logo)
                      ? row.logo
                      : `url(${row.logo})`
                    : AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
                }}
              />
              <span className="truncate text-sm leading-5 text-foreground">{row.name}</span>
            </div>
          ))}
        </div>

        <div className="w-[136px] shrink-0 border-r-[0.5px] border-border">
          <div className={headerCls}>{columns[1]}</div>
          {rows.map((row, idx) => (
            <div
              key={idx}
              className={cn(ES3_CELL, 'transition-colors duration-(--dur-base)', rowBg(idx))}
            >
              {row.status && (
                <span className="inline-flex items-center gap-[5px] rounded-full border-[0.5px] border-border bg-background py-[3px] pr-2 pl-1.5 text-[10px] leading-[11px] whitespace-nowrap text-muted-foreground shadow-xs">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ background: row.status.color }}
                  />
                  {row.status.label}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className={headerCls}>{columns[2]}</div>
          {rows.map((row, idx) => (
            <div
              key={idx}
              className={cn(ES3_CELL, 'gap-3 pr-2.5 transition-colors duration-(--dur-base)', rowBg(idx))}
            >
              <span className="min-w-0 flex-1 truncate text-sm leading-5 text-muted-foreground">
                {row.description}
              </span>
              <span className={ES3_MINI_BTN}>
                <Copy {...ICON_PROPS} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex h-11 items-center justify-between bg-sidebar px-4 pr-2">
        <span className="truncate text-xs leading-5 text-muted-foreground">{footer}</span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={ES3_MINI_BTN}>
            <ChevronLeft {...ICON_PROPS} />
          </span>
          <span className={cn(ES3_MINI_BTN, 'text-foreground')}>1</span>
          <span className="grid size-6 place-items-center">2</span>
          <span className="grid size-6 place-items-center">3</span>
          <span className={ES3_MINI_BTN}>
            <ChevronRight {...ICON_PROPS} />
          </span>
        </span>
      </div>
    </div>
  );
}

const DEFAULT_EMPTY_STATE_3: Omit<EmptyState3Props, 'variant' | 'autoplay' | 'demoRef' | 'onDemoChange'> = {
  title: 'No customers yet',
  description: 'Add your first customer to your CRM grid.',
  action: { label: 'Add customer' },
  secondaryAction: { label: 'Demo', busyLabel: 'Loading demo…' },
  previewFooter: 'Total: 200 entries',
  previewRows: [
    {
      name: 'Global Dynamics Corp',
      status: { label: 'Connected', color: '#16a34a' },
      description: 'Enterprise plan, renewing in March. Champion: Dana Ruiz.',
    },
    {
      name: 'Innovatech Industries',
      status: { label: 'Disconnected', color: '#ea580c' },
      description: 'Trial ended last week; waiting on security review.',
    },
    {
      name: 'Northwind Labs',
      status: { label: 'Connected', color: '#16a34a' },
      description: 'Expanding to the EU team next quarter.',
    },
    {
      name: 'Acme Robotics',
      status: { label: 'Disconnected', color: '#ea580c' },
      description: 'Paused billing while they migrate data.',
    },
    {
      name: 'Blue Harbor Health',
      status: { label: 'Connected', color: '#16a34a' },
      description: 'Asked for SSO and audit logs.',
    },
  ],
};

export function EmptyState3({
  title,
  description,
  icon,
  action,
  secondaryAction,
  previewColumns = ['Category', 'Status', 'Description'],
  previewRows = [],
  previewFooter,
  preview,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EmptyState3Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [busyBtn, setBusyBtn] = useState<'main' | 'second' | null>(null);
  const [error, setError] = useState('');
  const [litRow, setLitRow] = useState(-1);
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'main' | 'second' | null>(null);
  const demoRunningRef = useRef(false);

  const runAction = async (kind: 'main' | 'second', fromDemo = false) => {
    const cfg = kind === 'main' ? action : secondaryAction;
    if (!cfg || busyBtn) return;
    const busyText = cfg.busyLabel ?? (kind === 'main' ? 'Adding…' : 'Loading…');
    setError('');
    setBusyBtn(kind);
    if (!fromDemo) setLiveMsg(busyText);
    try {
      const res = await (cfg.onAction ? cfg.onAction() : new Promise<void>((r) => setTimeout(r, 1200)));
      if (typeof res === 'string' && res) throw new Error(res);
      setBusyBtn(null);
    } catch (err) {
      setBusyBtn(null);
      setLiveMsg('');
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
    }
  };

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ run: runAction, rows: previewRows.length, hasSecond: !!secondaryAction });
  useLayoutEffect(() => {
    helpersRef.current = { run: runAction, rows: previewRows.length, hasSecond: !!secondaryAction };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setLitRow(-1);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1200);
        while (true) {
          for (let i = 0; i < helpersRef.current.rows; i++) {
            setLitRow(i);
            await wait(700);
          }
          setLitRow(-1);
          await wait(500);
          const target: 'main' | 'second' = helpersRef.current.hasSecond ? 'second' : 'main';
          setSimBtn(target);
          await wait(420);
          setSimBtn(null);
          void helpersRef.current.run(target, true);
          await wait(2800);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setLitRow(-1);
    };
  }, [autoplay, demoRunKey]);

  const resetDemo = () => {
    stopDemo();
    setBusyBtn(null);
    setError('');
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const renderBtn = (kind: 'main' | 'second', cfg: EmptyState3Action) => {
    const isBusy = busyBtn === kind;
    const isMain = kind === 'main';
    return (
      <button
        type="button"
        aria-busy={isBusy}
        aria-describedby={error ? `${uid}-err` : undefined}
        data-sim={simBtn === kind || undefined}
        onClick={() => {
          stopDemo();
          void runAction(kind);
        }}
        className={cn(
          'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap shadow-xs transition-[background-color,scale] duration-(--dur-fast) active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4',
          isMain
            ? 'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]'
            : 'border-[0.5px] border-border bg-background text-foreground hover:bg-muted',
          'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]'
        )}
      >
        {isBusy ? (
          <LoaderCircle {...ICON_PROPS} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        ) : (
          <span aria-hidden="true" className="grid place-items-center">
            {cfg.icon ?? (isMain ? <CirclePlus {...ICON_PROPS} /> : <Play {...ICON_PROPS} />)}
          </span>
        )}
        {isBusy ? cfg.busyLabel ?? (isMain ? 'Adding…' : 'Loading…') : cfg.label}
      </button>
    );
  };

  const leftCol = (
    <div
      className={cn(
        'relative z-[1] flex min-w-0 flex-col justify-center gap-9',
        isModern ? 'p-6 @[700px]:p-9' : '@[700px]:w-[320px] @[700px]:shrink-0'
      )}
    >
      <div className="flex flex-col gap-7">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-card text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
        >
          {icon ?? <UsersRound {...ICON_PROPS} />}
        </span>
        <div className="flex flex-col gap-2.5 px-0.5">
          <h2
            id={`${uid}-t`}
            className="m-0 text-base leading-6 font-[440] text-balance text-foreground"
          >
            {title}
          </h2>
          {description && (
            <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-2">
        <div className="flex flex-wrap gap-2">
          {renderBtn('main', action)}
          {secondaryAction && renderBtn('second', secondaryAction)}
        </div>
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
      aria-hidden="true"
      inert={true}
      className={cn(
        'pointer-events-none relative h-[300px] min-w-0 select-none @[700px]:h-auto @[700px]:min-h-[304px] @[700px]:flex-1 @[700px]:self-stretch',
        isModern && 'mx-2 mb-2 @[700px]:mx-0 @[700px]:my-6'
      )}
    >
      <div
        className="absolute -inset-y-6 right-0 -left-6"
        style={{ maskImage: ES3_MASK, WebkitMaskImage: ES3_MASK }}
      >
        <div className="absolute top-1/2 left-6 -translate-y-1/2 pl-px">
          {preview ?? (
            <EmptyState3Grid
              columns={previewColumns}
              rows={previewRows}
              footer={previewFooter}
              lit={litRow}
            />
          )}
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
      className={cn('rui-empty-state-3 @container relative w-full max-w-[826px] text-left', className)}
    >
      <div
        className={cn(
          'relative flex flex-col overflow-hidden shadow-xs @[700px]:flex-row @[700px]:items-center',
          isModern
            ? 'gap-1 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border border-border bg-sidebar p-1 @[700px]:gap-8 @[700px]:pr-0'
            : 'gap-8 rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card py-7 pl-6 @[700px]:gap-16 @[700px]:pl-8'
        )}
      >
        {isModern ? (
          <div className="rounded-[calc(var(--radius)+2px*var(--radius-grow))] border border-border bg-card shadow-xs @[700px]:w-[392px] @[700px]:shrink-0 @[700px]:self-stretch @[700px]:content-center">
            {leftCol}
          </div>
        ) : (
          <div className="pr-6 @[700px]:pr-0">{leftCol}</div>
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
// 5. empty-state-4
// ============================================================================

export interface EmptyState4Link {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface EmptyState4Props {
  title: string;
  description?: string;
  link?: EmptyState4Link;
  icon?: React.ReactNode;
  addLabel?: string;
  onAdd?: () => Promise<string | void> | void;
  importLabel?: string;
  onImport?: (file: File) => Promise<string | void> | void;
  accept?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const ES4_FOCUS = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';
const ES4_BTN =
  'flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md pr-2.5 pl-2 text-sm leading-5 whitespace-nowrap shadow-xs transition-[background-color,scale] duration-(--dur-fast) active:scale-[.98] data-sim:scale-[.98] [&_svg]:size-4';

const DEFAULT_EMPTY_STATE_4: Omit<EmptyState4Props, 'variant' | 'autoplay' | 'demoRef' | 'onDemoChange'> = {
  title: 'Add a ticket to get started',
  description: 'Add your first customer support ticket to start using the Helpdesk, or import the ones you have. Check out the',
  link: { label: 'demo video', href: '#demo-video' },
};

export function EmptyState4({
  title,
  description,
  link,
  icon,
  addLabel = 'Add ticket',
  onAdd,
  importLabel = 'Import CSV',
  onImport,
  accept = '.csv,text/csv',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EmptyState4Props) {
  const rootRef = useRef<HTMLElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [busyMode, setBusyMode] = useState<'add' | 'import' | null>(null);
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<'add' | null>(null);
  const demoRunningRef = useRef(false);

  const announce = (msg: string) => {
    if (!demoRunningRef.current) setLiveMsg(msg);
  };

  const fail = (err: unknown, fallback: string) => {
    setBusyMode(null);
    setLiveMsg('');
    setError(
      err instanceof Error && err.message
        ? err.message
        : typeof err === 'string' && err
          ? err
          : fallback
    );
  };

  const handleAdd = async () => {
    if (busyMode) return;
    setError('');
    setBusyMode('add');
    announce('Adding…');
    try {
      const res = await (onAdd ? onAdd() : new Promise<void>((r) => setTimeout(r, 1000)));
      if (typeof res === 'string' && res) throw new Error(res);
      setBusyMode(null);
    } catch (err) {
      fail(err, "Couldn't add it. Please try again.");
    }
  };

  const handleImport = async (file: { name: string; type: string } | File, fromDemo = false) => {
    if (busyMode) return;
    setError('');
    const valid = accept.split(',').some((raw) => {
      const rule = raw.trim().toLowerCase();
      if (!rule) return false;
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
      return file.type.toLowerCase() === rule;
    });
    if (!valid) {
      setError(`${file.name} isn't a CSV file. Choose a .csv file to import.`);
      return;
    }
    setFileName(file.name);
    setBusyMode('import');
    if (!fromDemo) announce(`Importing ${file.name}…`);
    try {
      const res = await (onImport && file instanceof File
        ? onImport(file)
        : new Promise<void>((r) => setTimeout(r, 1600)));
      if (typeof res === 'string' && res) throw new Error(res);
      setBusyMode(null);
      if (!fromDemo) announce(`Imported ${file.name}.`);
    } catch (err) {
      fail(err, `Couldn't import ${file.name}. Please try again.`);
    }
  };

  const dragDepthRef = useRef(0);
  const hasFiles = (e: React.DragEvent) => [...e.dataTransfer.types].includes('Files');

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ importFile: handleImport });
  useLayoutEffect(() => {
    helpersRef.current = { importFile: handleImport };
  });

  function stopDemo() {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setDragOver(false);
    }
  }

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1600);
        while (true) {
          setDragOver(true);
          await wait(1600);
          setDragOver(false);
          void helpersRef.current.importFile({ name: 'zendesk-tickets.csv', type: 'text/csv' }, true);
          await wait(3000);
          setSimBtn('add');
          await wait(420);
          setSimBtn(null);
          await wait(1800);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
      setDragOver(false);
    };
  }, [autoplay, demoRunKey]);

  const resetDemo = () => {
    stopDemo();
    setBusyMode(null);
    setError('');
    setFileName('');
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const isImporting = busyMode === 'import';
  const linkCls = cn(
    'cursor-pointer rounded-xs text-foreground underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid',
    ES4_FOCUS
  );

  const headerNode = (
    <div className="flex flex-col items-center gap-7 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-lg border-[0.5px] border-border bg-background text-foreground shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] [&_svg]:size-6"
      >
        {icon ?? <TicketPlus {...ICON_PROPS} />}
      </span>
      <div className="flex flex-col gap-4 px-1">
        <h2
          id={`${uid}-t`}
          className="m-0 text-base leading-6 font-[440] text-balance text-foreground"
        >
          {title}
        </h2>
        {(description || link) && (
          <p className="m-0 text-xs leading-5 text-pretty text-muted-foreground">
            {description}
            {link && (
              <>
                {' '}
                {link.href ? (
                  <a href={link.href} onClick={link.onClick} className={linkCls}>
                    {link.label}
                  </a>
                ) : (
                  <button type="button" onClick={link.onClick} className={linkCls}>
                    {link.label}
                  </button>
                )}
                .
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );

  const actionsNode = (
    <div className="flex flex-col items-center gap-3 pt-9">
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          aria-busy={busyMode === 'add'}
          aria-describedby={error ? `${uid}-err` : undefined}
          data-sim={simBtn === 'add' || undefined}
          onClick={() => {
            stopDemo();
            void handleAdd();
          }}
          className={cn(
            ES4_BTN,
            'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))]',
            ES4_FOCUS
          )}
        >
          {busyMode === 'add' ? (
            <LoaderCircle {...ICON_PROPS} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <Plus {...ICON_PROPS} aria-hidden="true" />
          )}
          {busyMode === 'add' ? 'Adding…' : addLabel}
        </button>

        <button
          type="button"
          aria-busy={isImporting}
          aria-describedby={error ? `${uid}-err` : `${uid}-drop`}
          onClick={() => {
            stopDemo();
            fileInputRef.current?.click();
          }}
          className={cn(
            ES4_BTN,
            'border-[0.5px] border-border bg-background text-foreground hover:bg-muted',
            ES4_FOCUS
          )}
        >
          {isImporting ? (
            <LoaderCircle {...ICON_PROPS} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <ArrowUpToLine {...ICON_PROPS} aria-hidden="true" />
          )}
          {isImporting ? 'Importing…' : importLabel}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void handleImport(file);
          }}
        />
      </div>

      <span id={`${uid}-drop`} className="sr-only">
        Or drop a file on the card.
      </span>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
          isImporting ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="min-h-0 overflow-hidden" aria-hidden="true">
          <div className="flex w-64 max-w-full items-center gap-2.5 rounded-lg border-[0.5px] border-border bg-background px-2.5 py-2 text-left shadow-xs">
            <FileText {...ICON_PROPS} className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs leading-4 text-foreground">{fileName}</span>
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                <span
                  className={cn(
                    'block h-full w-1/3 rounded-full bg-foreground',
                    isImporting && 'rui-es4-bar'
                  )}
                />
              </span>
            </span>
          </div>
        </div>
      </div>

      {error && (
        <p id={`${uid}-err`} role="alert" className="m-0 text-xs leading-4 text-destructive">
          {error}
        </p>
      )}
    </div>
  );

  const dropOverlay = (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-2 z-10 grid place-items-center rounded-[calc(var(--radius)+2px*var(--radius-grow))] border border-dashed border-(--focus) bg-[color-mix(in_oklab,var(--focus)_6%,var(--card))] transition-[opacity,scale] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
        dragOver ? 'scale-100 opacity-100' : 'scale-[.98] opacity-0'
      )}
    >
      <span className="flex flex-col items-center gap-2 text-sm leading-5 text-foreground">
        <ArrowUpToLine {...ICON_PROPS} className={cn('size-6', dragOver && 'rui-es4-bob')} />
        Drop your CSV to import
      </span>
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby={`${uid}-t`}
      data-style={style}
      onPointerDown={stopDemo}
      onDragEnter={(e) => {
        if (hasFiles(e) && !busyMode) {
          e.preventDefault();
          stopDemo();
          dragDepthRef.current++;
          setDragOver(true);
        }
      }}
      onDragOver={(e) => {
        if (hasFiles(e) && !busyMode) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDragLeave={() => {
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (!dragDepthRef.current) setDragOver(false);
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        dragDepthRef.current = 0;
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) void handleImport(file);
      }}
      className={cn(
        'rui-empty-state-4 relative flex w-full max-w-[500px] flex-col text-left shadow-xs',
        isModern
          ? 'rounded-[calc(var(--radius)+10px*var(--radius-grow))] border border-border bg-sidebar p-1'
          : 'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card p-6',
        className
      )}
    >
      <style>{`
        @keyframes rui-es4-slide { from { translate: -100% 0; } to { translate: 300% 0; } }
        .rui-es4-bar { animation: rui-es4-slide 1.1s var(--ease-in-out) infinite; }
        @keyframes rui-es4-up { 0%,100% { translate: 0 0; } 50% { translate: 0 -3px; } }
        .rui-es4-bob { animation: rui-es4-up 1s var(--ease-in-out) infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-es4-bar, .rui-es4-bob { animation: none; } .rui-es4-bar { width: 100%; opacity: .5; } }
      `}</style>
      {isModern ? (
        <div className="rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-card p-6 shadow-xs">
          {headerNode}
          {actionsNode}
        </div>
      ) : (
        <>
          {headerNode}
          {actionsNode}
        </>
      )}
      {dropOverlay}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </section>
  );
}

// ============================================================================
// 6. event-selection-2
// ============================================================================

export interface EventOption2 {
  id: string;
  title: string;
  description: string;
  image: string;
  tag?: string;
}

export interface EventSelection2Props {
  options: EventOption2[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  label?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const DEFAULT_EVENT_OPTIONS_2: EventOption2[] = [
  {
    id: 'purchase',
    title: 'Track Purchase',
    description: 'Track when a customer completes a purchase.',
    image:
      'data:image/webp;base64,UklGRhQCAABXRUJQVlA4IAgCAACwEACdASrAAGwAPpVGm0q3sqkhp1a7EvASiWdu3/tYDcHRjh1zs9bmymsE6ouAiQuoLE6DRNlWFRVEYBz4FQKfSDZObhfN0rv3l6qYTqJyjfZDJo8AOO05OviaL+Pp8wFbtxIr2g8fZhgH560E4bFwtQ6o3bYTh/XeiA+CiSQu6ef/nzExZm7Q3/8QOUAAAP7zmbXYy8LLVJ1nbTb/haX0tfXqc1KcwN8Y1axH6xXaG4PQ8ZEe5MF7HchKZ+hJGGNBa3pGDfw3JxOH+C03ufBopRWsPUzgtKOR0y7osFjcIbYUW36/Q88JhKFTQJg4L/3e1U4IFzmzskWpmvv/5dBAVaio/yKqWEg0e3wjNgQHgdCi2PxyggkfAmivzAHrEpTdK8W0ypGazIqCZg/qGbP0zsv2+UOHz39bt8epwCYjvFwJMh6ZWihjaR/VQheQ2sNkfOEI9dhA5SkJHFCkjNsMBB3E8Z6UJ3vMHB4Btrco6YkAkfOeRKiSA4B5LM08gIrtsqaLx/dPAmFe+BKMI2lkEGHcXxtWDIOI3qCEEoo+92Cpg9OFbMQgCTUsbwRb3VF1TWgNObXtlH8aRyWhhEN0yj7Onnhsnqh19RW/7+qBXyYnb02wGtco19frbLrJAZRjU5uDeE3Ik1dIdxV8q8ZaQTcIrCWp0za+5VRozIfnD5V10F0AVaAA',
    tag: 'Suggestions',
  },
  {
    id: 'signup',
    title: 'Track Sign Up',
    description: 'Track when a user registers or creates an account.',
    image:
      'data:image/webp;base64,UklGRlwCAABXRUJQVlA4IFACAACwDwCdASrAAGwAPpVEnUwrrqmlI3HLMdASiWNu4DBnhnGlHd5K4vdqdu1NhT4IH6M+cGCAb4vviyuZQE2s5JYu78A/KxF9+EHlp5ZyrXm5Wb3rYNiSkFFDFZIoqHoLoJ3D/47/63BT/o4BfQfRp1G0s7c7jFLG06KvrCS0mTHvji6B8WnGAAD+9bGC8Ned7D7MlRd4LbXz6pGKxMweb0sKieNzfHb5lLtA//ph4D8Zn1zABno1yo+/20V0s1ru6U/nWyCY1YdB3P/VBi//xX0/UmvIRF4GtOA42HckGXOnGNHNA5e6MK3iXrpf3pqHDZkQ7gyFVVxVe2i4BwUsfqbDXCXhNMckGuRO7JcTSx0mUa03mdcncnVX5QTvpR5Rlniufo1Xh5U9viFP0AGDgqTnsE/uB1+QHRvPesXAEs4CYRya82Hkev31u7hr5gR604QCQ35gvagZCA8ZKbO4R6a8Y1+Zw+L47yELWgxvjLCFh/KT3aFZcnN5xTN4WbUY1XrnUK2gFlwDhV/N+WVR5gdZzetHUETeOqdhnzqwAIgPhV0F+Js+bR+d3mPZ25jORwb3QKdlu/EkYy4xK6EIfNGF/Dq+ZSoVQ4TJptkxZjBTF1o5EogiGKBuaC0dNGXtImZa+fAX67DKfQCkwXvUKkvHT0jQItycnB42PTosDKKEYJ8ahXmF6OuV2BnyG5UrDM5aPxT5wCiIMkHIJo99X2IYS5+pu3U1j3U3ZtSDQ+Jy8er+/rAWMarae+x61kF4k+M0/NsOpNUppCojeTVJgAAA',
    tag: 'Suggestions',
  },
  {
    id: 'booking',
    title: 'Check User Booking',
    description: 'Track when a customer makes a reservation or booking.',
    image:
      'data:image/webp;base64,UklGRrYBAABXRUJQVlA4IKoBAACwDACdASrAAGwAPpVKnk0lpCKiIGlYsBKJZW7gNMl83/x4J1vX/d3QDeMLv9qT2tWsQB1eRm+MKZ2nN18+YUY5tAARTe7/uTb2X/7s29on3xFf/+2PFk4A0//gUArLVT/7tIORyBX3c9g/7LTDgAD+9LCEpQ/ylzTti84/ZQsLvv96R7qvTo371bEGAevpDMdEbfnfdtvmvttN7D63oAu1U38FVG2n5yZybc7bvfSz56ITjIJgTVtFLnZW3hPDz1ZT7QH5IR+D5YZCs1BdrbzWvDHZxTbx2UiGVQC6LQLSehMmtf/KPUfAsv9YiXeV6tr3YG/3pKXz8SKnmG6ZA9PHLHK37FjgtZm2WH0abzQEUU9exT1iDVQmsXHBDG0IN8+77SuD8qv2hJyct+Vv2NjzxwW35omOzdLYSUaxVJ3Ad+n6vLZhFQkPAZ/JZddNZ4jhVHzgzHvRMkT3Nm7PXKzNNhNpsvhSKkRhbsh+g2yoly8kIneqpper7WuytOfUarPJYoVDiWGM2xaAUU5PpFKyspVscsmjV//MxGmOVHK53W4pG9tLNPtAAAA=',
  },
  {
    id: 'custom',
    title: 'Read Custom Event',
    description: 'Track a specific action defined by your business needs.',
    image:
      'data:image/webp;base64,UklGRsABAABXRUJQVlA4ILQBAACQDwCdASrAAGwAPpVKnUurq6ynpDXa2ZASiWdu4DZdbaB/J/iKeon/QKcJgUJMChJgATdNDLOU7UV6mK3P2uIWTKGHIvuUAcAyFJ7Sko6Dh6WAvCNdZdI0H0OxE1HTLWlxTUwh0Oc1wDzrsnATEbdq15lpWuPfC8hY2sBSpXRjQzTlp5wAAP71zzhuI5oP9zk9LMBLaAf+LZlCoUaFKKPUjbOF0Fh07BkXDctQPJIyUvs3Fa1eejC2J/9T7cJUOUgNTwWjtfqjzbX22BGPbVWYbaSgkO27M72jNH6zh6PI8tMpBs4TD6MAAGEQ+4Ii0QvVyN3GWS11Hv5KjfD2rsy/d1CYuJj3Dp7pNP0s0gtakEgrz3XbvD4m7S4MBxK0UaAcPKlUCmdOf2rF5J/LULqupR42DcKjm5LW5AHHxdRLgI3Z0ykSCbaNLRhHXPxOd3ESMPPQUCUYmpnkKoa+ClU4M0jV80ZTsoZ74QVVGIfdqyBuCAoHEH6fLWVekV0QCPdT76lbek5YD1HwXt+7UZ1C9HUAP2EKkbrYhozzRacx36uSW61QVT8tR2DSgYfpOfYAAAAA',
  },
];

export function EventSelection2({
  options,
  value,
  defaultValue = null,
  onValueChange,
  label = 'Event',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EventSelection2Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';

  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  const selectValue = (next: string | null, silent = false) => {
    if (value === undefined) setInternalValue(next);
    if (!silent) onValueChange?.(next);
  };

  const [playing, setPlaying] = useState(autoplay);

  useEffect(() => {
    if (!playing || !options.length) return;
    let idx = Math.max(
      0,
      options.findIndex((o) => o.id === defaultValue)
    );
    const timer = window.setInterval(() => {
      idx = (idx + 1) % options.length;
      selectValue(options[idx].id, true);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [playing, options.length]);

  const stopDemo = () => {
    if (playing) setPlaying(false);
  };

  useDemo(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => setPlaying(true),
      pause: stopDemo,
      replay: () => {
        setInternalValue(defaultValue);
        setPlaying(true);
      },
      reset: () => {
        setPlaying(false);
        setInternalValue(defaultValue);
      },
    }
  );

  const focusIndex = Math.max(
    0,
    options.findIndex((o) => o.id === currentValue)
  );

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      data-style={style}
      onKeyDown={(e) => {
        const radios = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role=radio]') ?? [])];
        const cols = Math.max(1, radios.filter((el) => el.offsetTop === radios[0]?.offsetTop).length);
        const idx = radios.indexOf(document.activeElement as HTMLElement);
        if (idx < 0) return;
        const delta: Record<string, number> = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowDown: cols,
          ArrowUp: -cols,
        };
        const nextIdx =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? options.length - 1
              : delta[e.key] != null
                ? (idx + delta[e.key] + options.length) % options.length
                : -1;
        if (nextIdx < 0) return;
        e.preventDefault();
        stopDemo();
        selectValue(options[nextIdx].id);
        radios[nextIdx]?.focus();
      }}
      onPointerDown={stopDemo}
      className={cn(
        'rui-event-selection-2 @container w-full max-w-[680px]',
        isModern &&
          'rounded-[calc(var(--radius)+8px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      <div className={cn('grid grid-cols-1 @[540px]:grid-cols-2', isModern ? 'gap-1' : 'gap-x-3 gap-y-3.5')}>
        {options.map((opt, idx) => {
          const checked = opt.id === currentValue;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={idx === focusIndex ? 0 : -1}
              onClick={() => {
                stopDemo();
                selectValue(opt.id);
              }}
              className={cn(
                'group flex cursor-pointer flex-col gap-2 rounded-[calc(var(--radius)+4px*var(--radius-grow))] p-2 text-left',
                'transition-[background-color,border-color,box-shadow] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
                'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
                checked
                  ? 'border border-muted-foreground bg-[color-mix(in_oklab,var(--muted)_40%,var(--background))] shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
                  : 'border-[0.5px] border-border bg-background shadow-xs hover:border-[color-mix(in_oklab,var(--foreground)_25%,var(--border))]'
              )}
            >
              <span
                aria-hidden="true"
                className="relative block h-[120px] w-full overflow-hidden rounded-[calc(var(--radius)-2px*var(--radius-grow))] border-[0.5px] border-white/80 dark:border-white/10"
              >
                <span
                  className={cn(
                    'absolute inset-0 bg-cover bg-center transition-transform duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none',
                    checked ? 'scale-[1.04]' : 'group-hover:scale-[1.02]'
                  )}
                  style={{ backgroundImage: `url(${opt.image})` }}
                />
                {opt.tag && (
                  <span className="absolute top-2.5 left-2.5 inline-flex h-[17px] items-center rounded-full bg-background px-2 text-[9px] leading-[11px] font-medium text-muted-foreground shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)]">
                    {opt.tag}
                  </span>
                )}
              </span>
              <span className="flex flex-col gap-2 p-3">
                <span className="text-sm leading-5 font-medium text-foreground">
                  {opt.title}
                  {opt.tag && <span className="sr-only">, {opt.tag}</span>}
                </span>
                <span className="text-xs leading-4 text-pretty text-muted-foreground">
                  {opt.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 7. event-selection
// ============================================================================

export interface EventOption1 {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface EventSelectionProps {
  options: EventOption1[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  label?: string;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const DEFAULT_EVENT_OPTIONS_1: EventOption1[] = [
  {
    id: 'purchase',
    title: 'Track Purchase',
    description: 'Track when a customer completes a purchase.',
    icon: <ShoppingCart {...ICON_PROPS} />,
  },
  {
    id: 'signup',
    title: 'Track Sign Up',
    description: 'Track when a user registers or creates an account.',
    icon: <LogIn {...ICON_PROPS} />,
  },
  {
    id: 'booking',
    title: 'Check User Booking',
    description: 'Track when a customer makes a reservation or booking.',
    icon: <CalendarDays {...ICON_PROPS} />,
  },
  {
    id: 'custom',
    title: 'Read Custom Event',
    description: 'Track a specific action defined by your business needs.',
    icon: <Settings2 {...ICON_PROPS} />,
  },
];

export function EventSelection({
  options,
  value,
  defaultValue = null,
  onValueChange,
  label = 'Event',
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: EventSelectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';

  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  const selectValue = (next: string | null, silent = false) => {
    if (value === undefined) setInternalValue(next);
    if (!silent) onValueChange?.(next);
  };

  const [playing, setPlaying] = useState(autoplay);

  useEffect(() => {
    if (!playing || !options.length) return;
    let idx = Math.max(
      0,
      options.findIndex((o) => o.id === defaultValue)
    );
    const timer = window.setInterval(() => {
      idx = (idx + 1) % options.length;
      selectValue(options[idx].id, true);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [playing, options.length]);

  const stopDemo = () => {
    if (playing) setPlaying(false);
  };

  useDemo(
    { demoRef, onDemoChange },
    playing,
    {
      play: () => setPlaying(true),
      pause: stopDemo,
      replay: () => {
        setInternalValue(defaultValue);
        setPlaying(true);
      },
      reset: () => {
        setPlaying(false);
        setInternalValue(defaultValue);
      },
    }
  );

  const focusIndex = Math.max(
    0,
    options.findIndex((o) => o.id === currentValue)
  );

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      data-style={style}
      onKeyDown={(e) => {
        const radios = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role=radio]') ?? [])];
        const cols = Math.max(1, radios.filter((el) => el.offsetTop === radios[0]?.offsetTop).length);
        const activeId = (document.activeElement as HTMLElement | null)?.dataset.id;
        const idx = options.findIndex((o) => o.id === activeId);
        if (idx < 0) return;
        const delta: Record<string, number> = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowDown: cols,
          ArrowUp: -cols,
        };
        const nextIdx =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? options.length - 1
              : delta[e.key] != null
                ? (idx + delta[e.key] + options.length) % options.length
                : -1;
        if (nextIdx < 0) return;
        e.preventDefault();
        stopDemo();
        selectValue(options[nextIdx].id);
        radios[nextIdx]?.focus();
      }}
      onPointerDown={stopDemo}
      className={cn(
        'rui-event-selection @container w-full max-w-[680px]',
        isModern &&
          'rounded-[calc(var(--radius)+6px*var(--radius-grow))] border-[0.5px] border-border bg-sidebar p-1 shadow-xs',
        className
      )}
    >
      <style>{`
        .rui-es-on-tile {
          background: linear-gradient(180deg, color-mix(in oklab, var(--foreground) 40%, var(--background)), color-mix(in oklab, var(--foreground) 75%, var(--background)));
          box-shadow: inset 0 -0.5px 0 0 color-mix(in oklab, var(--background) 60%, transparent), 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1);
        }
      `}</style>
      <div className={cn('grid grid-cols-1 @[540px]:grid-cols-2', isModern ? 'gap-1' : 'gap-3.5')}>
        {options.map((opt, idx) => {
          const checked = opt.id === currentValue;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={checked}
              data-id={opt.id}
              tabIndex={idx === focusIndex ? 0 : -1}
              onClick={() => {
                stopDemo();
                selectValue(opt.id);
              }}
              className={cn(
                'flex min-h-[120px] cursor-pointer flex-col items-start gap-5 rounded-[calc(var(--radius)+2px*var(--radius-grow))] p-4 text-left',
                'transition-[background-color,border-color,box-shadow] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
                'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
                checked
                  ? 'border border-muted-foreground bg-[color-mix(in_oklab,var(--muted)_40%,var(--background))] shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]'
                  : 'border-[0.5px] border-border bg-background shadow-xs hover:border-[color-mix(in_oklab,var(--foreground)_25%,var(--border))]'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-[calc(var(--radius)-4px*var(--radius-grow))] transition-colors duration-(--dur-base) [&_svg]:size-3',
                  checked
                    ? 'rui-es-on-tile border-[0.5px] border-[color-mix(in_oklab,var(--foreground)_80%,transparent)] text-background'
                    : 'border-[0.5px] border-border bg-background text-foreground shadow-xs'
                )}
              >
                {opt.icon}
              </span>
              <span className="flex flex-col gap-2 px-0.5">
                <span className="text-sm leading-5 font-medium text-foreground">{opt.title}</span>
                <span className="text-xs leading-4 text-pretty text-muted-foreground">
                  {opt.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 8. faq-accordion-1
// ============================================================================

export interface FaqItem1 {
  id: string;
  question: string;
  answer: string;
}

export interface FaqAccordion1Props {
  items: FaqItem1[];
  type?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const FAQ_RADIUS = 'rounded-[calc(var(--radius)+2px*var(--radius-grow))]';
const FAQ_OPEN_SHADOW = 'shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]';

const DEFAULT_FAQ1_ITEMS: FaqItem1[] = [
  {
    id: 'what',
    question: 'What is Refined UI?',
    answer:
      'A library of components, blocks, screens, app shells, animations and illustrations for AI-native B2B SaaS apps, built with React and Tailwind CSS. You copy each item into your app, so the code is yours to change.',
  },
  {
    id: 'buying',
    question: 'What am I actually buying?',
    answer:
      'Lifetime access to the source: a ZIP and an invite to the private GitHub repo, with every item, the foundation they share, and every update from now on. One payment, no subscription.',
  },
  {
    id: 'plan',
    question: 'Which plan do I need?',
    answer:
      'Plans differ only by seats: Founders covers 2 people, Startup 8 and Agency 20. Every plan includes every item and every update, so pick the one that fits your team.',
  },
  {
    id: 'clients',
    question: 'Can I use it for client projects?',
    answer:
      "Yes, in as many end products as you like, for yourself or for clients. You can't resell the source, build a competing kit with it, or use it to train models that generate UI.",
  },
  {
    id: 'updates',
    question: 'How do updates work?',
    answer:
      'Updates are free for life. New items and fixes arrive as releases in the private repo, and the Changelog lists what changed, so you choose when to bring them into your app.',
  },
];

export function FaqAccordion1({
  items,
  type = 'single',
  value,
  defaultValue = [],
  onChange,
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: FaqAccordion1Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [internalOpen, setInternalOpen] = useState<string[]>(defaultValue);
  const openIds = value ?? internalOpen;

  const setOpen = (next: string[]) => {
    setInternalOpen(next);
    onChange?.(next);
  };

  const demoRunningRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ items, setOpenState: setInternalOpen });
  useLayoutEffect(() => {
    helpersRef.current = { items, setOpenState: setInternalOpen };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1200);
        while (true) {
          for (const item of helpersRef.current.items) {
            helpersRef.current.setOpenState([item.id]);
            await wait(2600);
          }
          helpersRef.current.setOpenState([]);
          await wait(1200);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRunKey, items.length]);

  const replayDemo = () => {
    stopDemo();
    setInternalOpen(defaultValue);
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    {
      play: replayDemo,
      pause: stopDemo,
      replay: replayDemo,
      reset: () => {
        stopDemo();
        setInternalOpen(defaultValue);
      },
    }
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (!target.matches('[data-faq-trigger]')) return;
        const triggers = [
          ...(rootRef.current?.querySelectorAll<HTMLElement>('[data-faq-trigger]') ?? []),
        ];
        const idx = triggers.indexOf(target);
        let nextIdx = -1;
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % triggers.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + triggers.length) % triggers.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = triggers.length - 1;
        if (nextIdx < 0) return;
        e.preventDefault();
        triggers[nextIdx]?.focus();
      }}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn('rui-faq flex w-full max-w-[640px] flex-col gap-3', className)}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${uid}-${item.id}-t`;
        const panelId = `${uid}-${item.id}-p`;

        const heading = React.createElement(
          `h${headingLevel}`,
          { className: 'm-0 text-[13px] leading-5 font-[440]' },
          <button
            id={triggerId}
            type="button"
            data-faq-trigger={true}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => {
              stopDemo();
              if (type === 'multiple') {
                setOpen(isOpen ? openIds.filter((x) => x !== item.id) : [...openIds, item.id]);
              } else {
                setOpen(isOpen ? [] : [item.id]);
              }
            }}
            className={cn(
              'flex w-full cursor-pointer items-center justify-between gap-4 text-left text-foreground outline-none',
              isModern ? 'px-5 py-4' : 'py-5'
            )}
          >
            <span className="min-w-0 flex-1">{item.question}</span>
            <ChevronDown
              {...ICON_PROPS}
              aria-hidden="true"
              className={cn(
                'size-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        );

        const panel = (
          <div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            inert={!isOpen || undefined}
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            )}
          >
            <div className="min-h-0 overflow-hidden">
              {isModern ? (
                <div
                  className={cn(
                    'border-[0.5px] border-border bg-background px-5 py-4 shadow-xs',
                    FAQ_RADIUS
                  )}
                >
                  <div className="max-w-[540px] text-xs leading-6 text-muted-foreground">
                    {item.answer}
                  </div>
                </div>
              ) : (
                <div className="pr-0 pb-6 text-xs leading-6 text-muted-foreground @[480px]/faq:pr-24">
                  {item.answer}
                </div>
              )}
            </div>
          </div>
        );

        return (
          <div
            key={item.id}
            data-open={isOpen || undefined}
            data-focus-ring={true}
            className={cn(
              '@container/faq border-[0.5px] border-border transition-[background-color,box-shadow] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
              'has-[[data-faq-trigger]:focus-visible]:outline-2 has-[[data-faq-trigger]:focus-visible]:outline-offset-2 has-[[data-faq-trigger]:focus-visible]:outline-[var(--focus)]',
              isModern
                ? cn('rounded-2xl bg-sidebar p-1', isOpen ? FAQ_OPEN_SHADOW : 'shadow-xs')
                : cn('px-6', FAQ_RADIUS, isOpen ? cn('bg-sidebar', FAQ_OPEN_SHADOW) : 'bg-background shadow-xs')
            )}
          >
            {heading}
            {panel}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================================
// 9. faq-accordion-2
// ============================================================================

export interface FaqCategory2 {
  id: string;
  label: string;
}

export interface FaqItem2 {
  id: string;
  category: string;
  question: string;
  answer: string;
  explanation?: string;
}

export interface FaqAccordion2Props {
  items: FaqItem2[];
  categories: FaqCategory2[];
  defaultCategory?: string;
  onCategoryChange?: (category: string) => void;
  defaultOpen?: string;
  onOpenChange?: (id: string | null) => void;
  explain?: (item: FaqItem2) => Promise<string>;
  answerLabel?: string;
  linkBase?: string;
  anchors?: boolean;
  contactHref?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const FAQ2_FOCUS = 'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';
const FAQ2_TOOL_BTN = cn(
  'grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-md border-[0.5px] border-border bg-background text-foreground no-underline shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
  FAQ2_FOCUS
);

const DEFAULT_FAQ2_CATEGORIES: FaqCategory2[] = [
  { id: 'general', label: 'General' },
  { id: 'docs', label: 'Docs' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'system', label: 'System' },
];

const DEFAULT_FAQ2_ITEMS: FaqItem2[] = [
  {
    id: 'what',
    category: 'general',
    question: 'What is Refined UI?',
    answer:
      'A library of components, blocks, screens, app shells, animations and illustrations for AI-native B2B SaaS apps, built with React and Tailwind CSS. You copy each item into your app, so the code is yours to change.',
    explanation:
      'Think of it as a head start on the parts every AI product needs (prompt boxes, agent cards, tables that explain themselves), already designed and accessible. You own the code, so nothing breaks when we ship an update.',
  },
  {
    id: 'buying',
    category: 'general',
    question: 'What am I actually buying?',
    answer:
      'Lifetime access to the source: a ZIP and an invite to the private GitHub repo, with every item, the foundation they share, and every update from now on. One payment, no subscription.',
    explanation:
      "You're buying the source code, not a hosted service. Download the ZIP or clone the private repo, copy what you need into your app, and keep pulling updates for as long as Refined UI exists.",
  },
  {
    id: 'clients',
    category: 'general',
    question: 'Can I use it for client projects?',
    answer:
      "Yes, in as many end products as you like, for yourself or for clients. You can't resell the source, build a competing kit with it, or use it to train models that generate UI.",
    explanation:
      "Client work is fine: build their apps with it and hand over the finished product. What you can't do is give them (or anyone) the library itself to build with.",
  },
  {
    id: 'install',
    category: 'docs',
    question: 'How do I add an item to my app?',
    answer:
      'Set up the foundation once (tokens, cn and motion), then copy the item\'s folder from your repo into src/refined and import it. Every item follows the Style, Density and Radius you set on <html>.',
    explanation:
      "It's two steps: the foundation gives every item the same colours, corners and motion; then each item is a folder you copy in. No package to install, so nothing to keep in sync.",
  },
  {
    id: 'ai-tools',
    category: 'docs',
    question: 'Can Claude or Cursor build with it?',
    answer:
      'Yes. Your repo ships AGENTS.md and llms.txt, so coding agents know where each item lives, what its props are and how the axes work. Point your agent at the repo and ask.',
  },
  {
    id: 'plan',
    category: 'pricing',
    question: 'Which plan do I need?',
    answer:
      'Plans differ only by seats: Founders covers 2 people, Startup 8 and Agency 20. Every plan includes every item and every update, so pick the one that fits your team.',
    explanation:
      "Count the people who'll open the code. Two founders: Founders. A product team: Startup. An agency with several client teams: Agency. Everything else is the same.",
  },
  {
    id: 'refunds',
    category: 'pricing',
    question: 'Can I get a refund?',
    answer:
      'Because you get the full source the moment you buy, sales are final, except where the law requires otherwise. Every item has a live demo and docs, so try them first.',
  },
  {
    id: 'stack',
    category: 'system',
    question: 'What does it need to run?',
    answer:
      'React 19, Tailwind CSS v4 and Lucide icons. Items are plain React with no animation or UI library underneath, so they work in Next.js, Vite or anything else that renders React.',
    explanation:
      "If your app already uses React 19 and Tailwind v4, you're ready. There's no runtime dependency beyond Lucide, so items add very little to your bundle.",
  },
  {
    id: 'a11y',
    category: 'system',
    question: 'Is it accessible?',
    answer:
      'Every item is checked in light and dark, both styles and every setting: contrast, keyboard use, focus, screen-reader announcements, reduced motion and narrow screens down to 320px.',
  },
];

export function FaqAccordion2({
  items,
  categories,
  defaultCategory,
  onCategoryChange,
  defaultOpen,
  onOpenChange,
  explain,
  answerLabel = 'AI explanation',
  linkBase,
  anchors = false,
  contactHref,
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: FaqAccordion2Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const tip = useTooltip(rootRef);
  const uid = useId();

  const [liveMsg, setLiveMsg] = useState('');
  const [simBtn, setSimBtn] = useState<string | null>(null);
  const demoRunningRef = useRef(false);
  const announce = (msg: string) => {
    if (!demoRunningRef.current) setLiveMsg(msg);
  };

  const initialCat = defaultCategory ?? categories[0]?.id ?? '';
  const [activeCat, setActiveCat] = useState(initialCat);
  const visibleItems = items.filter((item) => item.category === activeCat);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeCatIndex = Math.max(
    categories.findIndex((c) => c.id === activeCat),
    0
  );
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = tabRefs.current[activeCatIndex];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeCatIndex, categories.length]);

  const [openId, setOpenIdState] = useState<string | null>(defaultOpen ?? null);
  const [aiId, setAiId] = useState<string | null>(null);
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'answering' | 'done'>('idle');
  const [aiText, setAiText] = useState('');
  const [aiWordCount, setAiWordCount] = useState(0);
  const aiReqRef = useRef(0);

  const aiWords = aiText.split(/(\s+)/).filter(Boolean);
  const canExplain = (item: FaqItem2) => Boolean(explain || item.explanation);

  function closeAI() {
    aiReqRef.current++;
    setAiId(null);
    setAiState('idle');
  }

  const setOpen = (next: string | null) => {
    setOpenIdState(next);
    onOpenChange?.(next);
    closeAI();
  };

  const chooseCategory = (catId: string) => {
    if (catId !== activeCat) {
      setActiveCat(catId);
      onCategoryChange?.(catId);
      setOpen(null);
    }
  };

  const askAI = async (item: FaqItem2) => {
    const reqId = ++aiReqRef.current;
    setAiId(item.id);
    setAiState('thinking');
    setAiText('');
    setAiWordCount(0);
    let result = '';
    try {
      result = explain
        ? await explain(item)
        : await new Promise<string>((resolve) => setTimeout(() => resolve(item.explanation ?? ''), 1300));
    } catch {
      result = 'Something went wrong. Please try again.';
    }
    if (reqId === aiReqRef.current) {
      setAiText(result);
      if (prefersReducedMotion()) {
        setAiWordCount(Infinity);
        setAiState('done');
      } else {
        setAiState('answering');
      }
      announce(result);
    }
  };

  useEffect(() => {
    if (aiState !== 'answering') return;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 2;
      setAiWordCount(count);
      if (count >= aiWords.length) {
        window.clearInterval(timer);
        setAiState('done');
      }
    }, 38);
    return () => window.clearInterval(timer);
  }, [aiState, aiWords.length]);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number>(0);

  const copyLink = async () => {
    const base = linkBase ?? window.location.href.split('#')[0];
    const url = openId ? `${base}#${openId}` : base;
    try {
      await navigator.clipboard?.writeText(url);
    } catch {
      // ignore
    }
    setCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    announce(openId ? 'Link to this question copied.' : 'Link copied.');
  };

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);
  useEffect(() => {
    tip.refresh();
  }, [copied, openId, aiId, tip.refresh]);

  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ items, categories, setOpen, askAI, chooseCategory });
  useLayoutEffect(() => {
    helpersRef.current = { items, categories, setOpen, askAI, chooseCategory };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );
    const simClick = async (key: string, fn: () => void) => {
      setSimBtn(key);
      await wait(420);
      fn();
      setSimBtn(null);
    };

    (async () => {
      try {
        await wait(1200);
        while (true) {
          const cur = () => helpersRef.current;
          const firstCat = cur().categories[0];
          const firstCatItems = cur().items.filter((x) => x.category === firstCat?.id);
          const targetItem = firstCatItems.find((x) => x.explanation) ?? firstCatItems[0];
          if (targetItem) {
            cur().setOpen(targetItem.id);
            await wait(1600);
            await simClick(`ask:${targetItem.id}`, () => void cur().askAI(targetItem));
            await wait(7000);
          }
          const nextCat = cur().categories[2] ?? cur().categories[1];
          if (nextCat) {
            await simClick(`tab:${nextCat.id}`, () => cur().chooseCategory(nextCat.id));
            await wait(900);
            const firstOfNext = cur().items.find((x) => x.category === nextCat.id);
            if (firstOfNext) {
              cur().setOpen(firstOfNext.id);
              await wait(2600);
            }
          }
          if (firstCat) {
            await simClick(`tab:${firstCat.id}`, () => cur().chooseCategory(firstCat.id));
            await wait(1600);
          }
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimBtn(null);
    };
  }, [autoplay, demoRunKey, items.length]);

  const resetDemo = () => {
    stopDemo();
    setActiveCat(initialCat);
    setOpenIdState(defaultOpen ?? null);
    closeAI();
  };

  const replayDemo = () => {
    resetDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: resetDemo }
  );

  const isThinking = aiState === 'thinking';

  return (
    <div
      ref={rootRef}
      data-style={style}
      onPointerDown={stopDemo}
      {...tip.handlers}
      onFocus={(e) => {
        stopDemo();
        tip.handlers.onFocus(e);
      }}
      className={cn('rui-faq-2 relative flex w-full max-w-[640px] flex-col gap-4 text-left', className)}
    >
      <style>{`
        @keyframes rui-faq2-sweep { from { background-position: 100% 50%; } to { background-position: 0% 50%; } }
        .rui-faq2-shimmer { animation: rui-faq2-sweep 1.6s linear infinite; }
        .rui-faq2-skeleton { background: linear-gradient(90deg, var(--muted) 0%, color-mix(in oklab, var(--ai) 14%, var(--muted)) 50%, var(--muted) 100%) 0 0 / 300% 100%; animation: rui-faq2-sweep 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rui-faq2-shimmer, .rui-faq2-skeleton { animation: none; } }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Topics"
          onKeyDown={(e) => {
            stopDemo();
            const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            let nextIdx = -1;
            if (delta) nextIdx = (activeCatIndex + delta + categories.length) % categories.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = categories.length - 1;
            if (nextIdx < 0) return;
            e.preventDefault();
            chooseCategory(categories[nextIdx].id);
            tabRefs.current[nextIdx]?.focus();
          }}
          className="relative inline-flex max-w-full rounded-[calc(var(--radius)+2px*var(--radius-grow))] bg-muted p-[3px]"
        >
          {indicator && (
            <span
              aria-hidden="true"
              className="absolute top-[3px] bottom-[3px] rounded-[max(0px,calc(var(--radius)-1px*var(--radius-grow)))] bg-background shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)] transition-[left,width] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none"
              style={{ left: indicator.left, width: indicator.width }}
            />
          )}
          {categories.map((cat, idx) => {
            const selected = idx === activeCatIndex;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`${uid}-tab-${cat.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                data-sim={simBtn === `tab:${cat.id}` || undefined}
                onClick={() => {
                  stopDemo();
                  chooseCategory(cat.id);
                }}
                className={cn(
                  'relative z-10 h-6 cursor-pointer rounded-[max(0px,calc(var(--radius)-1px*var(--radius-grow)))] px-2 text-xs leading-4 transition-colors duration-(--dur-fast)',
                  selected
                    ? 'text-foreground'
                    : 'text-[color-mix(in_oklab,var(--foreground)_68%,var(--muted))] hover:text-foreground data-sim:text-foreground',
                  !indicator && selected && 'bg-background shadow-xs',
                  FAQ2_FOCUS
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={
              copied ? 'Link copied' : openId ? 'Copy a link to this question' : 'Copy a link to the FAQ'
            }
            data-tip={copied ? 'Copied' : 'Copy link'}
            onClick={() => {
              stopDemo();
              void copyLink();
            }}
            className={FAQ2_TOOL_BTN}
          >
            {copied ? <Check {...ICON_PROPS} /> : <Link2 {...ICON_PROPS} />}
          </button>
          {contactHref && (
            <a href={contactHref} aria-label="Email us" data-tip="Email us" className={FAQ2_TOOL_BTN}>
              <Mail {...ICON_PROPS} />
            </a>
          )}
        </div>
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${activeCat}`}
        onKeyDown={(e) => {
          const target = e.target as HTMLElement;
          if (!target.matches('[data-faq-trigger]')) return;
          const triggers = [
            ...(rootRef.current?.querySelectorAll<HTMLElement>('[data-faq-trigger]') ?? []),
          ];
          const idx = triggers.indexOf(target);
          let nextIdx = -1;
          if (e.key === 'ArrowDown') nextIdx = (idx + 1) % triggers.length;
          else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + triggers.length) % triggers.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = triggers.length - 1;
          if (nextIdx < 0) return;
          e.preventDefault();
          triggers[nextIdx]?.focus();
        }}
        className="flex flex-col gap-3"
      >
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          const triggerId = `${uid}-${item.id}-t`;
          const panelId = `${uid}-${item.id}-p`;
          const aiOpen = aiId === item.id;

          const heading = React.createElement(
            `h${headingLevel}`,
            { className: 'm-0 text-[13px] leading-5 font-[440]' },
            <button
              id={triggerId}
              type="button"
              data-faq-trigger={true}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => {
                stopDemo();
                setOpen(isOpen ? null : item.id);
              }}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-4 text-left text-foreground outline-none',
                isModern ? 'px-5 py-4' : 'px-6 py-5'
              )}
            >
              <span className="min-w-0 flex-1">{item.question}</span>
              <ChevronDown
                {...ICON_PROPS}
                aria-hidden="true"
                className={cn(
                  'size-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
                  isOpen && 'rotate-180'
                )}
              />
            </button>
          );

          const answerBody = (
            <div
              className={cn(
                'flex flex-col items-start gap-4',
                isModern ? cn('border-[0.5px] border-border bg-background px-5 py-4 shadow-xs', FAQ_RADIUS) : 'px-6 pb-5'
              )}
            >
              <div className="max-w-[540px] text-xs leading-6 text-muted-foreground">
                {item.answer}
              </div>
              {canExplain(item) && (
                <button
                  type="button"
                  aria-expanded={aiOpen}
                  aria-controls={`${uid}-${item.id}-ai`}
                  data-sim={simBtn === `ask:${item.id}` || undefined}
                  onClick={() => {
                    stopDemo();
                    if (aiOpen) closeAI();
                    else void askAI(item);
                  }}
                  className={cn(
                    'flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-md border-[0.5px] border-border bg-background pr-2.5 pl-2 text-sm leading-5 text-muted-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground data-sim:bg-muted [&_svg]:size-3.5',
                    FAQ2_FOCUS
                  )}
                >
                  <Bot {...ICON_PROPS} aria-hidden="true" />
                  Ask AI
                </button>
              )}
            </div>
          );

          return (
            <div
              key={item.id}
              id={anchors ? item.id : undefined}
              data-open={isOpen || undefined}
              data-focus-ring={true}
              className={cn(
                'overflow-hidden border-[0.5px] border-border transition-[box-shadow] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
                'has-[[data-faq-trigger]:focus-visible]:outline-2 has-[[data-faq-trigger]:focus-visible]:outline-offset-2 has-[[data-faq-trigger]:focus-visible]:outline-[var(--focus)]',
                isModern
                  ? cn('rounded-2xl bg-sidebar p-1', isOpen ? FAQ_OPEN_SHADOW : 'shadow-xs')
                  : cn('bg-background', FAQ_RADIUS, isOpen ? FAQ_OPEN_SHADOW : 'shadow-xs')
              )}
            >
              {heading}
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                inert={!isOpen || undefined}
                className={cn(
                  'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  {answerBody}
                  {canExplain(item) && (
                    <div
                      id={`${uid}-${item.id}-ai`}
                      inert={!aiOpen || undefined}
                      className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-(--dur-slow) ease-(--ease-layout) motion-reduce:transition-none',
                        aiOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      )}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <section
                          aria-labelledby={`${uid}-${item.id}-ail`}
                          aria-busy={aiOpen && (isThinking || aiState === 'answering')}
                          className={cn(
                            isModern
                              ? cn('mt-1 border-[0.5px] border-border bg-background shadow-xs', FAQ_RADIUS)
                              : 'border-t-[0.5px] border-border bg-background'
                          )}
                        >
                          <div
                            className={cn(
                              'flex h-10 items-center gap-2 border-b-[0.5px] border-border pr-2',
                              isModern ? 'pl-4' : 'pl-5'
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'size-4 shrink-0 bg-center bg-no-repeat',
                                aiOpen && isThinking && 'animate-pulse motion-reduce:animate-none'
                              )}
                              style={{
                                backgroundImage: AI_SPARKLE_URI,
                                backgroundSize: '14px 14px',
                              }}
                            />
                            <h4
                              id={`${uid}-${item.id}-ail`}
                              className={cn(
                                'm-0 min-w-0 flex-1 truncate bg-clip-text text-xs leading-4 font-[440] tracking-wide text-transparent uppercase',
                                aiOpen && isThinking && 'rui-faq2-shimmer'
                              )}
                              style={{
                                backgroundImage: AI_TEXT_GRADIENT_URI,
                                backgroundSize: aiOpen && isThinking ? '300% 100%' : 'cover',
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
                                stopDemo();
                                closeAI();
                              }}
                              className={cn(
                                'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-(--dur-fast) hover:bg-muted [&_svg]:size-3.5',
                                FAQ2_FOCUS
                              )}
                            >
                              <X {...ICON_PROPS} />
                            </button>
                          </div>

                          <div className={cn('py-4', isModern ? 'px-4' : 'px-6')}>
                            {aiOpen && isThinking ? (
                              <div aria-hidden="true" className="flex flex-col gap-3 py-1.5">
                                {[96, 100, 58].map((w, idx) => (
                                  <span
                                    key={idx}
                                    className="rui-faq2-skeleton block h-3 rounded-full"
                                    style={{ width: `${w}%`, animationDelay: `${120 * idx}ms` }}
                                  />
                                ))}
                              </div>
                            ) : (
                              <p className="m-0 min-h-6 text-xs leading-6 text-pretty text-foreground">
                                {aiOpen &&
                                  aiWords.slice(0, aiWordCount).map((word, idx) =>
                                    /^\s+$/.test(word) ? (
                                      word
                                    ) : (
                                      <span
                                        key={idx}
                                        className="inline-block transition-[opacity,filter,translate] duration-300 ease-(--ease-out) starting:translate-y-0.5 starting:opacity-0 starting:blur-[3px] motion-reduce:transition-none"
                                      >
                                        {word}
                                      </span>
                                    )
                                  )}
                              </p>
                            )}
                          </div>
                        </section>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
      {tip.node}
    </div>
  );
}

// ============================================================================
// 10. faq-accordion-3
// ============================================================================

export interface FaqItem3 {
  id: string;
  icon?: React.ReactNode;
  question: string;
  answer: string;
}

export interface FaqAccordion3Props {
  items: FaqItem3[];
  type?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  variant?: StyleVariant;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

const DEFAULT_FAQ3_ITEMS: FaqItem3[] = [
  {
    id: 'what',
    icon: <Maximize {...ICON_PROPS} />,
    question: 'What is Refined UI?',
    answer:
      'A library of components, blocks, screens, app shells, animations and illustrations for AI-native B2B SaaS apps, built with React and Tailwind CSS. You copy each item into your app, so the code is yours to change.',
  },
  {
    id: 'buying',
    icon: <BadgeDollarSign {...ICON_PROPS} />,
    question: 'What am I actually buying?',
    answer:
      'Lifetime access to the source: a ZIP and an invite to the private GitHub repo, with every item, the foundation they share, and every update from now on. One payment, no subscription.',
  },
  {
    id: 'license',
    icon: <CreativeCommons {...ICON_PROPS} />,
    question: 'Do I need a personal or a team license?',
    answer:
      'Plans differ only by seats: Founders covers 2 people, Startup 8 and Agency 20. Every plan includes every item and every update, so pick the one that fits your team.',
  },
  {
    id: 'clients',
    icon: <MailOpen {...ICON_PROPS} />,
    question: 'Can I use it for client projects?',
    answer:
      "Yes, in as many end products as you like, for yourself or for clients. You can't resell the source, build a competing kit with it, or use it to train models that generate UI.",
  },
  {
    id: 'updates',
    icon: <RefreshCw {...ICON_PROPS} />,
    question: 'How do updates work?',
    answer:
      'Updates are free for life. New items and fixes arrive as releases in the private repo, and the Changelog lists what changed, so you choose when to bring them into your app.',
  },
];

export function FaqAccordion3({
  items,
  type = 'single',
  value,
  defaultValue = [],
  onChange,
  headingLevel = 3,
  variant,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: FaqAccordion3Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const [internalOpen, setInternalOpen] = useState<string[]>(defaultValue);
  const openIds = value ?? internalOpen;

  const setOpen = (next: string[]) => {
    setInternalOpen(next);
    onChange?.(next);
  };

  const demoRunningRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const helpersRef = useRef({ items, setOpenState: setInternalOpen });
  useLayoutEffect(() => {
    helpersRef.current = { items, setOpenState: setInternalOpen };
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1200);
        while (true) {
          for (const item of helpersRef.current.items) {
            helpersRef.current.setOpenState([item.id]);
            await wait(2600);
          }
          helpersRef.current.setOpenState([]);
          await wait(1200);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRunKey, items.length]);

  const replayDemo = () => {
    stopDemo();
    setInternalOpen(defaultValue);
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    {
      play: replayDemo,
      pause: stopDemo,
      replay: replayDemo,
      reset: () => {
        stopDemo();
        setInternalOpen(defaultValue);
      },
    }
  );

  return (
    <div
      ref={rootRef}
      data-style={style}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (!target.matches('[data-faq-trigger]')) return;
        const triggers = [
          ...(rootRef.current?.querySelectorAll<HTMLElement>('[data-faq-trigger]') ?? []),
        ];
        const idx = triggers.indexOf(target);
        let nextIdx = -1;
        if (e.key === 'ArrowDown') nextIdx = (idx + 1) % triggers.length;
        else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + triggers.length) % triggers.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = triggers.length - 1;
        if (nextIdx < 0) return;
        e.preventDefault();
        triggers[nextIdx]?.focus();
      }}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn('rui-faq3 flex w-full max-w-[640px] flex-col gap-1', className)}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${uid}-${item.id}-t`;
        const panelId = `${uid}-${item.id}-p`;

        const heading = React.createElement(
          `h${headingLevel}`,
          { className: 'm-0 text-[13px] leading-5 font-[440]' },
          <button
            id={triggerId}
            type="button"
            data-faq-trigger={true}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => {
              stopDemo();
              if (type === 'multiple') {
                setOpen(isOpen ? openIds.filter((x) => x !== item.id) : [...openIds, item.id]);
              } else {
                setOpen(isOpen ? [] : [item.id]);
              }
            }}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 py-3.5 text-left text-foreground outline-none [&>svg]:size-4 [&>svg]:shrink-0',
              isModern ? 'px-3' : 'px-4'
            )}
          >
            {item.icon && (
              <span
                aria-hidden="true"
                className="grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-4"
              >
                {item.icon}
              </span>
            )}
            <span className="min-w-0 flex-1">{item.question}</span>
            <ChevronDown
              {...ICON_PROPS}
              aria-hidden="true"
              className={cn(
                'text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        );

        const panel = (
          <div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            inert={!isOpen || undefined}
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-(--dur-base) ease-(--ease-layout) motion-reduce:transition-none',
              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            )}
          >
            <div className="min-h-0 overflow-hidden">
              {isModern ? (
                <div
                  className={cn(
                    'border-[0.5px] border-border bg-background px-3 py-3.5 shadow-xs',
                    FAQ_RADIUS
                  )}
                >
                  <div
                    className={cn(
                      'text-xs leading-6 text-muted-foreground @[480px]/faq3:pr-24',
                      Boolean(item.icon) && 'pl-7'
                    )}
                  >
                    {item.answer}
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    'px-4 pb-3.5 text-xs leading-6 text-muted-foreground @[480px]/faq3:pr-24',
                    Boolean(item.icon) && 'pl-11'
                  )}
                >
                  {item.answer}
                </div>
              )}
            </div>
          </div>
        );

        return (
          <div
            key={item.id}
            data-open={isOpen || undefined}
            data-focus-ring={true}
            className={cn(
              '@container/faq3 border-[0.5px] transition-[background-color,border-color,box-shadow,margin] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none',
              'has-[[data-faq-trigger]:focus-visible]:outline-2 has-[[data-faq-trigger]:focus-visible]:outline-offset-2 has-[[data-faq-trigger]:focus-visible]:outline-[var(--focus)]',
              FAQ_RADIUS,
              isOpen && 'mb-2',
              isModern
                ? isOpen
                  ? 'border-border bg-sidebar p-1 shadow-xs [&_[data-faq-trigger]]:py-2.5'
                  : 'border-transparent p-1 [&_[data-faq-trigger]]:py-2.5 hover:bg-sidebar-accent/60'
                : isOpen
                  ? 'border-border bg-background shadow-xs'
                  : 'border-transparent hover:bg-sidebar-accent/60'
            )}
          >
            {heading}
            {panel}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================================
// 11. gallery-card-1
// ============================================================================

export interface GalleryCardItem {
  id: string;
  title: string;
  label?: string;
  icon?: React.ReactNode;
  description?: string;
  image: string;
  imageAlt?: string;
  href: string;
  external?: boolean;
}

export interface GalleryGridProps {
  items: GalleryCardItem[];
  label?: string;
  variant?: StyleVariant;
  lines?: number;
  onSelect?: (item: GalleryCardItem) => void;
  autoplay?: boolean;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

function GalleryCard1Arrow() {
  return (
    <ArrowUpRight
      {...ICON_PROPS}
      aria-hidden="true"
      className="size-3.5 shrink-0 translate-x-[calc(1px*var(--gc-on,0))] -translate-y-[calc(1px*var(--gc-on,0))] text-muted-foreground transition-transform duration-(--dur-fast) group-hover/gc:[--gc-on:1] group-has-[a:focus-visible]/gc:[--gc-on:1] group-data-sim/gc:[--gc-on:1] motion-reduce:transition-none"
    />
  );
}

export function GalleryCard1({
  item,
  variant,
  lines = 2,
  onSelect,
  simHover,
  className,
}: {
  item: GalleryCardItem;
  variant?: StyleVariant;
  lines?: number;
  onSelect?: (item: GalleryCardItem) => void;
  simHover?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const headerRow = (item.label || item.icon) && (
    <span className="flex items-center gap-2 text-xs leading-4 font-[440] text-muted-foreground">
      {item.icon && (
        <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5">
          {item.icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <GalleryCard1Arrow />
    </span>
  );

  const media = (
    <span
      className={cn(
        'relative block h-50 shrink-0 overflow-hidden rounded-md border-[0.5px] border-background',
        'group-hover/gc:[--gc-on:1] group-has-[a:focus-visible]/gc:[--gc-on:1] group-data-sim/gc:[--gc-on:1]'
      )}
    >
      <img
        src={item.image}
        alt={item.imageAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full scale-[calc(1+0.03*var(--gc-on,0))] object-cover transition-transform duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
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
          className="overflow-hidden text-xs leading-5 text-muted-foreground"
          style={{
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: lines,
          }}
          data-gc-desc={true}
        >
          {item.description}
        </span>
      )}
    </span>
  );

  return (
    <div
      ref={rootRef}
      data-focus-ring={true}
      data-style={style}
      data-sim={simHover || undefined}
      className={cn(
        'rui-gallery-card group/gc relative flex w-full flex-col text-left no-underline transition-shadow duration-(--dur-base) ease-(--ease-out)',
        'shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-sim:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('gap-5 border-[0.5px] border-border bg-background p-3.5', FAQ_RADIUS),
        'has-[a:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
        className
      )}
    >
      {isModern ? (
        <>
          {headerRow && <span className="block px-3.5 pt-2.5 pb-2">{headerRow}</span>}
          <span
            className={cn(
              'flex flex-col gap-4 border-[0.5px] border-border bg-background p-2.5 pb-4 shadow-xs',
              FAQ_RADIUS
            )}
          >
            {media}
            <span className="px-1">{body}</span>
          </span>
        </>
      ) : (
        <>
          {media}
          <span className="flex flex-col gap-3 p-1">
            {headerRow}
            {body}
          </span>
        </>
      )}
    </div>
  );
}

export function GalleryGrid1({
  items,
  label,
  variant,
  lines,
  onSelect,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: GalleryGridProps) {
  const rootRef = useRef<HTMLUListElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const [simIndex, setSimIndex] = useState(-1);
  const demoRunningRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const lenRef = useRef(items.length);
  useLayoutEffect(() => {
    lenRef.current = items.length;
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1000);
        while (true) {
          for (let i = 0; i < lenRef.current; i++) {
            setSimIndex(i);
            await wait(1400);
          }
          setSimIndex(-1);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    };
  }, [autoplay, demoRunKey, items.length]);

  const replayDemo = () => {
    stopDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: stopDemo }
  );

  return (
    <ul
      ref={rootRef}
      aria-label={label}
      data-style={style}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn(
        'rui-gallery m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4 p-0',
        className
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id} className="flex">
          <GalleryCard1
            item={item}
            variant={style}
            lines={lines}
            onSelect={onSelect}
            simHover={simIndex === idx}
          />
        </li>
      ))}
    </ul>
  );
}

const DEFAULT_GALLERY1_ITEMS: GalleryCardItem[] = [
  {
    id: 'suggestion-cards',
    title: 'AI Suggestion Cards',
    label: 'Components',
    icon: <Component {...ICON_PROPS} />,
    description:
      'Claude, GPT, and Gemini, along with the necessary context and tools, are all essential components that enable us to effectively execute the task at hand.',
    image:
      'data:image/webp;base64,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',
    href: '#suggestion-cards',
  },
  {
    id: 'quick-overview',
    title: 'Quick Overview 1',
    label: 'Blocks',
    icon: <Blocks {...ICON_PROPS} />,
    description:
      'Revenue, customers and churn at a glance, with a period switch and a chart that eases between ranges.',
    image:
      'data:image/webp;base64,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',
    href: '#quick-overview',
  },
  {
    id: 'login-page',
    title: 'Login Page 1',
    label: 'Screens',
    icon: <PanelsTopLeft {...ICON_PROPS} />,
    description: 'Sign in with email or a provider, beside a showcase of live product slides.',
    image:
      'data:image/webp;base64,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',
    href: '#login-page',
  },
  {
    id: 'client-globe',
    title: 'CRM Client Globe',
    label: 'Animations',
    icon: <Clapperboard {...ICON_PROPS} />,
    description:
      "A turning globe of dots with your customers' cities, and cards that fade in as each comes into view.",
    image:
      'data:image/webp;base64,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',
    href: '#client-globe',
  },
];

// ============================================================================
// 12. gallery-card-2
// ============================================================================

function GalleryCard2Arrow() {
  return (
    <ArrowUpRight
      {...ICON_PROPS}
      aria-hidden="true"
      className="size-3.5 shrink-0 translate-x-[calc(1px*var(--gc-on,0))] -translate-y-[calc(1px*var(--gc-on,0))] text-muted-foreground transition-transform duration-(--dur-fast) group-hover/gc2:[--gc-on:1] group-has-[a:focus-visible]/gc2:[--gc-on:1] group-data-sim/gc2:[--gc-on:1] motion-reduce:transition-none"
    />
  );
}

export function GalleryCard2({
  item,
  variant,
  lines = 2,
  onSelect,
  simHover,
  className,
}: {
  item: GalleryCardItem;
  variant?: StyleVariant;
  lines?: number;
  onSelect?: (item: GalleryCardItem) => void;
  simHover?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const headerRow = (item.label || item.icon) && (
    <span className="flex items-center gap-2 text-xs leading-4 font-[440] text-muted-foreground">
      {item.icon && (
        <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5">
          {item.icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <GalleryCard2Arrow />
    </span>
  );

  const media = (
    <span
      className={cn(
        'relative block h-40 w-full shrink-0 overflow-hidden rounded-md border-[0.5px] border-background @[420px]/gc2:h-auto @[420px]/gc2:min-h-26 @[420px]/gc2:w-40 @[420px]/gc2:self-stretch',
        'group-hover/gc2:[--gc-on:1] group-has-[a:focus-visible]/gc2:[--gc-on:1] group-data-sim/gc2:[--gc-on:1]'
      )}
    >
      <img
        src={item.image}
        alt={item.imageAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full scale-[calc(1+0.04*var(--gc-on,0))] object-cover transition-transform duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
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
          data-gc-desc={true}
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
      data-focus-ring={true}
      data-style={style}
      data-sim={simHover || undefined}
      className={cn(
        'rui-gallery-card-2 group/gc2 relative @container/gc2 flex w-full flex-col text-left no-underline transition-shadow duration-(--dur-base) ease-(--ease-out)',
        'shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)]',
        'hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-sim:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('border-[0.5px] border-border bg-background p-3.5', FAQ_RADIUS),
        'has-[a:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
        className
      )}
    >
      {isModern ? (
        <>
          {headerRow && <span className="block px-3.5 pt-2.5 pb-2">{headerRow}</span>}
          <span
            className={cn(
              'flex flex-col gap-4 border-[0.5px] border-border bg-background p-2.5 shadow-xs @[420px]/gc2:flex-row @[420px]/gc2:gap-5',
              FAQ_RADIUS
            )}
          >
            {media}
            <span className="min-w-0 flex-1 self-center p-1">{body}</span>
          </span>
        </>
      ) : (
        <span className="flex flex-col gap-5 @[420px]/gc2:flex-row @[420px]/gc2:gap-6">
          {media}
          <span className="flex min-w-0 flex-1 flex-col gap-3 p-1">
            {headerRow}
            {body}
          </span>
        </span>
      )}
    </div>
  );
}

export function GalleryGrid2({
  items,
  label,
  variant,
  lines,
  onSelect,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: GalleryGridProps) {
  const rootRef = useRef<HTMLUListElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const [simIndex, setSimIndex] = useState(-1);
  const demoRunningRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const lenRef = useRef(items.length);
  useLayoutEffect(() => {
    lenRef.current = items.length;
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1000);
        while (true) {
          for (let i = 0; i < lenRef.current; i++) {
            setSimIndex(i);
            await wait(1400);
          }
          setSimIndex(-1);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    };
  }, [autoplay, demoRunKey, items.length]);

  const replayDemo = () => {
    stopDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: stopDemo }
  );

  return (
    <ul
      ref={rootRef}
      aria-label={label}
      data-style={style}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn(
        'rui-gallery-2 m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,440px),1fr))] gap-4 p-0',
        className
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id} className="flex">
          <GalleryCard2
            item={item}
            variant={style}
            lines={lines}
            onSelect={onSelect}
            simHover={simIndex === idx}
          />
        </li>
      ))}
    </ul>
  );
}

const DEFAULT_GALLERY2_ITEMS: GalleryCardItem[] = [
  {
    id: 'suggestion-cards',
    title: 'AI Suggestion Cards',
    label: 'Components',
    icon: <Component {...ICON_PROPS} />,
    description:
      'Claude, GPT, and Gemini, along with the necessary context and tools, are all essential components that enable us to effectively execute the task at hand.',
    image:
      'data:image/webp;base64,UklGRkAEAABXRUJQVlA4IDQEAAAQIwCdASpAAdwAPpFIm0ylpCIiICnosBIJZ27hCIgW4Ae3av0UTcnPhlHhup79avWlKR/XUH2AJVVTy8/civC2hjN23OrYlRN6zdr4JaVCQwnbAa/EK5v/mLuYH/wgfTxXl7vgZMn+uKaA6HM/RMF6WGzWIuSTi9//1DTPQnBHOFU5sEA2ONNeRnc8wT8lsWDt4ZOFd+gp4HkoMhyA/fHGfXHk3NxtMB8NpBTrn62QC8Oy/oanrAez///nGs5NjNV/2fH/dpEDWgktsNl6frBv/23L6sB8DrP3fhmQN79LbF5PhTlH6tXnwtjqfLf3k6lVY0CMdFv4zxieQgAGObBgrORex6tdq7T5uM/OSesxQGYpRvKQ5/J6fm/uXoPy/kAAAP7Sj8rzVdSZDYjtIxZiFsrw4qSABF3AmB+o0y8J+yrRBbUJOgaMPJwusoif6Pq/cmEbVsStXnSKHfA5UlZFQ9HSfqyRtBuXdo73P0k/+1LGqjKVDrQZqTQLHyYTo0XCAcreU56Vl62iZUOwB4jgeewpIZXjolo66IoRpm0dhuVaudzucxHiF0RcvcMuHx54vY7ZUj4J8405YTEaujEpEuf6pa9zyhlmWcWoCizBAarToBBrTMjB+NuOHkmafPI6J7vtPhbzVnN/sATuLgZ7ej1RexhoEK5OsNQ8QPppw3VVRCopGw/FRhlPtFRmOpr9qgop2FtJjICgFX+w8iNWNmTmkXKW0LhhcZJjqCYDgPQywgCKNIjvWvjAGvkTUUZhLTcD/X4SKEVcdJQl/UV3kDeNxuTfmEXFoLJLOzZy33d2EWFOYN7AEA80DGtytlPVCITDT76sizlTLTTazUVC/VBnyWI7drG5eNEKwyBf+Cdrnm3a6yh6uiEmcDGCiWNoELxKYGAraW2JNriUYFobDTEb2DE1lrYwzWfIas85OUHylOjP5j5DVtMKX5kG2bDWGaxeo3kNde2buSvoU7BHEgn61hSv068KK7DPa0HU4O67gWpk9Bu0yuoBO0H3P3xKvMBgiVuTZ5cO+w1if0FxRmEm6JwrR0ANm+pYo9DhjiZ9YJ2BDcn0zudunK4d4PVK4cdqYA7BCX7SHJF1qMc7FB24rlV87Ya6ysoaRLDu3y1Hpvcb+rY6lG0+n2ugC7YkYQpm3oeTFk9+x2G/uXYRgBuEAkobYXHmLF5VZ+Rcq9UoBNygaCIJ2UnlzKzjbySt3MmwtEgbls/f+/D8SXv/rrXYSE5XrAYrQOfGnxm6y+z2WvMmd34XVOKOisUZ1f5D9wLHCLMmDRi5sRwYGQXKdtnw9mhV0m2DWtIPPXjX/3CGFK40qr5+s2V+VR2s67yuph8VqfETLEpuUjGkFad7ue5lEhs+/hghXbleskd5Wxidbclp0NIrLg3wa+zu7w48aJKShw9ox9o5hq4cPYftxlKAAA==',
    href: '#suggestion-cards',
  },
  {
    id: 'quick-overview',
    title: 'Quick Overview 1',
    label: 'Blocks',
    icon: <Blocks {...ICON_PROPS} />,
    description:
      'Revenue, customers and churn at a glance, with a period switch and a chart that eases between ranges.',
    image:
      'data:image/webp;base64,UklGRpIFAABXRUJQVlA4IIYFAACQKwCdASpAAdwAPpFAnEwlrakiotC60bASCWdu/Hxk7rk12KGlstLWvbf7ON0vheo/9Zb5DWpO0FRsb4AJ0f67xMm9lfgBUFnZpYbiVwFblR436RYUtrlSf/73gp1XpWHgp6tA/+dAffyX/EyUMyX8esfXkvKP2PczI0h/pQ4ZtRCH1yzHhrIgY5fBwIftKn/++pt7VbwMjEdyggyLCDGo3J08heppHbd07p3TBq94j9IOUcdb7/THWVguuH/uJleIANdcfZi6/lEoN6ggvF5nsLdzNZdseU459NJICjb0NJ+rX94hi3/m3//5bZpXYbu3TaOOtVmp8oerjBWNlqbMX/Ij9tKpEIXmd9pxrC14MPci9mn3SykZk6dZK6j6GdTjGG/5voIwIX901yOgisasqHv0P/50Glkh4Y2Me2cSvGUiyOynlZ0GZknP9HKpfMiunKY9rXf1+JchymyIzE5UoF+/RgAA/vIT1ewwsXtCLCfrld9zmy7OFkI4GDTCEr2tYtT7y6ChHw5PjtCJCT1bjzs8xMteOJB9GzR/AYlr1kxPRpFfAV1ei/0al34MR5a6AbCwy3Ztyo6qCtpDNn2Y2Cyqzm65cg2UvgKWjB574b0gh8Kul513mLDKN3AkyOxHmuLT4dlGyWFuqxKhJzuH6gg09bO23oVF89ldITl5SV/LtXCAk6MfgScVBFS5cvC5HK8ZWPXwabYBFOfCc/DzeEZU3fQmbGUdpGxmq21pDfTbXpTLRrPJByvTBPvhSXK+0Vd8EHxRS4kypactMMFlLc0Ad1nplsFlvKlyGu8hOpMQnSXqpwvBMrNafbcHkrIjjNpBjTRPeZGE1DRajSMELIvwCtAO1POBr/8xGRxS42E5p8x9M6fsWHuENFYoo+y3UJj5hQBIIJjSdVxnwTY3t1okSPa9uLKb9BWqPEnZO7Q/3mkEdySk6F5Qppl5tluAPkBpsOuM6JoBesWSyr1bsi+JmSllT+AYVvD3a3Mn0S9075TURd2uHOdCC+niCer6DTb49y6rJKjDIRXW6bWtoEAvYQ1fFe8ZwEP915oWkYVxvnFaYe69KUDv1Yiv4m2EMaGTp5lc3PbnFcz8HLaEsDIHiizO6cCLq3xBXQPTx4Y5KixJ1m8l5YPmN1QQUYcKSbaO/hTYER4uIYkPx501glNBCxUNwLocdkBJ2r8NVXXg8zBwmwBCGAHdFkWHNkU0FNsUl49IUTqcVevaZF+UoeU993xx+cgsxkIHpFPg7xqVsmaF2V5DQaf5ahy3MojlDsPfA8d3tsUvpE2571aGSskSXMRV3qNNEyb88FPSVsY90C6Iay7vkEmsy8QN41LBcXoQGCx9GI77c6Akbbr7ouJ2shpoVcWNI9Ki+gdfMwo9s9d/jJR4ooXf3JDOQVO5/KNu5K0rJLj6YyFjCoRAdOBJg7KOF/Qk2pKcxxFkA+XhQcQ/u3Cra+AbIzsVOl3NDh1SLXKApKbwBOJvLBboL18by8E4ejqrwpjq5ZB5LD9urzAtSfiHpKFuxxqs42T2H+kAtVJCE/D8X61b8K8DaPnfaJk3SpFqsfjYf3MLmMK8OpxDaOpqWOcS+pSQFZVj8EwHxNqs5BzQxLWknn4i9LPqoESZcUMmojiAPyGq5xo+O4xLVjpQ6iLTY39iu/3sGKN+KMS7xYCgQzqMS4zjniNQXJtyZZnkQGdoN/SRcnyQKLwlyzx4Su7Vobr9Fqmx5/nRrrUfz5oVcRcYP5dkhcvnmyonXxDhhJvypkVKfQ6I5PTDXRP5yeaEMa11sF05rWLUADXZgVyBOYUDC2rzOtAmvvWkNyoOI7PO9lzkq70o5+B/cUYloPOH28aBEFgoZm6tbUqgfb9SGFh8mvWMIex3pwAA',
    href: '#quick-overview',
  },
  {
    id: 'login-page',
    title: 'Login Page 1',
    label: 'Screens',
    icon: <PanelsTopLeft {...ICON_PROPS} />,
    description: 'Sign in with email or a provider, beside a showcase of live product slides.',
    image:
      'data:image/webp;base64,UklGRnAFAABXRUJQVlA4IGQFAACQJwCdASpAAdwAPpFGnUuvsq+lIhHKilASCWdu4DoKKa66OGjpp7XaHzkwAPx/NdXW0KigYP/sAhAoBdlglI3CYtdCcIKG6qspUziZvM3HA01HmE65D/vLFz+jSFFpVxSWt71rSrCz61p1e7g5GPAvf6GM2t1h/yGd5F2WCq4a+GIyMbhM9rmhKgoYPrlnpHoUUarTZNB7t8fQqW4xe1p3OF9qDrOIsm3Z8+fr1G+QnuHyN6Ml90nDT991uasqbPKR00JWq4UaUeLJwV+1n+Cqn/6yYRgRJK/5TZgSPA73OlcIMxCXmRAw93TnLKTuYhS6YHVT+RhF4ieLtRBwSxaKncdzzpxoBIvZOaJyCEwvpj+vi1i/Zceb4btRGQt6H2GDaKMX1OGw6aQ/8t/9y8J9uti/v4+1vIMk0AnmXT5SvXVHMbwAAP7yoFFl/0lI9we8LI9uaXbqxOLJsbIhEfzEMicXuwYQx1Ie8fmRmiRRjrdSuM5p9OWAgiXvaD0lSyX8z0+4sd1g6IiED96imazIiIK5gMaSf2UvR3AerLTb1DpsoZXfl3IhB84TMbOaJgNRhwotkjvpGqMo/yOd9OZq+4Ezn6xkDc/ncXPCCv2faWQIvc6UmiqfnGnf7wdXK22kngcT/syIHI1ab//13pRQoZviDzQ2ClO8d3+a80GFYlX2qT10dRFPmJichnr9RQh7R7mi2DwRtkgPKMXgo/SKGIqnKT9CBkimly1xUwwI8wcztzcROxrmLJChBLc3URIC+1y2Q8GbwX5lOWW3RJlYbI4F6ul9tFnfbuy6SYOStZyR6dN/7qaCJhxau+OKo+AOT0yFFhbB4nm80ezMv6Wbtn6YJEbtOCP4X6+aygAovS9RtrWcWWehn8V+U/fh859t+BSbCQpcSV6kQvJ2rObS+vlYYKp5SuqvyRATwClKt/iFqqaMHUfCqUBShIY2YmQr6URudxR8zGRj5qf2V6DUNYU8UnpPqySIbprpPtjIX2JDpXKQHXQpajqo9Efvl3XI2yoOxopcG2MEsomI6KfEUi2ktwXe8sjZh0amqCr2DH23Xc9N6/JqLH6cvQvqt+H3N/xDEa4XwpyF6BKKEXFTm+VZinzvhE4Nbje91aWuVT7MSpUktANzAe2rNJV6MgKu1FjKaeKw9jtvIYm3M14WPADej6/M2mQ0P24TSYe04Gz0DorZIOWg5a9xxMmiAX8U7AQh+iDn3MnmbQrMKJHK4Pyw9x/snpxAgvEh6gi5wuQVL/40M3FDwzaxts0XHw9G9bUEpm1MVJiYhPKzVCcxXJNWhvZO89q/P0KFO99djYPMesJeU/WtFLqeKgMlAuRYbQvOAib31sacIecE9JJoicjb6Vj5uXnJjGRO0LVYf8O4HpdPE3E7xsBYamTRJvU8DgtiKwKPzMwe5JnsLwVXHebT+79pArHhkaylJah8+v02sdHHAprqUfz8XNTYYjwL9Qmgzx1sV3pZWPq05NuBDwe3Kg7+fbnmx9isSHx5FsLeefP8Bpxwih+zJJykAB3N0xaPVGlTKQZwLji0LtTt83ExXTUTuqcRVPQ+vUamuA1F987kZcJR6P+eBxULDy8Ym9R+cJLLtIqhhO3LxnHfylkZ1vmMVp02EAwspJROaNShniladrPRdr13zTLOMu26JvTy6d1ZMYUL8RFn//5++qDxjzCThR5LvSKxH+yqBXFqCRijetRkwYcy0UXrc+7Fv2pPWXc38vGAcbJCAtua0/VamfF9CNLUMRCJmWnhMGeMJuJKhw7AwwN0Go3EXsTNB1KJB3HcOYxpBw1wicZAXtYOD1FcL9rDr2gAXbbxRm2AAAA==',
    href: '#login-page',
  },
  {
    id: 'client-globe',
    title: 'CRM Client Globe',
    label: 'Animations',
    icon: <Clapperboard {...ICON_PROPS} />,
    description:
      "A turning globe of dots with your customers' cities, and cards that fade in as each comes into view.",
    image:
      'data:image/webp;base64,UklGRkgFAABXRUJQVlA4IDwFAAAwJwCdASpAAdwAPpFAnEwlpqkiInDKWSASCWdu4QBHN8gPW/jbPSqM+aszrOncQAL17fEGfFKO1jW+d/NZFCAtg923QX53xiEKu6ZRq536y2SiZaD63yLCjLbA6oDxb0kX4Ym+zamMpWI5Lx0Eo7tE5qFf32IP9QZl3iho3IT6APPPxzK4ZRfEg9R/0l9gfL/m0QkCSGx6FySjqKrLz+VC5nE2NRIW7cStLseUgNZKpcsywvd4PggY6htGTud79aE4j2cTQsKxEWrxvMi5RTdoHzx+Cy//4WukZ5zbBRvGZtAXv3lKhe/cE07Wsee0roK/y9yWQnDli7+5MWeEtbq+w0T145ou9J3z/PBrsYzaAN7oUggbXV+p/av/Dr8PTYCpiJ6OiYyUTic04x5v31cCex57jyWIwOkc5880kA+VgUhAAP7RshvjQr/LKMUHAY2Q4lWmwxkA7epjPWQMc6sgptJpW7ECGESVcGRVjsTTIrOM7UiI8/sUoWVYSSJtZ1jOsMAiOFqfTi90karOXvfEcSDiLJFrietnTaudHhLwk11wy1bFRbovnS1sVNkhB/gjmOwDHxBsoBVt3TcvonACVvkkLBMk4y2t9ACMrYBKgFZ2JkA4vpL2rWvWwOpW2rgrw2VO2LCcHzEMPYdBXbJrX/wWZaeUrQo70UntBFrBIRKYBisIZFoVWtqzZprDSZLPSOIGgyg28R64vXMPROnUvJEQ4dPhkGYKiots1oHvTWT0MXAyOl5aMLfq0YbTQxohJ7OzJpS6t1CIQLtnQGJl2yBya8OcpmLKLpnTQ3J8XBModJXlLA6y9TzzEJKA//1Etyyt+aV9WyvtYxuSqjClm4h6lmGdVaTvLgG8Y3qE2K7LCycCuUQZs3FHcjXVvS6JGN6uj8y7MIBz6SJec3Bv++bBU1oscbbEeSVBUNnjSK2HkyZgZpS4OKPGtHB8ckG8O91f8adGIWltdlF5ZcmwZbXjT6GClnq0hIslo86aWEQi+59Q5ZYnGa4TropdUJ6RiglEzZzYZFUBVzAvvepL7Kjgk9tyVhgzjMWmlOGjfsDNgUiNEcq+hhMrhUy3ZqJyJJl1492Px81uqeQHI53qkNW6qZ4r1ey2hxWQkbituquAGDWsaLTm/i1HH1Bb9JTt0sas3m7UWIPSO6ktKBV5lnHHzomf/HlgsHvQK6zMAPPyyXxo5yIFpCLelbh5QnrYi6+uIaZ+98vAzit6Ajty95RenDeI8/JXsjULW44125HxEmHgWZ7cbRlfJH9I6EBiGocW4dFfY55P55X5wQvCZzsqj5oDwRmQlMwgz1CKG4DMcALNCatQDzZyZ8tvLCyiMGaprwFfeiStus3cYXv3gT+bTKWJN5t4DH4xLQXF/K3oUDdf5tWXJs2B6N8ecyjecgGYTMvFRSeQkSUNaWjvZKiUt1yQeJrOZfAyO4SrruItViYLVDtpQodMSvAfDcLQ9EyJ447tOS/tcUKuFT2PN5j4WlaKpP7adJM5DyZMH/deTp8tviiuipZC3nZ7CmH2mpByJQlce+aHfCPIGdxyEy95g9ul7xzPOJdIukI/5MIJZEvPLRXt3SuW31kImhaCr+1Ho/bcUNfOH4jk4MXMLmrAIVVLIw6UehadUHp8PYR9+RPumt+17mpjzPYeEE6MMPoxEai7kiyf+Cdbv2Pio7V4om5Fk/QNgJIpBOyjJi5rV4yF3cSbOZf6TpcUy7Ct5kx9Zej0nqqq7gE6DWFuxWF2Eo/0FCVH/4/AV2SyuA9LxdkiNi4/EaAAAA==',
    href: '#client-globe',
  },
];

// ============================================================================
// 13. gallery-card-3
// ============================================================================

function GalleryCard3Arrow() {
  return (
    <ArrowUpRight
      {...ICON_PROPS}
      aria-hidden="true"
      className="size-3.5 shrink-0 translate-x-[calc(1px*var(--gc-on,0))] -translate-y-[calc(1px*var(--gc-on,0))] text-muted-foreground transition-transform duration-(--dur-fast) group-hover/gc3:[--gc-on:1] group-has-[a:focus-visible]/gc3:[--gc-on:1] group-data-sim/gc3:[--gc-on:1] motion-reduce:transition-none"
    />
  );
}

export function GalleryCard3({
  item,
  variant,
  lines = 2,
  onSelect,
  simHover,
  className,
}: {
  item: GalleryCardItem;
  variant?: StyleVariant;
  lines?: number;
  onSelect?: (item: GalleryCardItem) => void;
  simHover?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const isModern = style === 'modern';
  const uid = useId();

  const media = (
    <span
      className={cn(
        'relative block h-50 shrink-0 overflow-hidden rounded-md border-[0.5px] border-background',
        'group-hover/gc3:[--gc-on:1] group-has-[a:focus-visible]/gc3:[--gc-on:1] group-data-sim/gc3:[--gc-on:1]'
      )}
    >
      <img
        src={item.image}
        alt={item.imageAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full scale-[calc(1+0.03*var(--gc-on,0))] object-cover transition-transform duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
      />
    </span>
  );

  const body = (
    <span className="flex flex-col gap-2.5">
      <span className="flex items-center gap-3">
        <a
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          onClick={() => onSelect?.(item)}
          aria-describedby={item.description ? `${uid}-d` : undefined}
          className="min-w-0 flex-1 text-sm leading-5 font-[440] text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']"
        >
          {item.title}
          {item.external && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
        <GalleryCard3Arrow />
      </span>
      {item.description && (
        <span
          id={`${uid}-d`}
          className="overflow-hidden text-xs leading-5 text-muted-foreground"
          style={{
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: lines,
          }}
          data-gc3-desc={true}
        >
          {item.description}
        </span>
      )}
    </span>
  );

  return (
    <div
      ref={rootRef}
      data-focus-ring={true}
      data-style={style}
      data-sim={simHover || undefined}
      className={cn(
        'rui-gallery-card-3 group/gc3 relative flex w-full flex-col text-left no-underline transition-shadow duration-(--dur-base) ease-(--ease-out)',
        'shadow-[0_4px_6px_-1px_rgb(0_0_0/.1),0_2px_4px_-2px_rgb(0_0_0/.1)] hover:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] data-sim:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)]',
        isModern
          ? 'gap-0.5 rounded-2xl border-[0.5px] border-border bg-sidebar p-1'
          : cn('gap-5 border-[0.5px] border-border bg-background p-3.5', FAQ_RADIUS),
        'has-[a:focus-visible]:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]',
        className
      )}
    >
      {isModern ? (
        <span
          className={cn(
            'flex flex-col gap-4 border-[0.5px] border-border bg-background p-2.5 pt-3.5 shadow-xs',
            FAQ_RADIUS
          )}
        >
          <span className="px-1">{body}</span>
          {media}
        </span>
      ) : (
        <>
          <span className="flex flex-col p-1">{body}</span>
          {media}
        </>
      )}
    </div>
  );
}

export function GalleryGrid3({
  items,
  label,
  variant,
  lines,
  onSelect,
  autoplay = false,
  demoRef,
  onDemoChange,
  className,
}: GalleryGridProps) {
  const rootRef = useRef<HTMLUListElement>(null);
  const style = useResolvedStyle(rootRef, variant);
  const [simIndex, setSimIndex] = useState(-1);
  const demoRunningRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const lenRef = useRef(items.length);
  useLayoutEffect(() => {
    lenRef.current = items.length;
  });

  const stopDemo = () => {
    if (demoRunningRef.current) {
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    }
  };

  useEffect(() => {
    if (!autoplay || prefersReducedMotion() || items.length < 1) return;
    demoRunningRef.current = true;
    setDemoPlaying(true);
    let active = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (active && demoRunningRef.current ? resolve() : reject('stop')), ms)
      );

    (async () => {
      try {
        await wait(1000);
        while (true) {
          for (let i = 0; i < lenRef.current; i++) {
            setSimIndex(i);
            await wait(1400);
          }
          setSimIndex(-1);
          await wait(900);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      active = false;
      demoRunningRef.current = false;
      setDemoPlaying(false);
      setSimIndex(-1);
    };
  }, [autoplay, demoRunKey, items.length]);

  const replayDemo = () => {
    stopDemo();
    setDemoRunKey((k) => k + 1);
  };

  useDemo(
    { demoRef, onDemoChange },
    demoPlaying,
    { play: replayDemo, pause: stopDemo, replay: replayDemo, reset: stopDemo }
  );

  return (
    <ul
      ref={rootRef}
      aria-label={label}
      data-style={style}
      onPointerDown={stopDemo}
      onFocus={stopDemo}
      className={cn(
        'rui-gallery-3 m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4 p-0',
        className
      )}
    >
      {items.map((item, idx) => (
        <li key={item.id} className="flex">
          <GalleryCard3
            item={item}
            variant={style}
            lines={lines}
            onSelect={onSelect}
            simHover={simIndex === idx}
          />
        </li>
      ))}
    </ul>
  );
}

const DEFAULT_GALLERY3_ITEMS: GalleryCardItem[] = [
  {
    id: 'suggestion-cards',
    title: 'AI Suggestion Cards',
    description:
      'A stack of AI-drafted suggestions people can accept, dismiss, copy, regenerate and browse. Text streams in as the model writes it, every action has a shortcut, and a scripted story demo shows it off until someone takes over.',
    image:
      'data:image/webp;base64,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',
    href: '#suggestion-cards',
  },
  {
    id: 'quick-overview',
    title: 'Quick Overview 1',
    description:
      'Revenue, customers and churn at a glance, with a period switch and a chart that eases between ranges.',
    image:
      'data:image/webp;base64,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',
    href: '#quick-overview',
  },
  {
    id: 'login-page',
    title: 'Login Page 1',
    description: 'Sign in with email or a provider, beside a showcase of live product slides.',
    image:
      'data:image/webp;base64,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',
    href: '#login-page',
  },
  {
    id: 'client-globe',
    title: 'CRM Client Globe',
    description:
      "A turning globe of dots with your customers' cities, and cards that fade in as each comes into view.",
    image:
      'data:image/webp;base64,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',
    href: '#client-globe',
  },
];

// ============================================================================
// Demo wrappers + BATCH_3 registry export
// ============================================================================

const EmailCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[520px] w-full items-start justify-center px-4 pt-12 pb-8">
    <EmailCard1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} emails={DEFAULT_EMAILS} label="Inbox" variant={variant ?? 'classic'} />
  </div>
);

const EmptyState1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[480px] w-full items-start justify-center px-4 pt-14 pb-10">
    <EmptyState1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...DEFAULT_EMPTY_STATE_1} variant={variant ?? 'classic'} />
  </div>
);

const EmptyState2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[420px] w-full items-start justify-center px-4 pt-14 pb-10">
    <EmptyState2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...DEFAULT_EMPTY_STATE_2} variant={variant ?? 'classic'} />
  </div>
);

const EmptyState3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[480px] w-full items-start justify-center px-4 pt-14 pb-10">
    <EmptyState3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...DEFAULT_EMPTY_STATE_3} variant={variant ?? 'classic'} />
  </div>
);

const EmptyState4Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[460px] w-full items-start justify-center px-4 pt-14 pb-10">
    <EmptyState4 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange} {...DEFAULT_EMPTY_STATE_4} variant={variant ?? 'classic'} />
  </div>
);

const EventSelection2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[520px] w-full items-center justify-center px-4 py-12">
    <EventSelection2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      options={DEFAULT_EVENT_OPTIONS_2}
      defaultValue="purchase"
      label="Event to track"
      variant={variant ?? 'classic'}
    />
  </div>
);

const EventSelectionDemo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[340px] w-full items-center justify-center px-4 py-12">
    <EventSelection autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      options={DEFAULT_EVENT_OPTIONS_1}
      defaultValue="purchase"
      label="Event to track"
      variant={variant ?? 'classic'}
    />
  </div>
);

const FaqAccordion1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[688px] justify-center px-4 py-10">
    <FaqAccordion1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_FAQ1_ITEMS.slice(0, 4)}
      defaultValue={['buying']}
      variant={variant || 'classic'}
    />
  </div>
);

const FaqAccordion2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="flex min-h-[600px] w-full items-start justify-center px-4 pt-10 pb-8">
    <FaqAccordion2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_FAQ2_ITEMS}
      categories={DEFAULT_FAQ2_CATEGORIES}
      contactHref="mailto:support@louisnguyen.co"
      variant={variant ?? 'classic'}
    />
  </div>
);

const FaqAccordion3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto flex w-full max-w-[688px] justify-center px-4 py-10">
    <FaqAccordion3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_FAQ3_ITEMS.slice(0, 4)}
      defaultValue={['buying']}
      variant={variant || 'classic'}
    />
  </div>
);

const GalleryCard1Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto w-full max-w-[760px] px-4 py-10">
    <GalleryGrid1 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_GALLERY1_ITEMS.slice(0, 2)}
      label="Featured items"
      variant={variant || 'classic'}
    />
  </div>
);

const GalleryCard2Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto w-full max-w-[540px] px-4 py-10">
    <GalleryGrid2 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_GALLERY2_ITEMS.slice(0, 3)}
      label="Featured items"
      variant={variant || 'classic'}
    />
  </div>
);

const GalleryCard3Demo: React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }> = ({ variant, autoplay, demoRef, onDemoChange }) => (
  <div className="mx-auto w-full max-w-[760px] px-4 py-10">
    <GalleryGrid3 autoplay={autoplay} demoRef={demoRef} onDemoChange={onDemoChange}
      items={DEFAULT_GALLERY3_ITEMS.slice(0, 2)}
      label="Featured items"
      variant={variant || 'classic'}
    />
  </div>
);

export const BATCH_3: Record<string, React.FC<{ variant?: "classic" | "modern"; autoplay?: boolean; demoRef?: React.Ref<any>; onDemoChange?: (playing: boolean) => void }>> = {
  'email-card-1': EmailCard1Demo,
  'empty-state-1': EmptyState1Demo,
  'empty-state-2': EmptyState2Demo,
  'empty-state-3': EmptyState3Demo,
  'empty-state-4': EmptyState4Demo,
  'event-selection-2': EventSelection2Demo,
  'event-selection': EventSelectionDemo,
  'faq-accordion-1': FaqAccordion1Demo,
  'faq-accordion-2': FaqAccordion2Demo,
  'faq-accordion-3': FaqAccordion3Demo,
  'gallery-card-1': GalleryCard1Demo,
  'gallery-card-2': GalleryCard2Demo,
  'gallery-card-3': GalleryCard3Demo,
};
