import rawCatalog from '@/data/cars.json';
import {
  BodyType,
  CarGeneration,
  CarImage,
  CarMake,
  CarModelDetail,
  CarModelSummary,
  CarYearVariant,
} from '@/types/cars';

interface RawModel extends CarModelSummary {
  images: CarImage[];
  generations: CarGeneration[];
  years: CarYearVariant[];
}

interface RawMake extends CarMake {
  models: RawModel[];
}

const catalog = rawCatalog as { makes: RawMake[] };

/**
 * Prefixes local asset paths (starting with '/') with NEXT_PUBLIC_BASE_PATH
 * so images and icons resolve correctly on GitHub Pages subpaths.
 */
export function withBasePath(assetPath?: string | null): string {
  if (!assetPath) return '';
  if (!assetPath.startsWith('/')) return assetPath;
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  return `${base}${assetPath}`;
}

/**
 * Returns all make slugs for static route generation (`generateStaticParams`).
 */
export function getAllMakeSlugs(): string[] {
  return catalog.makes.map((m) => m.slug);
}

/**
 * Returns all make + model slug pairs for static route generation (`generateStaticParams`).
 */
export function getAllModelParams(): Array<{ make: string; model: string }> {
  return catalog.makes.flatMap((make) =>
    make.models.map((model) => ({ make: make.slug, model: model.slug }))
  );
}

/**
 * Returns all distinct countries present across active car makes, sorted alphabetically.
 */
export function getDistinctCountries(): string[] {
  return Array.from(
    new Set(catalog.makes.map((m) => m.country).filter((c): c is string => Boolean(c)))
  ).sort();
}

/**
 * Queries car makes with optional search, country, and body-type filters.
 */
export function getCarMakes(filters?: {
  search?: string;
  country?: string;
  bodyType?: string;
}): CarMake[] {
  const q = filters?.search?.trim().toLowerCase() || '';
  const country = filters?.country?.trim() || '';
  const bodyType = (filters?.bodyType?.trim() || '') as BodyType | '';

  return catalog.makes
    .filter((make) => {
      if (country && make.country !== country) return false;
      if (bodyType && !make.models.some((m) => m.bodyType === bodyType)) return false;
      if (q) {
        const matchesMake = make.name.toLowerCase().includes(q);
        const matchesModel = make.models.some((m) => m.name.toLowerCase().includes(q));
        if (!matchesMake && !matchesModel) return false;
      }
      return true;
    })
    .map((make) => ({
      id: make.id,
      name: make.name,
      slug: make.slug,
      logo: make.logo,
      logoUrl: make.logoUrl,
      country: make.country,
      description: make.description,
      _count: { models: make.models.length },
    }));
}

/**
 * Searches car models across all makes for autocomplete suggestions.
 */
export function searchCarModels(
  query: string,
  limit = 12
): Array<{ id: string; name: string; slug: string; make: { name: string; slug: string } }> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const results: Array<{
    id: string;
    name: string;
    slug: string;
    make: { name: string; slug: string };
  }> = [];

  for (const make of catalog.makes) {
    for (const model of make.models) {
      const fullName = `${make.name} ${model.name}`.toLowerCase();
      if (
        model.name.toLowerCase().includes(q) ||
        make.name.toLowerCase().includes(q) ||
        fullName.includes(q)
      ) {
        results.push({
          id: model.id,
          name: model.name,
          slug: model.slug,
          make: { name: make.name, slug: make.slug },
        });
        if (results.length >= limit) return results;
      }
    }
  }

  return results;
}

/**
 * Retrieves a single car make and its models, optionally filtered by body type.
 */
export function getMakeBySlug(
  makeSlug: string,
  bodyType?: string
): (CarMake & { models: CarModelSummary[] }) | null {
  const make = catalog.makes.find((m) => m.slug === makeSlug);
  if (!make) return null;

  const bt = (bodyType?.trim() || '') as BodyType | '';
  const models: CarModelSummary[] = make.models
    .filter((m) => !bt || m.bodyType === bt)
    .map((m) => ({
      id: m.id,
      makeId: m.makeId,
      name: m.name,
      slug: m.slug,
      bodyType: m.bodyType,
      segment: m.segment,
      description: m.description,
      firstReleaseYear: m.firstReleaseYear,
      lastReleaseYear: m.lastReleaseYear,
      heroImageUrl: m.heroImageUrl,
      _count: { generations: m.generations.length, years: m.years.length },
    }));

  return {
    id: make.id,
    name: make.name,
    slug: make.slug,
    logo: make.logo,
    logoUrl: make.logoUrl,
    country: make.country,
    description: make.description,
    _count: { models: make.models.length },
    models,
  };
}

/**
 * Retrieves full detail for a specific make and model, including generations, images, and trims.
 */
export function getModelDetail(makeSlug: string, modelSlug: string): CarModelDetail | null {
  const make = catalog.makes.find((m) => m.slug === makeSlug);
  if (!make) return null;

  const model = make.models.find((m) => m.slug === modelSlug);
  if (!model) return null;

  return {
    id: model.id,
    makeId: model.makeId,
    name: model.name,
    slug: model.slug,
    bodyType: model.bodyType,
    segment: model.segment,
    description: model.description,
    firstReleaseYear: model.firstReleaseYear,
    lastReleaseYear: model.lastReleaseYear,
    heroImageUrl: model.heroImageUrl,
    make: {
      id: make.id,
      name: make.name,
      slug: make.slug,
      logo: make.logo,
      logoUrl: make.logoUrl,
      country: make.country,
      description: make.description,
    },
    generations: model.generations,
    images: model.images,
    years: model.years,
  };
}
