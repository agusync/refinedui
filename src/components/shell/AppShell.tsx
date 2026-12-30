import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlignLeft,
  AlignRight,
  BookOpen,
  Blocks,
  Box,
  ChevronRight,
  Command,
  FileText,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutGrid,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Terminal,
  Type,
  Wand2,
  X,
  Accessibility,
  FolderTree,
  History,
} from 'lucide-react';
import { HEADER_NAV, SIDEBAR_GROUPS, NavItem } from '../../data/navigation';
import { COMPONENTS_META } from '../../data/componentsMeta';
import { useTheme, ThemePref, UiStyle, FontChoice } from './ThemeContext';

function getSidebarIcon(href: string, groupId: string) {
  if (href === '/docs/introduction') return <Command className="size-3.5 shrink-0" />;
  if (href === '/docs/getting-access') return <KeyRound className="size-3.5 shrink-0" />;
  if (href === '/docs/installation') return <Terminal className="size-3.5 shrink-0" />;
  if (href === '/docs/project-structure') return <FolderTree className="size-3.5 shrink-0" />;
  if (href === '/docs/changelog') return <History className="size-3.5 shrink-0" />;
  if (href === '/docs/updating') return <RefreshCw className="size-3.5 shrink-0" />;
  if (href === '/docs/theming') return <Palette className="size-3.5 shrink-0" />;
  if (href === '/docs/customization') return <SlidersHorizontal className="size-3.5 shrink-0" />;
  if (href === '/docs/typography') return <Type className="size-3.5 shrink-0" />;
  if (href === '/docs/motion') return <Wand2 className="size-3.5 shrink-0" />;
  if (href === '/docs/icons') return <Box className="size-3.5 shrink-0" />;
  if (href === '/docs/accessibility') return <Accessibility className="size-3.5 shrink-0" />;
  if (href === '/docs/faq') return <HelpCircle className="size-3.5 shrink-0" />;
  if (groupId === 'legal') return <Scale className="size-3.5 shrink-0" />;
  return null;
}

function getGroupIcon(groupId: string) {
  switch (groupId) {
    case 'components':
      return <LayoutGrid className="size-3.5 shrink-0" />;
    case 'blocks':
      return <Blocks className="size-3.5 shrink-0" />;
    case 'screens':
      return <Monitor className="size-3.5 shrink-0" />;
    case 'app-shells':
      return <Layers className="size-3.5 shrink-0" />;
    case 'animations':
      return <Sparkles className="size-3.5 shrink-0" />;
    case 'illustrations':
      return <FileText className="size-3.5 shrink-0" />;
    case 'help':
      return <HelpCircle className="size-3.5 shrink-0" />;
    case 'legal':
      return <BookOpen className="size-3.5 shrink-0" />;
    default:
      return null;
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    themePref,
    setThemePref,
    uiStyle,
    setUiStyle,
    radius,
    setRadius,
    fontChoice,
    setFontChoice,
    customizeOpen,
    setCustomizeOpen,
  } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(228);
  const [isResizing, setIsResizing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll main container to top on route change
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    setMobileMenuOpen(false);
    setSiteMenuOpen(false);
  }, [location.pathname]);

  // Global keyboard shortcuts: Cmd/Ctrl+K, C, G
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setCustomizeOpen(false);
        setMobileMenuOpen(false);
        setSiteMenuOpen(false);
        return;
      }
      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'c') {
        setCustomizeOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'g') {
        navigate('/pricing');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  // Sidebar drag resize
  useEffect(() => {
    if (!isResizing) return;
    const onMove = (e: MouseEvent) => {
      const next = Math.min(340, Math.max(196, e.clientX));
      setSidebarWidth(next);
    };
    const onUp = () => setIsResizing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isResizing]);

  const sectionLabel = useMemo(() => {
    if (location.pathname.startsWith('/components')) return 'Components';
    if (location.pathname.startsWith('/screens')) return 'Screens';
    if (location.pathname.startsWith('/blocks')) return 'Blocks';
    if (location.pathname.startsWith('/app-shells')) return 'App shells';
    if (location.pathname.startsWith('/animations')) return 'Animations';
    if (location.pathname.startsWith('/illustrations')) return 'Illustrations';
    if (location.pathname.startsWith('/pricing')) return 'Pricing';
    return 'Docs';
  }, [location.pathname]);

  const pageTitle = useMemo(() => {
    if (location.pathname === '/components') return 'All Components';
    if (location.pathname.startsWith('/components/')) {
      const slug = location.pathname.replace('/components/', '').split('/')[0];
      if (COMPONENTS_META[slug]?.title) return COMPONENTS_META[slug].title;
    }
    for (const g of SIDEBAR_GROUPS) {
      const hit = g.items.find((i) => i.href === location.pathname);
      if (hit) return hit.title;
    }
    if (location.pathname === '/pricing') return 'Pricing';
    return 'Introduction';
  }, [location.pathname]);

  const allSearchItems = useMemo(() => {
    const list: Array<NavItem & { group: string }> = [];
    for (const g of SIDEBAR_GROUPS) {
      for (const item of g.items) {
        list.push({ ...item, group: g.label });
      }
    }
    return list;
  }, []);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSearchItems.slice(0, 14);
    return allSearchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.href.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [allSearchItems, searchQuery]);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col">
      {/* Search button */}
      <div className="px-3 pt-2 pb-1">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="hairline flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] bg-background pr-1.5 pl-1.5 text-[13px] text-muted-foreground transition-colors duration-[var(--dur-fast)] hover:border-ring/60 hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5 shrink-0" />
            <span>Search</span>
          </span>
          <kbd className="font-mono-ui rounded px-1 text-[11px] text-muted-foreground/80">⌘ K</kbd>
        </button>
      </div>

      {/* Scrollable navigation list */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-3 pb-6">
        <nav aria-label="Sidebar" className="flex flex-col gap-3">
          {SIDEBAR_GROUPS.map((group) => {
            const collapsed = !!collapsedGroups[group.id];
            const groupIcon = getGroupIcon(group.id);
            return (
              <div key={group.id} className="flex flex-col">
                <button
                  type="button"
                  aria-expanded={!collapsed}
                  onClick={() => toggleGroup(group.id)}
                  className="group flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] px-2 text-xs font-440 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {groupIcon}
                    <span>{group.label}</span>
                    {typeof group.count === 'number' && (
                      <span className="text-[11px] font-normal text-muted-foreground/75 tabular-nums">
                        {group.count}
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground/60 transition-transform duration-[var(--dur-fast)]">
                    {collapsed ? '+' : '−'}
                  </span>
                </button>

                {!collapsed && (
                  <div className="mt-0.5 flex flex-col gap-0.5">
                    {group.items.map((item) => {
                      const active = location.pathname === item.href;
                      const icon = getSidebarIcon(item.href, group.id);
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          className={`flex h-7 items-center justify-between rounded-[7px] px-2 text-[13px] leading-5 transition-colors duration-[var(--dur-fast)] ${
                            active
                              ? 'hairline bg-background font-440 text-foreground shadow-[var(--shadow-xs)]'
                              : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {icon}
                            <span className="truncate">{item.title}</span>
                          </span>
                          {item.isNew && (
                            <span className="ml-1.5 shrink-0 rounded-full bg-muted px-1.5 py-0.2 text-[10px] font-440 text-muted-foreground">
                              New
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom theme switcher & hide sidebar */}
      <div className="flex items-center justify-between gap-2 border-t border-border/70 px-3 py-2.5">
        <div
          role="radiogroup"
          aria-label="Theme"
          className="hairline inline-flex h-7 items-center rounded-[8px] bg-background p-0.5 shadow-[var(--shadow-xs)]"
        >
          {(
            [
              { id: 'light', label: 'Light', icon: <Sun className="size-3.5" /> },
              { id: 'dark', label: 'Dark', icon: <Moon className="size-3.5" /> },
              { id: 'system', label: 'System', icon: <Monitor className="size-3.5" /> },
            ] as const
          ).map((opt) => {
            const checked = themePref === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={opt.label}
                onClick={() => setThemePref(opt.id as ThemePref)}
                className={`inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-[var(--dur-fast)] ${
                  checked
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.icon}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Hide sidebar"
          onClick={() => setSidebarOpen(false)}
          className="hairline inline-flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-background text-muted-foreground shadow-[var(--shadow-xs)] transition-colors duration-[var(--dur-fast)] hover:text-foreground"
        >
          <PanelLeftClose className="size-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-sidebar text-foreground">
      {/* Desktop Header (52px, lg+) */}
      <header className="hidden h-[52px] shrink-0 items-center gap-2 px-3 py-2 lg:flex">
        {/* Left: Logo + Breadcrumb */}
        <div className="flex h-8 min-w-0 flex-1 items-center gap-1">
          {!sidebarOpen && (
            <button
              type="button"
              aria-label="Show sidebar"
              onClick={() => setSidebarOpen(true)}
              className="hairline mr-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-background text-muted-foreground hover:text-foreground"
            >
              <PanelLeftOpen className="size-3.5" />
            </button>
          )}

          <Link aria-label="Refined UI docs home" className="rounded-[6px]" to="/docs/introduction">
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" className="block shrink-0">
              <defs>
                <linearGradient id="rui-logo-grad" x1="0.5" y1="0" x2="0.54" y2="1">
                  <stop offset="0.02" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.98" stopColor="#fff" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              <rect width="26" height="26" rx="6" fill="#0a0d12" />
              <rect width="26" height="26" rx="6" fill="url(#rui-logo-grad)" />
              <rect
                x="0.5415"
                y="0.5415"
                width="24.917"
                height="24.917"
                rx="5.4585"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.16"
                strokeWidth="1.083"
              />
              <rect
                x="5.3495"
                y="9.6825"
                width="15.301"
                height="6.635"
                rx="3.3175"
                fill="none"
                stroke="#fff"
                strokeWidth="2.031"
              />
            </svg>
          </Link>

          <div className="flex h-full items-center gap-2 p-2 text-sm leading-5 whitespace-nowrap">
            <Link
              className="text-muted-foreground transition-colors hover:text-foreground"
              to="/docs/introduction"
            >
              Refined UI
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="font-440 text-foreground">{sectionLabel}</span>
          </div>
        </div>

        {/* Center Nav */}
        <nav aria-label="Site" className="flex h-8 items-center gap-1">
          {HEADER_NAV.map((item) => {
            const active =
              item.href === '/components'
                ? location.pathname.startsWith('/components')
                : item.href === '/docs/introduction'
                ? location.pathname.startsWith('/docs') && location.pathname !== '/docs/changelog'
                : location.pathname === item.href;

            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-8 items-center rounded-[8px] border-[0.5px] px-2.5 text-sm leading-5 transition-colors duration-[var(--dur-fast)] ${
                  active
                    ? 'border-border bg-background text-primary shadow-[var(--shadow-xs)]'
                    : 'border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex h-8 min-w-0 flex-1 items-center justify-end gap-2">
          <button
            type="button"
            aria-expanded={customizeOpen}
            onClick={() => setCustomizeOpen((v) => !v)}
            className="hairline inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-background pr-2 pl-2.5 text-sm leading-5 whitespace-nowrap text-foreground shadow-[var(--shadow-xs)] transition-colors duration-[var(--dur-fast)] hover:bg-sidebar-accent"
          >
            <span>Customize</span>
            <kbd className="hairline font-mono-ui inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-background text-[10px] font-medium text-muted-foreground">
              C
            </kbd>
          </button>

          <Link
            to="/pricing"
            className="hairline inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-gradient-to-r from-foreground to-[#707070] pr-2 pl-2.5 text-sm leading-5 whitespace-nowrap text-background transition-all duration-[var(--dur-fast)] hover:brightness-110 dark:to-[#9a9a9a]"
          >
            <span>Get Access</span>
            <kbd className="hairline font-mono-ui inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-background text-[10px] font-medium text-muted-foreground">
              G
            </kbd>
          </Link>
        </div>
      </header>

      {/* Mobile Header (52px, <lg) */}
      <header className="flex h-[52px] shrink-0 items-center gap-2 px-3 py-2 lg:hidden">
        <Link className="flex min-w-0 flex-1 items-center gap-1 rounded-[6px]" to="/docs/introduction">
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 26 26" className="block shrink-0">
            <rect width="26" height="26" rx="6" fill="#0a0d12" />
            <rect width="26" height="26" rx="6" fill="url(#rui-logo-grad)" />
            <rect
              x="0.5415"
              y="0.5415"
              width="24.917"
              height="24.917"
              rx="5.4585"
              fill="none"
              stroke="#fff"
              strokeOpacity="0.16"
              strokeWidth="1.083"
            />
            <rect
              x="5.3495"
              y="9.6825"
              width="15.301"
              height="6.635"
              rx="3.3175"
              fill="none"
              stroke="#fff"
              strokeWidth="2.031"
            />
          </svg>
          <span className="truncate px-1.5 text-sm leading-5 tracking-[-0.48px] text-foreground">
            <span className="font-440">Refined</span> <span className="font-light">UI</span>
          </span>
        </Link>

        <div className="flex items-center justify-end gap-1">
          <Link
            to="/pricing"
            className="hairline inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[8px] bg-gradient-to-r from-foreground to-[#707070] pr-2 pl-2.5 text-sm leading-5 whitespace-nowrap text-background transition-all duration-[var(--dur-fast)] hover:brightness-110 dark:to-[#9a9a9a]"
          >
            <span>Get Access</span>
            <kbd className="hairline font-mono-ui inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-background text-[10px] font-medium text-muted-foreground">
              G
            </kbd>
          </Link>

          <button
            type="button"
            aria-label="Open site menu"
            aria-expanded={siteMenuOpen}
            onClick={() => setSiteMenuOpen(true)}
            className="hairline inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-background p-2 text-foreground transition-colors duration-[var(--dur-fast)] hover:bg-sidebar-accent"
          >
            <AlignRight className="size-4" />
          </button>
        </div>
      </header>

      {/* Body: Sidebar + Main Content */}
      <div className="relative flex min-h-0 flex-1">
        {/* Desktop Sidebar */}
        <aside
          style={{ width: sidebarOpen ? sidebarWidth : 0 }}
          className={`hidden shrink-0 overflow-hidden lg:block ${
            isResizing ? '' : 'transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-layout)]'
          }`}
        >
          <div style={{ width: sidebarWidth }} className="h-full">
            {renderSidebarBody()}
          </div>
        </aside>

        {/* Resize Handle */}
        {sidebarOpen && (
          <div
            role="separator"
            aria-orientation="vertical"
            onMouseDown={() => setIsResizing(true)}
            className="relative hidden w-0 shrink-0 lg:block"
          >
            <div className="absolute inset-y-0 -left-1 z-20 w-2 cursor-col-resize" />
          </div>
        )}

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 h-full w-[260px] border-r border-border bg-sidebar shadow-xl">
              {renderSidebarBody()}
            </div>
          </div>
        )}

        {/* Mobile Site Menu Drawer (right) */}
        {siteMenuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
            <div
              className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
              onClick={() => setSiteMenuOpen(false)}
            />
            <div className="relative z-10 flex h-full w-[min(300px,86vw)] flex-col border-l-[0.5px] border-border bg-sidebar shadow-lg">
              <div className="flex h-[52px] items-center justify-between border-b-[0.5px] border-border px-3">
                <span className="px-1.5 text-xs leading-4 font-440 text-muted-foreground">Menu</span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setSiteMenuOpen(false)}
                  className="hairline inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] bg-background p-2 text-foreground hover:bg-sidebar-accent"
                >
                  <X className="size-4" />
                </button>
              </div>
              <nav aria-label="Site" className="flex flex-col gap-1 p-3">
                {HEADER_NAV.map((item) => {
                  const active =
                    item.href === '/components'
                      ? location.pathname.startsWith('/components')
                      : item.href === '/docs/introduction'
                      ? location.pathname.startsWith('/docs') && location.pathname !== '/docs/changelog'
                      : location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setSiteMenuOpen(false)}
                      className={`flex h-9 items-center rounded-[8px] border-[0.5px] px-2.5 text-sm transition-colors ${
                        active
                          ? 'border-border bg-background text-primary'
                          : 'border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setSiteMenuOpen(false);
                    setCustomizeOpen(true);
                  }}
                  className="hairline mt-2 flex h-9 cursor-pointer items-center justify-between rounded-[8px] bg-background px-2.5 text-sm text-foreground hover:bg-sidebar-accent"
                >
                  <span>Customize</span>
                  <kbd className="hairline font-mono-ui inline-flex size-4 items-center justify-center rounded-[4px] bg-sidebar text-[10px] text-muted-foreground">
                    C
                  </kbd>
                </button>
              </nav>
            </div>
          </div>
        )}

        {/* Main Content Surface */}
        <div className="relative flex min-w-0 flex-1 pb-1 transition-[padding] duration-[var(--dur-slow)] ease-[var(--ease-layout)] lg:pr-1">
          <div
            ref={scrollRef}
            className="hairline relative flex-1 overflow-y-auto overscroll-contain rounded-[12px] bg-background [overflow-anchor:none]"
          >
            {/* Mobile Sticky Sub-bar */}
            <div className="sticky top-0 z-20 flex h-[52px] items-center gap-3 border-b-[0.5px] border-border bg-background/85 px-3 py-2 backdrop-blur-md lg:hidden">
              <button
                type="button"
                aria-label="Open docs menu"
                onClick={() => setMobileMenuOpen(true)}
                className="hairline inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-background p-2 text-foreground hover:bg-sidebar-accent"
              >
                <AlignLeft className="size-4" />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <Command className="size-4 shrink-0 text-muted-foreground" />
                <div className="flex min-w-0 items-center gap-2 text-sm leading-5 whitespace-nowrap">
                  <span className="text-muted-foreground">{sectionLabel}</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="truncate font-440 text-foreground">{pageTitle}</span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Search docs"
                onClick={() => setSearchOpen(true)}
                className="hairline inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-background p-2 text-foreground hover:bg-sidebar-accent"
              >
                <Search className="size-4" />
              </button>
            </div>
            <div className="mx-auto w-full px-4 py-6 sm:px-6 md:px-10 md:py-10">{children}</div>
          </div>

          {/* Customize Slide-over Drawer */}
          <div
            aria-hidden={!customizeOpen}
            className={`hairline absolute top-0 right-0 bottom-1 z-40 flex w-full flex-col overflow-hidden rounded-[12px] bg-background shadow-xl transition-[translate] duration-[var(--dur-slow)] ease-[var(--ease-layout)] sm:w-[var(--drawer-w)] lg:right-1 ${
              customizeOpen ? 'translate-x-0' : 'pointer-events-none translate-x-[calc(100%+8px)]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 id="customize-title" className="text-sm font-440 text-foreground">
                  Customization
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live preview tokens across every component.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close customization"
                onClick={() => setCustomizeOpen(false)}
                className="hairline inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] bg-background text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {/* Theme */}
              <div className="space-y-2">
                <span className="text-xs font-440 text-muted-foreground">Theme</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['light', 'dark', 'system'] as ThemePref[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setThemePref(t)}
                      className={`hairline h-8 cursor-pointer rounded-[8px] text-xs capitalize transition-colors ${
                        themePref === t
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div className="space-y-2">
                <span className="text-xs font-440 text-muted-foreground">Style</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['classic', 'modern'] as UiStyle[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setUiStyle(s)}
                      className={`hairline h-8 cursor-pointer rounded-[8px] text-xs capitalize transition-colors ${
                        uiStyle === s
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Radius */}
              <div className="space-y-2">
                <span className="text-xs font-440 text-muted-foreground">Radius ({radius}px)</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 6, 10, 14].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRadius(r)}
                      className={`hairline h-8 cursor-pointer rounded-[8px] text-xs transition-colors ${
                        radius === r
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {r}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Font */}
              <div className="space-y-2">
                <span className="text-xs font-440 text-muted-foreground">Typography</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['sans', 'serif', 'mono'] as FontChoice[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFontChoice(f)}
                      className={`hairline h-8 cursor-pointer rounded-[8px] text-xs capitalize transition-colors ${
                        fontChoice === f
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cmd+K Search Dialog */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh]">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
            onClick={() => setSearchOpen(false)}
          />
          <div className="hairline relative z-10 w-[min(600px,calc(100vw-24px))] overflow-hidden rounded-[12px] bg-background shadow-xl">
            <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
              <Search className="size-4 text-muted-foreground" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search components, docs, screens..."
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hairline font-mono-ui rounded px-1.5 py-0.5 text-[11px] text-muted-foreground">
                Esc
              </kbd>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-1.5">
              {filteredSearch.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No matching items.
                </div>
              ) : (
                filteredSearch.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      navigate(item.href);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <ChevronRight className="size-3.5 text-muted-foreground" />
                      <span>{item.title}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{item.group}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
