import React, {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  AtSign,
  AudioWaveform,
  Code,
  Mic,
  Plus,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  AddMenu,
  ComposerAction,
  ComposerActionGroup,
  ComposerMention,
  ComposerModel,
  ComposerSkill,
  DemoHandle,
  MentionMenu,
  ModelFusionMenu,
  ModelStack,
  SkillBadge,
  SkillsMenu,
  prefersReducedMotion,
  useResolvedStyle,
} from './composer-menus-1';

export type {
  ComposerAction,
  ComposerActionGroup,
  ComposerMention,
  ComposerModel,
  ComposerSkill,
  DemoHandle,
};

export interface ComposerHandle {
  setText: (text: string) => void;
  focus: () => void;
}

export interface ComposerSubmitPayload {
  text: string;
  mentions: ComposerMention[];
  skill?: ComposerSkill;
  models: ComposerModel[];
}

export interface AiPromptComposerProps {
  variant?: 'classic' | 'modern';
  example?: string;
  mentions?: ComposerMention[];
  peopleLabel?: string;
  skills?: ComposerSkill[];
  models?: ComposerModel[];
  defaultModels?: string[];
  actions?: ComposerActionGroup[];
  onAction?: (action: ComposerAction) => void;
  onSubmit?: (payload: ComposerSubmitPayload) => void;
  onVoiceMode?: () => void;
  onDictateChange?: (listening: boolean) => void;
  dictation?: string;
  autoplay?: boolean;
  quiet?: boolean;
  menusAbove?: boolean;
  handleRef?: React.Ref<ComposerHandle>;
  demoRef?: React.Ref<DemoHandle>;
  onDemoChange?: (playing: boolean) => void;
  className?: string;
}

type MenuId = 'plus' | 'mention' | 'skills' | 'models';

const MENU_WIDTHS: Record<MenuId, number> = {
  plus: 248,
  mention: 320,
  skills: 340,
  models: 320,
};

const MESH_BORDER_BG =
  'url(data:image/webp;base64,UklGRnABAABXRUJQVlA4IGQBAACwCQCdASpgAEAAPmEokEYkMCGnrBOcQgAMCWIArDNCijycrH3lAvXnjM7gOevpWD9LEVWSODozNpE14pm6wUkefpwAkzSbCJzLFcaPhjmXWenj8gjQAAD+9t9TG1yveClZJ1ZL0hfh7s3ZOZjMmnSp19v0Q4keJ66sXfK2bgl5j8WynJ38nR1el4TY92N53l+TY/g81cQRoDudZkqYB3K939LI8WoXmigsGdPymRonjnKpZ9ODCvRZHDZVfyD7+XF1hTfdHwJNpj2I4z80gmY2P4DhO6yRudDaTGdwfP27jJnrLyX5KLLBNX3IQ+sC3i+qLI6iA0gvggxFv7WcQkKgULO2SU0GoqlivpVomWoP0AzOp4HSUro7mrOWTgXGkB/Me6VwdjBUdA59ElJbYBsqPGQuibkZr6WgwsaA2MlkIDIzizytnnIdqj1/Cn6R4gTpWcc7v4yBb5wCQk5bYxCL/8AAAA==) center / 160% auto';

const SEND_MESH_BG =
  'url(data:image/webp;base64,UklGRhQBAABXRUJQVlA4IAgBAAAQCQCdASowABsAPl0mj0UjoiGVVvw4BcS2AE6ZQjubzf8L/YEqX9L+/G0IkphM4W2Ae6ssbvg5wGc/OSaTwKbFpQf/U69eV599B/y+Y19g8wAA+pWsTScDFhJYMTfGn1pwH5W+3v/D25Hi8W7VIlKyVz//N/O/69fHz/8D9XTJCltWhIJ0H5fx0NZ3dHyfxc2maUcnjIoU003IeIrvZaqescWaXdAMdHcCTAQpUyWJcjMjCd2fx3e+zQud9ZUtna9OHu+88zZUCVd1HJn5K4oZehbbefBNIm+xFaL9Tg+PwjT+VM9KY73YgSvHOaBhmqKJ5JCEhz1YG8rQY9NQallzi62zUSwAAAA=)';

const ICON_PROPS = { strokeWidth: 1, absoluteStrokeWidth: true };
const FOCUS_RING =
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--focus)]';
const TOOLBAR_BTN = `flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--control-radius)] text-sm leading-5 text-muted-foreground transition-colors duration-[var(--dur-fast)] hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground [&.sim-hover]:bg-muted ${FOCUS_RING}`;

function useTooltip(containerRef: React.RefObject<HTMLElement | null>) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const timerRef = useRef<number>(0);

  const showFromEl = useCallback(
    (el: HTMLElement | null, immediate = false) => {
      const container = containerRef.current;
      const text = el?.getAttribute('data-tip');
      if (!el || !container || !text) return;
      window.clearTimeout(timerRef.current);
      const place = () => {
        const er = el.getBoundingClientRect();
        const cr = container.getBoundingClientRect();
        setTip({
          text,
          x: er.left - cr.left + er.width / 2,
          y: er.top - cr.top - 6,
        });
      };
      if (immediate || tip) {
        place();
      } else {
        timerRef.current = window.setTimeout(place, 450);
      }
    },
    [containerRef, tip]
  );

  const hide = useCallback(() => {
    window.clearTimeout(timerRef.current);
    setTip(null);
  }, []);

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
    onFocusCapture: (e: React.FocusEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (btn) showFromEl(btn, true);
    },
    onBlurCapture: () => hide(),
  };

  const node = tip ? (
    <div
      role="tooltip"
      aria-hidden="true"
      className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full rounded-sm bg-foreground px-2 py-1 text-[11px] leading-4 font-440 whitespace-nowrap text-background shadow-sm transition-opacity duration-150 ease-out"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.text}
    </div>
  ) : null;

  return { handlers, node, hide };
}

export function AiPromptComposer({
  variant,
  example = 'Example: Summarise my latest customer contract with Acme',
  mentions = [],
  peopleLabel = 'People',
  skills = [],
  models = [],
  defaultModels = [],
  actions = [],
  onAction,
  onSubmit,
  onVoiceMode,
  onDictateChange,
  dictation,
  autoplay = false,
  quiet = false,
  menusAbove = false,
  handleRef,
  demoRef,
  onDemoChange,
  className = '',
}: AiPromptComposerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const triggerRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});

  const tip = useTooltip(rootRef);
  const resolvedStyle = useResolvedStyle(rootRef, variant);
  const isModern = resolvedStyle === 'modern';
  const id = useId();

  const [text, setText] = useState('');
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [mountedMenu, setMountedMenu] = useState<MenuId | null>(null);
  const closeTimerRef = useRef<number>(0);

  const setMenuState = useCallback((next: MenuId | null) => {
    setOpenMenu(next);
    window.clearTimeout(closeTimerRef.current);
    if (next) {
      setMountedMenu(next);
    } else {
      closeTimerRef.current = window.setTimeout(() => setMountedMenu(null), 160);
    }
  }, []);

  const renderedMenu = openMenu ?? mountedMenu;

  const [selectedMentions, setSelectedMentions] = useState<ComposerMention[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<ComposerSkill | undefined>(undefined);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>(defaultModels);
  const [dictating, setDictating] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const demoPlayingRef = useRef(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [demoRunKey, setDemoRunKey] = useState(0);
  const [menuLeft, setMenuLeft] = useState(0);

  const say = useCallback((msg: string) => {
    if (!demoPlayingRef.current) setLiveMsg(msg);
  }, []);

  const selectedModels = models.filter((m) => selectedModelIds.includes(m.id));

  useImperativeHandle(handleRef, () => ({
    setText: (nextText: string) => {
      setText(nextText);
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        el?.focus({ preventScroll: true });
        el?.setSelectionRange(nextText.length, nextText.length);
      });
    },
    focus: () => textareaRef.current?.focus({ preventScroll: true }),
  }));

  const closeMenu = useCallback(
    (restore = false) => {
      setMenuState(null);
      if (restore && openMenu) {
        const target = restoreFocusRef.current?.isConnected
          ? restoreFocusRef.current
          : textareaRef.current;
        target?.focus({ preventScroll: true });
      }
    },
    [openMenu, setMenuState]
  );

  const toggleMenu = useCallback(
    (menu: MenuId) => {
      if (openMenu === menu) {
        closeMenu(true);
        return;
      }
      const trigger = triggerRefs.current[menu];
      const root = rootRef.current;
      if (trigger && root) {
        setMenuLeft(trigger.getBoundingClientRect().left - root.getBoundingClientRect().left);
      }
      const activeEl = document.activeElement as HTMLElement | null;
      if (!menuWrapRef.current?.contains(activeEl)) {
        restoreFocusRef.current = activeEl;
      }
      setMenuState(menu);
    },
    [closeMenu, openMenu, setMenuState]
  );

  // Outside click closes menu
  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setMenuState(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [openMenu, setMenuState]);

  const handleMention = useCallback(
    (m: ComposerMention) => {
      const insertion = `@${m.name} `;
      const el = textareaRef.current;
      const start = el?.selectionStart ?? text.length;
      const end = el?.selectionEnd ?? text.length;
      setText(text.slice(0, start) + insertion + text.slice(end));
      requestAnimationFrame(() => {
        el?.focus({ preventScroll: true });
        el?.setSelectionRange(start + insertion.length, start + insertion.length);
      });
      setSelectedMentions((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
      setMenuState(null);
      say(`Mentioned ${m.name}.`);
    },
    [say, setMenuState, text]
  );

  const handleSkill = useCallback(
    (s: ComposerSkill) => {
      const removing = selectedSkill?.id === s.id;
      setSelectedSkill(removing ? undefined : s);
      setMenuState(null);
      textareaRef.current?.focus({ preventScroll: true });
      say(removing ? 'Skill removed.' : `Skill: ${s.label}.`);
    },
    [say, selectedSkill, setMenuState]
  );

  const handleModelsChange = useCallback(
    (ids: string[], toggled?: ComposerModel) => {
      setSelectedModelIds(ids);
      if (toggled) {
        const on = ids.includes(toggled.id);
        say(
          `${toggled.name} ${on ? 'on' : 'off'}. ${ids.length} ${
            ids.length === 1 ? 'model' : 'models'
          } selected.`
        );
      } else {
        say('Models reset.');
      }
    },
    [say]
  );

  const toggleModel = useCallback(
    (m: ComposerModel) => {
      const next = selectedModelIds.includes(m.id)
        ? selectedModelIds.filter((id) => id !== m.id)
        : [...selectedModelIds, m.id];
      handleModelsChange(next, m);
    },
    [handleModelsChange, selectedModelIds]
  );

  // Waveform bars (48 bars, 90ms cadence)
  const [waveBars, setWaveBars] = useState<number[]>(() => Array.from({ length: 48 }, () => 0.2));
  useEffect(() => {
    if (!dictating || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      setWaveBars((prev) => [...prev.slice(1), 0.15 + 0.85 * Math.random()]);
    }, 90);
    return () => window.clearInterval(timer);
  }, [dictating]);

  const toggleDictation = useCallback(() => {
    const next = !dictating;
    setDictating(next);
    setMenuState(null);
    onDictateChange?.(next);
    say(next ? 'Listening.' : 'Stopped listening.');
    if (!next) textareaRef.current?.focus({ preventScroll: true });
  }, [dictating, onDictateChange, say, setMenuState]);

  const effectiveText = dictating && dictation != null ? dictation : text;

  const submitPrompt = useCallback(() => {
    const trimmed = effectiveText.trim();
    if (!trimmed) return;
    if (dictating) toggleDictation();
    onSubmit?.({
      text: trimmed,
      mentions: selectedMentions.filter((m) => trimmed.includes(`@${m.name}`)),
      skill: selectedSkill,
      models: selectedModels,
    });
    setText('');
    setSelectedMentions([]);
    say('Sent.');
  }, [dictating, effectiveText, onSubmit, say, selectedMentions, selectedModels, selectedSkill, toggleDictation]);

  // Fallback auto-sizing when field-sizing: content is unsupported
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el || CSS.supports('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [effectiveText]);

  // Focus first item when menu opens (except during autoplay)
  useEffect(() => {
    if (openMenu && !demoPlayingRef.current) {
      requestAnimationFrame(() =>
        menuWrapRef.current
          ?.querySelector<HTMLElement>('input, [data-item]')
          ?.focus({ preventScroll: true })
      );
    }
  }, [openMenu]);

  // 16s mesh border gradient drift
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const target = isModern ? rootRef.current : boxRef.current;
    const anim = target?.animate(
      [
        { backgroundPosition: '0% 0%, 0% 20%' },
        { backgroundPosition: '0% 0%, 100% 40%' },
        { backgroundPosition: '0% 0%, 100% 90%' },
        { backgroundPosition: '0% 0%, 0% 70%' },
        { backgroundPosition: '0% 0%, 0% 20%' },
      ],
      { duration: 16000, iterations: Infinity, easing: 'ease-in-out' }
    );
    return () => anim?.cancel();
  }, [isModern]);

  // Demo controls & scripted story
  const actionsRef = useRef({
    openMenu: toggleMenu,
    setMenu: setMenuState,
    mention: handleMention,
    chooseSkill: handleSkill,
    toggleModel,
    toggleListening: toggleDictation,
    submit: submitPrompt,
    setText,
    mentions,
    skills,
    models,
  });

  useLayoutEffect(() => {
    actionsRef.current = {
      openMenu: toggleMenu,
      setMenu: setMenuState,
      mention: handleMention,
      chooseSkill: handleSkill,
      toggleModel,
      toggleListening: toggleDictation,
      submit: submitPrompt,
      setText,
      mentions,
      skills,
      models,
    };
  });

  const resetDemoState = useCallback(() => {
    setText('');
    setMenuState(null);
    setSelectedMentions([]);
    setSelectedSkill(undefined);
    setSelectedModelIds(defaultModels);
    setDictating(false);
  }, [defaultModels, setMenuState]);

  const stopDemo = useCallback(() => {
    if (!demoPlayingRef.current) return;
    demoPlayingRef.current = false;
    setDemoPlaying(false);
    onDemoChange?.(false);
    if (dictating) setDictating(false);
  }, [dictating, onDemoChange]);

  const replayDemo = useCallback(() => {
    stopDemo();
    resetDemoState();
    setDemoRunKey((k) => k + 1);
  }, [resetDemoState, stopDemo]);

  useImperativeHandle(demoRef, () => ({
    play: replayDemo,
    pause: stopDemo,
    replay: replayDemo,
    reset: () => {
      stopDemo();
      resetDemoState();
    },
  }));

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    demoPlayingRef.current = true;
    setDemoPlaying(true);
    onDemoChange?.(true);

    let alive = true;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (alive && demoPlayingRef.current ? resolve() : reject('stop')), ms)
      );

    const typeText = async (str: string, prefix = '') => {
      for (let i = 1; i <= str.length; i++) {
        actionsRef.current.setText(prefix + str.slice(0, i));
        await wait(32);
      }
    };

    (async () => {
      try {
        await wait(1200);
        while (alive && demoPlayingRef.current) {
          const cur = actionsRef.current;
          cur.openMenu('mention');
          await wait(1300);
          const agent = actionsRef.current.mentions.find((m) => m.kind === 'agent');
          if (agent) actionsRef.current.mention(agent);
          await wait(500);
          await typeText(
            'which accounts had the biggest drop in usage this month?',
            agent ? `@${agent.name} ` : ''
          );
          await wait(900);
          actionsRef.current.openMenu('skills');
          await wait(1300);
          const skill =
            actionsRef.current.skills.find((s) => s.id === 'churn') ??
            actionsRef.current.skills[0];
          if (skill) actionsRef.current.chooseSkill(skill);
          await wait(900);
          actionsRef.current.openMenu('models');
          await wait(1100);
          const firstModel = actionsRef.current.models[0];
          if (firstModel) actionsRef.current.toggleModel(firstModel);
          await wait(1300);
          actionsRef.current.setMenu(null);
          await wait(900);
          actionsRef.current.submit();
          await wait(1800);
          if (firstModel) actionsRef.current.toggleModel(firstModel);
          if (skill) actionsRef.current.chooseSkill(skill);
          await wait(1400);
        }
      } catch {
        // stopped
      }
    })();

    return () => {
      alive = false;
      demoPlayingRef.current = false;
      setDemoPlaying(false);
    };
  }, [autoplay, demoRunKey, onDemoChange]);

  const meshBorderCls =
    'border-4 border-transparent [background:linear-gradient(var(--background),var(--background))_padding-box,var(--rui-mesh)_border-box]';
  const dictatingBorderCls =
    dictating &&
    '[background:linear-gradient(var(--background),var(--background))_padding-box,linear-gradient(var(--destructive),var(--destructive))_border-box] border-[1.5px]';

  const innerBox = (
    <div
      ref={boxRef}
      className={`@container relative flex flex-col rounded-2xl p-2.5 transition-[border-color] duration-[var(--dur-slow)] ease-[var(--ease-out)] ${
        quiet
          ? 'gap-3.5 border-[0.5px] border-border bg-sidebar shadow-[0_1px_2px_-1px_rgb(0_0_0/.1),0_1px_3px_0_rgb(0_0_0/.1)] focus-within:border-[color-mix(in_oklab,var(--foreground)_25%,var(--border))]'
          : isModern
            ? 'gap-6 border-[0.5px] border-border bg-background shadow-xs'
            : `gap-6 ${meshBorderCls}`
      } ${dictatingBorderCls || ''}`}
    >
      {/* Input row */}
      <div className={`flex items-start gap-3 px-2 ${quiet ? 'pt-1.5' : 'pt-2'}`}>
        <label htmlFor={`${id}-box`} className="sr-only">
          Message
        </label>
        <textarea
          id={`${id}-box`}
          ref={textareaRef}
          rows={1}
          value={effectiveText}
          readOnly={dictating && dictation != null}
          placeholder={dictating ? '' : example}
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
                toggleMenu('mention');
              }
              return;
            }
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submitPrompt();
            } else if (e.key === 'Escape' && dictating) {
              e.preventDefault();
              toggleDictation();
            }
          }}
          aria-describedby={`${id}-hint`}
          data-focus-caret="true"
          className={`w-full flex-1 resize-none ${
            quiet ? 'min-h-[24px] py-0.5' : 'min-h-5'
          } max-h-[200px] bg-transparent text-sm leading-5 text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground`}
        />
        {!text && example && !dictating && (
          <kbd
            aria-hidden="true"
            className="mt-0.5 inline-flex h-4 shrink-0 items-center rounded-xs border-[0.5px] border-border bg-background px-1 font-sans text-[10px] leading-4 text-muted-foreground shadow-xs"
          >
            Tab
          </kbd>
        )}
        <span id={`${id}-hint`} className="sr-only">
          Enter sends, Shift+Enter adds a line, Tab fills in the example, @ mentions someone.
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2">
        {dictating ? (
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
              {waveBars.map((bar, idx) => (
                <span
                  key={idx}
                  className="w-[3px] shrink-0 rounded-full bg-muted-foreground/60 transition-[height] duration-100"
                  style={{ height: `${Math.round(20 * bar)}px` }}
                />
              ))}
            </span>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto @max-[400px]:gap-1">
            <div className="flex items-center gap-1.5 @max-[400px]:gap-0.5">
              {actions.length > 0 && (
                <button
                  ref={(el) => {
                    triggerRefs.current.plus = el;
                  }}
                  type="button"
                  aria-label="Add"
                  data-tip="Add"
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'plus'}
                  onClick={() => toggleMenu('plus')}
                  data-trigger="plus"
                  className={TOOLBAR_BTN}
                >
                  <Plus {...ICON_PROPS} />
                </button>
              )}
              {mentions.length > 0 && (
                <button
                  ref={(el) => {
                    triggerRefs.current.mention = el;
                  }}
                  type="button"
                  aria-label="Mention"
                  data-tip="Mention"
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === 'mention'}
                  onClick={() => toggleMenu('mention')}
                  data-trigger="mention"
                  className={TOOLBAR_BTN}
                >
                  <AtSign {...ICON_PROPS} />
                </button>
              )}
            </div>

            {(actions.length > 0 || mentions.length > 0) &&
              (skills.length > 0 || models.length > 0) && (
                <span
                  aria-hidden="true"
                  className="h-[18px] w-px shrink-0 bg-border @max-[400px]:hidden"
                />
              )}

            <div className="flex items-center gap-1.5 @max-[400px]:gap-0.5">
              {skills.length > 0 && (
                <button
                  ref={(el) => {
                    triggerRefs.current.skills = el;
                  }}
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === 'skills'}
                  onClick={() => toggleMenu('skills')}
                  data-trigger="skills"
                  className={`${TOOLBAR_BTN} pr-2.5 pl-2 @max-[480px]:px-2 ${
                    selectedSkill ? 'text-foreground' : ''
                  }`}
                >
                  {selectedSkill ? (
                    <SkillBadge skill={selectedSkill} size={16} className="[&_svg]:!text-white" />
                  ) : (
                    <Code {...ICON_PROPS} />
                  )}
                  <span className="whitespace-nowrap @max-[480px]:sr-only">
                    {selectedSkill ? selectedSkill.label : 'Skills'}
                  </span>
                </button>
              )}
              {models.length > 0 && (
                <button
                  ref={(el) => {
                    triggerRefs.current.models = el;
                  }}
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={openMenu === 'models'}
                  onClick={() => toggleMenu('models')}
                  data-trigger="models"
                  className={`${TOOLBAR_BTN} pr-2.5 pl-2 @max-[480px]:px-2`}
                >
                  <ModelStack models={selectedModels.length ? selectedModels : models.slice(0, 3)} />
                  <span className="whitespace-nowrap @max-[480px]:sr-only">Model Fusion</span>
                  {selectedModels.length > 0 && (
                    <span className="sr-only">, {selectedModels.length} selected</span>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2 @max-[400px]:gap-1">
          <div className="flex items-center gap-1.5 @max-[400px]:gap-0.5">
            {!dictating && onVoiceMode && (
              <button
                type="button"
                aria-label="Voice mode"
                data-tip="Voice mode"
                onClick={onVoiceMode}
                className={TOOLBAR_BTN}
              >
                <AudioWaveform {...ICON_PROPS} />
              </button>
            )}
            <button
              type="button"
              aria-label={dictating ? 'Stop dictating' : 'Dictate'}
              data-tip={dictating ? 'Stop dictating' : 'Dictate'}
              aria-pressed={dictating}
              onClick={() => {
                stopDemo();
                if (onDictateChange || dictating) toggleDictation();
              }}
              data-trigger="mic"
              className={`${TOOLBAR_BTN} ${
                dictating ? 'bg-destructive-subtle [&_svg]:text-destructive' : ''
              }`}
            >
              {dictating ? <Square {...ICON_PROPS} /> : <Mic {...ICON_PROPS} />}
            </button>
          </div>

          <span aria-hidden="true" className="h-[18px] w-px bg-border @max-[400px]:hidden" />

          <button
            type="button"
            aria-label="Send"
            data-tip="Send"
            onClick={() => {
              stopDemo();
              submitPrompt();
            }}
            disabled={!effectiveText.trim()}
            className={`grid size-8 cursor-pointer place-items-center rounded-[var(--control-radius)] bg-cover bg-center text-white shadow-xs transition-[opacity,transform,translate,scale,rotate,background-color] duration-[var(--dur-fast)] active:scale-95 disabled:cursor-default disabled:opacity-50 ${
              quiet ? 'bg-foreground text-background disabled:bg-muted-foreground disabled:opacity-100' : ''
            } ${FOCUS_RING}`}
            style={quiet ? undefined : { backgroundImage: SEND_MESH_BG }}
          >
            {quiet ? (
              <Send strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
            ) : (
              <Sparkles
                strokeWidth={1.5}
                absoluteStrokeWidth
                className="size-4 drop-shadow-[0_1px_1px_rgb(0_0_0/.25)]"
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      {...tip.handlers}
      data-style={resolvedStyle}
      data-menu={openMenu ?? undefined}
      onPointerDown={stopDemo}
      className={`rui-composer relative w-full max-w-[660px] rounded-2xl transition-[box-shadow] duration-[var(--dur-slow)] ease-[var(--ease-out)] ${
        !quiet ? 'focus-within:shadow-[0_25px_50px_-12px_rgb(199_53_207/.13)]' : ''
      } ${
        isModern && !quiet
          ? `rounded-[calc(var(--radius)+10px*var(--radius-grow))] bg-sidebar p-1 ${meshBorderCls} [background:linear-gradient(var(--sidebar),var(--sidebar))_padding-box,var(--rui-mesh)_border-box]`
          : ''
      } ${className}`}
      style={{ '--rui-mesh': MESH_BORDER_BG } as React.CSSProperties}
    >
      {tip.node}
      {innerBox}
      {renderedMenu && (
        <div
          ref={menuWrapRef}
          inert={!openMenu || undefined}
          onKeyDown={(e) => {
            if (e.key === 'Tab') closeMenu();
          }}
          className={`absolute z-40 max-w-full ${
            menusAbove ? 'bottom-[calc(100%+8px)]' : 'top-[calc(100%+8px)]'
          }`}
          style={{
            left: `max(0px, min(${menuLeft}px, 100% - min(${MENU_WIDTHS[renderedMenu]}px, 100%)))`,
          }}
        >
          {renderedMenu === 'plus' && (
            <AddMenu
              variant={resolvedStyle}
              closing={!openMenu}
              groups={actions.map((g) => ({
                ...g,
                items: g.items.map((item) =>
                  item.id === 'skills' && models.length > 0 && !item.trailing
                    ? { ...item, trailing: <ModelStack models={models} /> }
                    : item
                ),
              }))}
              onSelect={(action) => {
                if (action.id === 'skills') {
                  toggleMenu('skills');
                } else if (action.id === 'tag') {
                  toggleMenu('mention');
                } else {
                  setMenuState(null);
                  onAction?.(action);
                }
              }}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'mention' && (
            <MentionMenu
              variant={resolvedStyle}
              closing={!openMenu}
              mentions={mentions}
              peopleLabel={peopleLabel}
              onSelect={handleMention}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'skills' && (
            <SkillsMenu
              variant={resolvedStyle}
              closing={!openMenu}
              skills={skills}
              value={selectedSkill?.id ?? ''}
              onSelect={handleSkill}
              onClose={() => closeMenu(true)}
            />
          )}
          {renderedMenu === 'models' && (
            <ModelFusionMenu
              variant={resolvedStyle}
              closing={!openMenu}
              models={models}
              value={selectedModelIds}
              resetTo={defaultModels}
              onChange={handleModelsChange}
              onClose={() => closeMenu(true)}
            />
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}
