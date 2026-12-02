import { createContext, useContext, useId, useRef, useState, type ComponentProps } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { Tabs as Primitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { useFluidHover } from './fluid-hover';
import { spring } from './springs';

const SelectedTab = createContext<string | undefined>(undefined);

function Tabs({ value, defaultValue, onValueChange, className, ...props }: ComponentProps<typeof Primitive.Root>) {
  const [localValue, setLocalValue] = useState(defaultValue);
  const current = value ?? localValue;

  return (
    <SelectedTab.Provider value={current}>
      <Primitive.Root
        activationMode="manual"
        {...props}
        value={current ?? ''}
        onValueChange={(next) => {
          if (value === undefined) setLocalValue(next);
          onValueChange?.(next);
        }}
        data-slot="tabs"
        className={cn('flex gap-2 data-[orientation=horizontal]:flex-col', className)}
      />
    </SelectedTab.Provider>
  );
}

function tabsListVariants({ variant = 'default' }: { variant?: 'default' | 'line' } = {}) {
  return cn(
    'group/tabs relative isolate inline-flex w-fit max-w-full items-stretch rounded-[var(--radius-control)] data-[orientation=vertical]:flex-col',
    variant === 'default' && 'border border-line p-1',
  );
}

function TabsList({ className, variant = 'default', children, ...props }:
  Omit<ComponentProps<typeof Primitive.List>, 'ref' | 'asChild'> & { variant?: 'default' | 'line' }) {
  const ref = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(ref);
  const id = useId();

  return (
    <LayoutGroup id={id}>
      <Primitive.List {...hover.handlers} {...props} ref={ref} data-slot="tabs-list" data-variant={variant}
        className={cn(tabsListVariants({ variant }), className)}>
        {hover.highlight}
        {children}
      </Primitive.List>
    </LayoutGroup>
  );
}

function TabsTrigger({ className, children, ...props }: Omit<ComponentProps<typeof Primitive.Trigger>, 'asChild'>) {
  const selected = useContext(SelectedTab) === props.value;
  const reduced = useReducedMotion();

  return (
    <Primitive.Trigger {...props} data-slot="tabs-trigger" data-fluid-item=""
      className={cn('relative isolate flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-semibold whitespace-nowrap text-text-muted data-active:text-text disabled:cursor-default disabled:opacity-50', className)}>
      {selected && (
        <motion.span
          aria-hidden="true"
          data-slot="tabs-indicator"
          layoutId={reduced ? undefined : 'selection'}
          initial={false}
          transition={spring.fast}
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-surface group-data-[variant=line]/tabs:inset-x-1 group-data-[variant=line]/tabs:top-auto group-data-[variant=line]/tabs:h-0.5 group-data-[variant=line]/tabs:bg-accent"
        />
      )}
      {children}
    </Primitive.Trigger>
  );
}

function TabsContent({ className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content {...props} data-slot="tabs-content" className={cn('min-w-0 flex-1 text-sm', className)} />;
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants };
