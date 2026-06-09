import { useEffect, useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { CapturedMedia } from './use-camera-manager';
import { LocationData } from './use-location-tracker';

const MEDIA_DIR = (FileSystem.documentDirectory || '') + 'geo_media/';

export interface MediaGalleryState {
  media: CapturedMedia[];
  isLoading: boolean;
  error: string | null;
}

export function useMediaGallery() {
  const [state, setState] = useState<MediaGalleryState>({
    media: [],
    isLoading: true,
    error: null,
  });

  // Load media from directory
  const loadMedia = async () => {
    if (Platform.OS === 'web') {
      setState({
        media: [],
        isLoading: false,
        error: 'Media gallery not supported on web',
      });
      return;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIR);
      if (!dirInfo.exists) {
        setState({
          media: [],
          isLoading: false,
          error: null,
        });
        return;
      }

      const files = await FileSystem.readDirectoryAsync(MEDIA_DIR);
      const mediaFiles = files.filter((f) => f.endsWith('.jpg') || f.endsWith('.mp4'));

      const mediaList: CapturedMedia[] = [];

      for (const file of mediaFiles) {
        try {
          const metadataPath = MEDIA_DIR + file.replace(/\.(jpg|mp4)$/, '.json');
          const metadataStr = await FileSystem.readAsStringAsync(metadataPath);
          const metadata = JSON.parse(metadataStr);

          const filepath = MEDIA_DIR + file;
          const fileInfo = await FileSystem.getInfoAsync(filepath);
          const size = fileInfo.exists && 'size' in fileInfo ? (fileInfo.size as number) : 0;

          const media: CapturedMedia = {
            id: `${metadata.timestamp}`,
            uri: filepath,
            type: metadata.type,
            timestamp: metadata.timestamp,
            location: metadata.location,
            size,
          };

          mediaList.push(media);
        } catch (err) {
          console.warn(`Failed to load metadata for ${file}:`, err);
        }
      }

      // Sort by timestamp descending
      mediaList.sort((a, b) => b.timestamp - a.timestamp);

      setState({
        media: mediaList,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      setState({
        media: [],
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to load media',
      });
    }
  };

  // Initial load
  useEffect(() => {
    loadMedia();
  }, []);

  // Delete media
  const deleteMedia = async (media: CapturedMedia) => {
    try {
      // Delete media file
      await FileSystem.deleteAsync(media.uri, { idempotent: true });

      // Delete metadata file
      const metadataPath = MEDIA_DIR + `${media.type}_${media.timestamp}.json`;
      await FileSystem.deleteAsync(metadataPath, { idempotent: true });

      // Update state
      setState((prev) => ({
        ...prev,
        media: prev.media.filter((m) => m.id !== media.id),
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to delete media',
      }));
    }
  };

  // Get media by ID
  const getMediaById = (id: string): CapturedMedia | undefined => {
    return state.media.find((m) => m.id === id);
  };

  return {
    ...state,
    loadMedia,
    deleteMedia,
    getMediaById,
  };
}
