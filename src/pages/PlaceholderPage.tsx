import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SIDEBAR_GROUPS } from '../data/navigation';

export function PlaceholderPage() {
  const { pathname } = useLocation();
  const match = SIDEBAR_GROUPS.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.label }))
  ).find((item) => item.href === pathname);

  return (
    <div className="mx-auto max-w-[760px] space-y-5 py-4">
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <span>{match?.group ?? 'Refined UI'}</span>
        <span>/</span>
        <span className="font-440 text-foreground">{match?.title ?? pathname}</span>
      </div>
      <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
        {match?.title ?? 'Page'}
      </h1>
      <p className="text-sm leading-6 text-muted-foreground">
        Scaffolded inside the Refined UI App Shell. Open{' '}
        <Link to="/docs/introduction" className="text-foreground underline underline-offset-4">
          Introduction
        </Link>
        ,{' '}
        <Link to="/components" className="text-foreground underline underline-offset-4">
          All Components
        </Link>
        , or{' '}
        <Link
          to="/components/ai-suggestion-cards"
          className="text-foreground underline underline-offset-4"
        >
          AI Suggestion Cards
        </Link>{' '}
        to see the full cloned pages.
      </p>
      <Link
        to="/components"
        className="hairline inline-flex h-8 items-center gap-2 rounded-[8px] bg-background px-3 text-xs font-440 text-foreground hover:bg-sidebar"
      >
        <ArrowLeft className="size-3.5" />
        <span>Back to All Components</span>
      </Link>
    </div>
  );
}
