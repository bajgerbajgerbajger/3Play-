import React, { useCallback, useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { Play, LogOut, Film, Tv, Activity } from 'lucide-react-native';
import { movieService } from '../api/movies';
import { authService } from '../api/auth';
import { Movie, PlayerMedia, Series } from '../types';
import { RootStackParamList } from '../types/navigation';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - 48) / COLUMN_COUNT;
type CatalogTab = 'movies' | 'series';

interface HomeScreenProps {
  navigation: StackScreenProps<RootStackParamList, 'Home'>['navigation'];
  onLogout: () => void;
}

type A11yImageProps = React.ComponentProps<typeof Image> & { alt: string };
const A11yImage = Image as unknown as React.ComponentType<A11yImageProps>;

export default function HomeScreen({ navigation, onLogout }: HomeScreenProps) {
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [activeTab, setActiveTab] = useState<CatalogTab>('movies');

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [movieItems, seriesItems] = await Promise.all([
        movieService.getMovies(),
        movieService.getSeries(),
      ]);
      setMovies(movieItems);
      setSeries(seriesItems);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchCatalog();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchCatalog]);

  const handleLogout = async () => {
    await authService.logout();
    onLogout();
  };

  const openMovie = (item: Movie) => {
    const media: PlayerMedia = {
      id: item.id,
      kind: 'movie',
      title: item.title,
      subtitle: item.releaseYear ? String(item.releaseYear) : null,
      artworkUrl: item.posterUrl,
      videoUrl: item.videoUrl,
      duration: item.duration,
    };

    navigation.navigate('Player', { media });
  };

  const openSeries = (item: Series) => {
    navigation.navigate('Series', { series: item });
  };

  const renderPoster = (title: string, posterUrl: string | null | undefined) => {
    if (!posterUrl) {
      return (
        <View style={[styles.poster, styles.posterFallback]}>
          <Text style={styles.posterFallbackText}>{title}</Text>
        </View>
      );
    }

    return (
      <A11yImage
        alt={title}
        source={{ uri: posterUrl }}
        style={styles.poster}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.logoSmall}>
          <View style={styles.logoIconSmall}>
            <Play size={16} color="white" fill="white" />
          </View>
          <Text style={styles.logoTextSmall}>3PLAY</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <LogOut size={24} color="#E50914" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'movies' && styles.activeTab]}
          onPress={() => setActiveTab('movies')}
        >
          <Film size={20} color="white" />
          <Text style={styles.tabText}>Filmy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'series' && styles.activeTab]}
          onPress={() => setActiveTab('series')}
        >
          <Tv size={20} color={activeTab === 'series' ? 'white' : '#666'} />
          <Text style={[styles.tabText, activeTab !== 'series' && styles.inactiveTabText]}>Seriály</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.tab}
          onPress={() => alert('Stav systému: Všechny systémy běží.')}
        >
          <Activity size={20} color="#666" />
          <Text style={[styles.tabText, { color: '#666' }]}>Stav</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#E50914" />
        </View>
      ) : activeTab === 'movies' ? (
        <FlatList
          data={movies}
          keyExtractor={(item) => item.id}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.movieList}
          ListEmptyComponent={<Text style={styles.emptyText}>Žádné filmy nejsou k dispozici.</Text>}
          renderItem={({ item }: { item: Movie }) => (
            <TouchableOpacity 
              style={styles.movieCard}
              onPress={() => openMovie(item)}
            >
              {renderPoster(item.title, item.posterUrl)}
              <Text style={styles.movieTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.movieYear}>{item.releaseYear}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={series}
          keyExtractor={(item) => item.id}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.movieList}
          ListEmptyComponent={<Text style={styles.emptyText}>Žádné seriály nejsou k dispozici.</Text>}
          renderItem={({ item }: { item: Series }) => (
            <TouchableOpacity
              style={styles.movieCard}
              onPress={() => openSeries(item)}
            >
              {renderPoster(item.title, item.posterUrl)}
              <Text style={styles.movieTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.movieYear}>
                {item.startYear}
                {item.endYear ? ` - ${item.endYear}` : ''}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoSmall: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIconSmall: {
    width: 28,
    height: 28,
    backgroundColor: '#E50914',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  logoTextSmall: {
    color: 'white',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
    paddingVertical: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#E50914',
  },
  tabText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  inactiveTabText: {
    color: '#666',
  },
  movieList: {
    padding: 16,
    paddingBottom: 32,
  },
  movieCard: {
    width: ITEM_WIDTH,
    margin: 8,
  },
  poster: {
    width: ITEM_WIDTH,
    height: ITEM_WIDTH * 1.5,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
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
  movieTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  movieYear: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  emptyText: {
    color: '#A1A1AA',
    textAlign: 'center',
    paddingTop: 48,
    width: width - 32,
  },
});
