import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useCameraManager } from '@/hooks/use-camera-manager';
import { useLocationTracker } from '@/hooks/use-location-tracker';
import * as Linking from 'expo-linking';
import * as Haptics from 'expo-haptics';

export default function SettingsScreen() {
  const colors = useColors();
  const camera = useCameraManager();
  const location = useLocationTracker();
  const [permissions, setPermissions] = useState({
    camera: camera.permission?.granted || false,
    mediaLibrary: camera.mediaLibraryPermission?.granted || false,
    location: location.gpsStatus !== 'denied',
  });

  const handleOpenSettings = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else if (Platform.OS === 'android') {
      Linking.openURL('android-app://com.android.settings/');
    }
  };

  const handleRequestPermissions = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const hasPermissions = await camera.requestAllPermissions();
    setPermissions((prev) => ({
      ...prev,
      camera: hasPermissions,
      mediaLibrary: hasPermissions,
    }));
  };

  if (Platform.OS === 'web') {
    return (
      <ScreenContainer className="p-4">
        <View style={styles.centerContainer}>
          <Text style={[styles.text, { color: colors.foreground }]}>
            Settings are not available on web
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Permissions Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            📱 Permissions
          </Text>

          {/* Camera Permission */}
          <View style={styles.permissionItem}>
            <View style={styles.permissionInfo}>
              <Text style={[styles.permissionName, { color: colors.foreground }]}>
                Camera
              </Text>
              <Text style={[styles.permissionStatus, { color: permissions.camera ? colors.success : colors.error }]}>
                {permissions.camera ? 'Granted' : 'Denied'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: permissions.camera ? colors.success : colors.error },
              ]}
            />
          </View>

          <View style={styles.divider} />

          {/* Location Permission */}
          <View style={styles.permissionItem}>
            <View style={styles.permissionInfo}>
              <Text style={[styles.permissionName, { color: colors.foreground }]}>
                Location
              </Text>
              <Text style={[styles.permissionStatus, { color: permissions.location ? colors.success : colors.error }]}>
                {permissions.location ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: permissions.location ? colors.success : colors.error },
              ]}
            />
          </View>

          <View style={styles.divider} />

          {/* Media Library Permission */}
          <View style={styles.permissionItem}>
            <View style={styles.permissionInfo}>
              <Text style={[styles.permissionName, { color: colors.foreground }]}>
                Media Library
              </Text>
              <Text style={[styles.permissionStatus, { color: permissions.mediaLibrary ? colors.success : colors.error }]}>
                {permissions.mediaLibrary ? 'Granted' : 'Denied'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: permissions.mediaLibrary ? colors.success : colors.error },
              ]}
            />
          </View>

          {/* Permission Buttons */}
          <View style={styles.buttonGroup}>
            <Pressable
              onPress={handleRequestPermissions}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.buttonText, { color: colors.background }]}>
                Request Permissions
              </Text>
            </Pressable>

            <Pressable
              onPress={handleOpenSettings}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: colors.muted, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.buttonText, { color: colors.background }]}>
                Open Settings
              </Text>
            </Pressable>
          </View>
        </View>

        {/* GPS Status Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, marginTop: 16 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            📍 GPS Status
          </Text>

          <View style={styles.statusRow}>
            <Text style={[styles.label, { color: colors.muted }]}>Status</Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    location.gpsStatus === 'connected'
                      ? colors.success
                      : location.gpsStatus === 'searching'
                        ? colors.warning
                        : colors.error,
                },
              ]}
            />
            <Text
              style={[
                styles.statusValue,
                {
                  color:
                    location.gpsStatus === 'connected'
                      ? colors.success
                      : location.gpsStatus === 'searching'
                        ? colors.warning
                        : colors.error,
                },
              ]}
            >
              {location.gpsStatus === 'connected'
                ? 'Connected'
                : location.gpsStatus === 'searching'
                  ? 'Searching...'
                  : 'Error'}
            </Text>
          </View>

          {location.location && (
            <>
              <View style={styles.divider} />

              <View style={styles.statusRow}>
                <Text style={[styles.label, { color: colors.muted }]}>Latitude</Text>
                <Text style={[styles.statusValue, { color: colors.foreground, fontFamily: 'monospace' }]}>
                  {location.location.latitude.toFixed(6)}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.statusRow}>
                <Text style={[styles.label, { color: colors.muted }]}>Longitude</Text>
                <Text style={[styles.statusValue, { color: colors.foreground, fontFamily: 'monospace' }]}>
                  {location.location.longitude.toFixed(6)}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.statusRow}>
                <Text style={[styles.label, { color: colors.muted }]}>Accuracy</Text>
                <Text style={[styles.statusValue, { color: colors.foreground }]}>
                  ±{Math.round(location.location.accuracy || 0)}m
                </Text>
              </View>
            </>
          )}
        </View>

        {/* About Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, marginTop: 16 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            ℹ️ About
          </Text>

          <View style={styles.aboutItem}>
            <Text style={[styles.label, { color: colors.muted }]}>App Name</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>GeoCamera</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.aboutItem}>
            <Text style={[styles.label, { color: colors.muted }]}>Version</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>1.0.0</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.aboutItem}>
            <Text style={[styles.label, { color: colors.muted }]}>Description</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              Capture photos and videos with automatic geotagging
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.muted }]}>
            GeoCamera © 2026
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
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
  section: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 14,
    fontWeight: '500',
  },
  permissionStatus: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginVertical: 8,
  },
  buttonGroup: {
    marginTop: 12,
    gap: 8,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusRow: {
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
  statusValue: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  aboutItem: {
    paddingVertical: 8,
  },
  footer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
});
