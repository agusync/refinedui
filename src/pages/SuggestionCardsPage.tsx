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
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import {
  DEFAULT_MODELS,
  DEFAULT_SUGGESTIONS,
  DemoHandle,
  SuggestionCards,
} from '../components/registry/SuggestionCards';
import { useTheme } from '../components/shell/ThemeContext';

const TOC = [
  { href: '#whats-included', label: "What's included", indent: false },
  { href: '#installation', label: 'Installation', indent: false },
  { href: '#usage', label: 'Usage', indent: false },
  { href: '#examples', label: 'Examples', indent: false },
  { href: '#modern-style', label: 'Modern style', indent: true },
  { href: '#regenerate-from-your-own-model', label: 'Regenerate from your own model', indent: true },
  { href: '#without-model-avatars', label: 'Without model avatars', indent: true },
  { href: '#the-empty-state', label: 'The empty state', indent: true },
  { href: '#anatomy', label: 'Anatomy', indent: false },
  { href: '#api-reference', label: 'API reference', indent: false },
  { href: '#suggestioncards', label: 'SuggestionCards', indent: true },
  { href: '#suggestion', label: 'Suggestion', indent: true },
  { href: '#model', label: 'Model', indent: true },
  { href: '#keyboard', label: 'Keyboard', indent: false },
  { href: '#accessibility', label: 'Accessibility', indent: false },
  { href: '#motion', label: 'Motion', indent: false },
  { href: '#when-to-use', label: 'When to use', indent: false },
];

const USAGE_CODE = `import { SuggestionCards } from '@/components/registry/SuggestionCards';

export function InboxSuggestions() {
  return (
    <SuggestionCards
      items={suggestions}
      variant="classic"
      models={[
        { name: 'Claude', avatar: '/figma/avatar-claude.webp' },
        { name: 'GPT', avatar: '/figma/avatar-gpt.webp' },
        { name: 'Gemini', avatar: '/figma/avatar-gemini.webp' },
      ]}
      onAccept={(item) => console.log('Accepted', item.id)}
      onDismiss={(item) => console.log('Dismissed', item.id)}
    />
  );
}`;

export function SuggestionCardsPage() {
  const { uiStyle, setUiStyle } = useTheme();
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [expanded, setExpanded] = useState(false);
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
            <span className="font-440 text-foreground">AI Suggestion Cards</span>
          </div>

          <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
            AI Suggestion Cards
          </h1>

          <p className="text-[15px] leading-6 text-muted-foreground">
            A stack of AI-drafted suggestions people can accept, dismiss, copy, regenerate and browse. Text streams in as the model writes it, every action has a shortcut, and a scripted story demo shows it off until someone takes over.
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
            <span className="font-mono-ui text-muted-foreground/80">v1.2.0 · Nov 29, 2026</span>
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
                onClick={() => demoRef.current?.replay()}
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
            <div
              className={`hairline flex items-center justify-center rounded-[12px] bg-sidebar/40 p-8 transition-all ${
                expanded ? 'min-h-[460px]' : 'min-h-[340px]'
              }`}
            >
              <div
                className={`w-full transition-all duration-[var(--dur-slow)] ease-[var(--ease-layout)] ${
                  viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
                }`}
              >
                <SuggestionCards
                  demoRef={demoRef}
                  autoplay
                  items={DEFAULT_SUGGESTIONS}
                  variant={uiStyle}
                  models={DEFAULT_MODELS}
                />
              </div>
            </div>
          ) : (
            <pre className="hairline font-mono-ui overflow-x-auto rounded-[12px] bg-sidebar p-4 text-xs leading-5 text-foreground">
              <code>{USAGE_CODE}</code>
            </pre>
          )}
        </section>

        {/* What's included */}
        <section id="whats-included" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            What&apos;s included
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Two files power the component: <code className="font-mono-ui text-xs">SuggestionCards.tsx</code> (stack state, streaming word spans, keyboard handlers, demo runner) and <code className="font-mono-ui text-xs">suggestion-cards.css</code> (word reveal, shimmer, avatar pop, and reduced-motion rules).
          </p>
        </section>

        {/* Installation */}
        <section id="installation" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Installation
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Requires <code className="font-mono-ui text-xs">lucide-react</code> and the shared foundation tokens (<code className="font-mono-ui text-xs">--ai-gradient</code>, <code className="font-mono-ui text-xs">--dur-*</code>, <code className="font-mono-ui text-xs">--ease-*</code>).
          </p>
        </section>

        {/* Usage */}
        <section id="usage" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Usage
          </h2>
          <pre className="hairline font-mono-ui overflow-x-auto rounded-[10px] bg-sidebar p-4 text-xs leading-5 text-foreground">
            <code>{USAGE_CODE}</code>
          </pre>
        </section>

        {/* Examples */}
        <section id="examples" className="space-y-6 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Examples
          </h2>

          <div id="modern-style" className="space-y-2.5 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">Modern style</h3>
            <p className="text-sm text-muted-foreground">
              Set <code className="font-mono-ui text-xs">variant=&quot;modern&quot;</code> for a tinted shell around a raised content panel.
            </p>
            <div className="hairline flex min-h-[280px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <SuggestionCards
                items={DEFAULT_SUGGESTIONS}
                variant="modern"
                models={DEFAULT_MODELS}
              />
            </div>
          </div>

          <div id="regenerate-from-your-own-model" className="space-y-2.5 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">Regenerate from your own model</h3>
            <p className="text-sm text-muted-foreground">
              Pass <code className="font-mono-ui text-xs">onRegenerate</code> to fetch a fresh draft while the label shimmers and copy blurs.
            </p>
            <div className="hairline flex min-h-[260px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <SuggestionCards
                items={DEFAULT_SUGGESTIONS.slice(0, 2)}
                variant="classic"
                models={DEFAULT_MODELS}
                onRegenerate={async () => ({
                  title: 'Fresh draft from your endpoint',
                  body: 'Returned asynchronously from onRegenerate while the Suggestions label shimmered.',
                })}
              />
            </div>
          </div>

          <div id="without-model-avatars" className="space-y-2.5 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">Without model avatars</h3>
            <p className="text-sm text-muted-foreground">
              Omit <code className="font-mono-ui text-xs">models</code> or pass an empty array to keep the header clean.
            </p>
            <div className="hairline flex min-h-[250px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <SuggestionCards items={DEFAULT_SUGGESTIONS.slice(1, 3)} variant="classic" models={[]} />
            </div>
          </div>

          <div id="the-empty-state" className="space-y-2.5 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">The empty state</h3>
            <p className="text-sm text-muted-foreground">
              When all cards are accepted or dismissed, the stack settles into an empty state.
            </p>
            <div className="hairline flex min-h-[240px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
              <SuggestionCards items={[]} variant="classic" />
            </div>
          </div>
        </section>

        {/* Anatomy */}
        <section id="anatomy" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Anatomy
          </h2>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                  <th className="px-3.5 py-2.5 font-440">Part</th>
                  <th className="px-3.5 py-2.5 font-440">Layer</th>
                  <th className="px-3.5 py-2.5 font-440">What it does</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ['Label', 'Chrome', 'The gradient "Suggestions" label. It shimmers while the model works.'],
                  ['Title', 'Content', 'One line; long titles end in an ellipsis.'],
                  ['Model avatars', 'Content', 'Who drafted it. They pop in one by one and fan out on hover.'],
                  ['Body', 'Content', 'Two to four lines of context.'],
                  ['Actions', 'Chrome', 'Accept, Dismiss, Copy and Regenerate on the left; Previous and Next on the right.'],
                  ['Stack', 'Chrome', 'Up to three cards peek out behind the front one.'],
                  ['Undo pill', 'Chrome', 'Appears after Accept or Dismiss for about four seconds.'],
                ].map(([part, layer, desc]) => (
                  <tr key={part}>
                    <td className="px-3.5 py-2.5 font-440 text-foreground">{part}</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">{layer}</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* API reference */}
        <section id="api-reference" className="space-y-6 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            API reference
          </h2>

          <div id="suggestioncards" className="space-y-2 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">SuggestionCards</h3>
            <div className="hairline overflow-x-auto rounded-[10px]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                    <th className="px-3.5 py-2.5 font-440">Prop</th>
                    <th className="px-3.5 py-2.5 font-440">Type</th>
                    <th className="px-3.5 py-2.5 font-440">Default</th>
                    <th className="px-3.5 py-2.5 font-440">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ['items', 'Suggestion[]', '–', 'The suggestions to show, in order. The first one is on top.'],
                    ['variant', '"classic" | "modern"', '"classic"', 'Classic is one flat card. Modern puts the label and actions on a tinted shell and the content on a raised panel.'],
                    ['models', 'Model[]', '[]', 'Models that drafted the suggestion, shown as overlapping avatars that fan out on hover.'],
                    ['onAccept', '(item, text) => void', '–', 'Called when a suggestion is accepted (button or Enter).'],
                    ['onDismiss', '(item, text) => void', '–', 'Called when a suggestion is dismissed (button or Esc).'],
                    ['onCopy', '(item, text) => void', '–', 'Called after the title and body are copied to the clipboard.'],
                    ['onRegenerate', '(item, current) => Promise<SuggestionText | void>', '–', "Return a new draft to replace the current one. Without it, Regenerate moves to the item's next variant."],
                    ['autoplay', 'boolean', 'false', 'Play the scripted story demo until the visitor hovers, clicks or presses a key.'],
                    ['demoRef', 'Ref<DemoHandle>', '–', 'Drive the story demo from outside: play(), pause() and replay().'],
                    ['onDemoChange', '(playing: boolean) => void', '–', 'Called when the story demo starts or stops, including when someone takes over.'],
                    ['className', 'string', '–', 'Classes for the outer wrapper.'],
                  ].map(([prop, type, def, desc]) => (
                    <tr key={prop}>
                      <td className="font-mono-ui px-3.5 py-2.5 font-440 text-foreground">{prop}</td>
                      <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">{type}</td>
                      <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">{def}</td>
                      <td className="px-3.5 py-2.5 text-muted-foreground">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div id="suggestion" className="space-y-2 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">Suggestion</h3>
            <div className="hairline overflow-x-auto rounded-[10px]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                    <th className="px-3.5 py-2.5 font-440">Prop</th>
                    <th className="px-3.5 py-2.5 font-440">Type</th>
                    <th className="px-3.5 py-2.5 font-440">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="font-mono-ui px-3.5 py-2.5 font-440 text-foreground">id</td>
                    <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">string</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">A stable id, passed back in callbacks.</td>
                  </tr>
                  <tr>
                    <td className="font-mono-ui px-3.5 py-2.5 font-440 text-foreground">variants</td>
                    <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">SuggestionText[]</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">One or more drafts, each with a title and body. The first is shown first.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div id="model" className="space-y-2 scroll-mt-8">
            <h3 className="text-base font-440 text-foreground">Model</h3>
            <div className="hairline overflow-x-auto rounded-[10px]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                    <th className="px-3.5 py-2.5 font-440">Prop</th>
                    <th className="px-3.5 py-2.5 font-440">Type</th>
                    <th className="px-3.5 py-2.5 font-440">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="font-mono-ui px-3.5 py-2.5 font-440 text-foreground">name</td>
                    <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">string</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">Used in the tooltip and the accessible label.</td>
                  </tr>
                  <tr>
                    <td className="font-mono-ui px-3.5 py-2.5 font-440 text-foreground">avatar</td>
                    <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground">string</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">Image URL for the 16px avatar.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Keyboard */}
        <section id="keyboard" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Keyboard
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Focus the active card to use <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">Enter</kbd> (Accept), <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">Esc</kbd> (Dismiss), <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">C</kbd> (Copy), <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">R</kbd> (Regenerate), <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">←</kbd> (Previous), and <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-xs">→</kbd> (Next).
          </p>
        </section>

        {/* Accessibility */}
        <section id="accessibility" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Accessibility
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Uses <code className="font-mono-ui text-xs">aria-roledescription=&quot;suggestion&quot;</code>, labeled action buttons, visible focus rings (<code className="font-mono-ui text-xs">--focus</code>), and <code className="font-mono-ui text-xs">prefers-reduced-motion</code> overrides that collapse word streaming and shimmer.
          </p>
        </section>

        {/* Motion */}
        <section id="motion" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Motion
          </h2>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                  <th className="px-3.5 py-2.5 font-440">Moment</th>
                  <th className="px-3.5 py-2.5 font-440">What happens</th>
                  <th className="px-3.5 py-2.5 font-440">Timing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ['Next', 'The front card fades out to the left; the card behind slides forward into place.', '320ms · out'],
                  ['Previous', 'The front card tucks back into the stack and the earlier one comes in from the left.', '440ms · out'],
                  ['Accept', 'The card lifts up and away. An Undo pill appears below.', '420ms · out'],
                  ['Dismiss', 'The card swipes left with a slight tilt.', '340ms · out'],
                  ['Regenerate', 'The icon spins, the label shimmers and the text blurs while the model works.', '700ms · in-out'],
                  ['New text', "Words stream in from grey to full ink; the card's height follows.", '560ms per word, 22ms apart'],
                  ['Style change', 'Padding, radius and surfaces morph between Classic and Modern.', '420ms · layout'],
                ].map(([moment, what, timing]) => (
                  <tr key={moment}>
                    <td className="px-3.5 py-2.5 font-440 text-foreground">{moment}</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">{what}</td>
                    <td className="font-mono-ui px-3.5 py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                      {timing}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* When to use */}
        <section id="when-to-use" className="space-y-3 pb-8 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            When to use
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Use AI Suggestion Cards when an assistant proposes a short queue of next actions or drafts that a person can accept, dismiss, or regenerate one at a time.
          </p>
        </section>
      </article>

      {/* Right Content ToC */}
      <aside className="hidden w-[200px] shrink-0 xl:block">
        <div className="sticky top-2 space-y-3">
          <div className="flex items-center justify-between text-xs font-440 text-foreground">
            <span className="flex items-center gap-1.5">
              <List className="size-3.5 text-muted-foreground" />
              <span>Content</span>
            </span>
            <button
              type="button"
              aria-label="Back to top"
              onClick={scrollToTop}
              className="cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <ArrowUp className="size-3.5" />
            </button>
          </div>
          <nav className="flex flex-col border-l border-border pl-3">
            {TOC.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`py-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground ${
                  item.indent ? 'pl-3 text-xs' : ''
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
