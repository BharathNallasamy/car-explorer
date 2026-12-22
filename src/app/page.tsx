'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Car } from 'lucide-react';
import {
  FUEL_FILTER_OPTIONS,
  getCarMakes,
  getDistinctCountries,
  searchCarModels,
  withBasePath,
} from '@/lib/cars-data';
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

/**
 * Cars & Models directory page displaying all car makes with keyboard-navigable
 * model search, country filtering, body-type filtering, and fuel-type filtering
 * from static JSON data.
 */
export default function CarsDirectoryPage() {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [bodyType, setBodyType] = useState('');
  const [fuelType, setFuelType] = useState('');

  const distinctCountries = useMemo(() => getDistinctCountries(), []);
  const makes = useMemo(
    () => getCarMakes({ search, country, bodyType, fuelType }),
    [search, country, bodyType, fuelType]
  );
  const suggestions = useMemo(() => searchCarModels(search), [search]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-12">
      <div>
        <span className="inline-block rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-500">
          Vehicle Explorer
        </span>
        <h1 className="mt-2 text-3xl font-bold text-white">Cars &amp; Models</h1>
        <p className="mt-1 text-sm text-slate-400">
          Browse car brands, model release timelines, generations, engine variants, and multi-angle photos.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-carbon-800 bg-carbon-900 p-4">
        <VehicleSearchBox
          value={search}
          onChange={setSearch}
          suggestions={suggestions.map((m) => ({
            id: m.id,
            makeName: m.make.name,
            label: m.name,
            href: `/cars/${m.make.slug}/${m.slug}`,
          }))}
          placeholder="Search car make or model..."
          ariaLabel="Search car make or model"
          className="min-w-[220px] max-w-sm flex-1"
        />

        <div className="min-w-[170px]">
          <SelectField
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="Filter by country"
          >
            <option value="">All Countries</option>
            {distinctCountries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>
        </div>

        <div className="min-w-[170px]">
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

        <div className="min-w-[170px]">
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

      {makes.length === 0 ? (
        <div className="rounded-2xl border border-carbon-800 bg-carbon-900 py-16 text-center text-slate-400">
          No car makes match your filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {makes.map((make) => (
            <Link
              key={make.id}
              href={`/cars/${make.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-carbon-800 bg-carbon-900 p-5 transition-all hover:border-brand-500/60 hover:bg-carbon-800/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-carbon-800 text-brand-500 group-hover:bg-brand-600 group-hover:text-white">
                  {make.logoUrl ? (
                    <img
                      src={withBasePath(make.logoUrl)}
                      alt={make.name}
                      className="h-7 w-7 object-contain"
                    />
                  ) : (
                    <Car className="h-5 w-5" />
                  )}
                </div>
                {make.country && (
                  <span className="rounded-full bg-carbon-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {make.country}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <h2 className="text-lg font-bold text-white group-hover:text-brand-500">
                  {make.name}
                </h2>
                {make.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {make.description}
                  </p>
                )}
                <p className="mt-3 text-xs font-semibold text-slate-300">
                  {make._count?.models ?? 0} models &rarr;
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
