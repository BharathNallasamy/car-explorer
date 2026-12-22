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
  ExternalLink,
  Fuel,
  Maximize2,
  X,
} from 'lucide-react';
import { getModelDetail, withBasePath } from '@/lib/cars-data';
import { CarGeneration, CarImage, CarYearVariant } from '@/types/cars';
import { SelectField } from '@/components/ui/SelectField';

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || 'http://localhost:3000/shop';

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
 * Interactive client view for a car model showing one primary crossway thumbnail
 * per generation in the top gallery bar, click-to-enlarge multi-angle Generation Image
 * Modal, release timeline with structured modification tables, and year/trim selector.
 */
export function CarModelDetailClient({
  makeSlug,
  modelSlug,
}: CarModelDetailClientProps) {
  const model = useMemo(
    () => (makeSlug && modelSlug ? getModelDetail(makeSlug, modelSlug) : null),
    [makeSlug, modelSlug]
  );

  const [selectedYearId, setSelectedYearId] = useState(
    () => model?.years[0]?.id || ''
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [modalGen, setModalGen] = useState<CarGeneration | null>(null);
  const [modalImgIdx, setModalImgIdx] = useState(0);
  const [expandedGens, setExpandedGens] = useState<Record<string, boolean>>({});

  useEffect(() => {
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
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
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
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-carbon-800/80 pb-6">
        <div>
          <Link
            href={`/cars/${model.make.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {model.make.name} Models
          </Link>
          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {model.make.name} {model.name}
            </h1>
            {model.bodyType && (
              <span className="rounded-full border border-brand-500/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-brand-500">
                {model.bodyType}
              </span>
            )}
          </div>
          {model.description && (
            <p className="mt-2 max-w-3xl text-sm text-slate-300">{model.description}</p>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <div className="rounded-xl border border-carbon-800 bg-carbon-900 px-3.5 py-2">
            <span className="text-slate-400">Years:</span>{' '}
            <span className="font-semibold text-white">
              {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
            </span>
          </div>
          <div className="rounded-xl border border-carbon-800 bg-carbon-900 px-3.5 py-2">
            <span className="text-slate-400">Generations:</span>{' '}
            <span className="font-semibold text-white">{model.generations.length}</span>
          </div>
        </div>
      </div>

      {/* Gallery + Trim Summary Card */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <button
            type="button"
            onClick={openActiveHeroModal}
            disabled={!activeGeneration}
            aria-label="Open full-size image gallery"
            className="media-frame group relative flex cursor-pointer items-center justify-center rounded-2xl border border-carbon-800 bg-carbon-900 shadow-xl transition-all hover:border-brand-500/60 disabled:cursor-default"
          >
            {activeImg ? (
              <img
                src={withBasePath(activeImg.url)}
                alt={activeImg.altText}
                fetchPriority="high"
                className="transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : model.heroImageUrl ? (
              <img
                src={withBasePath(model.heroImageUrl)}
                alt={`${model.make.name} ${model.name}`}
                fetchPriority="high"
                className="transition-transform duration-300 group-hover:scale-[1.02]"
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
        <div className="h-fit space-y-5 rounded-2xl border border-carbon-800 bg-gradient-to-b from-carbon-900 to-carbon-950 p-6 shadow-xl">
          <div>
            <h2 className="text-lg font-bold text-white">Vehicle Specifications</h2>
            <p className="mt-1 text-xs text-slate-400">
              Select a model year &amp; trim to inspect specifications or browse compatible accessories in the store.
            </p>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between border-b border-carbon-800/80 py-2.5">
              <span className="text-slate-400">Production Span</span>
              <span className="font-semibold text-white">
                {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
              </span>
            </div>
            <div className="flex justify-between border-b border-carbon-800/80 py-2.5">
              <span className="text-slate-400">Generations</span>
              <span className="font-semibold text-white">{model.generations.length}</span>
            </div>
            <div className="flex justify-between border-b border-carbon-800/80 py-2.5">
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
            href={selectedYear ? `${STORE_URL}?vehicleYearId=${selectedYear.id}` : STORE_URL}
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
                isExpanded || variants.length <= 6 ? variants : variants.slice(0, 6);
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
                    <div className="flex-1 space-y-2.5">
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

                      {variants.length > 6 && (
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
