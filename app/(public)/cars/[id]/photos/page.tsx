import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getCar } from '@/lib/car-detail';
import { coverImage, sortedImages } from '@/lib/format';
import { buttonVariants } from '@/components/ui/Button';
import { CarPrice } from '@/components/cars/PriceTag';
import { PhotoGrid } from '@/components/cars/PhotoGrid';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const car = await getCar(params.id);
  if (!car) return { title: 'Car not found' };
  return {
    title: `${car.title}: all photos`,
    description: `All ${car.images?.length ?? 0} photos of the ${car.title}.`,
    alternates: { canonical: `/cars/${car.id}/photos` },
  };
}

export default async function CarPhotosPage({ params }: { params: { id: string } }) {
  const car = await getCar(params.id);
  if (!car) notFound();

  const images = sortedImages(car.images);
  const cover = coverImage(car.images);
  const ordered = cover ? [cover, ...images.filter((i) => i.id !== cover.id)] : images;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <Link
        href={`/cars/${car.id}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the car
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">{car.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ordered.length} {ordered.length === 1 ? 'photo' : 'photos'}
          </p>
        </div>
        <CarPrice car={car} size="lg" className="text-right" />
      </div>

      <div className="mt-8">
        {ordered.length > 0 ? (
          <PhotoGrid images={ordered.map((i) => ({ id: i.id, url: i.url, thumb_url: i.thumb_url }))} title={car.title} />
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center text-muted-foreground">
            There are no photos of this car yet.
          </p>
        )}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/cars/${car.id}#enquire`} className={buttonVariants({ size: 'lg', className: 'shadow-glow' })}>
          Enquire about this car
        </Link>
        <Link href={`/cars/${car.id}`} className={buttonVariants({ size: 'lg', variant: 'outline' })}>
          See the full details
        </Link>
      </div>
    </div>
  );
}
