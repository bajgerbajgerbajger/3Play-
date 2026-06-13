import React, { useCallback, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  StatusBar
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import client from '../api/client';
import { RootStackParamList } from '../types/navigation';

type PlayerScreenProps = StackScreenProps<RootStackParamList, 'Player'>;

export default function PlayerScreen({ route, navigation }: PlayerScreenProps) {
  const { media } = route.params;
  const playbackStatusRef = useRef<AVPlaybackStatus | null>(null);
  const lastSavedProgressRef = useRef(0);

  const saveProgress = useCallback(
    async (status?: AVPlaybackStatus) => {
      const currentStatus = status ?? playbackStatusRef.current;
      if (!currentStatus || !currentStatus.isLoaded || !media.videoUrl) {
        return;
      }

      const positionSeconds = Math.floor(currentStatus.positionMillis / 1000);
      const durationSeconds = Math.max(
        1,
        Math.floor((currentStatus.durationMillis ?? media.duration * 1000) / 1000)
      );
      const shouldMarkComplete = currentStatus.didJustFinish || positionSeconds >= durationSeconds * 0.9;
      const progressSeconds = shouldMarkComplete ? durationSeconds : positionSeconds;

      if (!shouldMarkComplete && progressSeconds < 5) {
        return;
      }

      try {
        await client.post('/progress', {
          contentId: media.kind === 'movie' ? media.id : undefined,
          episodeId: media.kind === 'episode' ? media.id : undefined,
          progress: progressSeconds,
          duration: durationSeconds,
        });
        lastSavedProgressRef.current = progressSeconds;
      } catch (error) {
        console.error('Save progress error:', error);
      }
    },
    [media.duration, media.id, media.kind, media.videoUrl]
  );

  useEffect(() => {
    return () => {
      void saveProgress();
    };
  }, [saveProgress]);

  return (
    <View style={styles.playerContainer}>
      <StatusBar hidden />
      <Video
        source={{ uri: media.videoUrl || '' }}
        rate={1.0}
        volume={1.0}
        isMuted={false}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
        useNativeControls
        style={styles.video}
        onPlaybackStatusUpdate={(status) => {
          playbackStatusRef.current = status;
          if (!status.isLoaded) {
            return;
          }

          const positionSeconds = Math.floor(status.positionMillis / 1000);
          if (status.didJustFinish || positionSeconds - lastSavedProgressRef.current >= 15) {
            void saveProgress(status);
          }
        }}
        onFullscreenUpdate={(event: { fullscreenUpdate: number }) => {
          const { fullscreenUpdate } = event;
          if (fullscreenUpdate === 3) navigation.goBack();
        }}
      />
      <View style={styles.mediaMeta}>
        <Text style={styles.mediaTitle} numberOfLines={1}>
          {media.title}
        </Text>
        {media.subtitle ? (
          <Text style={styles.mediaSubtitle} numberOfLines={1}>
            {media.subtitle}
          </Text>
        ) : null}
      </View>
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Zpět</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  playerContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  video: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  mediaMeta: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 32,
  },
  mediaTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '800',
  },
  mediaSubtitle: {
    color: '#D4D4D8',
    marginTop: 4,
  },
});
