import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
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
  Power,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { COMPONENTS_META } from '../data/componentsMeta';
import { DemoHandle, REGISTRY } from '../components/registry/registry';
import { useTheme } from '../components/shell/ThemeContext';
import { PlaceholderPage } from './PlaceholderPage';

export function ComponentDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { uiStyle, setCustomizeOpen } = useTheme();
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [expanded, setExpanded] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(true);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const demoRef = useRef<DemoHandle>(null);

  useEffect(() => {
    setDemoEnabled(true);
    setDemoPlaying(true);
  }, [slug]);

  const meta = COMPONENTS_META[slug];
  const Comp = REGISTRY[slug];

  if (!meta && !Comp) {
    return <PlaceholderPage />;
  }

  const title = meta?.title ?? slug;
  const description = meta?.description ?? '';
  const category = meta?.category ?? 'Components';
  const tags = meta?.tags?.length
    ? meta.tags
    : [category, 'Classic · Modern', 'Keyboard ready', 'Reduced motion', 'Light · Dark'];

  const pascalName = slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

  const codeSnippet = `import { ${pascalName} } from "@/refined/components/${slug}";

export function Example() {
  return <${pascalName} variant="${uiStyle}" />;
}`;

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
            <span>{category}</span>
            <span>/</span>
            <span className="font-440 text-foreground">{title}</span>
          </div>

          <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
            {title}
          </h1>

          {description && (
            <p className="text-[15px] leading-6 text-muted-foreground">{description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {tags.map((badge) => (
              <span
                key={badge}
                className="hairline rounded-[6px] bg-sidebar px-2 py-0.5 text-muted-foreground"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* Main Preview / Code Stage */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="hairline inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-background px-2.5 text-xs font-440 text-foreground shadow-[var(--shadow-xs)] hover:bg-sidebar"
              >
                <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                <span>Customize</span>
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
            <>
              <div className="hairline overflow-visible rounded-[12px] bg-sidebar/40">
                <div
                  className={`flex items-center justify-center p-4 transition-all sm:p-8 ${
                    expanded ? 'min-h-[520px]' : 'min-h-[360px]'
                  }`}
                >
                  <div
                    className={
                      viewport === 'mobile'
                        ? 'flex w-[375px] max-w-full justify-center'
                        : 'flex w-full justify-center'
                    }
                  >
                    {Comp ? (
                      <Comp
                        key={slug}
                        variant={uiStyle}
                        autoplay={demoEnabled}
                        demoRef={demoRef}
                        onDemoChange={setDemoPlaying}
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Demo Control Bar */}
              <div className="flex flex-col items-center gap-4 pt-1 sm:flex-row sm:justify-center sm:gap-8">
                <p
                  className="m-0 flex items-center gap-2 px-1 text-xs leading-4 text-muted-foreground"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${
                      demoEnabled && demoPlaying
                        ? 'bg-[#16a34a]'
                        : 'bg-muted-foreground/40'
                    }`}
                  />
                  <span>
                    {!demoEnabled
                      ? 'Demo is off'
                      : demoPlaying
                      ? 'Demo is playing'
                      : 'Demo paused'}
                  </span>
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    disabled={!demoEnabled}
                    onClick={() => {
                      if (demoPlaying) {
                        demoRef.current?.pause?.();
                        setDemoPlaying(false);
                      } else {
                        demoRef.current?.play?.();
                        setDemoPlaying(true);
                      }
                    }}
                    className="group flex cursor-pointer items-center gap-2 rounded-[6px] text-xs leading-4 text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground disabled:cursor-default disabled:opacity-50 disabled:hover:text-muted-foreground"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-[6px] border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-[var(--dur-fast)] group-hover:bg-sidebar-accent group-disabled:group-hover:bg-background">
                      {demoPlaying ? (
                        <Pause className="size-3.5" strokeWidth={1.5} />
                      ) : (
                        <Play className="size-3.5" strokeWidth={1.5} />
                      )}
                    </span>
                    <span>{demoPlaying ? 'Pause Demo' : 'Play Demo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!demoEnabled) setDemoEnabled(true);
                      demoRef.current?.replay?.();
                      setDemoPlaying(true);
                    }}
                    className="group flex cursor-pointer items-center gap-2 rounded-[6px] text-xs leading-4 text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-[6px] border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-[var(--dur-fast)] group-hover:bg-sidebar-accent">
                      <RotateCcw className="size-3.5" strokeWidth={1.5} />
                    </span>
                    <span>Replay</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={!demoEnabled}
                    onClick={() => {
                      if (demoEnabled) {
                        demoRef.current?.stop?.();
                        setDemoEnabled(false);
                        setDemoPlaying(false);
                      } else {
                        setDemoEnabled(true);
                        setDemoPlaying(true);
                      }
                    }}
                    className="group flex cursor-pointer items-center gap-2 rounded-[6px] text-xs leading-4 text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-[6px] border-[0.5px] border-border bg-background text-foreground shadow-xs transition-colors duration-[var(--dur-fast)] group-hover:bg-sidebar-accent">
                      <Power className="size-3.5" strokeWidth={1.5} />
                    </span>
                    <span>{demoEnabled ? 'Turn Demo Off' : 'Turn Demo On'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <pre className="hairline font-mono-ui overflow-x-auto rounded-[12px] bg-sidebar p-4 text-xs leading-5 text-foreground">
              <code>{codeSnippet}</code>
            </pre>
          )}
        </section>

        {/* Usage */}
        <section id="usage" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">Usage</h2>
          <pre className="hairline font-mono-ui overflow-x-auto rounded-[10px] bg-sidebar p-4 text-xs leading-5 text-foreground">
            <code>{codeSnippet}</code>
          </pre>
        </section>

        {/* Modern Style Comparison */}
        <section id="examples" className="space-y-3">
          <h2 className="text-lg font-440 text-foreground">
            {uiStyle === 'classic' ? 'Modern style' : 'Classic style'}
          </h2>
          <div className="hairline flex min-h-[260px] items-center justify-center rounded-[12px] bg-sidebar/40 p-6">
            {Comp ? (
              <Comp variant={uiStyle === 'classic' ? 'modern' : 'classic'} />
            ) : null}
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
            <a href="#usage" className="text-muted-foreground transition-colors hover:text-foreground">
              Usage
            </a>
            <a href="#examples" className="text-muted-foreground transition-colors hover:text-foreground">
              Examples
            </a>
          </nav>
        </div>
      </aside>
    </div>
  );
}
