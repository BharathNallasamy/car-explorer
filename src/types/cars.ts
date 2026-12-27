export type BodyType =
  | 'HATCHBACK'
  | 'SEDAN'
  | 'SUV'
  | 'MUV'
  | 'COUPE'
  | 'CONVERTIBLE'
  | 'WAGON'
  | 'PICKUP'
  | 'VAN'
  | 'OTHER';

export type FuelType =
  | 'PETROL'
  | 'DIESEL'
  | 'CNG'
  | 'HYBRID'
  | 'PLUGIN_HYBRID'
  | 'ELECTRIC';

/**
 * Fuel filter values supported by the directory and make filter bars,
 * covering both single fuel types and dual-fuel model combinations.
 */
export type FuelFilterValue = FuelType | 'PETROL_CNG' | 'PETROL_DIESEL';

export interface CarMake {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  logoUrl?: string | null;
  country?: string | null;
  description?: string | null;
  _count?: { models: number };
}

export interface CarModelSummary {
  id: string;
  makeId: string;
  name: string;
  slug: string;
  bodyType?: BodyType | null;
  seatingCapacity?: string | null;
  segment?: string | null;
  description?: string | null;
  firstReleaseYear?: number | null;
  lastReleaseYear?: number | null;
  heroImageUrl?: string | null;
  _count?: { generations: number; years: number };
}

export interface CarImage {
  id: string;
  url: string;
  thumbUrl?: string | null;
  altText: string;
  type: string;
  credit?: string | null;
  licence?: string | null;
  sourceUrl?: string | null;
}

export interface CarGeneration {
  id: string;
  name: string;
  code?: string | null;
  startYear: number;
  endYear?: number | null;
  launchDate?: string | null;
  isFacelift: boolean;
  fuelTypes: FuelType[];
  description?: string | null;
  images: CarImage[];
  variants?: CarYearVariant[];
}

export interface CarYearVariant {
  id: string;
  year: number;
  trim: string;
  generationId?: string | null;
}

/**
 * Single label/value row inside a grouped vehicle specification section
 * (e.g. wiper blade size, wheel type, bulb spec, fluid capacity).
 */
export interface CarSpecItem {
  label: string;
  value: string;
  note?: string;
}

/**
 * Grouped technical specification section rendered in the model detail
 * Specifications tab for models that carry detailed reference data.
 */
export interface CarSpecSection {
  title: string;
  items: CarSpecItem[];
}

export interface CarModelDetail extends CarModelSummary {
  make: CarMake;
  generations: CarGeneration[];
  images: CarImage[];
  years: CarYearVariant[];
  detailedSpecs?: CarSpecSection[];
}
