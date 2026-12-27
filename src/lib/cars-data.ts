import rawCatalog from '@/data/cars.json';
import {
  BodyType,
  CarGeneration,
  CarImage,
  CarMake,
  CarModelDetail,
  CarModelSummary,
  CarSpecSection,
  CarYearVariant,
  FuelFilterValue,
  FuelType,
} from '@/types/cars';

interface RawModel extends CarModelSummary {
  images: CarImage[];
  generations: CarGeneration[];
  years: CarYearVariant[];
  detailedSpecs?: CarSpecSection[];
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
 * Fuel filter options displayed in dropdown menus, mapping each selectable value
 * to the fuel types a model must offer across its generations to match.
 */
export const FUEL_FILTER_OPTIONS: Array<{
  value: FuelFilterValue;
  label: string;
  requiredFuels: FuelType[];
}> = [
  { value: 'PETROL', label: 'Petrol', requiredFuels: ['PETROL'] },
  { value: 'DIESEL', label: 'Diesel', requiredFuels: ['DIESEL'] },
  { value: 'CNG', label: 'CNG', requiredFuels: ['CNG'] },
  { value: 'PETROL_CNG', label: 'Petrol/CNG', requiredFuels: ['PETROL', 'CNG'] },
  { value: 'PETROL_DIESEL', label: 'Petrol/Diesel', requiredFuels: ['PETROL', 'DIESEL'] },
  { value: 'HYBRID', label: 'Hybrid', requiredFuels: ['HYBRID'] },
  { value: 'PLUGIN_HYBRID', label: 'Plug-in Hybrid', requiredFuels: ['PLUGIN_HYBRID'] },
  { value: 'ELECTRIC', label: 'Electric', requiredFuels: ['ELECTRIC'] },
];

/**
 * Checks whether a car model satisfies the selected fuel filter by inspecting
 * the union of fuel types offered across all of its generations.
 */
function matchesFuelFilter(model: RawModel, fuelType?: string): boolean {
  const normalized = fuelType?.trim() as FuelFilterValue | '' | undefined;
  if (!normalized) return true;

  const option = FUEL_FILTER_OPTIONS.find((opt) => opt.value === normalized);
  if (!option) return true;

  const availableFuels = new Set<FuelType>();
  for (const gen of model.generations || []) {
    for (const fuel of gen.fuelTypes || []) {
      availableFuels.add(fuel);
    }
  }

  return option.requiredFuels.every((required) => availableFuels.has(required));
}

/**
 * Queries car makes with optional search, country, body-type, and fuel-type filters.
 * When bodyType or fuelType are provided, a make matches only if at least one of its
 * models satisfies all active model-level filters simultaneously.
 */
export function getCarMakes(filters?: {
  search?: string;
  country?: string;
  bodyType?: string;
  fuelType?: string;
}): CarMake[] {
  const q = filters?.search?.trim().toLowerCase() || '';
  const country = filters?.country?.trim() || '';
  const bodyType = (filters?.bodyType?.trim() || '') as BodyType | '';
  const fuelType = filters?.fuelType?.trim() || '';

  return catalog.makes
    .filter((make) => {
      if (country && make.country !== country) return false;
      if (
        (bodyType || fuelType) &&
        !make.models.some(
          (m) => (!bodyType || m.bodyType === bodyType) && matchesFuelFilter(m, fuelType)
        )
      ) {
        return false;
      }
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
 * Retrieves a single car make and its models, optionally filtered by body type
 * and fuel type. Uses the first uploaded generation image as the card thumbnail
 * when available, falling back to `heroImageUrl`.
 */
export function getMakeBySlug(
  makeSlug: string,
  bodyType?: string,
  fuelType?: string
): (CarMake & { models: CarModelSummary[] }) | null {
  const make = catalog.makes.find((m) => m.slug === makeSlug);
  if (!make) return null;

  const bt = (bodyType?.trim() || '') as BodyType | '';
  const ft = fuelType?.trim() || '';

  const models: CarModelSummary[] = make.models
    .filter((m) => (!bt || m.bodyType === bt) && matchesFuelFilter(m, ft))
    .map((m) => {
      const genHeroUrl = m.generations.find((g) => g.images && g.images.length > 0)
        ?.images[0]?.url;
      return {
        id: m.id,
        makeId: m.makeId,
        name: m.name,
        slug: m.slug,
        bodyType: m.bodyType,
        seatingCapacity: m.seatingCapacity,
        segment: m.segment,
        description: m.description,
        firstReleaseYear: m.firstReleaseYear,
        lastReleaseYear: m.lastReleaseYear,
        heroImageUrl: genHeroUrl || m.heroImageUrl,
        _count: { generations: m.generations.length, years: m.years.length },
      };
    });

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
 * Retrieves full detail for a specific make and model, including generations,
 * images, trims, and optional grouped technical specifications.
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
    seatingCapacity: model.seatingCapacity,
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
    detailedSpecs: model.detailedSpecs,
  };
}
