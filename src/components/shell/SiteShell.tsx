import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Archive, BookOpen, Grid2X2, Info, LibraryBig, SquareTerminal } from 'lucide-react';
import { FluidProvider } from '@/lib/fluid-provider';
import { exitFallbackMs, spring } from '@/lib/springs';
import { TooltipGroup } from '@/components/ui/tooltip';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';

const NAV = [
  ['Index', '/', Grid2X2],
  ['Topics', '/topics/', LibraryBig],
  ['Skills', '/skills/', SquareTerminal],
  ['Notes', '/notes/', BookOpen],
  ['About', '/about/', Info],
] as const;

interface SiteShellProps {
  path: string;
  active: string;
  /** The page's own name, shown as the last breadcrumb on a page inside a section. */
  title: string;
  children?: ReactNode;
}

export default function SiteShell({ path, active, title, children }: SiteShellProps) {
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
// leaves focus on <body>. Once the exit has played, hand focus back to the
// sidebar trigger.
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
      if (!isMobile || (document.activeElement && document.activeElement !== document.body)) return;
      document.querySelector<HTMLElement>('[data-sidebar="trigger"]')?.focus();
    }, exitFallbackMs(spring.moderate));
    return () => clearTimeout(id);
  }, [isMobile, openMobile]);
  return null;
}
