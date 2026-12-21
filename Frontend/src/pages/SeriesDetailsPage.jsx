import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clapperboard, ExternalLink, Star, Tv } from "lucide-react";
import useApi from "../hooks/useApi";
import { imageUrl } from "../api/tmdb";
import { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";

export default function SeriesDetailsPage() {
  const { id } = useParams();
  const feed = useApi("/series/" + encodeURIComponent(id) + "/");
  const show = feed.data;
  const title = show?.name || "Series details";
  const cast = (show?.credits?.cast || []).slice(0, 12);
  const creators = (show?.created_by || []).map((person) => person.name).filter(Boolean);
  const networks = (show?.networks || []).map((network) => network.name).filter(Boolean);
  const backdrop = imageUrl(show?.backdrop_path, "original");
  const poster = imageUrl(show?.poster_path, "w500");

  useEffect(() => { document.title = title + " | Movzen"; }, [title]);

  if (feed.loading) return <main className="detail-main series-detail-main"><Link className="back-link" to="/series"><ArrowLeft size={14} /> Back to series</Link><LoadingGrid count={5} /></main>;
  if (feed.error) return <main className="detail-main series-detail-main"><Link className="back-link" to="/series"><ArrowLeft size={14} /> Back to series</Link><ErrorState message={feed.error} onRetry={feed.retry} /></main>;
  if (!show) return <main className="detail-main series-detail-main"><Link className="back-link" to="/series"><ArrowLeft size={14} /> Back to series</Link><EmptyState title="Series not found" copy="Try another title from the series catalog." /></main>;

  return <main className="detail-main series-detail-main">
    <Link className="back-link" to="/series"><ArrowLeft size={14} /> Back to series</Link>
    <section className="series-detail-hero" style={backdrop ? { "--series-backdrop": `url("${backdrop}")` } : undefined}>
      <div className="series-detail-copy">
        <p className="eyebrow"><Tv size={14} /> SERIES DETAILS</p>
        <h1>{title}</h1>
        {show.tagline && <p className="series-detail-tagline">“{show.tagline}”</p>}
        <div className="series-detail-meta">
          {Number(show.vote_average) > 0 && <span><Star size={14} fill="currentColor" /> {Number(show.vote_average).toFixed(1)} <small>Viewer score</small></span>}
          {show.first_air_date && <span><CalendarDays size={14} /> {show.first_air_date.slice(0, 4)}{show.last_air_date ? "–" + show.last_air_date.slice(0, 4) : ""}</span>}
          {show.number_of_seasons > 0 && <span>{show.number_of_seasons} {show.number_of_seasons === 1 ? "season" : "seasons"}</span>}
          {show.number_of_episodes > 0 && <span>{show.number_of_episodes} episodes</span>}
          {show.status && <span>{show.status}</span>}
        </div>
        <p className="series-detail-overview">{show.overview || "No synopsis is available for this series yet."}</p>
        <div className="series-detail-actions">
          {show.homepage && <a className="button button-primary" href={show.homepage} target="_blank" rel="noreferrer">Official site <ExternalLink size={14} /></a>}
          {show.external_ids?.imdb_id && <a className="button button-glass" href={`https://www.imdb.com/title/${show.external_ids.imdb_id}/`} target="_blank" rel="noreferrer">IMDb title <ExternalLink size={14} /></a>}
          <a className="button button-glass" href={`https://www.themoviedb.org/tv/${show.id}`} target="_blank" rel="noreferrer">More series details <ArrowUpRight size={14} /></a>
        </div>
      </div>
      {poster && <img className="series-detail-poster" src={poster} alt={`Poster for ${title}`} />}
    </section>

    <div className="series-detail-facts">
      {(show.genres || []).length > 0 && <section className="series-detail-fact"><p className="eyebrow">GENRES</p><div>{show.genres.map((genre) => <span key={genre.id}>{genre.name}</span>)}</div></section>}
      {networks.length > 0 && <section className="series-detail-fact"><p className="eyebrow">NETWORKS</p><strong>{networks.join(" · ")}</strong></section>}
      {creators.length > 0 && <section className="series-detail-fact"><p className="eyebrow">CREATED BY</p><strong>{creators.join(" · ")}</strong></section>}
      {show.original_language && <section className="series-detail-fact"><p className="eyebrow">ORIGINAL LANGUAGE</p><strong>{show.original_language.toUpperCase()}</strong></section>}
    </div>

    {(show.seasons || []).filter((season) => season.season_number > 0).length > 0 && <section className="series-detail-section"><div className="section-heading"><div><p className="eyebrow">THE STORY SO FAR</p><h2>Seasons</h2></div></div><div className="series-season-grid">{show.seasons.filter((season) => season.season_number > 0).map((season) => <article className="series-season-card" key={season.id}><div className="series-season-art">{season.poster_path ? <img src={imageUrl(season.poster_path, "w342")} alt={season.name} loading="lazy" /> : <span><Clapperboard size={22} /></span>}</div><div><h3>{season.name}</h3><p>{season.episode_count} episodes{season.air_date ? " · " + season.air_date.slice(0, 4) : ""}</p></div></article>)}</div></section>}

    {cast.length > 0 && <section className="series-detail-section cast-section"><div><p className="eyebrow">ON SCREEN</p><h2>Cast</h2></div><div className="series-cast-grid">{cast.map((person) => <article className="series-cast-card" key={person.id}>{person.profile_path ? <img src={imageUrl(person.profile_path, "w185")} alt="" loading="lazy" /> : <span><Clapperboard size={17} /></span>}<strong>{person.name}</strong><small>{person.character || "Cast"}</small></article>)}</div></section>}
  </main>;
}
