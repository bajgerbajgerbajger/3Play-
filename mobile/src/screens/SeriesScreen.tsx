import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { ArrowLeft, Play } from 'lucide-react-native';
import { movieService } from '../api/movies';
import { PlayerMedia, Season } from '../types';
import { RootStackParamList } from '../types/navigation';

type A11yImageProps = React.ComponentProps<typeof Image> & { alt: string };
const A11yImage = Image as unknown as React.ComponentType<A11yImageProps>;

type SeriesScreenProps = StackScreenProps<RootStackParamList, 'Series'>;

export default function SeriesScreen({
  route,
  navigation,
}: SeriesScreenProps) {
  const { series } = route.params;
  const [loading, setLoading] = useState(false);
  const [seasons, setSeasons] = useState<Season[]>([]);

  const loadEpisodes = useCallback(async () => {
    setLoading(true);
    try {
      const items = await movieService.getSeriesEpisodes(series.id);
      setSeasons(items);
    } finally {
      setLoading(false);
    }
  }, [series.id]);

  useEffect(() => {
    void loadEpisodes();
  }, [loadEpisodes]);

  const handleEpisodePress = (season: Season, episode: Season['episodes'][number]) => {
    const media: PlayerMedia = {
      id: episode.id,
      kind: 'episode',
      title: episode.title,
      subtitle: `${series.title} · S${season.seasonNumber}E${episode.episodeNumber}`,
      artworkUrl: episode.thumbnailUrl || season.posterUrl || series.posterUrl,
      videoUrl: episode.videoUrl,
      duration: episode.duration,
    };

    navigation.navigate('Player', { media });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {series.title}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {series.posterUrl ? (
            <A11yImage alt={series.title} source={{ uri: series.posterUrl }} style={styles.poster} />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Text style={styles.posterFallbackText}>{series.title}</Text>
            </View>
          )}

          <View style={styles.heroMeta}>
            <Text style={styles.seriesTitle}>{series.title}</Text>
            <Text style={styles.seriesYears}>
              {series.startYear}
              {series.endYear ? ` - ${series.endYear}` : ' - dosud'}
            </Text>
            <Text style={styles.description}>
              {series.description || 'Epizody jsou připravené k přehrání na mobilu.'}
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#E50914" />
          </View>
        ) : seasons.length === 0 ? (
          <Text style={styles.emptyText}>Pro tento seriál zatím nejsou dostupné žádné epizody.</Text>
        ) : (
          seasons.map((season: Season) => (
            <View key={season.id} style={styles.seasonCard}>
              <Text style={styles.seasonTitle}>
                Série {season.seasonNumber}
                {season.title ? ` · ${season.title}` : ''}
              </Text>
              <Text style={styles.seasonSubtitle}>
                {season.episodes.length} epizod
              </Text>

              {season.episodes.map((episode) => (
                <TouchableOpacity
                  key={episode.id}
                  style={styles.episodeRow}
                  onPress={() => handleEpisodePress(season, episode)}
                  disabled={!episode.videoUrl}
                >
                  <View style={styles.episodeCopy}>
                    <Text style={styles.episodeTitle}>
                      E{episode.episodeNumber} · {episode.title}
                    </Text>
                    <Text style={styles.episodeMeta}>
                      {episode.duration ? `${episode.duration} min` : 'Bez délky'}
                    </Text>
                  </View>
                  <View style={[styles.playBadge, !episode.videoUrl && styles.playBadgeDisabled]}>
                    <Play size={16} color="white" fill="white" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 240,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  hero: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  poster: {
    width: 120,
    height: 180,
    borderRadius: 16,
    backgroundColor: '#18181B',
  },
  posterFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  posterFallbackText: {
    color: '#D4D4D8',
    textAlign: 'center',
    fontWeight: '700',
  },
  heroMeta: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  seriesTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: '900',
  },
  seriesYears: {
    color: '#A1A1AA',
    marginTop: 6,
    fontWeight: '600',
  },
  description: {
    color: '#D4D4D8',
    marginTop: 12,
    lineHeight: 20,
  },
  emptyText: {
    color: '#A1A1AA',
    textAlign: 'center',
    marginTop: 32,
  },
  seasonCard: {
    backgroundColor: '#111111',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#202024',
  },
  seasonTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  seasonSubtitle: {
    color: '#71717A',
    marginTop: 4,
    marginBottom: 12,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#18181B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 10,
  },
  episodeCopy: {
    flex: 1,
    marginRight: 12,
  },
  episodeTitle: {
    color: 'white',
    fontWeight: '700',
  },
  episodeMeta: {
    color: '#A1A1AA',
    marginTop: 4,
  },
  playBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBadgeDisabled: {
    opacity: 0.45,
  },
});
