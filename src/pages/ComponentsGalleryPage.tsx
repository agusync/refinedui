import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMPONENT_TABS, SIDEBAR_GROUPS } from '../data/navigation';
import {
  DEFAULT_MODELS,
  DEFAULT_SUGGESTIONS,
  SuggestionCards,
} from '../components/registry/SuggestionCards';
import { useTheme } from '../components/shell/ThemeContext';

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
          const isSuggestionCards = item.href === '/components/ai-suggestion-cards';
          return (
            <div
              key={item.href}
              className="hairline group relative flex flex-col overflow-hidden rounded-[12px] bg-sidebar/40 transition-colors hover:bg-sidebar/70"
            >
              {/* Preview stage */}
              <div className="flex min-h-[268px] items-center justify-center p-6">
                {isSuggestionCards ? (
                  <div className="w-full">
                    <SuggestionCards
                      items={DEFAULT_SUGGESTIONS}
                      variant={uiStyle}
                      models={DEFAULT_MODELS}
                    />
                  </div>
                ) : (
                  <div className="flex w-full max-w-[320px] flex-col gap-2.5 rounded-[10px] border-[0.5px] border-border bg-background p-4 shadow-[var(--shadow-sm)]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-440 text-foreground">{item.title}</span>
                      {item.isNew && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-440 text-muted-foreground">
                          New
                        </span>
                      )}
                    </div>
                    <div className="h-2 w-3/4 rounded-full bg-muted" />
                    <div className="h-2 w-1/2 rounded-full bg-muted/70" />
                  </div>
                )}
              </div>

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
