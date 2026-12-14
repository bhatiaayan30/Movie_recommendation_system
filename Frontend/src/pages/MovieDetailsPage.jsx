import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, BookmarkPlus, Check, Clock3, ExternalLink, Image, Play, Star } from "lucide-react";
import { imageUrl } from "../api/tmdb";
import useApi from "../hooks/useApi";
import { useApp } from "../context/AppContext";
import MovieGrid, { EmptyState, ErrorState, LoadingGrid } from "../components/MovieGrid";

const regions = [
  ["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"], ["AU", "Australia"],
];
const providerTypes = ["flatrate", "free", "ads", "rent", "buy"];
const currency = (amount) => amount ? new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount) : "—";
const formatRuntime = (minutes) => minutes ? Math.floor(minutes / 60) + "h " + (minutes % 60) + "m" : "Not listed";

export default function MovieDetailsPage() {
  const { id } = useParams();
  const details = useApi("/movies/" + id + "/");
  const similar = useApi("/movies/" + id + "/similar/");
  const { watchlist, watched, ratings, toggleWatchlist, toggleWatched, saveRating } = useApp();
  const [playing, setPlaying] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showAllImages, setShowAllImages] = useState(false);
  const [region, setRegion] = useState("IN");
  const movie = details.data;
  const saved = watchlist.some((item) => String(item.id) === String(id));
  const alreadyWatched = watched.some((item) => String(item.id) === String(id));
  const userRating = ratings[String(id)]?.rating || "";
  const trailer = movie?.videos?.results?.find((video) => video.site === "YouTube" && ["Trailer", "Teaser"].includes(video.type));
  const cast = movie?.credits?.cast?.slice(0, 12) || [];
  const crew = useMemo(() => {
    const wanted = new Set(["Director", "Writer", "Screenplay", "Producer", "Director of Photography", "Original Music Composer"]);
    return (movie?.credits?.crew || []).filter((person) => wanted.has(person.job)).slice(0, 12);
  }, [movie?.credits?.crew]);
  const images = useMemo(() => [
    ...(movie?.images?.backdrops || []).map((asset) => ({ ...asset, kind: "Scene" })),
    ...(movie?.images?.posters || []).map((asset) => ({ ...asset, kind: "Poster" })),
    ...(movie?.images?.logos || []).map((asset) => ({ ...asset, kind: "Logo" })),
  ], [movie?.images]);
  const visibleImages = showAllImages ? images : images.slice(0, 12);
  const providerResults = movie?.["watch/providers"]?.results || {};
  const providers = providerResults[region];
  const reviews = movie?.reviews?.results?.slice(0, 3) || [];
  const recommendations = movie?.recommendations?.results?.slice(0, 10) || [];

  useEffect(() => {
    if (movie?.title) document.title = movie.title + " — Movzen";
    return () => { document.title = "Movzen — Find your next favorite"; };
  }, [movie?.title]);

  useEffect(() => {
    if (!selectedImage) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setSelectedImage(null); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedImage]);

  if (details.loading) return <main className="page-main detail-loading"><LoadingGrid count={3} /></main>;
  if (details.error) return <main className="page-main"><ErrorState message={details.error} onRetry={details.retry} /></main>;
  if (!movie) return null;

  const film = { ...movie, title: movie.title };
  const director = movie.credits?.crew?.find((person) => person.job === "Director");
  const keywordItems = movie.keywords?.keywords || [];
  const release = movie.release_dates?.results?.find((item) => item.iso_3166_1 === region)?.release_dates?.find((item) => item.certification);
  const translatedTitles = (movie.translations?.translations || []).filter((item) => item.data?.title && item.data.title !== movie.title).slice(0, 8);
  const alternativeTitles = (movie.alternative_titles?.titles || []).filter((item) => item.title && item.title !== movie.title).slice(0, 8);
  const lists = movie.lists?.results?.slice(0, 4) || [];
  const externalLinks = [
    ["IMDb", movie.external_ids?.imdb_id, (value) => "https://www.imdb.com/title/" + value + "/"],
    ["Wikidata", movie.external_ids?.wikidata_id, (value) => "https://www.wikidata.org/wiki/" + value],
    ["Facebook", movie.external_ids?.facebook_id, (value) => "https://www.facebook.com/" + value],
    ["Instagram", movie.external_ids?.instagram_id, (value) => "https://www.instagram.com/" + value],
    ["X", movie.external_ids?.twitter_id, (value) => "https://x.com/" + value],
  ].filter(([, value]) => value && /^[A-Za-z0-9._-]+$/.test(value));
  const productionCountries = movie.production_countries?.map((item) => item.name).join(" · ");
  const spokenLanguages = movie.spoken_languages?.map((item) => item.english_name || item.name).join(" · ");

  return <main className="detail-main">
    <Link className="back-link" to="/discover"><ArrowLeft size={15} /> Back to discovery</Link>
    <section className="detail-hero" style={{ backgroundImage: movie.backdrop_path ? "linear-gradient(90deg,rgba(12,14,11,.98) 1%,rgba(12,14,11,.84) 48%,rgba(12,14,11,.18) 100%),linear-gradient(0deg,#10120f,transparent 55%),url(" + imageUrl(movie.backdrop_path, "w1280") + ")" : undefined }}>
      <div className="detail-copy">
        <p className="eyebrow">{movie.genres?.map((genre) => genre.name).join(" · ") || "FEATURE FILM"}</p>
        <h1>{movie.title}</h1>
        <div className="detail-meta"><span><Star size={15} fill="currentColor" /> {Number(movie.vote_average || 0).toFixed(1)} <small>TMDB · {Number(movie.vote_count || 0).toLocaleString()} votes</small></span><span>{movie.release_date?.slice(0, 4) || "—"}</span><span><Clock3 size={14} /> {formatRuntime(movie.runtime)}</span></div>
        {movie.tagline && <p className="detail-tagline">{movie.tagline}</p>}
        <p className="detail-overview">{movie.overview || "No synopsis has been added yet."}</p>
        {director && <p className="director-credit">Directed by <strong>{director.name}</strong></p>}
        <div className="hero-actions"><button className="button button-primary" type="button" onClick={() => toggleWatchlist(film)}>{saved ? <Check size={16} /> : <BookmarkPlus size={16} />}{saved ? "In your watchlist" : "Add to watchlist"}</button><button className="button button-glass" type="button" onClick={() => toggleWatched(film)}><Check size={16} />{alreadyWatched ? "Watched" : "Mark watched"}</button>{trailer && <button className="button button-glass" type="button" onClick={() => setPlaying(true)}><Play size={15} /> {trailer.type === "Teaser" ? "Play teaser" : "Watch trailer"}</button>}{movie.homepage && <a className="button button-glass" href={movie.homepage} target="_blank" rel="noreferrer">Official site <ExternalLink size={14} /></a>}</div>
        <label className="rating-select">Your rating <select value={userRating} onChange={(event) => saveRating(film, Number(event.target.value))}><option value="">Rate this film</option>{Array.from({ length: 10 }, (_, index) => index + 1).map((rating) => <option value={rating} key={rating}>{rating} / 10</option>)}</select></label>
      </div>
      {movie.poster_path && <img className="detail-poster" src={imageUrl(movie.poster_path, "w500")} alt={"Poster for " + movie.title} />}
    </section>

    <section className="film-facts" aria-label="Movie information">
      {[["Status", movie.status], ["Original title", movie.original_title], ["Language", movie.original_language?.toUpperCase()], ["Release", release?.release_date?.slice(0, 10) || movie.release_date], ["Budget", currency(movie.budget)], ["Box office", currency(movie.revenue)]].filter(([, value]) => value).map(([label, value]) => <div className="film-fact" key={label}><span>{label}</span><strong>{value}</strong></div>)}
      {productionCountries && <div className="film-fact"><span>Production countries</span><strong>{productionCountries}</strong></div>}
      {spokenLanguages && <div className="film-fact"><span>Spoken languages</span><strong>{spokenLanguages}</strong></div>}
    </section>

    {images.length > 0 && <section className="content-section media-gallery-section"><div className="section-heading"><div><p className="eyebrow"><Image size={14} /> FRAMES FROM THE FILM</p><h2>Gallery <small>{images.length} images</small></h2></div>{images.length > 12 && <button className="text-link gallery-toggle" type="button" onClick={() => setShowAllImages((current) => !current)}>{showAllImages ? "Show fewer" : "Show all images"}</button>}</div><div className="media-gallery">{visibleImages.map((asset, index) => <button className={asset.kind === "Poster" ? "gallery-image gallery-poster" : asset.kind === "Logo" ? "gallery-image gallery-logo" : "gallery-image"} type="button" key={asset.file_path + index} onClick={() => setSelectedImage(asset.file_path)} aria-label={"Open " + asset.kind.toLowerCase() + " image " + (index + 1)}><img src={imageUrl(asset.file_path, asset.kind === "Poster" ? "w500" : "w780")} alt={movie.title + " " + asset.kind.toLowerCase()} loading="lazy" /><span>{asset.kind}</span></button>)}</div></section>}

    {(cast.length > 0 || crew.length > 0) && <section className="cast-section"><div><p className="eyebrow">THE PEOPLE BEHIND THE STORY</p><h2>Cast &amp; crew</h2>{director && <p className="director-credit">Directed by <strong>{director.name}</strong></p>}</div><div className="people-content">{cast.length > 0 && <div className="cast-list">{cast.map((person) => <article className="person-card" key={person.credit_id || person.id}><div className="person-photo">{person.profile_path ? <img src={imageUrl(person.profile_path, "w185")} alt={person.name} loading="lazy" /> : <span>{person.name?.slice(0, 1) || "?"}</span>}</div><strong>{person.name}</strong><small>{person.character || "Cast"}</small></article>)}</div>}{crew.length > 0 && <div className="crew-list"><p className="eyebrow">CREW</p>{crew.map((person) => <span key={person.credit_id || person.id + person.job}><strong>{person.name}</strong><small>{person.job}</small></span>)}</div>}</div></section>}

    {Object.keys(providerResults).length > 0 && <section className="provider-section"><div className="section-heading"><div><p className="eyebrow">WHERE TO WATCH</p><h2>Find it on streaming</h2></div><label className="sort-control">Region <select value={region} onChange={(event) => setRegion(event.target.value)}>{regions.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></label></div>{providers?.link && <a className="provider-link" href={providers.link} target="_blank" rel="noreferrer">Availability details <ExternalLink size={14} /></a>}<div className="provider-groups">{providerTypes.map((type) => providers?.[type]?.length ? <div className="provider-group" key={type}><p>{type === "flatrate" ? "Stream" : type === "ads" ? "Watch with ads" : type.charAt(0).toUpperCase() + type.slice(1)}</p><div>{providers[type].map((provider) => <span className="provider-chip" key={provider.provider_id}>{provider.logo_path && <img src={imageUrl(provider.logo_path, "w92")} alt="" loading="lazy" />}<strong>{provider.provider_name}</strong></span>)}</div></div> : null)}</div>{providerTypes.every((type) => !providers?.[type]?.length) && <EmptyState title="No streaming listings here yet" copy="TMDB has no provider details for this title in the selected region." />}</section>}

    {movie.production_companies?.length > 0 && <section className="production-section"><p className="eyebrow">PRODUCTION</p><div>{movie.production_companies.map((company) => <span key={company.id}>{company.logo_path ? <img src={imageUrl(company.logo_path, "w185")} alt={company.name} loading="lazy" /> : company.name}</span>)}</div></section>}
    {movie.belongs_to_collection && <a className="collection-card" href={"https://www.themoviedb.org/collection/" + movie.belongs_to_collection.id} target="_blank" rel="noreferrer">{movie.belongs_to_collection.poster_path && <img src={imageUrl(movie.belongs_to_collection.poster_path, "w185")} alt="" loading="lazy" />}<span><small>PART OF THE COLLECTION</small><strong>{movie.belongs_to_collection.name}</strong></span><ExternalLink size={15} /></a>}
    {keywordItems.length > 0 && <section className="keyword-section"><p className="eyebrow">STORY ELEMENTS</p><div>{keywordItems.slice(0, 20).map((item) => <span key={item.id}>{item.name}</span>)}</div></section>}
    {(translatedTitles.length > 0 || alternativeTitles.length > 0) && <section className="keyword-section"><p className="eyebrow">TITLES AROUND THE WORLD</p><div>{translatedTitles.map((item) => <span key={item.iso_639_1 + item.iso_3166_1}>{item.data.title} · {item.english_name || item.iso_639_1}</span>)}{alternativeTitles.map((item, index) => <span key={item.iso_3166_1 + item.title + index}>{item.title} · {item.iso_3166_1}</span>)}</div></section>}
    {externalLinks.length > 0 && <section className="keyword-section"><p className="eyebrow">EXTERNAL DETAILS</p><div>{externalLinks.map(([label, value, makeUrl]) => <a className="external-id-link" href={makeUrl(value)} target="_blank" rel="noreferrer" key={label}>{label}<ExternalLink size={12} /></a>)}</div></section>}
    {lists.length > 0 && <section className="content-section"><div className="section-heading"><div><p className="eyebrow">COMMUNITY COLLECTIONS</p><h2>Lists featuring this movie</h2></div></div><div className="community-lists">{lists.map((list) => <a href={"https://www.themoviedb.org/list/" + list.id} target="_blank" rel="noreferrer" key={list.id}><strong>{list.name}</strong><span>{Number(list.item_count || 0).toLocaleString()} titles <ExternalLink size={12} /></span></a>)}</div></section>}

    {reviews.length > 0 && <section className="content-section"><div className="section-heading"><div><p className="eyebrow">AUDIENCE NOTES</p><h2>Reviews</h2></div></div><div className="review-grid">{reviews.map((review) => <article className="review-card" key={review.id}><div><strong>{review.author_details?.username || review.author}</strong>{review.author_details?.rating && <span><Star size={12} fill="currentColor" /> {review.author_details.rating}/10</span>}</div><p>{review.content}</p><small>{review.created_at?.slice(0, 10)}</small></article>)}</div></section>}

    {recommendations.length > 0 && <section className="content-section"><div className="section-heading"><div><p className="eyebrow">PICKS FROM TMDB</p><h2>Recommended for you</h2></div></div><MovieGrid movies={recommendations} compact /></section>}
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">KEEP THE FEELING GOING</p><h2>More like this</h2></div></div>{similar.loading ? <LoadingGrid count={5} /> : similar.error ? <ErrorState message={similar.error} onRetry={similar.retry} /> : similar.data?.results?.length ? <MovieGrid movies={similar.data.results} compact /> : <EmptyState title="No similar films yet" copy="Explore another movie and keep the discovery going." />}</section>
    {playing && trailer && <div className="trailer-overlay" role="presentation" onClick={() => setPlaying(false)}><div className="trailer-modal" role="dialog" aria-modal="true" aria-label="Official movie trailer" onClick={(event) => event.stopPropagation()}><button className="trailer-close" type="button" onClick={() => setPlaying(false)} aria-label="Close trailer">×</button><iframe src={"https://www.youtube-nocookie.com/embed/" + trailer.key + "?autoplay=1"} title={movie.title + " official trailer"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div></div>}
    {selectedImage && <div className="image-overlay" role="presentation" onClick={() => setSelectedImage(null)}><div className="image-modal" role="dialog" aria-modal="true" aria-label={movie.title + " gallery image"} onClick={(event) => event.stopPropagation()}><button className="trailer-close" type="button" onClick={() => setSelectedImage(null)} aria-label="Close image">×</button><img src={imageUrl(selectedImage, "original")} alt={movie.title + " gallery"} /></div></div>}
  </main>;
}
