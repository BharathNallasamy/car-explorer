'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

/**
 * Represents a single selectable car model suggestion in the search dropdown.
 */
export interface VehicleSearchSuggestion {
  id: string;
  label: string;
  makeName?: string;
  href: string;
}

interface VehicleSearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: VehicleSearchSuggestion[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable car make/model search input with an accessible, keyboard-navigable
 * suggestion dropdown supporting ArrowDown/ArrowUp highlighting, Enter
 * redirection, hover sync, and click navigation.
 */
export function VehicleSearchBox({
  value,
  onChange,
  suggestions,
  placeholder = 'Search car make or model...',
  ariaLabel = 'Search car make or model',
  className = '',
}: VehicleSearchBoxProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    setActiveIndex(-1);
    setOpen(suggestions.length > 0);
  }, [suggestions]);

  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  /**
   * Navigates to the chosen model page and closes the suggestion dropdown.
   */
  const navigateToSuggestion = (item: VehicleSearchSuggestion) => {
    setOpen(false);
    setActiveIndex(-1);
    router.push(item.href);
  };

  /**
   * Handles ArrowDown, ArrowUp, Enter, and Escape key navigation on the search input.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(suggestions.length - 1);
        return;
      }
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && open && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      navigateToSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        role="combobox"
        aria-expanded={open && suggestions.length > 0}
        aria-autocomplete="list"
        aria-activedescendant={
          open && activeIndex >= 0 && suggestions[activeIndex]
            ? `vehicle-suggestion-${suggestions[activeIndex].id}`
            : undefined
        }
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        aria-label={ariaLabel}
        className="w-full rounded-xl border border-carbon-700 bg-carbon-800 py-2.5 pl-9 pr-3 text-sm text-white focus:border-brand-500 focus:outline-none"
      />
      {open && suggestions.length > 0 && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-40 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-carbon-700 bg-carbon-900 p-1.5 shadow-2xl"
        >
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <Link
                key={item.id}
                id={`vehicle-suggestion-${item.id}`}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                role="option"
                aria-selected={isHighlighted}
                href={item.href}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  setOpen(false);
                  setActiveIndex(-1);
                }}
                className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                  isHighlighted
                    ? 'bg-brand-500/20 text-white ring-1 ring-brand-500/60'
                    : 'text-slate-200 hover:bg-carbon-800 hover:text-white'
                }`}
              >
                {item.makeName ? (
                  <>
                    <span className="font-semibold text-white">{item.makeName}</span> {item.label}
                  </>
                ) : (
                  <span className="font-semibold text-white">{item.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
