import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Image, ActivityIndicator, Platform } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useMediaGallery } from '@/hooks/use-media-gallery';
import { useColors } from '@/hooks/use-colors';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { CapturedMedia } from '@/hooks/use-camera-manager';

export default function GalleryScreen() {
  const router = useRouter();
  const colors = useColors();
  const gallery = useMediaGallery();

  useFocusEffect(
    React.useCallback(() => {
      gallery.loadMedia();
      return () => {};
    }, [])
  );

  const handleMediaPress = (media: CapturedMedia) => {
    router.push({
      pathname: '/(tabs)/media-detail',
      params: { mediaId: media.id },
    } as any);
  };

  const renderMediaItem = ({ item }: { item: CapturedMedia }) => (
    <Pressable
      onPress={() => handleMediaPress(item)}
      style={({ pressed }) => [
        styles.mediaItem,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      {item.type === 'photo' ? (
        <Image source={{ uri: item.uri }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, { backgroundColor: colors.surface }]}>
          <Text style={[styles.videoIcon, { color: colors.primary }]}>▶</Text>
        </View>
      )}
      <View style={styles.mediaOverlay}>
        <Text style={styles.mediaType}>{item.type === 'photo' ? '📷' : '🎥'}</Text>
      </View>
    </Pressable>
  );

  if (Platform.OS === 'web') {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <Text style={[styles.text, { color: colors.foreground }]}>
            Gallery is not supported on web
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (gallery.isLoading) {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.text, { color: colors.foreground, marginTop: 16 }]}>
            Loading gallery...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (gallery.error) {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <Text style={[styles.text, { color: colors.error }]}>
            Error: {gallery.error}
          </Text>
          <Pressable
            onPress={() => gallery.loadMedia()}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, { color: colors.background }]}>
              Retry
            </Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  if (gallery.media.length === 0) {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyIcon]}>📸</Text>
          <Text style={[styles.text, { color: colors.foreground, marginTop: 16 }]}>
            No media yet
          </Text>
          <Text style={[styles.text, { color: colors.muted, marginTop: 8, fontSize: 14 }]}>
            Go to Camera tab to capture photos and videos
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <FlatList
        data={gallery.media}
        renderItem={renderMediaItem}
        keyExtractor={(item) => item.id}
        numColumns={3}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        scrollEnabled={true}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
  emptyIcon: {
    fontSize: 64,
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
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  mediaItem: {
    flex: 1,
    marginHorizontal: 4,
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
    aspectRatio: 1,
  },
  thumbnail: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoIcon: {
    fontSize: 32,
  },
  mediaOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaType: {
    fontSize: 16,
  },
});
