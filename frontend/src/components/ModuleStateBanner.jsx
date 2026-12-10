import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

/**
 * Displays loading, error (with retry), or empty-data state banners for API-connected modules.
 */
export default function ModuleStateBanner({
  moduleName,
  loading,
  error,
  isEmpty,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-600 flex items-center gap-2.5 shadow-xs">
        <Loader2 className="w-4 h-4 animate-spin text-[#0f2544] shrink-0" />
        <span>Loading {moduleName} from MedFlow AI backend...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-rose-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            <span className="font-semibold">Unable to load {moduleName}:</span>{' '}
            {error}
          </span>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-800 hover:bg-rose-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-600 flex flex-wrap items-center justify-between gap-3">
        <span>No {moduleName} records were returned by the backend.</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-[#0f2544] hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        )}
      </div>
    );
  }

  return null;
}
