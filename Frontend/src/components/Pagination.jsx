import { useEffect, useState } from "react";
import { ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onChange }) {
  const [draft, setDraft] = useState(String(page));
  useEffect(() => setDraft(String(page)), [page]);
  if (!totalPages || totalPages < 2) return null;

  const commitPage = () => {
    if (!draft.trim()) {
      setDraft(String(page));
      return;
    }
    const nextPage = Number(draft);
    if (!Number.isInteger(nextPage)) {
      setDraft(String(page));
      return;
    }
    onChange(Math.min(totalPages, Math.max(1, nextPage)));
  };

  return <nav className="pagination" aria-label="Catalog result pages">
    <button type="button" className="pagination-edge" onClick={() => onChange(1)} disabled={page <= 1} aria-label="Go to first page"><ChevronsLeft size={15} /></button>
    <button type="button" onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1}><ChevronLeft size={15} /> Previous</button>
    <label className="pagination-page"><span>Page</span><input type="number" min="1" max={totalPages} value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commitPage} onKeyDown={(event) => { if (event.key === "Enter") { commitPage(); event.currentTarget.blur(); } }} aria-label="Jump to result page" /><span>of <strong>{totalPages.toLocaleString()}</strong></span></label>
    <button type="button" onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>Next <ChevronRight size={15} /></button>
    <button type="button" className="pagination-edge" onClick={() => onChange(totalPages)} disabled={page >= totalPages} aria-label="Go to last page"><ChevronsRight size={15} /></button>
  </nav>;
}
