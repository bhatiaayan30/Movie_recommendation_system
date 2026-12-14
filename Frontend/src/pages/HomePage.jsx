import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowDown, ArrowRight, Play, Sparkles, Star } from "lucide-react";
import { imageUrl } from "../api/tmdb";
import useApi from "../hooks/useApi";
import MovieSection from "../components/MovieSection";
import { ErrorState } from "../components/MovieGrid";

export default function HomePage() {
  const trending = useApi("/movies/trending/");
  const popular = useApi("/movies/popular/");
  const topRated = useApi("/movies/top-rated/");
  const upcoming = useApi("/movies/upcoming/");
  const nowPlaying = useApi("/movies/now-playing/");
  const feature = trending.data?.results?.[0];
  const backdrop = imageUrl(feature?.backdrop_path, "w1280");

  useEffect(() => {
    document.title = "Movzen — Find your next favorite";
  }, []);

  return (
    <>
      <main className="home-main">
        {trending.error && !feature ? <div className="hero-error"><ErrorState message={trending.error} onRetry={trending.retry} /></div> : (
          <section className="hero">
            {backdrop && <img className="hero-backdrop" src={backdrop} alt="" fetchPriority="high" />}
            <div className="hero-shade" />
            <div className="hero-copy">
              <p className="hero-kicker"><span className="live-dot" /> YOUR NEXT FAVORITE FILM</p>
              {feature ? <>
                <p className="hero-overline">THIS WEEK ON THE BIG SCREEN</p>
                <h1>{feature.title}</h1>
                <div className="hero-meta"><span><Star size={15} fill="currentColor" /> {Number(feature.vote_average || 0).toFixed(1)}</span><span>{feature.release_date?.slice(0, 4) || "New release"}</span><span>Trending now</span></div>
                <p className="hero-description">{feature.overview || "A story worth settling in for. Explore the latest films and find your next favorite."}</p>
                <div className="hero-actions"><Link className="button button-primary" to={"/movies/" + feature.id}><Play size={15} fill="currentColor" /> Discover film</Link><Link className="button button-glass" to="/watchlist"><span>+</span> My watchlist</Link></div>
              </> : <><p className="hero-overline">A BETTER WAY TO FIND YOUR NEXT FAVORITE</p><h1>Find a film.<br />Find a feeling.</h1><p className="hero-description">A world of stories, chosen for the way you want to feel.</p><Link className="button button-primary" to="/discover">Start exploring <ArrowRight size={16} /></Link></>}
            </div>
            {feature && <div className="hero-credit"><span>FEATURED ON MOVZEN</span><strong>{feature.original_title || feature.title}</strong></div>}
            <a className="hero-scroll" href="#trending"><ArrowDown size={14} /> Scroll to explore</a>
            <div className="hero-index"><span>01</span><i /><span>04</span></div>
          </section>
        )}
        <div className="home-intro"><div><p className="eyebrow">A WORLD OF STORIES</p><h2>Pick a mood.<br /><em>We’ll find the movie.</em></h2></div><p>Explore what’s moving right now, dive into a genre, or let your watchlist shape your next great night in.</p></div>
        <div id="trending"><MovieSection eyebrow="THE MOMENT" title="Trending this week" to="/discover" feed={trending} /></div>
        <MovieSection eyebrow="CROWD FAVORITES" title="Popular picks" to="/movies" feed={popular} />
        <MovieSection eyebrow="ON THE BIG SCREEN" title="Now playing" to="/movies" feed={nowPlaying} compact />
        <MovieSection eyebrow="THE ALL-TIME LIST" title="Highest rated" to="/movies?sort=rating" feed={topRated} compact />
        <MovieSection eyebrow="COMING SOON" title="On the horizon" to="/movies?sort=upcoming" feed={upcoming} />
        <section className="taste-banner">
          <div className="taste-mark"><Sparkles size={22} /></div>
          <div><p className="eyebrow">YOUR TASTE, YOUR STORY</p><h2>Build a watchlist that feels like you.</h2><p>Save the movies you love and keep your next watch close.</p></div>
          <Link className="button button-dark" to="/profile">Make it yours <ArrowRight size={16} /></Link>
        </section>
      </main>
    </>
  );
}
