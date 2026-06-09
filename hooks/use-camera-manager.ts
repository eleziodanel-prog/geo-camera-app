import { useRef, useState, useEffect } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { LocationData } from './use-location-tracker';
import { Platform } from 'react-native';

export interface CapturedMedia {
  id: string;
  uri: string;
  type: 'photo' | 'video';
  timestamp: number;
  location: LocationData;
  size: number;
}

export interface CameraState {
  isRecording: boolean;
  recordingTime: number;
  facing: 'front' | 'back';
  zoom: number;
  flash: 'on' | 'off' | 'auto';
  isLoading: boolean;
  error: string | null;
}

const MEDIA_DIR = (FileSystem.documentDirectory || '') + 'geo_media/';

export function useCameraManager() {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaLibraryPermission, requestMediaLibraryPermission] = MediaLibrary.usePermissions();
  const [state, setState] = useState<CameraState>({
    isRecording: false,
    recordingTime: 0,
    facing: 'back',
    zoom: 0,
    flash: 'off',
    isLoading: false,
    error: null,
  });

  const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize media directory
  useEffect(() => {
    if (Platform.OS === 'web') return;

    const initMediaDir = async () => {
      try {
        const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIR);
        if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(MEDIA_DIR, { intermediates: true });
        }
      } catch (err) {
        console.error('Failed to initialize media directory:', err);
      }
    };

    initMediaDir();
  }, []);

  // Request permissions
  const requestAllPermissions = async () => {
    try {
      if (!permission?.granted) {
        const cameraResult = await requestPermission();
        if (!cameraResult.granted) {
          setState((prev) => ({
            ...prev,
            error: 'Camera permission denied',
          }));
          return false;
        }
      }

      if (!mediaLibraryPermission?.granted) {
        const mediaResult = await requestMediaLibraryPermission();
        if (!mediaResult.granted) {
          setState((prev) => ({
            ...prev,
            error: 'Media library permission denied',
          }));
          return false;
        }
      }

      return true;
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Permission request failed',
      }));
      return false;
    }
  };

  // Capture photo
  const capturePhoto = async (location: LocationData): Promise<CapturedMedia | null> => {
    if (Platform.OS === 'web') {
      setState((prev) => ({
        ...prev,
        error: 'Camera not supported on web',
      }));
      return null;
    }
    if (!cameraRef.current) {
      setState((prev) => ({
        ...prev,
        error: 'Camera not available',
      }));
      return null;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        exif: true,
        base64: false,
        skipProcessing: false,
      });

      if (!photo) {
        throw new Error('Failed to capture photo');
      }

      const timestamp = Date.now();
      const filename = `photo_${timestamp}.jpg`;
      const filepath = MEDIA_DIR + filename;

      // Copy photo to media directory
      await FileSystem.copyAsync({
        from: photo.uri,
        to: filepath,
      });

      // Save metadata
      const metadataPath = MEDIA_DIR + `photo_${timestamp}.json`;
      await FileSystem.writeAsStringAsync(
        metadataPath,
        JSON.stringify({
          type: 'photo',
          timestamp,
          location,
          width: photo.width,
          height: photo.height,
        })
      );

      // Save to media library
      try {
        const asset = await MediaLibrary.createAssetAsync(filepath);
        await MediaLibrary.createAlbumAsync('GeoCamera', asset, false);
      } catch (err) {
        console.warn('Failed to save to media library:', err);
      }

      // Clean up original photo
      try {
        await FileSystem.deleteAsync(photo.uri, { idempotent: true });
      } catch (err) {
        console.warn('Failed to delete original photo:', err);
      }

      const fileInfo = await FileSystem.getInfoAsync(filepath);
      const size = fileInfo.exists && 'size' in fileInfo ? (fileInfo.size as number) : 0;

      const media: CapturedMedia = {
        id: `${timestamp}`,
        uri: filepath,
        type: 'photo',
        timestamp,
        location,
        size,
      };

      setState((prev) => ({ ...prev, isLoading: false, error: null }));
      return media;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to capture photo';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMsg,
      }));
      return null;
    }
  };

  // Start recording
  const startRecording = async (location: LocationData) => {
    if (Platform.OS === 'web') {
      setState((prev) => ({
        ...prev,
        error: 'Camera not supported on web',
      }));
      return;
    }
    if (!cameraRef.current) {
      setState((prev) => ({
        ...prev,
        error: 'Camera not available',
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        isRecording: true,
        recordingTime: 0,
        isLoading: true,
      }));

      const recordPromise = cameraRef.current.recordAsync({
        maxDuration: 300, // 5 minutes max
      });
      
      recordPromise.catch((err) => {
        console.error('Recording error:', err);
      });

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setState((prev) => ({
          ...prev,
          recordingTime: prev.recordingTime + 1,
        }));
      }, 1000);

      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isRecording: false,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to start recording',
      }));
    }
  };

  // Stop recording
  const stopRecording = async (location: LocationData): Promise<CapturedMedia | null> => {
    if (Platform.OS === 'web') {
      return null;
    }
    if (!cameraRef.current) {
      return null;
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }

      await cameraRef.current.stopRecording();

      // Get the last recorded video from media library
      const { assets } = await MediaLibrary.getAssetsAsync({
        first: 1,
        mediaType: 'video',
        sortBy: ['creationTime'],
      });

      if (!assets || assets.length === 0) {
        throw new Error('Failed to retrieve recorded video');
      }

      const video = assets[0];
      const videoInfo = await MediaLibrary.getAssetInfoAsync(video);
      
      if (!videoInfo.localUri) {
        throw new Error('Could not access video file');
      }

      const timestamp = Date.now();
      const filename = `video_${timestamp}.mp4`;
      const filepath = MEDIA_DIR + filename;

      // Copy video to media directory
      await FileSystem.copyAsync({
        from: videoInfo.localUri,
        to: filepath,
      });

      // Save metadata
      const metadataPath = MEDIA_DIR + `video_${timestamp}.json`;
      await FileSystem.writeAsStringAsync(
        metadataPath,
        JSON.stringify({
          type: 'video',
          timestamp,
          location,
          duration: state.recordingTime,
        })
      );

      const fileInfo = await FileSystem.getInfoAsync(filepath);
      const size = fileInfo.exists && 'size' in fileInfo ? (fileInfo.size as number) : 0;

      const media: CapturedMedia = {
        id: `${timestamp}`,
        uri: filepath,
        type: 'video',
        timestamp,
        location,
        size,
      };

      setState((prev) => ({
        ...prev,
        isRecording: false,
        recordingTime: 0,
        isLoading: false,
        error: null,
      }));

      return media;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to stop recording';
      setState((prev) => ({
        ...prev,
        isRecording: false,
        isLoading: false,
        error: errorMsg,
      }));
      return null;
    }
  };

  // Toggle camera facing
  const toggleFacing = () => {
    setState((prev) => ({
      ...prev,
      facing: prev.facing === 'back' ? 'front' : 'back',
    }));
  };

  // Toggle flash
  const toggleFlash = () => {
    setState((prev) => ({
      ...prev,
      flash: prev.flash === 'off' ? 'on' : 'off',
    }));
  };

  // Set zoom
  const setZoom = (zoom: number) => {
    setState((prev) => ({
      ...prev,
      zoom: Math.max(0, Math.min(1, zoom)),
    }));
  };

  return {
    cameraRef,
    ...state,
    permission,
    mediaLibraryPermission,
    requestAllPermissions,
    capturePhoto,
    startRecording,
    stopRecording,
    toggleFacing,
    toggleFlash,
    setZoom,
  };
}
