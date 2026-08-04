export function Skeleton({ className = "" }) {
    return (
        <div
            className={`animate-pulse bg-slate-200 dark:bg-slate-700/60 rounded-xl ${className}`}
        />
    );
}

export function CardSkeleton() {
    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
            <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
    );
}

export function TableSkeleton({ rows = 5 }) {
    return (
        <div className="space-y-3 p-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-2">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16 ms-auto" />
                </div>
            ))}
        </div>
    );
}
