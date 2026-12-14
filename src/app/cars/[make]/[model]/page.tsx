import { getAllModelParams } from '@/lib/cars-data';
import { CarModelDetailClient } from './CarModelDetailClient';

/**
 * Generates static route parameters for all active make + model combinations at build time.
 */
export function generateStaticParams(): Array<{ make: string; model: string }> {
  return getAllModelParams();
}

/**
 * Static-exportable Server Component wrapper for `/cars/[make]/[model]`.
 */
export default async function CarModelDetailPage({
  params,
}: {
  params: Promise<{ make: string; model: string }>;
}) {
  const { make, model } = await params;
  return <CarModelDetailClient makeSlug={make} modelSlug={model} />;
}
