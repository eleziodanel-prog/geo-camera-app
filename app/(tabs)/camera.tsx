import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { CameraView } from 'expo-camera';
import { ScreenContainer } from '@/components/screen-container';
import { useLocationTracker } from '@/hooks/use-location-tracker';
import { useCameraManager } from '@/hooks/use-camera-manager';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

export default function CameraScreen() {
  const router = useRouter();
  const colors = useColors();
  const locationTracker = useLocationTracker();
  const camera = useCameraManager();

  useEffect(() => {
    const initCamera = async () => {
      const hasPermissions = await camera.requestAllPermissions();
      if (!hasPermissions) {
        console.error('Camera permissions not granted');
      }
    };

    initCamera();
  }, []);

  const handleCapture = async () => {
    if (!locationTracker.location) {
      alert('Waiting for GPS signal...');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const media = await camera.capturePhoto(locationTracker.location);
    if (media) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      alert('Photo saved!');
    } else if (camera.error) {
      alert(`Error: ${camera.error}`);
    }
  };

  const handleRecordStart = async () => {
    if (!locationTracker.location) {
      alert('Waiting for GPS signal...');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    await camera.startRecording(locationTracker.location);
  };

  const handleRecordStop = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (!locationTracker.location) {
      await camera.stopRecording(locationTracker.location!);
      return;
    }

    const media = await camera.stopRecording(locationTracker.location);
    if (media) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      alert('Video saved!');
    } else if (camera.error) {
      alert(`Error: ${camera.error}`);
    }
  };

  const handleGallery = () => {
    router.push('/(tabs)' as any);
    setTimeout(() => {
      router.navigate('gallery' as any);
    }, 100);
  };

  const handleSettings = () => {
    router.push('/(tabs)' as any);
    setTimeout(() => {
      router.navigate('settings' as any);
    }, 100);
  };

  if (!camera.permission) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.text, { color: colors.foreground, marginTop: 16 }]}>
            Loading camera...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!camera.permission.granted) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <Text style={[styles.text, { color: colors.foreground }]}>
            Camera permission is required
          </Text>
          <Pressable
            onPress={camera.requestAllPermissions}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.background }]}>
              Grant Permission
            </Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <Text style={[styles.text, { color: colors.foreground }]}>
            Camera is not supported on web
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={camera.cameraRef}
        style={styles.camera}
        facing={camera.facing}
        zoom={camera.zoom}
        flash={camera.flash}
      >
        {/* Location Overlay */}
        <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.6)' }]}>
          {/* GPS Status */}
          <View style={styles.statusBar}>
            <View
              style={[
                styles.statusIndicator,
                {
                  backgroundColor:
                    locationTracker.gpsStatus === 'connected'
                      ? colors.success
                      : locationTracker.gpsStatus === 'searching'
                        ? colors.warning
                        : colors.error,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {locationTracker.gpsStatus === 'connected'
                ? 'GPS Connected'
                : locationTracker.gpsStatus === 'searching'
                  ? 'GPS Searching...'
                  : 'GPS Error'}
            </Text>
          </View>

          {/* Recording Timer */}
          {camera.isRecording && (
            <View style={styles.recordingTimer}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>
                {Math.floor(camera.recordingTime / 60)}:
                {String(camera.recordingTime % 60).padStart(2, '0')}
              </Text>
            </View>
          )}

          {/* Location Info */}
          {locationTracker.location && (
            <View style={styles.locationPanel}>
              <Text style={styles.locationLabel}>Latitude</Text>
              <Text style={styles.locationValue}>
                {locationTracker.location.latitude.toFixed(6)}
              </Text>

              <Text style={styles.locationLabel}>Longitude</Text>
              <Text style={styles.locationValue}>
                {locationTracker.location.longitude.toFixed(6)}
              </Text>

              <Text style={styles.locationLabel}>Accuracy</Text>
              <Text style={styles.locationValue}>
                ±{Math.round(locationTracker.location.accuracy || 0)}m
              </Text>

              {locationTracker.location.address && (
                <>
                  <Text style={styles.locationLabel}>Address</Text>
                  <Text style={[styles.locationValue, styles.addressText]}>
                    {locationTracker.location.address}
                  </Text>
                </>
              )}
            </View>
          )}
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {/* Left Controls */}
          <Pressable
            onPress={handleGallery}
            style={({ pressed }) => [
              styles.controlButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={styles.controlButtonText}>📷</Text>
          </Pressable>

          {/* Center Controls */}
          <View style={styles.centerControls}>
            {/* Capture Button */}
            <Pressable
              onPress={handleCapture}
              disabled={camera.isRecording || camera.isLoading}
              style={({ pressed }) => [
                styles.captureButton,
                {
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                  opacity: camera.isRecording || camera.isLoading ? 0.5 : 1,
                },
              ]}
            >
              <View style={styles.captureButtonInner} />
            </Pressable>

            {/* Record Button */}
            <Pressable
              onPress={camera.isRecording ? handleRecordStop : handleRecordStart}
              disabled={camera.isLoading}
              style={({ pressed }) => [
                styles.recordButton,
                {
                  backgroundColor: camera.isRecording ? colors.error : colors.primary,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                  opacity: camera.isLoading ? 0.5 : 1,
                },
              ]}
            >
              <Text style={styles.recordButtonText}>
                {camera.isRecording ? '⏹' : '⏺'}
              </Text>
            </Pressable>
          </View>

          {/* Right Controls */}
          <Pressable
            onPress={camera.toggleFacing}
            style={({ pressed }) => [
              styles.controlButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={styles.controlButtonText}>🔄</Text>
          </Pressable>
        </View>

        {/* Settings Button */}
        <Pressable
          onPress={handleSettings}
          style={({ pressed }) => [
            styles.settingsButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={styles.settingsButtonText}>⚙️</Text>
        </Pressable>
      </CameraView>

      {/* Loading Indicator */}
      {camera.isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  recordingTimer: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  recordingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  locationPanel: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
  },
  locationLabel: {
    color: '#9BA1A6',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 2,
  },
  locationValue: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  addressText: {
    fontSize: 12,
  },
  controls: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 24,
  },
  centerControls: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  captureButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  captureButtonInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
  },
  recordButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButtonText: {
    fontSize: 24,
    color: '#fff',
  },
  settingsButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsButtonText: {
    fontSize: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
