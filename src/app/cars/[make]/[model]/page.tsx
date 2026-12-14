'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Fuel,
  X,
} from 'lucide-react';
import { getModelDetail } from '@/lib/cars-data';
import { CarGeneration, CarImage } from '@/types/cars';
import { SelectField } from '@/components/ui/SelectField';

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || 'http://localhost:3000/shop';

/**
 * Car model detail page showing one primary crossway thumbnail per generation in the
 * top gallery bar, full multi-angle Generation Image Modal, release timeline, fuel types,
 * and year/trim variants from static JSON data.
 */
export default function CarModelDetailPage() {
  const { make: makeSlug, model: modelSlug } = useParams<{
    make: string;
    model: string;
  }>();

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

  useEffect(() => {
    setSelectedYearId(model?.years[0]?.id || '');
    setActiveImageIdx(0);
    setModalGen(null);
  }, [model]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalGen(null);
    };
    if (modalGen) {
      document.addEventListener('keydown', onKeyDown);
    }
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalGen]);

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

  // Show one primary (crossway/3-4th) image per generation in the top thumbnail bar;
  // full multi-angle photos remain available inside each generation's modal.
  const generationHeroImages = model.generations
    .map((g) => g.images[0])
    .filter((img): img is CarImage => Boolean(img));
  const gallery = generationHeroImages.length > 0 ? generationHeroImages : model.images;
  const activeImg = gallery[activeImageIdx];
  const selectedYear = model.years.find((y) => y.id === selectedYearId) || model.years[0];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <Link
          href={`/cars/${model.make.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {model.make.name} Models
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold text-white">
            {model.make.name} {model.name}
          </h1>
          {model.bodyType && (
            <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-500">
              {model.bodyType}
            </span>
          )}
        </div>
        {model.description && (
          <p className="mt-2 max-w-3xl text-sm text-slate-300">{model.description}</p>
        )}
      </div>

      {/* Gallery + Trim Summary Card */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="media-frame relative flex items-center justify-center rounded-2xl border border-carbon-800 bg-carbon-900">
            {activeImg ? (
              <img src={activeImg.url} alt={activeImg.altText} fetchPriority="high" />
            ) : model.heroImageUrl ? (
              <img
                src={model.heroImageUrl}
                alt={`${model.make.name} ${model.name}`}
                fetchPriority="high"
              />
            ) : (
              <Car className="h-20 w-20 text-slate-700" />
            )}
          </div>

          {activeImg && (activeImg.credit || activeImg.licence) && (
            <p className="text-xs text-slate-400">
              Photo: {activeImg.credit || 'Contributor'}
              {activeImg.licence ? ` (${activeImg.licence})` : ''}
            </p>
          )}

          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border ${
                    idx === activeImageIdx
                      ? 'border-brand-500'
                      : 'border-carbon-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.thumbUrl || img.url}
                    alt={img.altText}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Vehicle Summary & Accessories Store Link */}
        <div className="h-fit space-y-5 rounded-2xl border border-carbon-800 bg-carbon-900 p-6">
          <h2 className="text-lg font-bold text-white">Vehicle Specifications</h2>
          <p className="text-xs text-slate-400">
            Select a model year &amp; trim to inspect exact specifications or browse compatible accessories in the store.
          </p>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-carbon-800 py-2">
              <span className="text-slate-400">Production Span</span>
              <span className="font-semibold text-white">
                {model.firstReleaseYear || '—'} &ndash; {model.lastReleaseYear || 'Present'}
              </span>
            </div>
            <div className="flex justify-between border-b border-carbon-800 py-2">
              <span className="text-slate-400">Generations</span>
              <span className="font-semibold text-white">{model.generations.length}</span>
            </div>
            <div className="flex justify-between border-b border-carbon-800 py-2">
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Shop Accessories for This Car
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Release Timeline (Generations & Facelifts) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-white">Release Timeline &amp; Generations</h2>
        {model.generations.length === 0 ? (
          <div className="rounded-2xl border border-carbon-800 bg-carbon-900 p-8 text-center text-sm text-slate-400">
            No generation timeline records yet.
          </div>
        ) : (
          <div className="space-y-4">
            {model.generations.map((gen) => {
              const genImg =
                gen.images[0]?.thumbUrl ||
                gen.images[0]?.url ||
                model.heroImageUrl ||
                `/cars/${model.make.slug}-${model.slug}.webp`;

              return (
                <div
                  key={gen.id}
                  className="flex flex-col gap-4 rounded-2xl border border-carbon-800 bg-carbon-900 p-5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-bold text-white">{gen.name}</span>
                      {gen.code && (
                        <span className="rounded bg-carbon-800 px-2 py-0.5 text-xs font-mono text-slate-300">
                          {gen.code}
                        </span>
                      )}
                      {gen.isFacelift && (
                        <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          Facelift
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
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
                        <span className="inline-flex items-center gap-1">
                          <Fuel className="h-3.5 w-3.5 text-brand-500" />
                          {gen.fuelTypes.join(', ')}
                        </span>
                      )}
                    </div>

                    {gen.description && (
                      <p className="text-sm text-slate-300">{gen.description}</p>
                    )}

                    {gen.variants && gen.variants.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {gen.variants.map((v) => (
                          <span
                            key={v.id}
                            className="rounded-md border border-carbon-700 bg-carbon-800 px-2 py-0.5 text-[11px] text-slate-300"
                          >
                            {v.year} {v.trim}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setModalGen(gen);
                      setModalImgIdx(0);
                    }}
                    aria-label={`View ${gen.name} images`}
                    className="group relative h-24 w-full shrink-0 overflow-hidden rounded-xl border border-carbon-800 bg-carbon-900 transition-all hover:border-brand-500 sm:w-44"
                  >
                    <img
                      src={genImg}
                      alt={`${model.make.name} ${model.name} ${gen.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-carbon-950/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-200">
                      {gen.images.length > 1 ? `${gen.images.length} photos` : 'View'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Generation Image Modal */}
      {modalGen &&
        (() => {
          const modalImages: CarImage[] =
            modalGen.images.length > 0
              ? modalGen.images
              : [
                  {
                    id: `${modalGen.id}-fallback`,
                    url:
                      model.heroImageUrl ||
                      `/cars/${model.make.slug}-${model.slug}.webp`,
                    altText: `${model.make.name} ${model.name} ${modalGen.name}`,
                    type: 'HERO',
                    credit: 'ApexGear Studio',
                    licence: 'CC0-1.0 / Own Asset',
                  },
                ];
          const currentModalImg = modalImages[modalImgIdx] || modalImages[0];

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${model.make.name} ${model.name} ${modalGen.name} gallery`}
              onClick={() => setModalGen(null)}
              className="fixed inset-0 z-[100] !mt-0 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl overflow-hidden rounded-2xl border border-carbon-700 bg-carbon-900 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-carbon-800 px-5 py-3.5">
                  <div>
                    <h3 className="text-base font-bold text-white">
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
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-carbon-800 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="relative flex aspect-video items-center justify-center bg-carbon-950">
                  <img
                    src={currentModalImg.url}
                    alt={currentModalImg.altText}
                    className="max-h-[65dvh] w-full object-contain"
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
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-carbon-950/80 p-2 text-white hover:bg-brand-600"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setModalImgIdx((i) => (i + 1) % modalImages.length)
                        }
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-carbon-950/80 p-2 text-white hover:bg-brand-600"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-carbon-800 px-5 py-3 text-xs text-slate-400">
                  <span>
                    {currentModalImg.credit
                      ? `Photo: ${currentModalImg.credit}`
                      : currentModalImg.altText}
                    {currentModalImg.licence ? ` (${currentModalImg.licence})` : ''}
                  </span>
                  {modalImages.length > 1 && (
                    <span>
                      {modalImgIdx + 1} / {modalImages.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
