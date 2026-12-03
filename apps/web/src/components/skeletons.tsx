// Usage: <ExhibitCardSkeleton />, <ExhibitDetailSkeleton />, <CardGridSkeleton count={6} />
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function CardFooterLine() {
  return (
    <div className="flex items-center gap-2 pt-2">
      <Skeleton className="h-2 w-2 rounded-full" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
}

export function ExhibitCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn('overflow-hidden', className)} aria-hidden="true">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <CardFooterLine />
      </div>
    </Card>
  );
}

export function RoomCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn('overflow-hidden', className)} aria-hidden="true">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <CardFooterLine />
      </div>
    </Card>
  );
}

export function CardGridSkeleton({
  count = 3,
  variant = 'exhibit',
  className,
}: {
  count?: number;
  variant?: 'exhibit' | 'room';
  className?: string;
}) {
  const CardSkeleton = variant === 'room' ? RoomCardSkeleton : ExhibitCardSkeleton;

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ExhibitDetailSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('grid gap-10 lg:grid-cols-[1.2fr_0.8fr]', className)} aria-busy="true">
      <div className="space-y-6">
        <Skeleton className="aspect-[16/9] w-full rounded-lg" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-4/5" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
      <div className="space-y-4 rounded-lg border border-border/70 p-6">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="mt-6 h-9 w-32" />
      </div>
    </div>
  );
}

export function RoomDetailSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-10', className)} aria-busy="true">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <Skeleton className="h-40 w-full rounded-lg md:w-72" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
      <CardGridSkeleton count={3} />
    </div>
  );
}
