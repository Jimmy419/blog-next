import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center gap-3 py-12 text-sm text-slate-300">
      <LoaderCircle size={20} className="animate-spin text-mint" aria-hidden />
      加载中…
    </div>
  );
}
