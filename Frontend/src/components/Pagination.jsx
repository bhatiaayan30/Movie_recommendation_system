import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages < 2) return null;
  return <nav className="pagination" aria-label="Movie result pages">
    <button type="button" onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1}><ChevronLeft size={15} /> Previous</button>
    <span>Page <strong>{page}</strong> of {totalPages}</span>
    <button type="button" onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>Next <ChevronRight size={15} /></button>
  </nav>;
}
