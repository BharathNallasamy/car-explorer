'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Car, Users } from 'lucide-react';
import { FUEL_FILTER_OPTIONS, getMakeBySlug, withBasePath } from '@/lib/cars-data';
import { SelectField } from '@/components/ui/SelectField';
import { VehicleSearchBox } from '@/components/cars/VehicleSearchBox';

const BODY_TYPES = [
  'HATCHBACK',
  'SEDAN',
  'SUV',
  'MUV',
  'COUPE',
  'CONVERTIBLE',
  'WAGON',
  'PICKUP',
  'VAN',
];

interface MakeModelsClientProps {
  makeSlug: string;
}

/**
 * Interactive client view for a car make listing all its models with body-type
 * filtering, fuel-type filtering, seating capacity badges (e.g. 5 Seater / 7 Seater),
 * and keyboard-navigable model search.
 */
export function MakeModelsClient({ makeSlug }: MakeModelsClientProps) {
  const [bodyType, setBodyType] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [search, setSearch] = useState('');

  const data = useMemo(
    () => (makeSlug ? getMakeBySlug(makeSlug, bodyType, fuelType) : null),
    [makeSlug, bodyType, fuelType]
  );

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.models || []).filter((m) => {
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.segment && m.segment.toLowerCase().includes(q)) ||
        (m.description && m.description.toLowerCase().includes(q))
      );
    });
  }, [data, search]);

  return (
    <div className="page-container space-y-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Car Makes
          </Link>
          <h1 className="mt-1 text-3xl font-bold text-white">
            {data?.name || 'Make Not Found'}
          </h1>
          {data?.description && (
            <p className="mt-1 text-sm text-slate-400">{data.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <VehicleSearchBox
            value={search}
            onChange={setSearch}
            suggestions={
              search.trim().length >= 2 && data
                ? filteredModels.slice(0, 10).map((m) => ({
                    id: m.id,
                    makeName: data.name,
                    label: m.name,
                    href: `/cars/${data.slug}/${m.slug}`,
                  }))
                : []
            }
            placeholder={`Search ${data?.name || ''} models...`}
            ariaLabel="Search models"
            className="min-w-[220px]"
          />

          <div className="min-w-[180px]">
            <SelectField
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value)}
              aria-label="Filter by body type"
            >
              <option value="">All Body Types</option>
              {BODY_TYPES.map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="min-w-[180px]">
            <SelectField
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              aria-label="Filter by fuel type"
            >
              <option value="">All Fuel Types</option>
              {FUEL_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      </div>

      {!data || filteredModels.length === 0 ? (
        <div className="rounded-2xl border border-carbon-800 bg-carbon-900 py-16 text-center text-slate-400">
          No models found for this selection.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((m) => (
            <Link
              key={m.id}
              href={`/cars/${data.slug}/${m.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-carbon-800 bg-carbon-900 transition-all hover:border-brand-500/60"
            >
              <div className="media-frame relative flex items-center justify-center bg-carbon-800">
                {m.heroImageUrl ? (
                  <img
                    src={withBasePath(m.heroImageUrl)}
                    alt={`${data.name} ${m.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Car className="h-14 w-14 text-slate-600" />
                )}
                {m.seatingCapacity && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-carbon-950/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur">
                    <Users className="h-3 w-3" />
                    {m.seatingCapacity}
                  </span>
                )}
                {m.bodyType && (
                  <span className="absolute right-3 top-3 rounded-full bg-carbon-950/85 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur">
                    {m.bodyType}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-bold text-white group-hover:text-brand-500">
                    {m.name}
                  </h2>
                  {m.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {m.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-carbon-800 pt-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-500" />
                    {m.firstReleaseYear || '—'} &ndash; {m.lastReleaseYear || 'Present'}
                  </span>
                  <span>
                    {m._count?.generations ?? 0} gens &bull; {m._count?.years ?? 0} trims
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
