import { getAllMakeSlugs } from '@/lib/cars-data';
import { MakeModelsClient } from './MakeModelsClient';

/**
 * Generates static route parameters for all active car makes at build time.
 */
export function generateStaticParams(): Array<{ make: string }> {
  return getAllMakeSlugs().map((make) => ({ make }));
}

/**
 * Static-exportable Server Component wrapper for `/cars/[make]`.
 */
export default async function MakeModelsPage({
  params,
}: {
  params: Promise<{ make: string }>;
}) {
  const { make } = await params;
  return <MakeModelsClient makeSlug={make} />;
}
