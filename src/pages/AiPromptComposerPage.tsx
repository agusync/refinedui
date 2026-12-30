import React, { useRef, useState } from 'react';
import {
  ArrowUp,
  Code2,
  Eye,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { AiPromptComposer, DemoHandle } from '../components/registry/AiPromptComposer';
import {
  DEFAULT_ACTIONS,
  DEFAULT_MENTIONS,
  DEFAULT_MODELS,
  DEFAULT_SKILLS,
} from '../components/registry/composer-menus-1';
import { useTheme } from '../components/shell/ThemeContext';

const TOC = [
  { href: '#whats-included', label: "What's included", indent: false },
  { href: '#installation', label: 'Installation', indent: false },
  { href: '#usage', label: 'Usage', indent: false },
  { href: '#examples', label: 'Examples', indent: false },
  { href: '#modern-style', label: 'Modern style', indent: true },
  { href: '#just-the-box', label: 'Just the box', indent: true },
  { href: '#anatomy', label: 'Anatomy', indent: false },
  { href: '#api-reference', label: 'API reference', indent: false },
  { href: '#keyboard', label: 'Keyboard', indent: false },
  { href: '#accessibility', label: 'Accessibility', indent: false },
  { href: '#motion', label: 'Motion', indent: false },
  { href: '#when-to-use', label: 'When to use', indent: false },
  { href: '#changelog', label: 'Changelog', indent: false },
];

const USAGE_CODE = `import { AiPromptComposer } from "@/refined/components/ai-prompt-composer-1"

export function Ask() {
  return (
    <AiPromptComposer
      example="Example: Summarise my latest customer contract with Acme"
      mentions={[
        { id: "rune", name: "Rune", role: "CRM assistant", kind: "agent" },
        { id: "jane", name: "Jane Moore", role: "Workspace admin", kind: "person" },
      ]}
      skills={skills}
      models={models}
      defaultModels={["sonnet"]}
      actions={plusMenu}
      onSubmit={({ text, mentions, skill, models }) =>
        sendToAgent({ text, mentions, skill, models })
      }
      onDictateChange={(on) => (on ? speech.start() : speech.stop())}
      dictation={speech.transcript}
    />
  )
}`;

export function AiPromptComposerPage() {
  const { uiStyle, setUiStyle } = useTheme();
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [expanded, setExpanded] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoOff, setDemoOff] = useState(false);
  const demoRef = useRef<DemoHandle>(null);

  const scrollToTop = () => {
    document.querySelector('[class*="overflow-y-auto"]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto flex max-w-[1040px] gap-12">
      <article className="min-w-0 flex-1 space-y-10">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <LayoutGrid className="size-3.5" />
            <span>Components</span>
            <span>/</span>
            <span>AI patterns</span>
            <span>/</span>
            <span className="font-440 text-foreground">AI Prompt Composer 1</span>
          </div>

          <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
            AI Prompt Composer 1
          </h1>

          <p className="text-[15px] leading-6 text-muted-foreground">
            Where people ask your agents for things: a text box that grows, @mentions for agents and people, Skills, Model Fusion to answer with several models at once, dictation with a live waveform, and Send. Tab fills in the example.
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              'AI patterns',
              'Classic · Modern',
              'Keyboard ready',
              'Reduced motion',
              'Light · Dark',
            ].map((badge) => (
              <span
                key={badge}
                className="hairline rounded-[6px] bg-sidebar px-2 py-0.5 text-muted-foreground"
              >
                {badge}
              </span>
            ))}
            <span className="font-mono-ui text-muted-foreground/80">v1.1.0 · Dec 19, 2026</span>
          </div>
        </div>

        {/* Main Preview / Code Stage */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Preview / Code */}
            <div className="hairline inline-flex h-8 items-center rounded-[8px] bg-sidebar p-0.5">
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-440 transition-colors ${
                  tab === 'preview'
                    ? 'bg-background text-foreground shadow-[var(--shadow-xs)]'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Eye className="size-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('code')}
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-440 transition-colors ${
                  tab === 'code'
                    ? 'bg-background text-foreground shadow-[var(--shadow-xs)]'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Code2 className="size-3.5" />
                <span>Code</span>
              </button>
            </div>

            {/* Stage Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUiStyle(uiStyle === 'classic' ? 'modern' : 'classic')}
                className="hairline inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-background px-2.5 text-xs font-440 text-foreground shadow-[var(--shadow-xs)] hover:bg-sidebar"
              >
                <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                <span className="capitalize">{uiStyle}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDemoOff(false);
                  demoRef.current?.replay();
                }}
                className="hairline inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-background px-2.5 text-xs font-440 text-foreground shadow-[var(--shadow-xs)] hover:bg-sidebar"
              >
                <RefreshCw className="size-3.5 text-muted-foreground" />
                <span>Replay</span>
              </button>

              <div className="hairline hidden h-8 items-center rounded-[8px] bg-sidebar p-0.5 sm:inline-flex">
                <button
                  type="button"
                  aria-label="Desktop viewport"
                  onClick={() => setViewport('desktop')}
                  className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[6px] ${
                    viewport === 'desktop'
                      ? 'bg-background text-foreground shadow-[var(--shadow-xs)]'
                      : 'text-muted-foreground'
                  }`}
                >
                  <Monitor className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mobile viewport"
                  onClick={() => setViewport('mobile')}
                  className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[6px] ${
                    viewport === 'mobile'
                      ? 'bg-background text-foreground shadow-[var(--shadow-xs)]'
                      : 'text-muted-foreground'
                  }`}
                >
                  <Smartphone className="size-3.5" />
                </button>
              </div>

              <button
                type="button"
                aria-label="Toggle fullscreen preview"
                onClick={() => setExpanded((v) => !v)}
                className="hairline inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] bg-background text-muted-foreground shadow-[var(--shadow-xs)] hover:text-foreground"
              >
                {expanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
              </button>
            </div>
          </div>

          {tab === 'preview' ? (
            <div className="hairline overflow-visible rounded-[12px] bg-sidebar/40">
              <div
                className={`flex items-center justify-center p-8 transition-all ${
                  expanded ? 'min-h-[540px]' : 'min-h-[420px]'
                }`}
              >
                <div className={viewport === 'mobile' ? 'w-[375px] max-w-full' : 'w-full flex justify-center'}>
                  <AiPromptComposer
                    variant={uiStyle}
                    mentions={DEFAULT_MENTIONS}
                    skills={DEFAULT_SKILLS}
                    models={DEFAULT_MODELS}
                    defaultModels={['opus', 'sonnet']}
                    actions={DEFAULT_ACTIONS}
                    onVoiceMode={() => {}}
                    onDictateChange={() => {}}
                    autoplay={!demoOff}
                    demoRef={demoRef}
                    onDemoChange={setDemoPlaying}
                  />
                </div>
              </div>

              {/* Demo bar */}
              {!demoOff && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t-[0.5px] border-border bg-background px-3 py-3 text-xs">
                  <span className="text-muted-foreground">
                    {demoPlaying ? 'Demo is playing' : 'Demo paused, try it yourself'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        demoPlaying ? demoRef.current?.pause() : demoRef.current?.play()
                      }
                      className="hairline inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] bg-background px-2 text-xs text-foreground hover:bg-muted"
                    >
                      {demoPlaying ? (
                        <>
                          <Pause className="size-3" />
                          <span>Pause Demo</span>
                        </>
                      ) : (
                        <>
                          <Play className="size-3" />
                          <span>Play Demo</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => demoRef.current?.replay()}
                      className="hairline inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] bg-background px-2 text-xs text-foreground hover:bg-muted"
                    >
                      <RefreshCw className="size-3" />
                      <span>Replay</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        demoRef.current?.reset?.();
                        setDemoOff(true);
                      }}
                      className="hairline inline-flex h-7 cursor-pointer items-center rounded-[6px] bg-background px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      Turn Demo Off
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <pre className="hairline font-mono-ui overflow-x-auto rounded-[12px] bg-sidebar p-4 text-xs leading-5 text-foreground">
              <code>{USAGE_CODE}</code>
            </pre>
          )}
        </section>

        {/* What's included */}
        <section id="whats-included" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">What&apos;s included</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Two folders power the component: <code className="font-mono-ui text-foreground">AiPromptComposer.tsx</code> (the box, toolbar, menu placement, dictation, keyboard and story demo) and <code className="font-mono-ui text-foreground">composer-menus-1/</code> (Add, Mention, Skills and Model Fusion menus).
          </p>
        </section>

        {/* Installation */}
        <section id="installation" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Installation</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Requires <code className="font-mono-ui text-foreground">lucide-react</code>, Tailwind CSS v4, and the shared foundation tokens (<code className="font-mono-ui text-foreground">--dur-*</code>, <code className="font-mono-ui text-foreground">--ease-*</code>, <code className="font-mono-ui text-foreground">--control-radius</code>).
          </p>
        </section>

        {/* Usage */}
        <section id="usage" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Usage</h2>
          <pre className="hairline font-mono-ui overflow-x-auto rounded-[10px] bg-sidebar p-4 text-xs leading-5 text-foreground">
            <code>{USAGE_CODE}</code>
          </pre>
        </section>

        {/* Examples */}
        <section id="examples" className="space-y-8">
          <h2 className="text-lg font-440 text-foreground">Examples</h2>

          <div id="modern-style" className="space-y-3">
            <h3 className="text-base font-440 text-foreground">Modern style</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              The box sits raised in a tinted shell, and the shell carries the mesh border.
            </p>
            <div className="hairline flex min-h-[280px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <AiPromptComposer
                variant="modern"
                mentions={DEFAULT_MENTIONS}
                skills={DEFAULT_SKILLS}
                models={DEFAULT_MODELS}
                defaultModels={['opus', 'sonnet']}
                actions={DEFAULT_ACTIONS}
                onVoiceMode={() => {}}
                onDictateChange={() => {}}
              />
            </div>
          </div>

          <div id="just-the-box" className="space-y-3">
            <h3 className="text-base font-440 text-foreground">Just the box</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Without mentions, skills, models or actions, the toolbar keeps only dictation and Send.
            </p>
            <div className="hairline flex min-h-[220px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <AiPromptComposer
                variant={uiStyle}
                onDictateChange={() => {}}
              />
            </div>
          </div>
        </section>

        {/* Anatomy */}
        <section id="anatomy" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Anatomy</h2>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-sidebar text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-440">Part</th>
                  <th className="px-4 py-2.5 font-440">Layer</th>
                  <th className="px-4 py-2.5 font-440">What it does</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {[
                  ['Box', 'Content', 'Grows with the text. The example sits in it as a placeholder with a Tab hint.'],
                  ['+ menu', 'Chrome', 'Suggestions (upload, skills and models, tag someone, apps) and things to browse.'],
                  ['@ menu', 'Chrome', 'Search agents and people; picking one adds "@Name".'],
                  ['Skills', 'Chrome', 'Search skills; the chosen one shows on the button.'],
                  ['Model Fusion', 'Chrome', 'Tick one or more models; their avatars show on the button.'],
                  ['Voice and mic', 'Chrome', 'Voice mode, and dictation with a live waveform.'],
                  ['Send', 'Chrome', 'A mesh-gradient button; off while the box is empty.'],
                ].map(([part, layer, desc]) => (
                  <tr key={part}>
                    <td className="px-4 py-2.5 font-440 text-foreground">{part}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{layer}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* API Reference */}
        <section id="api-reference" className="space-y-6">
          <h2 className="text-lg font-440 text-foreground">API reference</h2>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-sidebar text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-440">Prop</th>
                  <th className="px-4 py-2.5 font-440">Type</th>
                  <th className="px-4 py-2.5 font-440">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ['variant', '"classic" | "modern"', 'Classic is a white box with a mesh-gradient border. Modern raises the box inside a tinted shell.'],
                  ['example', 'string', 'The placeholder. Tab fills it in when the box is empty.'],
                  ['mentions', 'ComposerMention[]', 'Agents and people for the @ menu.'],
                  ['skills', 'ComposerSkill[]', 'The Skills menu. A chosen skill shows on the button.'],
                  ['models', 'ComposerModel[]', 'Model Fusion: pick one or more; avatars show on the button.'],
                  ['defaultModels', 'string[]', 'Models picked at the start, by id.'],
                  ['actions', 'ComposerActionGroup[]', 'The + menu, in labelled groups.'],
                  ['onSubmit', '(payload) => void', 'Enter or Send. The box clears afterwards.'],
                  ['onVoiceMode', '() => void', 'Shows the waveform button to start a voice conversation.'],
                  ['onDictateChange / dictation', '(listening) => void / string', 'Mic dictation control and live transcript.'],
                  ['quiet', 'boolean', 'Calmer box for the bottom of a chat: no mesh border or glow, grey fill, plain Send.'],
                  ['menusAbove', 'boolean', 'Open menus above the box when it sits at the bottom of a page.'],
                  ['autoplay / demoRef / onDemoChange', 'boolean / Ref / (playing) => void', 'Scripted story demo and external controls.'],
                ].map(([prop, type, desc]) => (
                  <tr key={prop}>
                    <td className="font-mono-ui px-4 py-2.5 font-440 text-foreground">{prop}</td>
                    <td className="font-mono-ui px-4 py-2.5 text-muted-foreground">{type}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Keyboard */}
        <section id="keyboard" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Keyboard</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">↵</kbd> Send (<kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">Shift+Enter</kbd> adds a line), <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">Tab</kbd> fills in the example when empty, <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">@</kbd> opens the mention menu, <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">↑</kbd> <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">↓</kbd> navigate menus, <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">Esc</kbd> closes a menu or stops dictating.
          </p>
        </section>

        {/* Accessibility */}
        <section id="accessibility" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Accessibility</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Searchable comboboxes for @mentions and Skills, checkbox group for Model Fusion, polite live-region announcements for selections, dictation, and sending, and <code className="font-mono-ui text-foreground">prefers-reduced-motion</code> overrides for the mesh drift and waveform.
          </p>
        </section>

        {/* Motion */}
        <section id="motion" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Motion</h2>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-sidebar text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-440">Moment</th>
                  <th className="px-4 py-2.5 font-440">What happens</th>
                  <th className="px-4 py-2.5 font-440">Timing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ['Focus', 'A soft pink glow grows under the composer.', '420ms · out'],
                  ['Dictating', 'The border turns red and a waveform scrolls with the voice.', '90ms per bar'],
                  ['Mesh border', 'The mesh gradient drifts around the border.', '16s · loop'],
                  ['Menus', 'Open below (or above) their button.', '240ms · out'],
                ].map(([m, w, t]) => (
                  <tr key={m}>
                    <td className="px-4 py-2.5 font-440 text-foreground">{m}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{w}</td>
                    <td className="font-mono-ui px-4 py-2.5 text-muted-foreground">{t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* When to use */}
        <section id="when-to-use" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">When to use</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Use it for asking agents for work (summaries, drafts, checks), choosing who answers (an agent, teammate, or several models), and places where people dictate as often as they type.
          </p>
        </section>

        {/* Changelog */}
        <section id="changelog" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Changelog</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-440 text-foreground">v1.1.0</span> (Dec 19, 2026) — Added <code className="font-mono-ui text-foreground">quiet</code> and <code className="font-mono-ui text-foreground">menusAbove</code>.
            </p>
            <p>
              <span className="font-440 text-foreground">v1.0.0</span> (Nov 30, 2026) — First release.
            </p>
          </div>
        </section>
      </article>

      {/* Right TOC */}
      <aside className="hidden w-[180px] shrink-0 xl:block">
        <div className="sticky top-16 space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-440">
              <List className="size-3.5" />
              <span>Content</span>
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground"
            >
              <ArrowUp className="size-3" />
              <span>Top</span>
            </button>
          </div>
          <nav className="flex flex-col space-y-1.5 border-l border-border pl-3 text-xs">
            {TOC.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-muted-foreground transition-colors hover:text-foreground ${
                  item.indent ? 'pl-2.5' : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </aside>
    </div>
  );
}
