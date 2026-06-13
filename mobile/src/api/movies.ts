import client, { API_URL } from './client';
import { Episode, Movie, Season, Series } from '../types';

function absoluteUrl(url: string | null | undefined) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const origin = API_URL.replace(/\/api\/?$/, '');
  if (url.startsWith('/')) return `${origin}${url}`;
  return `${origin}/${url}`;
}

function normalizeEpisode(episode: Episode): Episode {
  return {
    ...episode,
    thumbnailUrl: absoluteUrl(episode.thumbnailUrl),
    videoUrl: absoluteUrl(episode.videoUrl),
  };
}

function normalizeSeason(season: Season): Season {
  return {
    ...season,
    posterUrl: absoluteUrl(season.posterUrl),
    episodes: Array.isArray(season.episodes) ? season.episodes.map(normalizeEpisode) : [],
  };
}

function normalizeSeries(series: Series): Series {
  return {
    ...series,
    posterUrl: absoluteUrl(series.posterUrl),
    backdropUrl: absoluteUrl(series.backdropUrl),
    trailerUrl: absoluteUrl(series.trailerUrl),
    seasons: Array.isArray(series.seasons) ? series.seasons.map(normalizeSeason) : [],
  };
}

export const movieService = {
  getMovies: async (): Promise<Movie[]> => {
    try {
      const response = await client.get('/movies');
      const items: Movie[] = response.data.movies || [];
      return items.map((m) => ({
        ...m,
        posterUrl: absoluteUrl(m.posterUrl),
        backdropUrl: absoluteUrl(m.backdropUrl),
        videoUrl: absoluteUrl(m.videoUrl),
        trailerUrl: absoluteUrl(m.trailerUrl),
      }));
    } catch (error) {
      console.error('Fetch movies error:', error);
      return [];
    }
  },

  getSeries: async (): Promise<Series[]> => {
    try {
      const response = await client.get('/series');
      const items: Series[] = response.data.series || [];
      return items.map(normalizeSeries);
    } catch (error) {
      console.error('Fetch series error:', error);
      return [];
    }
  },

  getSeriesEpisodes: async (seriesId: string): Promise<Season[]> => {
    try {
      const response = await client.get('/episodes', {
        params: { seriesId },
      });
      const items: Season[] = response.data.seasons || [];
      return items.map(normalizeSeason);
    } catch (error) {
      console.error('Fetch series episodes error:', error);
      return [];
    }
  },
};
