import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { AppWindow, Archive, BookOpen, Focus, Grid2X2, Info, Layers2, LayoutTemplate, LibraryBig, MousePointer2, Palette, SquareTerminal, Type } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { exitFallbackMs, spring } from '@/lib/springs';
import { TooltipGroup } from '@/components/ui/tooltip';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { SidebarSearchField } from '@/components/sidebar-app/search-field';
import { setArchiveFilter, useArchiveFilter } from '@/components/archive/archive-store';

const NAV = [
  ['Index', '/', Grid2X2],
  ['Topics', '/topics/', LibraryBig],
  ['Skills', '/skills/', SquareTerminal],
  ['Notes', '/notes/', BookOpen],
  ['About', '/about/', Info],
] as const;

const TOPIC_ICONS = { all: Grid2X2, motion: Focus, micro: MousePointer2, color: Palette, type: Type, layout: LayoutTemplate, components: AppWindow, surfaces: Layers2 };

export interface TopicFilter {
  id: string;
  label: string;
  count: number;
}

interface SiteShellProps {
  path: string;
  active: string;
  /** The page's own name, shown as the last breadcrumb on a page inside a section. */
  title: string;
  /** Present on the index: the archive search and topic filters join the sidebar. */
  topics?: TopicFilter[];
  children?: ReactNode;
}

export default function SiteShell({ path, active, title, topics, children }: SiteShellProps) {
  const section = NAV.find(([name]) => name === active);
  return (
    <FluidProvider>
      <SidebarProvider className="site-shell">
        <RestoreSidebarState />
        <DrawerFocusReturn />
        <Sidebar variant="inset" aria-label="Taste sidebar">
          <SidebarHeader>
            <a className="logo" href="/">
              <span className="site-mark"><Archive size={18} aria-hidden="true" /></span>
              <span>taste <span className="logo-byline">/ naufaldi</span></span>
            </a>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <nav aria-label="Primary">
                <SidebarMenu>
                  {NAV.map(([name, href, Icon]) => {
                    const current = path === href ? 'page' : name === active ? 'location' : undefined;
                    return (
                      <SidebarMenuItem key={href}>
                        <SidebarMenuButton asChild icon={Icon} isActive={!!current} aria-current={current}>
                          <a href={href}>{name}</a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </nav>
            </SidebarGroup>
            {/* Page tools sit below the global nav so it starts at the same place on every page. */}
            {topics && (
              <>
                <SidebarGroup>
                  <ArchiveSearch />
                </SidebarGroup>
                <TopicFilters topics={topics} />
              </>
            )}
          </SidebarContent>
          <SidebarFooter className="site-footer">
            <span>taste.naufaldi.com</span>
            <a href="https://naufaldi.com/blogs" rel="noopener">skills (from blogs) ↗</a>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset id="main" tabIndex={-1}>
          <header className="site-toolbar">
            <TooltipGroup>
              <SidebarTrigger />
            </TooltipGroup>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Taste</BreadcrumbLink>
                </BreadcrumbItem>
                {section && (
                  <BreadcrumbItem>
                    {/* Only the section's own page is current; a save or topic inside it links back. */}
                    {section[1] === path ? <BreadcrumbPage>{section[0]}</BreadcrumbPage> : <BreadcrumbLink href={section[1]}>{section[0]}</BreadcrumbLink>}
                  </BreadcrumbItem>
                )}
                {section && section[1] !== path && (
                  <BreadcrumbItem>
                    <BreadcrumbPage>{title}</BreadcrumbPage>
                  </BreadcrumbItem>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div className="site-content">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </FluidProvider>
  );
}

// Every page is a full load of static HTML rendered with the sidebar open.
// Fluid's provider keeps the desktop state in its `sidebar_state` cookie; the
// head script in Base.astro hides a collapsed sidebar before first paint, and
// hydration takes the same state over, then lifts that pre-paint mark once
// the width tween it hides has finished.
function RestoreSidebarState() {
  const { open, setOpen } = useSidebar();
  const wasCollapsedRef = useRef(false);
  useLayoutEffect(() => {
    // The cookie, not the mark: Base.astro drops the mark if hydration starts late.
    if (!/(?:^|; )sidebar_state=false(?:;|$)/.test(document.cookie)) return;
    const root = document.documentElement;
    setOpen(false);
    const id = setTimeout(() => root.removeAttribute('data-sidebar-collapsed'), exitFallbackMs(spring.slow));
    return () => clearTimeout(id);
  }, [setOpen]);
  // Reopened before that timer fired: lift the mark now so the open spring is visible.
  useEffect(() => {
    if (!open) wasCollapsedRef.current = true;
    else if (wasCollapsedRef.current) document.documentElement.removeAttribute('data-sidebar-collapsed');
  }, [open]);
  return null;
}

// Fluid's drawer opens from state, not from a Radix trigger, so closing it
// leaves focus on <body>. Once the exit has played, hand focus to what the
// reader asked for (the results) or back to the sidebar trigger.
let focusAfterDrawer: string | null = null;

function DrawerFocusReturn() {
  const { isMobile, openMobile } = useSidebar();
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (openMobile) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const id = setTimeout(() => {
      const target = document.querySelector<HTMLElement>(focusAfterDrawer ?? '[data-sidebar="trigger"]');
      focusAfterDrawer = null;
      if (!isMobile || (document.activeElement && document.activeElement !== document.body)) return;
      target?.focus();
    }, exitFallbackMs(spring.moderate));
    return () => clearTimeout(id);
  }, [isMobile, openMobile]);
  return null;
}

// On a phone the sidebar is a drawer over the results; close it once the
// reader has asked for something so the matching saves are in view.
function useShowResults() {
  const { isMobile, setOpenMobile } = useSidebar();
  return () => {
    if (!isMobile) return;
    focusAfterDrawer = '#archive-heading';
    setOpenMobile(false);
  };
}

function ArchiveSearch() {
  const { query } = useArchiveFilter();
  const showResults = useShowResults();
  return (
    <form role="search" autoComplete="off" onSubmit={(event) => { event.preventDefault(); showResults(); }}>
      <SidebarSearchField
        type="search"
        enterKeyHint="search"
        placeholder="Search saves"
        aria-label="Search saves"
        shortcut={null}
        value={query}
        onChange={(event) => setArchiveFilter({ query: event.target.value })}
      />
    </form>
  );
}

function TopicFilters({ topics }: { topics: TopicFilter[] }) {
  const { topic } = useArchiveFilter();
  const showResults = useShowResults();
  return (
    <SidebarGroup collapsible defaultOpen>
      <SidebarGroupLabel>Filter by topic</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu aria-label="Filter by topic">
          {topics.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                icon={TOPIC_ICONS[item.id as keyof typeof TOPIC_ICONS]}
                isActive={item.id === topic}
                aria-current={undefined}
                aria-pressed={item.id === topic}
                onClick={() => {
                  setArchiveFilter({ topic: item.id });
                  showResults();
                }}
              >
                {item.id === 'all' ? 'All' : item.label}
              </SidebarMenuButton>
              <SidebarMenuBadge>{item.count}</SidebarMenuBadge>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
