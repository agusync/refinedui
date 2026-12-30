import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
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

function StreamedWords({
  text,
  startIndex = 0,
  streamKey,
}: {
  text: string;
  startIndex?: number;
  streamKey: string;
}) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  return (
    <>
      {words.map((word, idx) => (
        <span key={`${streamKey}-${idx}`}>
          <span className="rui-sc-w" style={{ ['--i' as string]: startIndex + idx }}>
            {word}
          </span>{' '}
        </span>
      ))}
    </>
  );
}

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
  const [queue, setQueue] = useState<Suggestion[]>(items);
  const [activeIndex, setActiveIndex] = useState(0);
  const [variantMap, setVariantMap] = useState<Record<string, number>>({});
  const [overrideTextMap, setOverrideTextMap] = useState<Record<string, SuggestionText>>({});
  const [thinking, setThinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [streamKey, setStreamKey] = useState(0);
  const [staticMode, setStaticMode] = useState(false);
  const [undoInfo, setUndoInfo] = useState<{
    action: 'accepted' | 'dismissed';
    item: Suggestion;
    index: number;
  } | null>(null);
  const [simBtn, setSimBtn] = useState<'accept' | 'dismiss' | 'copy' | 'regenerate' | 'next' | null>(
    null
  );
  const [demoPlaying, setDemoPlaying] = useState(autoplay);

  const undoTimerRef = useRef<number | null>(null);
  const demoTimersRef = useRef<number[]>([]);
  const copyTimerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  // Keep queue synced when items prop changes
  useEffect(() => {
    setQueue(items);
    setActiveIndex(0);
    setVariantMap({});
    setOverrideTextMap({});
    setUndoInfo(null);
    setStreamKey((k) => k + 1);
  }, [items]);

  const stopDemo = useCallback(() => {
    demoTimersRef.current.forEach((id) => window.clearTimeout(id));
    demoTimersRef.current = [];
    setSimBtn(null);
    setDemoPlaying((prev) => {
      if (prev) onDemoChange?.(false);
      return false;
    });
  }, [onDemoChange]);

  const currentItem = queue[activeIndex];
  const currentText: SuggestionText | undefined = useMemo(() => {
    if (!currentItem) return undefined;
    if (overrideTextMap[currentItem.id]) return overrideTextMap[currentItem.id];
    const vIdx = variantMap[currentItem.id] ?? 0;
    return currentItem.variants[vIdx % currentItem.variants.length];
  }, [currentItem, overrideTextMap, variantMap]);

  const handleAccept = useCallback(() => {
    if (!currentItem || !currentText || thinking) return;
    onAccept?.(currentItem, currentText);
    const removedIndex = activeIndex;
    const removedItem = currentItem;
    setQueue((prev) => prev.filter((_, idx) => idx !== removedIndex));
    setActiveIndex((prev) => Math.max(0, Math.min(prev, queue.length - 2)));
    setStreamKey((k) => k + 1);
    setStaticMode(false);
    setUndoInfo({ action: 'accepted', item: removedItem, index: removedIndex });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoInfo(null), 4000);
  }, [activeIndex, currentItem, currentText, onAccept, queue.length, thinking]);

  const handleDismiss = useCallback(() => {
    if (!currentItem || !currentText || thinking) return;
    onDismiss?.(currentItem, currentText);
    const removedIndex = activeIndex;
    const removedItem = currentItem;
    setQueue((prev) => prev.filter((_, idx) => idx !== removedIndex));
    setActiveIndex((prev) => Math.max(0, Math.min(prev, queue.length - 2)));
    setStreamKey((k) => k + 1);
    setStaticMode(false);
    setUndoInfo({ action: 'dismissed', item: removedItem, index: removedIndex });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoInfo(null), 4000);
  }, [activeIndex, currentItem, currentText, onDismiss, queue.length, thinking]);

  const handleCopy = useCallback(() => {
    if (!currentItem || !currentText) return;
    const full = `${currentText.title}\n\n${currentText.body}`;
    navigator.clipboard?.writeText(full).catch(() => {});
    onCopy?.(currentItem, currentText);
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
  }, [currentItem, currentText, onCopy]);

  const handleRegenerate = useCallback(async () => {
    if (!currentItem || !currentText || thinking) return;
    setThinking(true);
    try {
      if (onRegenerate) {
        const result = await Promise.all([
          onRegenerate(currentItem, currentText),
          new Promise((r) => setTimeout(r, 700)),
        ]);
        if (result[0]) {
          setOverrideTextMap((prev) => ({ ...prev, [currentItem.id]: result[0] as SuggestionText }));
        } else {
          setVariantMap((prev) => ({
            ...prev,
            [currentItem.id]: (prev[currentItem.id] ?? 0) + 1,
          }));
        }
      } else {
        await new Promise((r) => setTimeout(r, 700));
        setVariantMap((prev) => ({
          ...prev,
          [currentItem.id]: (prev[currentItem.id] ?? 0) + 1,
        }));
      }
      setStaticMode(false);
      setStreamKey((k) => k + 1);
    } finally {
      setThinking(false);
    }
  }, [currentItem, currentText, onRegenerate, thinking]);

  const handlePrev = useCallback(() => {
    if (activeIndex <= 0 || thinking) return;
    setActiveIndex((i) => Math.max(0, i - 1));
    setStaticMode(false);
    setStreamKey((k) => k + 1);
  }, [activeIndex, thinking]);

  const handleNext = useCallback(() => {
    if (activeIndex >= queue.length - 1 || thinking) return;
    setActiveIndex((i) => Math.min(queue.length - 1, i + 1));
    setStaticMode(false);
    setStreamKey((k) => k + 1);
  }, [activeIndex, queue.length, thinking]);

  const handleUndo = useCallback(() => {
    if (!undoInfo) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setQueue((prev) => {
      const next = [...prev];
      next.splice(undoInfo.index, 0, undoInfo.item);
      return next;
    });
    setActiveIndex(undoInfo.index);
    setUndoInfo(null);
    setStreamKey((k) => k + 1);
  }, [undoInfo]);

  const handleReset = useCallback(() => {
    setQueue(items);
    setActiveIndex(0);
    setUndoInfo(null);
    setStreamKey((k) => k + 1);
  }, [items]);

  // Scripted story demo runner
  const runDemo = useCallback(() => {
    stopDemo();
    setDemoPlaying(true);
    onDemoChange?.(true);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      demoTimersRef.current.push(id);
    };

    schedule(1800, () => setSimBtn('next'));
    schedule(2100, () => {
      setSimBtn(null);
      setActiveIndex((i) => (i + 1 < items.length ? i + 1 : 0));
      setStreamKey((k) => k + 1);
    });
    schedule(4200, () => setSimBtn('regenerate'));
    schedule(4500, () => {
      setSimBtn(null);
      setThinking(true);
      schedule(700, () => {
        setThinking(false);
        const target = items[Math.min(1, items.length - 1)];
        if (target) {
          setVariantMap((prev) => ({ ...prev, [target.id]: (prev[target.id] ?? 0) + 1 }));
        }
        setStreamKey((k) => k + 1);
      });
    });
    schedule(7200, () => {
      setDemoPlaying(false);
      onDemoChange?.(false);
    });
  }, [items, onDemoChange, stopDemo]);

  useImperativeHandle(
    demoRef,
    () => ({
      play: () => runDemo(),
      pause: () => stopDemo(),
      replay: () => {
        handleReset();
        runDemo();
      },
    }),
    [handleReset, runDemo, stopDemo]
  );

  useEffect(() => {
    if (autoplay) {
      runDemo();
    }
    return () => {
      demoTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, [autoplay, runDemo]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    stopDemo();
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAccept();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleDismiss();
    } else if (e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      handleCopy();
    } else if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      handleRegenerate();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const remainingBehind = Math.min(3, Math.max(0, queue.length - activeIndex - 1));
  const isModern = variant === 'modern';
  const cardHeight = isModern ? 214 : 184;
  const titleWordsCount = currentText ? currentText.title.split(/\s+/).filter(Boolean).length : 0;

  return (
    <div
      data-style={variant}
      className={`rui-sc relative flex flex-col items-center ${className}`}
      onPointerDown={stopDemo}
    >
      {queue.length === 0 ? (
        <div
          className={`flex w-full max-w-[367px] flex-col items-center justify-center gap-2 border-[0.5px] border-border p-6 text-center shadow-[var(--shadow-sm)] ${
            isModern ? 'rounded-xl bg-sidebar' : 'rounded-lg bg-background'
          }`}
          style={{ minHeight: cardHeight }}
        >
          <p className="text-sm font-440 text-foreground">All caught up</p>
          <p className="text-xs text-muted-foreground">No remaining suggestions in the queue.</p>
          <button
            type="button"
            onClick={handleReset}
            className="hairline mt-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[var(--control-radius)] bg-background px-3 text-xs font-440 text-foreground shadow-[var(--shadow-xs)] transition-colors hover:bg-muted"
          >
            <RefreshCw className="size-3" />
            <span>Reset suggestions</span>
          </button>
        </div>
      ) : (
        <div
          className="relative"
          style={{
            width: 'calc(min(367px, 100% - 3 * var(--rui-sc-peek)) + var(--rui-sc-peek) * 3)',
          }}
        >
          {/* Stacked backing cards */}
          {[3, 2, 1].map((layer) => {
            const visible = layer <= remainingBehind;
            return (
              <div
                key={layer}
                aria-hidden="true"
                className={`absolute top-0 left-0 border-[0.5px] border-border transition-[transform,translate,scale,rotate,opacity,background-color,border-radius] duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
                  isModern ? 'rounded-xl bg-sidebar' : 'rounded-lg bg-background'
                }`}
                style={{
                  width: 'calc(100% - 3 * var(--rui-sc-peek))',
                  height: cardHeight,
                  zIndex: 4 - layer,
                  opacity: visible ? 1 : 0,
                  transform: `translateX(calc(${layer} * var(--rui-sc-peek)))`,
                }}
              />
            );
          })}

          {/* Front active card */}
          <article
            ref={cardRef}
            tabIndex={0}
            onKeyDown={onKeyDown}
            aria-roledescription="suggestion"
            aria-label={currentText?.title}
            className={`relative z-10 flex flex-col overflow-clip border-[0.5px] border-border shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_4px_6px_-4px_rgb(0_0_0/.1)] outline-none transition-[padding,gap,border-radius,background-color] duration-[var(--dur-slow)] ease-[var(--ease-layout)] focus-visible:shadow-[0_10px_15px_-3px_rgb(0_0_0/.1),0_0_0_2px_var(--sidebar),0_0_0_4px_var(--focus)] ${
              isModern ? 'gap-0.5 rounded-xl bg-sidebar p-1' : 'gap-3 rounded-lg bg-background p-3.5'
            } ${thinking ? 'rui-sc-thinking' : ''} ${staticMode ? 'rui-sc-static' : ''}`}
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

            {/* Content surface */}
            <div
              className={`rui-sc-copy flex flex-col gap-2.5 transition-[padding,border-radius,background-color,box-shadow] duration-[var(--dur-slow)] ease-[var(--ease-layout)] [&>*]:transition-[opacity,filter] [&>*]:duration-[var(--dur-base)] ${
                isModern
                  ? 'rounded-lg bg-background p-3.5 shadow-[0_0_0_.5px_var(--border),0_1px_2px_0_rgb(0_0_0/.05)]'
                  : 'rounded-xs p-0'
              }`}
            >
              <div className="flex items-start gap-3">
                <p
                  className="m-0 min-w-px flex-1 text-sm leading-5 font-440 text-pretty break-words"
                  style={{ ['--rui-sc-c' as string]: 'var(--foreground)', color: 'var(--foreground)' }}
                >
                  {currentText && (
                    <StreamedWords
                      text={currentText.title}
                      startIndex={0}
                      streamKey={`${currentItem.id}-${streamKey}-t`}
                    />
                  )}
                </p>

                {models.length > 0 && (
                  <div
                    data-chrome="true"
                    data-tip={`Drafted with ${models.map((m) => m.name).join(', ')}`}
                    role="img"
                    aria-label={`Drafted with ${models.map((m) => m.name).join(', ')}`}
                    className="group/avs -mx-0.5 mt-0 -mb-0.5 flex shrink-0 items-center justify-end p-0.5 opacity-80 rui-sc-pop"
                  >
                    {models.map((m) => (
                      <span
                        key={m.name}
                        title={m.name}
                        className="rui-sc-av -mr-1.5 size-4 rounded-full border border-background bg-cover bg-center transition-[margin] duration-[var(--dur-base)] ease-[var(--ease-layout)] last:mr-0 group-hover/avs:mr-0.5 group-hover/avs:last:mr-0"
                        style={{ backgroundImage: `url(${m.avatar})` }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <p
                className="m-0 text-xs leading-[18px] text-pretty"
                style={{
                  ['--rui-sc-c' as string]: 'var(--muted-foreground)',
                  color: 'var(--muted-foreground)',
                }}
              >
                {currentText && (
                  <StreamedWords
                    text={currentText.body}
                    startIndex={titleWordsCount + 2}
                    streamKey={`${currentItem.id}-${streamKey}-b`}
                  />
                )}
              </p>
            </div>

            {/* Action Bar */}
            <div
              data-chrome="true"
              className={`flex items-center gap-2 transition-[padding] duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
                isModern ? 'px-3.5 py-2.5' : 'pt-1.5'
              }`}
            >
              <div className="flex min-w-px flex-1 items-center gap-2">
                <button
                  type="button"
                  data-action="accept"
                  data-tip="Accept"
                  data-kbd="↵"
                  aria-label="Accept suggestion"
                  onClick={() => {
                    stopDemo();
                    handleAccept();
                  }}
                  className={`rui-sc-btn rui-sc-primary relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-primary bg-primary text-primary-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--background))] active:scale-[0.92] focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
                    simBtn === 'accept' ? 'sim-hover sim-press' : ''
                  }`}
                >
                  <Check />
                </button>

                <button
                  type="button"
                  data-action="dismiss"
                  data-tip="Dismiss"
                  data-kbd="Esc"
                  aria-label="Dismiss suggestion"
                  onClick={() => {
                    stopDemo();
                    handleDismiss();
                  }}
                  className={`rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
                    simBtn === 'dismiss' ? 'sim-hover sim-press' : ''
                  }`}
                >
                  <X />
                </button>

                <button
                  type="button"
                  data-action="copy"
                  data-tip={copied ? 'Copied' : 'Copy'}
                  data-kbd="C"
                  aria-label="Copy suggestion"
                  onClick={() => {
                    stopDemo();
                    handleCopy();
                  }}
                  className={`rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
                    simBtn === 'copy' ? 'sim-hover sim-press' : ''
                  }`}
                >
                  {copied ? <Check className="text-emerald-600" /> : <Copy />}
                </button>

                <button
                  type="button"
                  data-action="regenerate"
                  data-tip="Regenerate"
                  data-kbd="R"
                  aria-label="Regenerate suggestion"
                  onClick={() => {
                    stopDemo();
                    handleRegenerate();
                  }}
                  className={`rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
                    simBtn === 'regenerate' ? 'sim-hover sim-press' : ''
                  }`}
                >
                  <RefreshCw className={thinking ? 'animate-spin' : ''} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-action="prev"
                  data-tip="Previous"
                  data-kbd="←"
                  aria-label="Previous suggestion"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    stopDemo();
                    handlePrev();
                  }}
                  className="rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0"
                >
                  <ChevronLeft />
                </button>

                <button
                  type="button"
                  data-action="next"
                  data-tip="Next"
                  data-kbd="→"
                  aria-label="Next suggestion"
                  disabled={activeIndex >= queue.length - 1}
                  onClick={() => {
                    stopDemo();
                    handleNext();
                  }}
                  className={`rui-sc-btn relative inline-flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-[0.5px] border-border bg-background text-foreground shadow-[var(--shadow-xs)] outline-none transition-[background-color,transform,translate,scale,rotate,opacity,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.92] disabled:cursor-default disabled:opacity-50 disabled:hover:bg-background focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
                    simBtn === 'next' ? 'sim-hover sim-press' : ''
                  }`}
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Undo Pill */}
      {undoInfo && (
        <div className="mt-3 flex items-center gap-2 rounded-full border-[0.5px] border-border bg-background px-3 py-1 text-xs text-muted-foreground shadow-[var(--shadow-sm)]">
          <span>
            Suggestion {undoInfo.action}.
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="rui-sc-btn inline-flex h-5 cursor-pointer items-center justify-center rounded-full border-[0.5px] border-border bg-background px-2 text-[11px] font-440 text-foreground shadow-[var(--shadow-xs)] hover:bg-muted"
          >
            Undo
          </button>
        </div>
      )}

      {demoPlaying && (
        <span className="sr-only" aria-live="polite">
          Playing scripted demo
        </span>
      )}
    </div>
  );
}
