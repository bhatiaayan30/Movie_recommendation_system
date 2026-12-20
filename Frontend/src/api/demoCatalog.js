// A small, local-first catalog keeps every discovery flow usable before a TMDB
// access token is configured. The app automatically switches to live TMDB data
// as soon as the Django proxy is configured.
const films = [
  { id: 27205, title: "Inception", original_title: "Inception", release_date: "2010-07-15", vote_average: 8.4, vote_count: 35000, popularity: 120, original_language: "en", genre_ids: [28, 878, 12], genre_names: ["Action", "Science Fiction", "Adventure"], poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", backdrop_path: "/s3TBrRGB1iav7gFOCNx3H31MoES.jpg", overview: "Cobb is a skilled thief who steals secrets from deep within the subconscious during the dream state. Offered a chance to have his past erased, he must pull off the impossible: inception." },
  { id: 157336, title: "Interstellar", original_title: "Interstellar", release_date: "2014-11-05", vote_average: 8.5, vote_count: 32000, popularity: 110, original_language: "en", genre_ids: [12, 18, 878], genre_names: ["Adventure", "Drama", "Science Fiction"], poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", backdrop_path: "/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg", overview: "When Earth becomes uninhabitable, a team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars." },
  { id: 693134, title: "Dune: Part Two", original_title: "Dune: Part Two", release_date: "2024-02-27", vote_average: 8.2, vote_count: 12000, popularity: 105, original_language: "en", genre_ids: [878, 12], genre_names: ["Science Fiction", "Adventure"], poster_path: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", backdrop_path: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg", overview: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family." },
  { id: 299534, title: "Avengers: Endgame", original_title: "Avengers: Endgame", release_date: "2019-04-24", vote_average: 8.3, vote_count: 25000, popularity: 98, original_language: "en", genre_ids: [12, 878, 28], genre_names: ["Adventure", "Science Fiction", "Action"], poster_path: "/ulzhLuWrPK07P1YkdWQLZnQh1JL.jpg", backdrop_path: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg", overview: "After the devastating events of Infinity War, the universe is in ruins. The Avengers assemble once more to restore balance." },
  { id: 438631, title: "Dune", original_title: "Dune", release_date: "2021-09-15", vote_average: 7.8, vote_count: 11000, popularity: 90, original_language: "en", genre_ids: [878, 12], genre_names: ["Science Fiction", "Adventure"], poster_path: "/d5NXSklXo0qyIYkgV94XAgMIckC.jpg", backdrop_path: "/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg", overview: "A brilliant young man must travel to the most dangerous planet in the universe to ensure the future of his family and people." },
  { id: 324857, title: "Spider-Man: Into the Spider-Verse", original_title: "Spider-Man: Into the Spider-Verse", release_date: "2018-12-06", vote_average: 8.4, vote_count: 15000, popularity: 88, original_language: "en", genre_ids: [16, 28, 12], genre_names: ["Animation", "Action", "Adventure"], poster_path: "/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg", backdrop_path: "/7d6EY00g1c39SGZOoCJ5py9nNth.jpg", overview: "Teenager Miles Morales becomes Spider-Man and joins heroes from other dimensions to stop a threat to every reality." },
  { id: 496243, title: "Parasite", original_title: "기생충", release_date: "2019-05-30", vote_average: 8.5, vote_count: 18000, popularity: 82, original_language: "ko", genre_ids: [35, 53, 18], genre_names: ["Comedy", "Thriller", "Drama"], poster_path: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", backdrop_path: "/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg", overview: "Greed and class discrimination threaten the newly formed relationship between a wealthy family and a family living in poverty." },
  { id: 550, title: "Fight Club", original_title: "Fight Club", release_date: "1999-10-15", vote_average: 8.4, vote_count: 29000, popularity: 78, original_language: "en", genre_ids: [18], genre_names: ["Drama"], poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg", backdrop_path: "/hZkgoQYus5vegHoetLkCJzb17zJ.jpg", overview: "An insomniac office worker and a soap maker build an underground club that becomes something far bigger than either imagined." },
  { id: 13, title: "Forrest Gump", original_title: "Forrest Gump", release_date: "1994-06-23", vote_average: 8.5, vote_count: 27000, popularity: 74, original_language: "en", genre_ids: [35, 18, 10749], genre_names: ["Comedy", "Drama", "Romance"], poster_path: "/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg", backdrop_path: "/3h1JZGDhZ8nzxdgvkxha0qBqi05.jpg", overview: "The presidencies of Kennedy and Johnson unfold through the perspective of an Alabama man with a kind heart and a singular life." },
  { id: 603, title: "The Matrix", original_title: "The Matrix", release_date: "1999-03-30", vote_average: 8.2, vote_count: 25000, popularity: 70, original_language: "en", genre_ids: [28, 878], genre_names: ["Action", "Science Fiction"], poster_path: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", backdrop_path: "/7u3pxc0K1wx32IleAkLv78MKgrw.jpg", overview: "A computer programmer discovers the world around him is an elaborate simulation and joins a rebellion against its creators." },
  { id: 569094, title: "Spider-Man: Across the Spider-Verse", original_title: "Spider-Man: Across the Spider-Verse", release_date: "2023-05-31", vote_average: 8.4, vote_count: 8000, popularity: 68, original_language: "en", genre_ids: [16, 28, 12], genre_names: ["Animation", "Action", "Adventure"], poster_path: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg", backdrop_path: "/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg", overview: "Miles Morales journeys across the multiverse and meets a team of Spider-People protecting its existence." },
  { id: 350, title: "The Devil Wears Prada", original_title: "The Devil Wears Prada", release_date: "2006-06-29", vote_average: 7.4, vote_count: 12000, popularity: 65, original_language: "en", genre_ids: [35, 18], genre_names: ["Comedy", "Drama"], poster_path: "/6XN1vxHc7kUSqNWtaQKN5J5uAgC.jpg", backdrop_path: "/4a2LwYyD9nWQ6gC3jC1vO6q0G9F.jpg", overview: "A young writer lands a job at a fashion magazine and learns the exacting rhythms of a world she never expected to enter." },
];

const series = [
  { id: 1396, name: "Breaking Bad", first_air_date: "2008-01-20", vote_average: 8.9, popularity: 92, genre_names: ["Crime"], poster_path: "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg", overview: "A chemistry teacher facing a terminal diagnosis turns to making methamphetamine to secure his family’s future." },
  { id: 66732, name: "Stranger Things", first_air_date: "2016-07-15", vote_average: 8.6, popularity: 88, genre_names: ["Science Fiction"], poster_path: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg", overview: "A group of friends in a small town uncover a series of strange events tied to a hidden world." },
  { id: 95396, name: "Severance", first_air_date: "2022-02-18", vote_average: 8.7, popularity: 86, genre_names: ["Mystery"], poster_path: "/lFf6LLrQjYldcZItzOkGmMMigP7.jpg", overview: "Office workers undergo a procedure that separates their work memories from their personal lives." },
  { id: 94605, name: "Arcane", first_air_date: "2021-11-06", vote_average: 8.8, popularity: 83, genre_names: ["Animation"], poster_path: "/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg", overview: "Two sisters find themselves on opposing sides of a conflict between a wealthy city and its underground streets." },
  { id: 1399, name: "Game of Thrones", first_air_date: "2011-04-17", vote_average: 8.5, popularity: 80, genre_names: ["Fantasy"], poster_path: "/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg", overview: "Noble families vie for control of the Seven Kingdoms while an ancient threat gathers beyond the Wall." },
  { id: 100088, name: "The Last of Us", first_air_date: "2023-01-15", vote_average: 8.6, popularity: 77, genre_names: ["Drama"], poster_path: "/dmo6TYuuJgaYinXBPjrgG9mB5od.jpg", overview: "A hardened survivor escorts a teenager across a dangerous, changed America." },
  { id: 60059, name: "Better Call Saul", first_air_date: "2015-02-08", vote_average: 8.7, popularity: 72, genre_names: ["Crime"], poster_path: "/fC2HDm5t0kHl7mTm7jxMR31b7by.jpg", overview: "Small-time lawyer Jimmy McGill begins the long transformation into the morally flexible Saul Goodman." },
  { id: 84958, name: "Loki", first_air_date: "2021-06-09", vote_average: 8.2, popularity: 70, genre_names: ["Science Fiction"], poster_path: "/voHUmluYmKyleFkTu3lOXQG702u.jpg", overview: "The God of Mischief is drawn into a mystery that puts the flow of time itself at risk." },
  { id: 82856, name: "The Mandalorian", first_air_date: "2019-11-12", vote_average: 8.4, popularity: 67, genre_names: ["Adventure"], poster_path: "/eU1i6eHXl7AfApUe6wJ4d7k7qgM.jpg", overview: "A lone bounty hunter travels the outer reaches of the galaxy in the years after the Empire's fall." },
  { id: 71446, name: "Money Heist", first_air_date: "2017-05-02", vote_average: 8.2, popularity: 64, genre_names: ["Thriller"], poster_path: "/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg", overview: "A criminal mastermind recruits a crew for an ambitious series of heists." },
  { id: 1402, name: "The Walking Dead", first_air_date: "2010-10-31", vote_average: 8.1, popularity: 61, genre_names: ["Drama"], poster_path: "/xf9wuDcqlUPWABZNeDKPbZUjWx0.jpg", overview: "Survivors search for safety and community in a world overrun by the undead." },
  { id: 1418, name: "The Big Bang Theory", first_air_date: "2007-09-24", vote_average: 7.9, popularity: 58, genre_names: ["Comedy"], poster_path: "/ooBGRQBdbGzBxAVfExiO8r7kloA.jpg", overview: "Two brilliant physicists and their friends navigate work, relationships, and everyday life." },
];

export const demoGenres = [
  [28, "Action"], [12, "Adventure"], [16, "Animation"], [35, "Comedy"], [80, "Crime"], [99, "Documentary"], [18, "Drama"], [10751, "Family"], [14, "Fantasy"], [36, "History"], [27, "Horror"], [10402, "Music"], [9648, "Mystery"], [10749, "Romance"], [878, "Science Fiction"], [10770, "TV Movie"], [53, "Thriller"], [10752, "War"], [37, "Western"],
].map(([id, name]) => ({ id, name }));

const genresOf = (movie) => movie.genre_names || movie.genre_ids.map((id) => demoGenres.find((genre) => genre.id === id)?.name).filter(Boolean);
const pageOf = (list, page) => ({ page, results: list.slice((page - 1) * 20, page * 20), total_pages: Math.max(1, Math.ceil(list.length / 20)), total_results: list.length });

export function getDemoResponse(path) {
  const url = new URL(path, "http://movezen.local");
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const movies = films.map((film) => ({ ...film, genre_names: genresOf(film) }));
  if (url.pathname.endsWith("/genres/")) return { genres: demoGenres };
  if (url.pathname === "/series/") return pageOf(series, page);
  if (url.pathname.endsWith("/watch/providers/")) return { results: [
    { provider_id: 8, provider_name: "Netflix", display_priority: 1 },
    { provider_id: 119, provider_name: "Amazon Prime Video", display_priority: 2 },
    { provider_id: 122, provider_name: "JioHotstar", display_priority: 3 },
    { provider_id: 232, provider_name: "Zee5", display_priority: 4 },
    { provider_id: 237, provider_name: "Sony LIV", display_priority: 5 },
  ] };
  if (url.pathname.endsWith("/movies/trending/")) return pageOf([...movies].sort((a, b) => b.popularity - a.popularity), page);
  if (url.pathname.endsWith("/movies/now-playing/")) return pageOf([...movies].sort((a, b) => b.popularity - a.popularity), page);
  if (url.pathname.endsWith("/movies/popular/")) return pageOf([...movies].sort((a, b) => b.popularity - a.popularity), page);
  if (url.pathname.endsWith("/movies/top-rated/")) return pageOf([...movies].sort((a, b) => b.vote_average - a.vote_average), page);
  if (url.pathname.endsWith("/movies/upcoming/")) return pageOf([...movies].sort((a, b) => b.release_date.localeCompare(a.release_date)), page);
  if (url.pathname.endsWith("/movies/search/")) {
    const query = (url.searchParams.get("query") || "").toLowerCase();
    return pageOf(movies.filter((movie) => movie.title.toLowerCase().includes(query) || movie.original_title.toLowerCase().includes(query)), page);
  }
  const movieMatch = url.pathname.match(/\/movies\/(\d+)\/$/);
  if (movieMatch) {
    const movie = movies.find((item) => String(item.id) === movieMatch[1]);
    if (!movie) return null;
    return { ...movie, runtime: 148, tagline: "A story worth staying in for.", genres: movie.genre_ids.map((id) => demoGenres.find((genre) => genre.id === id)).filter(Boolean), credits: { cast: [], crew: [] }, videos: { results: [] } };
  }
  if (url.pathname.endsWith("/movies/discover/")) {
    let filtered = movies;
    const genreIds = (url.searchParams.get("with_genres") || "").split(/[|,]/).filter(Boolean);
    const year = url.searchParams.get("year");
    if (genreIds.length) filtered = filtered.filter((movie) => genreIds.some((id) => movie.genre_ids.map(String).includes(id)));
    if (year) filtered = filtered.filter((movie) => movie.release_date.startsWith(year));
    const sort = url.searchParams.get("sort_by") || "popularity.desc";
    if (sort === "vote_average.desc") filtered = [...filtered].sort((a, b) => b.vote_average - a.vote_average);
    if (sort === "primary_release_date.asc") filtered = [...filtered].sort((a, b) => a.release_date.localeCompare(b.release_date));
    if (sort === "primary_release_date.desc") filtered = [...filtered].sort((a, b) => b.release_date.localeCompare(a.release_date));
    return pageOf(filtered, page);
  }
  return undefined;
}
