import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet, ActivityIndicator, Platform, Dimensions } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useMediaGallery } from '@/hooks/use-media-gallery';
import { useColors } from '@/hooks/use-colors';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CapturedMedia } from '@/hooks/use-camera-manager';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function MediaDetailScreen() {
  const router = useRouter();
  const colors = useColors();
  const gallery = useMediaGallery();
  const { mediaId } = useLocalSearchParams<{ mediaId: string }>();
  const [media, setMedia] = useState<CapturedMedia | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (mediaId) {
      const foundMedia = gallery.getMediaById(mediaId);
      setMedia(foundMedia || null);
      setIsLoading(false);
    }
  }, [mediaId, gallery.media]);

  const handleShare = async () => {
    if (!media) return;

    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        alert('Sharing is not available on this device');
        return;
      }

      await Sharing.shareAsync(media.uri);
    } catch (err) {
      alert(`Error sharing: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleDelete = async () => {
    if (!media) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Alert.alert('Delete this media?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          await gallery.deleteMedia(media);
          router.back();
        },
        style: 'destructive',
      },
    ]);
  };

  const handleBack = () => {
    router.back();
  };

  if (isLoading || !media) {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.text, { color: colors.foreground, marginTop: 16 }]}>
            Loading media...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const timestamp = new Date(media.timestamp);
  const formattedDate = timestamp.toLocaleDateString();
  const formattedTime = timestamp.toLocaleTimeString();

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Media Preview */}
        <View style={styles.previewContainer}>
          {media.type === 'photo' ? (
            <Image source={{ uri: media.uri }} style={styles.image} />
          ) : (
            <View style={[styles.image, { backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' }]}>
              <Text style={[styles.videoPlaceholder, { color: colors.primary }]}>🎥 Video</Text>
            </View>
          )}
        </View>

        {/* Info Panel */}
        <View style={[styles.infoPanel, { backgroundColor: colors.surface }]}>
          {/* Media Type and Size */}
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.muted }]}>Type</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              {media.type === 'photo' ? 'Photo' : 'Video'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.muted }]}>Size</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              {(media.size / 1024 / 1024).toFixed(2)} MB
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Date and Time */}
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.muted }]}>Date</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              {formattedDate}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.muted }]}>Time</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              {formattedTime}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Location Info */}
          <View style={styles.locationSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>📍 Location</Text>

            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.muted }]}>Latitude</Text>
              <Text style={[styles.value, { color: colors.foreground, fontFamily: 'monospace' }]}>
                {media.location.latitude.toFixed(6)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.muted }]}>Longitude</Text>
              <Text style={[styles.value, { color: colors.foreground, fontFamily: 'monospace' }]}>
                {media.location.longitude.toFixed(6)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.muted }]}>Accuracy</Text>
              <Text style={[styles.value, { color: colors.foreground }]}>
                ±{Math.round(media.location.accuracy || 0)}m
              </Text>
            </View>

            {media.location.address && (
              <>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={[styles.label, { color: colors.muted }]}>Address</Text>
                  <Text style={[styles.value, { color: colors.foreground, flex: 1, marginLeft: 8 }]}>
                    {media.location.address}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.background }]}>
              Share
            </Text>
          </Pressable>

          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.error, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, { color: '#fff' }]}>
              Delete
            </Text>
          </Pressable>
        </View>

        {/* Back Button */}
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.backButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.backButtonText, { color: colors.primary }]}>
            ← Back
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 24,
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
  previewContainer: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  videoPlaceholder: {
    fontSize: 32,
  },
  infoPanel: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  locationSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '400',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
