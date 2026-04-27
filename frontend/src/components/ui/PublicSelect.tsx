import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export type PublicSelectOption = {
  value: string;
  label: string;
};

type PublicSelectProps = {
  value: string;
  options: PublicSelectOption[];
  placeholder: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
};

export default function PublicSelect({ value, options, placeholder, onChange, ariaLabel }: PublicSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open]);

  function selectValue(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen(true);
    }

    if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel || placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleButtonKeyDown}
        className="public-input flex min-h-[50px] items-center justify-between gap-3 text-left"
      >
        <span className={selectedOption ? 'text-[rgb(var(--white))]' : 'text-dark-300'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-dark-300 transition-transform duration-300 ${open ? 'rotate-180 text-accent' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-xl border shadow-[0_24px_70px_rgba(15,23,42,0.22)] backdrop-blur-2xl"
            style={{
              borderColor: 'var(--surface-border-strong)',
              background: 'linear-gradient(180deg, rgb(var(--dark-950) / 0.98) 0%, rgb(var(--dark-900) / 0.94) 100%)',
            }}
          >
            <div className="max-h-72 overflow-y-auto p-1.5">
              {options.map((option) => {
                const selected = option.value === value;

                return (
                  <button
                    key={option.value || 'empty'}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => selectValue(option.value)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors ${
                      selected
                        ? 'bg-accent text-[rgb(var(--ink-on-accent))]'
                        : 'text-[rgb(var(--white))] hover:bg-accent/10 hover:text-accent'
                    }`}
                  >
                    <span>{option.label}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
