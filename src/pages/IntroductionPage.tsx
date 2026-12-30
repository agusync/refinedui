import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Command, List } from 'lucide-react';

const TOC_ITEMS = [
  { href: '#what-refined-ui-is', label: 'What Refined UI is' },
  { href: '#the-six-product-lines', label: 'The six product lines' },
  { href: '#what-its-built-on', label: "What it's built on" },
  { href: '#the-standard-every-item-meets', label: 'The standard every item meets' },
  { href: '#how-to-read-an-item-page', label: 'How to read an item page' },
  { href: '#next-steps', label: 'Next steps' },
];

const PRODUCT_LINES = [
  {
    line: 'Components',
    what: 'A single piece of UI with its own behaviour, like AI Suggestion Cards or a prompt composer.',
    test: 'One piece, not a section.',
  },
  {
    line: 'Blocks',
    what: 'One section of a page, built from components, like Quick Overview or a pricing plan.',
    test: 'Never a whole page.',
  },
  {
    line: 'Screens',
    what: 'The content of a whole page, like Customers Table or Agent Chat.',
    test: 'It sits inside an app shell.',
  },
  {
    line: 'App shells',
    what: 'The frame around screens: navigation, sidebar, header and workspace layout, like CRM Agent 1 or Booking App 1.',
    test: 'No page content inside.',
  },
  {
    line: 'Animations',
    what: 'Animated illustrations, built as React and SVG so they follow your theme, like CRM Client Globe.',
    test: "It moves on its own and isn't UI.",
  },
  {
    line: 'Illustrations',
    what: 'Static illustrations, like the product windows and process steps.',
    test: "It doesn't move.",
  },
];

export function IntroductionPage() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector('[class*="overflow-y-auto"]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto flex max-w-[1040px] gap-12">
      <article className="min-w-0 flex-1 space-y-8">
        {/* Breadcrumb + Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <Command className="size-3.5" />
            <span>Docs</span>
            <span>/</span>
            <span className="font-440 text-foreground">Introduction</span>
          </div>
          <h1 className="text-[30px] leading-[1.2] font-440 tracking-[-0.3px] text-foreground">
            Introduction
          </h1>
          <p className="text-[15px] leading-6 text-muted-foreground">
            What Refined UI is, the six product lines, the standard every item meets and how to read an item page.
          </p>
        </div>

        {/* Section 1 */}
        <section id="what-refined-ui-is" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            What Refined UI is
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Refined UI is a library for teams building AI-native B2B SaaS apps. It covers the parts every product in this space needs, from a model picker or a stream of agent suggestions to full screens and the app frame around them.
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            Every item is source code you copy into your own Next.js project. Nothing is installed as a package and nothing phones home, so once an item is in your project it&apos;s yours to read, change and ship.
          </p>
          <p className="text-sm leading-6 text-muted-foreground">What you get:</p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              <strong className="font-440 text-foreground">Every item in all six product lines</strong>, built on one shared foundation of tokens, helpers and motion values.
            </li>
            <li>
              <strong className="font-440 text-foreground">The full source code</strong>, as a ZIP and in a private GitHub repo that you&apos;re invited to after purchase.
            </li>
            <li>
              <strong className="font-440 text-foreground">A local preview app</strong> in that repo, which shows every item running with its code, so you can try things before you copy them.
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section id="the-six-product-lines" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            The six product lines
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Each item belongs to exactly one line. The test in the last column decides which.
          </p>
          <div className="hairline overflow-x-auto rounded-[10px]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border bg-sidebar/60 text-muted-foreground">
                  <th className="px-3.5 py-2.5 font-440">Line</th>
                  <th className="px-3.5 py-2.5 font-440">What it is</th>
                  <th className="px-3.5 py-2.5 font-440">The test</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PRODUCT_LINES.map((row) => (
                  <tr key={row.line}>
                    <td className="px-3.5 py-2.5 align-top font-440 text-foreground whitespace-nowrap">
                      {row.line}
                    </td>
                    <td className="px-3.5 py-2.5 align-top text-muted-foreground">{row.what}</td>
                    <td className="px-3.5 py-2.5 align-top text-muted-foreground whitespace-nowrap">
                      {row.test}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            The first four fit together in a chain. Components build blocks, blocks build screens, and screens sit inside an app shell. When you copy a block or a screen, its page tells you what it uses, so you always know what else to bring along. To see everything at once,{' '}
            <Link to="/components" className="text-foreground underline underline-offset-4">
              All Components
            </Link>{' '}
            runs every component live in one gallery, and{' '}
            <Link to="/screens" className="text-foreground underline underline-offset-4">
              All Screens
            </Link>{' '}
            shows every screen at full size, one per row.
          </p>
        </section>

        {/* Section 3 */}
        <section id="what-its-built-on" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            What it&apos;s built on
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
            <li>Next.js 16 with the App Router, and React 19</li>
            <li>TypeScript throughout</li>
            <li>Tailwind CSS v4, with colour tokens that use shadcn/ui names, so items sit comfortably next to shadcn components</li>
            <li>Radix primitives where an item needs them, and Lucide icons</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section id="the-standard-every-item-meets" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            The standard every item meets
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              <strong className="font-440 text-foreground">Motion.</strong> Every change animates: containers grow instead of jumping, text streams in, and layout shifts are smooth. Everything shares the same timings and turns calm when reduced motion is on.
            </li>
            <li>
              <strong className="font-440 text-foreground">Keyboard and screen readers.</strong> Every action works from the keyboard, focus is always visible, and changes are announced.
            </li>
            <li>
              <strong className="font-440 text-foreground">Light and dark.</strong> Both themes are designed, not inverted.
            </li>
            <li>
              <strong className="font-440 text-foreground">Classic and Modern.</strong> Components with chrome and content come in two styles: one flat surface, or a tinted shell around a raised panel.
            </li>
            <li>
              <strong className="font-440 text-foreground">Tables you can rearrange.</strong> In every screen, drag a column&apos;s header to move it and its edge to resize it; the first columns stay docked while the rest scrolls.
            </li>
            <li>
              <strong className="font-440 text-foreground">Realistic content.</strong> Demos use believable product data and play a short scripted story, so you see an item working the way it would in your app.
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section id="how-to-read-an-item-page" className="space-y-3 scroll-mt-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            How to read an item page
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Every item page follows the same order, so once you&apos;ve read one you can scan the rest.
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              <strong className="font-440 text-foreground">Preview and Code.</strong> The live demo, with a style switch where it applies. The Code tab shows how you&apos;d use the item.
            </li>
            <li>
              <strong className="font-440 text-foreground">What&apos;s included.</strong> Every file in the item&apos;s folder, what it does and how long it is.
            </li>
            <li>
              <strong className="font-440 text-foreground">Installation and Usage.</strong> Where to copy the folder, what to install and a real-world example.
            </li>
            <li>
              <strong className="font-440 text-foreground">Examples.</strong> Common setups, each with a live preview and its props.
            </li>
            <li>
              <strong className="font-440 text-foreground">API reference, Keyboard, Accessibility and Motion.</strong> Every prop, shortcut and animation, written down.
            </li>
          </ul>
        </section>

        {/* Section 6 */}
        <section id="next-steps" className="space-y-3 scroll-mt-8 pb-8">
          <h2 className="text-[20px] leading-7 font-440 tracking-[-0.2px] text-foreground">
            Next steps
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/components"
              className="hairline flex items-center justify-between rounded-[10px] bg-card p-3.5 transition-colors hover:bg-sidebar"
            >
              <div>
                <p className="text-sm font-440 text-foreground">All Components</p>
                <p className="text-xs text-muted-foreground">Every component, running live in one gallery.</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
            <Link
              to="/components/ai-suggestion-cards"
              className="hairline flex items-center justify-between rounded-[10px] bg-card p-3.5 transition-colors hover:bg-sidebar"
            >
              <div>
                <p className="text-sm font-440 text-foreground">AI Suggestion Cards</p>
                <p className="text-xs text-muted-foreground">See a full item page.</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          </div>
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
            {TOC_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="py-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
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
