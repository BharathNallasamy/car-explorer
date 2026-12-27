'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Car,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  ExternalLink,
  Fuel,
  Maximize2,
  Package,
  ShoppingBag,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { getModelDetail, withBasePath } from '@/lib/cars-data';
import { CarGeneration, CarImage, CarYearVariant } from '@/types/cars';
import { SelectField } from '@/components/ui/SelectField';

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || 'http://localhost:3000/shop';

type ModelDetailTab = 'models' | 'specifications' | 'parts' | 'accessories';

const MODEL_DETAIL_TABS: Array<{
  id: ModelDetailTab;
  label: string;
  icon: typeof Car;
}> = [
  { id: 'models', label: 'Car Models', icon: Car },
  { id: 'specifications', label: 'Specifications', icon: ClipboardList },
  { id: 'parts', label: 'Parts', icon: Wrench },
  { id: 'accessories', label: 'Accessories', icon: ShoppingBag },
];

const PART_CATEGORIES = [
  {
    title: 'Engine & Service Kits',
    description: 'Oil filters, air filters, spark plugs, belts, and periodic maintenance kits.',
  },
  {
    title: 'Brakes & Suspension',
    description: 'Brake pads, rotors, shock absorbers, control arms, and wheel bearings.',
  },
  {
    title: 'Electrical & Lighting',
    description: 'Headlamps, tail lamps, alternators, batteries, sensors, and relays.',
  },
  {
    title: 'Body & Mirrors',
    description: 'Bumpers, grilles, side mirrors, wiper blades, and exterior trim panels.',
  },
];

const ACCESSORY_CATEGORIES = [
  {
    title: 'Floor Mats & Liners',
    description: 'Custom-fit 3D, 5D, and 7D cabin mats plus waterproof boot liners.',
  },
  {
    title: 'Seat Covers & Comfort',
    description: 'Model-specific leatherette seat covers, neck pillows, and armrests.',
  },
  {
    title: 'Exterior Styling',
    description: 'Door visors, chrome garnish, mud flaps, roof rails, and body covers.',
  },
  {
    title: 'Tech & Car Care',
    description: 'Dash cams, mobile holders, tyre inflators, chargers, and cleaning kits.',
  },
];

interface ParsedTrim {
  modification: string;
  fuel?: string;
  emission?: string;
  period?: string;
  power?: string;
  engineCode?: string;
}

/**
 * Parses a pipe-delimited trim string (e.g. "1.0L VXI MT | Petrol | BS4 | 08.2010 - 09.2014 | 67 h.p. | K10B")
 * into structured columns for tabular display.
 */
function parseTrimLabel(variant: CarYearVariant): ParsedTrim {
  const parts = variant.trim.split('|').map((p) => p.trim());
  if (parts.length >= 6) {
    return {
      modification: parts[0],
      fuel: parts[1],
      emission: parts[2],
      period: parts[3],
      power: parts[4],
      engineCode: parts[5],
    };
  }
  if (parts.length === 5) {
    return {
      modification: parts[0],
      emission: parts[1],
      period: parts[2],
      power: parts[3],
      engineCode: parts[4],
    };
  }
  return { modification: variant.trim.trim() };
}

/**
 * Returns subtle badge styling for a fuel label.
 */
function getFuelBadgeClass(fuel?: string): string {
  const lower = (fuel || '').toLowerCase();
  if (lower.includes('cng')) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  }
  if (lower.includes('diesel')) {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  }
  return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
}

interface CarModelDetailClientProps {
  makeSlug: string;
  modelSlug: string;
}

/**
 * Interactive client view for a car model featuring a global tab view
 * (Car Models, Specifications, Parts, Accessories), with Car Models active by
 * default showing a laptop-friendly generation gallery, multi-angle modal, and
 * release timeline. Vertical spacing and the hero image height are kept compact
 * so the car image and summary card fit comfortably above the fold on laptops.
 * Each generation collapses modifications to 2 rows by default so users can expand
 * the full list on demand. Grid and flex children use `min-w-0` so long trim labels
 * or wide tables never overflow the mobile viewport.
 */
export function CarModelDetailClient({
  makeSlug,
  modelSlug,
}: CarModelDetailClientProps) {
  const model = useMemo(
    () => (makeSlug && modelSlug ? getModelDetail(makeSlug, modelSlug) : null),
    [makeSlug, modelSlug]
  );

  const [activeTab, setActiveTab] = useState<ModelDetailTab>('models');
  const [selectedYearId, setSelectedYearId] = useState(
    () => model?.years[0]?.id || ''
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [modalGen, setModalGen] = useState<CarGeneration | null>(null);
  const [modalImgIdx, setModalImgIdx] = useState(0);
  const [expandedGens, setExpandedGens] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab('models');
    setSelectedYearId(model?.years[0]?.id || '');
    setActiveImageIdx(0);
    setModalGen(null);
    setExpandedGens({});
  }, [model]);

  const modalImages: CarImage[] = useMemo(() => {
    if (!modalGen || !model) return [];
    if (modalGen.images.length > 0) return modalGen.images;
    return [
      {
        id: `${modalGen.id}-fallback`,
        url: model.heroImageUrl || `/cars/${model.make.slug}-${model.slug}.webp`,
        altText: `${model.make.name} ${model.name} ${modalGen.name}`,
        type: 'HERO',
        credit: 'ApexGear Studio',
        licence: 'CC0-1.0 / Own Asset',
      },
    ];
  }, [modalGen, model]);

  useEffect(() => {
    if (!modalGen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalGen(null);
      } else if (e.key === 'ArrowLeft' && modalImages.length > 1) {
        setModalImgIdx((i) => (i - 1 + modalImages.length) % modalImages.length);
      } else if (e.key === 'ArrowRight' && modalImages.length > 1) {
        setModalImgIdx((i) => (i + 1) % modalImages.length);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalGen, modalImages.length]);

  if (!model) {
    return (
      <div className="page-container py-16 text-center">
        <p className="text-rose-400">Car model not found</p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-semibold text-brand-500 hover:underline"
        >
          Back to Cars &amp; Models
        </Link>
      </div>
    );
  }

  const generationsWithHero = model.generations.filter((g) => g.images.length > 0);
  const generationHeroImages = generationsWithHero.map((g) => g.images[0]);
  const gallery = generationHeroImages.length > 0 ? generationHeroImages : model.images;
  const activeImg = gallery[activeImageIdx];
  const activeGeneration =
    generationsWithHero[activeImageIdx] || model.generations[0] || null;
  const selectedYear = model.years.find((y) => y.id === selectedYearId) || model.years[0];
  const storeHref = selectedYear
    ? `${STORE_URL}?vehicleYearId=${selectedYear.id}`
    : STORE_URL;

  const specSummary = (() => {
    const fuels = new Set<string>();
    const emissions = new Set<string>();
    const engineCodes = new Set<string>();
    const powers = new Set<string>();

    for (const gen of model.generations) {
      for (const ft of gen.fuelTypes || []) fuels.add(ft);
      if (gen.code) {
        gen.code
          .split('/')
          .map((c) => c.trim())
          .filter(Boolean)
          .forEach((c) => engineCodes.add(c));
      }
      for (const v of gen.variants || []) {
        const parsed = parseTrimLabel(v);
        if (parsed.fuel) fuels.add(parsed.fuel.toUpperCase());
        if (parsed.emission) emissions.add(parsed.emission);
        if (parsed.power) powers.add(parsed.power);
        if (parsed.engineCode) engineCodes.add(parsed.engineCode);
      }
    }

    return {
      fuels: Array.from(fuels),
      emissions: Array.from(emissions),
      engineCodes: Array.from(engineCodes),
      powers: Array.from(powers),
    };
  })();

  const openGenerationModal = (gen: CarGeneration) => {
    setModalGen(gen);
    setModalImgIdx(0);
  };

  const openActiveHeroModal = () => {
    if (activeGeneration) {
      openGenerationModal(activeGeneration);
    }
  };

  return (
    <div className="page-container space-y-5 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-carbon-800/80 pb-4">
        <div>
          <Link
            href={`/cars/${model.make.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {model.make.name} Models
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {model.make.name} {model.name}
            </h1>
            {model.bodyType && (
              <span className="rounded-full border border-brand-500/30 bg-brand-500/15 px-3 py-0.5 text-xs font-semibold tracking-wide text-brand-500">
                {model.bodyType}
              </span>
            )}
            {model.seatingCapacity && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold tracking-wide text-emerald-300">
                <Users className="h-3 w-3" />
                {model.seatingCapacity}
              </span>
            )}
          </div>
          {model.description && (
            <p className="mt-1 max-w-3xl text-sm text-slate-300">{model.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-xs text-slate-300">
          <div className="rounded-xl border border-carbon-800 bg-carbon-900 px-3 py-1.5">
            <span className="text-slate-400">Years:</span>{' '}
            <span className="font-semibold text-white">
              {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
            </span>
          </div>
          <div className="rounded-xl border border-carbon-800 bg-carbon-900 px-3 py-1.5">
            <span className="text-slate-400">Generations:</span>{' '}
            <span className="font-semibold text-white">{model.generations.length}</span>
          </div>
        </div>
      </div>

      {/* Global Model Detail Tabs */}
      <div
        role="tablist"
        aria-label="Vehicle sections"
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-carbon-800 bg-carbon-900 p-1"
      >
        {MODEL_DETAIL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                  : 'text-slate-300 hover:bg-carbon-800 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'models' && (
        <div role="tabpanel" aria-label="Car Models" className="min-w-0 space-y-7">
      {/* Gallery + Trim Summary Card */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-2.5 lg:col-span-2">
          <button
            type="button"
            onClick={openActiveHeroModal}
            disabled={!activeGeneration}
            aria-label="Open full-size image gallery"
            className="group relative flex aspect-[16/9] max-h-[340px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-carbon-800 bg-carbon-900 shadow-xl transition-all hover:border-brand-500/60 disabled:cursor-default sm:max-h-[360px] lg:max-h-[350px]"
          >
            {activeImg ? (
              <img
                src={withBasePath(activeImg.url)}
                alt={activeImg.altText}
                fetchPriority="high"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : model.heroImageUrl ? (
              <img
                src={withBasePath(model.heroImageUrl)}
                alt={`${model.make.name} ${model.name}`}
                fetchPriority="high"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <Car className="h-20 w-20 text-slate-700" />
            )}

            {activeGeneration && (
              <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-carbon-950/85 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur transition-colors group-hover:border-brand-500/50 group-hover:text-brand-500">
                <Maximize2 className="h-3.5 w-3.5" />
                {activeGeneration.images.length > 1
                  ? `View ${activeGeneration.images.length} photos`
                  : 'Enlarge'}
              </span>
            )}
          </button>

          {activeImg && (activeImg.credit || activeImg.licence) && (
            <p className="text-xs text-slate-400">
              Photo: {activeImg.credit || 'Contributor'}
              {activeImg.licence ? ` (${activeImg.licence})` : ''}
            </p>
          )}

          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all ${
                    idx === activeImageIdx
                      ? 'border-brand-500 ring-2 ring-brand-500/30'
                      : 'border-carbon-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={withBasePath(img.thumbUrl || img.url)}
                    alt={img.altText}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Vehicle Summary & Accessories Store Link */}
        <div className="h-fit min-w-0 space-y-4 rounded-2xl border border-carbon-800 bg-gradient-to-b from-carbon-900 to-carbon-950 p-4 shadow-xl sm:p-5">
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">Vehicle Specifications</h2>
            <p className="mt-1 text-xs text-slate-400">
              Select a model year &amp; trim to inspect specifications or browse compatible accessories in the store.
            </p>
          </div>

          <div className="space-y-0.5 text-sm">
            <div className="flex justify-between border-b border-carbon-800/80 py-2">
              <span className="text-slate-400">Production Span</span>
              <span className="font-semibold text-white">
                {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
              </span>
            </div>
            <div className="flex justify-between border-b border-carbon-800/80 py-2">
              <span className="text-slate-400">Seating</span>
              <span className="font-semibold text-white">
                {model.seatingCapacity || '—'}
              </span>
            </div>
            <div className="flex justify-between border-b border-carbon-800/80 py-2">
              <span className="text-slate-400">Generations</span>
              <span className="font-semibold text-white">{model.generations.length}</span>
            </div>
            <div className="flex justify-between border-b border-carbon-800/80 py-2">
              <span className="text-slate-400">Total Modifications</span>
              <span className="font-semibold text-white">{model.years.length}</span>
            </div>
          </div>

          {model.years.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Year &amp; Trim
              </label>
              <SelectField
                value={selectedYearId}
                onChange={(e) => setSelectedYearId(e.target.value)}
                aria-label="Select year and trim"
              >
                {model.years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.year} &mdash; {y.trim}
                  </option>
                ))}
              </SelectField>
            </div>
          )}

          <a
            href={storeHref}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition-colors hover:bg-brand-500"
          >
            Shop Accessories for This Car
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Release Timeline (Generations & Facelifts) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-white">Release Timeline &amp; Generations</h2>
          <p className="text-xs text-slate-400">
            Click any generation photo to view all exterior angles
          </p>
        </div>

        {model.generations.length === 0 ? (
          <div className="rounded-2xl border border-carbon-800 bg-carbon-900 p-8 text-center text-sm text-slate-400">
            No generation timeline records yet.
          </div>
        ) : (
          <div className="space-y-6">
            {model.generations.map((gen) => {
              const genImg = withBasePath(
                gen.images[0]?.thumbUrl ||
                  gen.images[0]?.url ||
                  model.heroImageUrl ||
                  `/cars/${model.make.slug}-${model.slug}.webp`
              );

              const variants = gen.variants || [];
              const isExpanded = Boolean(expandedGens[gen.id]);
              const visibleVariants =
                isExpanded || variants.length <= 2 ? variants : variants.slice(0, 2);
              const parsedRows = visibleVariants.map((v) => ({
                id: v.id,
                year: v.year,
                ...parseTrimLabel(v),
              }));
              const hasStructuredRows = parsedRows.some((r) => Boolean(r.period || r.engineCode));

              return (
                <div
                  key={gen.id}
                  className="overflow-hidden rounded-2xl border border-carbon-800 bg-gradient-to-br from-carbon-900 via-carbon-900 to-carbon-950 shadow-lg transition-colors hover:border-carbon-700"
                >
                  <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xl font-bold tracking-tight text-white">
                          {gen.name}
                        </span>
                        {gen.code && (
                          <span className="rounded-md border border-carbon-700 bg-carbon-800 px-2.5 py-0.5 font-mono text-xs text-slate-200">
                            {gen.code}
                          </span>
                        )}
                        {gen.isFacelift && (
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                            Facelift
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                          <Calendar className="h-3.5 w-3.5 text-brand-500" />
                          {gen.startYear} &ndash; {gen.endYear || 'Present'}
                        </span>
                        {gen.launchDate && (
                          <span>
                            Launched:{' '}
                            {new Date(gen.launchDate).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                        {gen.fuelTypes.length > 0 && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                            <Fuel className="h-3.5 w-3.5 text-brand-500" />
                            {gen.fuelTypes.join(', ')}
                          </span>
                        )}
                      </div>

                      {gen.description && (
                        <p className="text-sm text-slate-300">{gen.description}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openGenerationModal(gen)}
                      aria-label={`View ${gen.name} images`}
                      className="group relative aspect-[16/10] w-full shrink-0 cursor-pointer overflow-hidden rounded-xl border border-carbon-700/80 bg-carbon-950 shadow-md transition-all hover:border-brand-500 sm:w-52"
                    >
                      <img
                        src={genImg}
                        alt={`${model.make.name} ${model.name} ${gen.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-90" />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-carbon-950/90 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/10">
                        <Maximize2 className="h-3 w-3 text-brand-500" />
                        {gen.images.length > 1 ? `${gen.images.length} photos` : 'View'}
                      </span>
                    </button>
                  </div>

                  {variants.length > 0 && (
                    <div className="border-t border-carbon-800/80 bg-carbon-950/50 px-5 py-4">
                      {hasStructuredRows ? (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[640px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-carbon-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                <th className="pb-2.5 pr-4">Modification</th>
                                <th className="pb-2.5 pr-4">Fuel</th>
                                <th className="pb-2.5 pr-4">Emission</th>
                                <th className="pb-2.5 pr-4">Production</th>
                                <th className="pb-2.5 pr-4">Power</th>
                                <th className="pb-2.5">Engine Code</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-carbon-800/60">
                              {parsedRows.map((row) => (
                                <tr
                                  key={row.id}
                                  className="transition-colors hover:bg-carbon-900/70"
                                >
                                  <td className="py-2.5 pr-4 font-semibold text-slate-100">
                                    {row.modification}
                                  </td>
                                  <td className="py-2.5 pr-4">
                                    {row.fuel ? (
                                      <span
                                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${getFuelBadgeClass(
                                          row.fuel
                                        )}`}
                                      >
                                        {row.fuel}
                                      </span>
                                    ) : (
                                      <span className="text-slate-500">—</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 pr-4 text-slate-300">
                                    {row.emission || '—'}
                                  </td>
                                  <td className="py-2.5 pr-4 text-slate-300">
                                    {row.period || row.year}
                                  </td>
                                  <td className="py-2.5 pr-4 text-slate-300">
                                    {row.power || '—'}
                                  </td>
                                  <td className="py-2.5 font-mono text-slate-200">
                                    {row.engineCode || '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {parsedRows.map((v) => (
                            <span
                              key={v.id}
                              className="rounded-md border border-carbon-700 bg-carbon-800 px-2.5 py-1 text-xs text-slate-300"
                            >
                              {v.year} {v.modification}
                            </span>
                          ))}
                        </div>
                      )}

                      {variants.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedGens((prev) => ({
                              ...prev,
                              [gen.id]: !isExpanded,
                            }))
                          }
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:text-brand-100"
                        >
                          {isExpanded ? (
                            <>
                              Show fewer modifications
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Show all {variants.length} modifications
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
        </div>
      )}

      {activeTab === 'specifications' && (
        <section
          role="tabpanel"
          aria-label="Specifications"
          className="min-w-0 space-y-6"
        >
          <div className="rounded-2xl border border-carbon-800 bg-carbon-900 p-6">
            <h2 className="text-xl font-bold text-white">
              {model.make.name} {model.name} Specifications
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Overview compiled across all recorded generations and engine variants.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Make &amp; Model</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.make.name} {model.name}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Body Type</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.bodyType || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Seating Capacity</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.seatingCapacity || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Production Span</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Generations</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.generations.length}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Total Modifications</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.years.length}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Status / Segment</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {model.segment || '—'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Fuel Types</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {specSummary.fuels.length > 0 ? specSummary.fuels.join(', ') : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Emission Norms</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {specSummary.emissions.length > 0 ? specSummary.emissions.join(', ') : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Power Outputs</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {specSummary.powers.length > 0 ? specSummary.powers.join(', ') : '—'}
                </p>
              </div>
            </div>

            {specSummary.engineCodes.length > 0 && (
              <div className="mt-5 rounded-xl border border-carbon-800 bg-carbon-950/60 p-4">
                <p className="text-xs font-medium text-slate-400">Engine Codes</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {specSummary.engineCodes.map((code) => (
                    <span
                      key={code}
                      className="rounded-md border border-carbon-700 bg-carbon-800 px-2.5 py-1 font-mono text-xs text-slate-100"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Optional Detailed Specifications (e.g., Wiper Blades, Wheels & Tyres, Lighting) */}
          {model.detailedSpecs && model.detailedSpecs.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              {model.detailedSpecs.map((section) => (
                <div
                  key={section.title}
                  className="overflow-hidden rounded-2xl border border-carbon-800 bg-carbon-900"
                >
                  <div className="border-b border-carbon-800 bg-carbon-950/50 px-5 py-3.5">
                    <h3 className="text-base font-bold text-white">{section.title}</h3>
                  </div>
                  <dl className="divide-y divide-carbon-800/70">
                    {section.items.map((item) => (
                      <div
                        key={`${section.title}-${item.label}`}
                        className="flex flex-col gap-0.5 px-5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                      >
                        <dt className="text-xs font-medium text-slate-400 sm:max-w-[45%]">
                          {item.label}
                        </dt>
                        <dd className="text-xs sm:text-right">
                          <span className="font-semibold text-slate-100">{item.value}</span>
                          {item.note && (
                            <span className="mt-0.5 block text-[11px] text-slate-400">
                              {item.note}
                            </span>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {model.generations.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-carbon-800 bg-carbon-900">
              <div className="border-b border-carbon-800 px-6 py-4">
                <h3 className="text-lg font-bold text-white">Generation Breakdown</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-carbon-800 bg-carbon-950/50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-6 py-3">Generation</th>
                      <th className="px-4 py-3">Period</th>
                      <th className="px-4 py-3">Engine Code</th>
                      <th className="px-4 py-3">Fuel Types</th>
                      <th className="px-6 py-3 text-right">Modifications</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-carbon-800/70">
                    {model.generations.map((gen) => (
                      <tr key={gen.id} className="hover:bg-carbon-800/40">
                        <td className="px-6 py-3.5 font-semibold text-white">
                          {gen.name}
                          {gen.isFacelift && (
                            <span className="ml-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                              Facelift
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {gen.startYear} &ndash; {gen.endYear || 'Present'}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-200">
                          {gen.code || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {gen.fuelTypes.length > 0 ? gen.fuelTypes.join(', ') : '—'}
                        </td>
                        <td className="px-6 py-3.5 text-right font-semibold text-white">
                          {(gen.variants || []).length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'parts' && (
        <section role="tabpanel" aria-label="Parts" className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-carbon-800 bg-carbon-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Spare Parts for {model.make.name} {model.name}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Select a trim below to check fitment and browse compatible spare parts in the store.
                </p>
              </div>
              <a
                href={storeHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-500"
              >
                Browse Parts in Store
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {model.years.length > 0 && (
              <div className="mt-5 max-w-md">
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Selected Year &amp; Trim
                </label>
                <SelectField
                  value={selectedYearId}
                  onChange={(e) => setSelectedYearId(e.target.value)}
                  aria-label="Select year and trim for parts"
                >
                  {model.years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.year} &mdash; {y.trim}
                    </option>
                  ))}
                </SelectField>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {PART_CATEGORIES.map((category) => (
                <div
                  key={category.title}
                  className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                      <Package className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-white">{category.title}</h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {category.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'accessories' && (
        <section role="tabpanel" aria-label="Accessories" className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-carbon-800 bg-carbon-900 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Accessories for {model.make.name} {model.name}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Explore exact-fit interior, exterior, and electronics accessories tailored to your selected variant.
                </p>
              </div>
              <a
                href={storeHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-500"
              >
                Shop Accessories in Store
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {model.years.length > 0 && (
              <div className="mt-5 max-w-md">
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Selected Year &amp; Trim
                </label>
                <SelectField
                  value={selectedYearId}
                  onChange={(e) => setSelectedYearId(e.target.value)}
                  aria-label="Select year and trim for accessories"
                >
                  {model.years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.year} &mdash; {y.trim}
                    </option>
                  ))}
                </SelectField>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ACCESSORY_CATEGORIES.map((category) => (
                <div
                  key={category.title}
                  className="rounded-xl border border-carbon-800 bg-carbon-950/60 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                      <ShoppingBag className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-white">{category.title}</h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {category.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Generation Image Modal */}
      {modalGen && (() => {
        const currentModalImg = modalImages[modalImgIdx] || modalImages[0];

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${model.make.name} ${model.name} ${modalGen.name} gallery`}
            onClick={() => setModalGen(null)}
            className="fixed inset-0 z-[100] !mt-0 flex items-center justify-center bg-black/85 p-2.5 backdrop-blur-sm sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90dvh] w-[calc(100vw-1.25rem)] max-w-4xl flex-col overflow-hidden rounded-2xl border border-carbon-700 bg-carbon-900 shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-carbon-800 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-white sm:text-base">
                    {model.make.name} {model.name} &mdash; {modalGen.name}
                  </h3>
                  <p className="text-xs text-brand-500">
                    {modalGen.startYear} &ndash; {modalGen.endYear || 'Present'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalGen(null)}
                  aria-label="Close modal"
                  className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-carbon-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-carbon-950 p-2 sm:p-0">
                <img
                  src={withBasePath(currentModalImg.url)}
                  alt={currentModalImg.altText}
                  className="max-h-[50dvh] w-auto max-w-full object-contain sm:max-h-[62dvh]"
                />

                {modalImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setModalImgIdx(
                          (i) => (i - 1 + modalImages.length) % modalImages.length
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-carbon-950/85 p-1.5 text-white ring-1 ring-white/10 transition-colors hover:bg-brand-600 sm:left-3 sm:p-2.5"
                    >
                      <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalImgIdx((i) => (i + 1) % modalImages.length)
                      }
                      aria-label="Next image"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-carbon-950/85 p-1.5 text-white ring-1 ring-white/10 transition-colors hover:bg-brand-600 sm:right-3 sm:p-2.5"
                    >
                      <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="shrink-0 space-y-2.5 border-t border-carbon-800 px-4 py-3 sm:space-y-3 sm:px-5 sm:py-3.5">
                {modalImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {modalImages.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setModalImgIdx(idx)}
                        className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border transition-all sm:h-14 sm:w-20 ${
                          idx === modalImgIdx
                            ? 'border-brand-500 ring-2 ring-brand-500/30'
                            : 'border-carbon-700 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={withBasePath(img.thumbUrl || img.url)}
                          alt={img.altText}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="truncate">{currentModalImg.altText}</span>
                  {modalImages.length > 1 && (
                    <span className="shrink-0 font-medium text-slate-300">
                      {modalImgIdx + 1} / {modalImages.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
