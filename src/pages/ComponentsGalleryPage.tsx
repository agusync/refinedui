import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMPONENT_TABS, SIDEBAR_GROUPS } from '../data/navigation';
import { REGISTRY } from '../components/registry/registry';
import { useTheme } from '../components/shell/ThemeContext';

function LazyPreview({
  slug,
  variant,
}: {
  slug: string;
  variant: 'classic' | 'modern';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Comp = REGISTRY[slug];

  return (
    <div
      ref={ref}
      className="flex min-h-[268px] w-full items-center justify-center overflow-hidden p-6"
    >
      {visible && Comp ? (
        <div className="flex w-full items-center justify-center">
          <Comp variant={variant} />
        </div>
      ) : (
        <div className="h-24 w-48 animate-pulse rounded-[10px] bg-muted/40" />
      )}
    </div>
  );
}

export function ComponentsGalleryPage() {
  const { uiStyle } = useTheme();
  const [activeTab, setActiveTab] = useState('all');

  const componentItems = useMemo(() => {
    const group = SIDEBAR_GROUPS.find((g) => g.id === 'components');
    const items = (group?.items ?? []).filter((item) => item.href !== '/components');
    if (activeTab === 'all') return items;
    return items.filter((item) => item.category === activeTab);
  }, [activeTab]);

  return (
    <div className="mx-auto max-w-[1040px] space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <span>Components</span>
          <span>/</span>
          <span className="font-440 text-foreground">Gallery</span>
        </div>
        <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
          All Components
        </h1>
        <p className="max-w-[660px] text-[15px] leading-6 text-muted-foreground">
          The Refined UI component library: 104 components for AI-native B2B SaaS apps, each running live. Pick a tab to narrow them down, and open any card to try it and get the code.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="border-b border-border">
        <div
          role="tablist"
          aria-label="Component categories"
          className="-mb-px flex gap-6 overflow-x-auto pr-8 [mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)]"
        >
          {COMPONENT_TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 py-2.5 text-sm whitespace-nowrap transition-colors duration-[var(--dur-fast)] ${
                  selected
                    ? 'border-foreground font-440 text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-normal text-muted-foreground/80 tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gallery Grid */}
      <div role="tabpanel" className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {componentItems.map((item) => {
          const slug = item.href.replace('/components/', '');
          return (
            <div
              key={item.href}
              className="hairline group relative flex flex-col overflow-hidden rounded-[12px] bg-sidebar/40 transition-colors hover:bg-sidebar/70"
            >
              {/* Live Preview Stage */}
              <LazyPreview slug={slug} variant={uiStyle} />

              {/* Card footer */}
              <div className="flex items-center justify-between border-t border-border/70 bg-background px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-440 text-foreground">{item.title}</span>
                  {item.isNew && (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-440 text-muted-foreground">
                      New
                    </span>
                  )}
                </div>
                <Link
                  to={item.href}
                  aria-label={`Open ${item.title}`}
                  className="hairline inline-flex size-8 items-center justify-center rounded-[8px] bg-background text-foreground transition-colors hover:bg-sidebar-accent"
                >
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
