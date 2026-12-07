import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Input, type InputProps } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { useIcons } from '@/lib/icon-context';
import { useSize } from '@/lib/size-context';
import { spring } from '@/lib/springs';

interface SearchInputProps extends Omit<InputProps, 'type' | 'value' | 'onChange' | 'size'> {
  value: string;
  onValueChange: (value: string) => void;
}

// Fluid's Input with a leading search icon and a ghost clear button, laid out
// like its number steppers: the icon on the 12px padding axis, the 28px button
// 4px inside the frame. Esc clears too; a second Esc goes on to the drawer.
export function SearchInput({ value, onValueChange, onKeyDown, ...props }: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const icons = useIcons();
  const SearchIcon = icons.search;
  const XIcon = icons.x;
  const iconSize = useSize().icon;
  return (
    <div className="search-input">
      <SearchIcon size={iconSize} strokeWidth={1.5} aria-hidden className="search-input-icon text-muted-foreground" />
      <Input
        ref={inputRef}
        type="search"
        className="pl-9 pr-10"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== 'Escape' || !value) return;
          event.preventDefault();
          event.stopPropagation();
          onValueChange('');
        }}
        {...props}
      />
      <AnimatePresence initial={false}>
        {value && (
          <motion.span
            key="clear"
            className="search-input-clear"
            initial={{ opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.6, filter: 'blur(2px)', transition: spring.fast.exit }}
            transition={spring.fast}
          >
            <Tooltip content="Clear search" shortcut="Esc">
              <Button
                // Not a submit button: Enter in a search form must not "click" it.
                type="button"
                variant="ghost"
                size="icon-compact"
                aria-label="Clear search"
                // Keep focus (and the caret) in the field on a pointer press.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onValueChange('');
                  inputRef.current?.focus();
                }}
              >
                <XIcon aria-hidden />
              </Button>
            </Tooltip>
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
