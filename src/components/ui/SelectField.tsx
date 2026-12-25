'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps {
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  'aria-label'?: string;
  children: React.ReactNode;
}

/**
 * Custom downward-opening dropdown replacing native OS `<select>` popups
 * with optional built-in search filtering and consistent dark styling.
 * Constrains trigger and popover widths so long option labels truncate cleanly
 * on narrow mobile screens instead of causing horizontal overflow.
 */
export function SelectField({
  value = '',
  onChange,
  disabled = false,
  searchable,
  searchPlaceholder = 'Search...',
  className = '',
  'aria-label': ariaLabel,
  children,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);

  const options: SelectOption[] = [];
  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === 'option') {
      const props = child.props as { value?: string | number; disabled?: boolean; children?: React.ReactNode };
      const optValue = props.value !== undefined ? String(props.value) : String(props.children ?? '');
      const optLabel =
        typeof props.children === 'string' || typeof props.children === 'number'
          ? String(props.children)
          : React.Children.toArray(props.children).join('');
      options.push({ value: optValue, label: optLabel, disabled: props.disabled });
    }
  });

  const showSearch = searchable ?? options.length > 6;
  const currentValue = String(value ?? '');
  const selected = options.find((o) => o.value === currentValue) || options[0];

  const filteredOptions = showSearch && query.trim()
    ? options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
    : options;

  useEffect(() => {
    if (open) {
      const selectedIdx = filteredOptions.findIndex((o) => o.value === currentValue && !o.disabled);
      const firstEnabledIdx = filteredOptions.findIndex((o) => !o.disabled);
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : firstEnabledIdx);
      if (showSearch) {
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    } else {
      setQuery('');
      setHighlightedIndex(-1);
    }
  }, [open, showSearch]);

  useEffect(() => {
    if (!open) return;
    const firstEnabled = filteredOptions.findIndex((o) => !o.disabled);
    setHighlightedIndex(firstEnabled);
  }, [query]);

  useEffect(() => {
    if (open && highlightedIndex >= 0 && itemRefs.current[highlightedIndex]) {
      itemRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, highlightedIndex]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleSelect = (opt: SelectOption) => {
    if (opt.disabled) return;
    setOpen(false);
    setHighlightedIndex(-1);
    if (onChange) {
      const syntheticEvent = {
        target: { value: opt.value },
        currentTarget: { value: opt.value },
      } as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
  };

  /**
   * Finds the next enabled option index moving forward or backward with wrap-around.
   */
  const findNextEnabledIndex = (start: number, step: 1 | -1): number => {
    const len = filteredOptions.length;
    if (len === 0) return -1;
    for (let offset = 1; offset <= len; offset++) {
      const idx = (start + step * offset + len) % len;
      if (!filteredOptions[idx]?.disabled) return idx;
    }
    return -1;
  };

  /**
   * Handles ArrowDown, ArrowUp, Enter, and Escape key navigation for the dropdown.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlightedIndex((prev) => findNextEnabledIndex(prev < 0 ? -1 : prev, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlightedIndex((prev) => findNextEnabledIndex(prev < 0 ? 0 : prev, -1));
    } else if (e.key === 'Enter' && open && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
      e.preventDefault();
      handleSelect(filteredOptions[highlightedIndex]);
      buttonRef.current?.focus();
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-carbon-700/90 bg-carbon-800/90 py-2.5 pl-3.5 pr-3 text-left text-sm font-medium text-slate-100 shadow-sm transition-all hover:border-slate-500/70 hover:bg-carbon-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="min-w-0 truncate">{selected?.label || 'Select...'}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-brand-500' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-max min-w-full max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-carbon-700 bg-carbon-900/95 shadow-2xl backdrop-blur-md sm:max-w-[300px]">
          {showSearch && (
            <div className="border-b border-carbon-800 p-1.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-lg border border-carbon-700 bg-carbon-800 py-1 pl-7 pr-2 text-xs text-white placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <ul
            role="listbox"
            className="max-h-60 overflow-y-auto overscroll-contain p-1.5"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-2 text-xs text-slate-400">No matches found</li>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === currentValue;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={`${opt.value}-${opt.label}`}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => !opt.disabled && setHighlightedIndex(idx)}
                    onClick={() => handleSelect(opt)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                      opt.disabled
                        ? 'cursor-not-allowed opacity-40'
                        : isHighlighted
                          ? 'bg-brand-500/20 text-white ring-1 ring-brand-500/60'
                          : isSelected
                            ? 'bg-brand-600/20 font-semibold text-brand-500'
                            : 'text-slate-200 hover:bg-carbon-800 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-brand-500" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
