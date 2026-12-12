import { Link } from "react-router";
import { Compass, ArrowRight } from "lucide-react";
import useApi from "../hooks/useApi";
import MovieGrid, { ErrorState, LoadingGrid } from "../components/MovieGrid";
import { SectionHeader } from "../components/MovieSection";

export default function DiscoverPage() {
  const feed = useApi("/movies/trending/");
  const genres = useApi("/genres/");
  return <main className="page-main">
    <section className="page-heading"><p className="eyebrow"><Compass size={14} /> A LITTLE CURIOSITY GOES A LONG WAY</p><h1>Discover<br /><em>your next favorite.</em></h1><p>Fresh stories, bold worlds, and the films everyone’s talking about.</p></section>
    <section className="genre-strip"><div className="genre-strip-heading"><div><p className="eyebrow">FOLLOW THE FEELING</p><h2>Browse by mood</h2></div><Link className="text-link" to="/genres">All genres <ArrowRight size={15} /></Link></div>
      {genres.loading ? <p className="subtle-copy">Gathering genres…</p> : genres.error ? <ErrorState message={genres.error} onRetry={genres.retry} /> : <div className="genre-chips">{(genres.data?.genres || []).map((genre, index) => <Link to={"/genres?genre=" + genre.id} className={"genre-chip genre-tone-" + (index % 5)} key={genre.id}><span>{String(index + 1).padStart(2, "0")}</span>{genre.name}<b>↗</b></Link>)}</div>}
    </section>
    <section className="content-section"><SectionHeader eyebrow="RIGHT NOW" title="Trending across the big screen" to="/movies" />{feed.loading ? <LoadingGrid /> : feed.error ? <ErrorState message={feed.error} onRetry={feed.retry} /> : <MovieGrid movies={feed.data?.results || []} />}</section>
  </main>;
}
