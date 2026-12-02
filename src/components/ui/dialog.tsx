import type { ComponentProps, CSSProperties } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { spring as springEasing } from 'motion';
import { cn } from '@/lib/utils';
import { spring } from './springs';
import './dialog.css';

const slow = spring.slow;
const enter = springEasing({
  keyframes: [0, 1],
  duration: slow.duration * 1000,
  bounce: slow.bounce,
}).toString();
const timing = { '--dialog-enter': enter, '--dialog-exit': `${slow.exit.duration}s` } as CSSProperties;

const Dialog = DialogPrimitive.Root;
const DialogClose = DialogPrimitive.Close;
const DialogTitle = DialogPrimitive.Title;
const DialogDescription = DialogPrimitive.Description;

function DialogContent({ children, className, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="taste-dialog-backdrop" style={timing} />
      <DialogPrimitive.Content {...props} className={cn('taste-dialog', className)} style={{ ...timing, ...props.style }}>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle };
