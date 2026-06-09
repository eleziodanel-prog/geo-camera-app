# GeoCamera - Google Play Store Build & Upload Guide

Panduan lengkap untuk membangun dan mengunggah aplikasi GeoCamera ke Google Play Store.

## Prerequisites

Sebelum memulai, pastikan Anda memiliki:

1. **Expo Account** - Daftar di [expo.dev](https://expo.dev)
2. **Google Play Developer Account** - Daftar di [Google Play Console](https://play.google.com/console)
3. **Android Keystore** - File untuk menandatangani APK/AAB
4. **EAS CLI** - Expo Application Services CLI untuk build

## Step 1: Setup EAS CLI

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login ke Expo account
eas login

# Verify login
eas whoami
```

## Step 2: Configure EAS Build

Jalankan perintah berikut untuk setup EAS project:

```bash
cd /home/ubuntu/geo-camera-app

# Initialize EAS build
eas build:configure
```

Pilih platform: **Android**

## Step 3: Create Android Keystore

Untuk menandatangani APK, Anda perlu membuat keystore:

```bash
# Generate keystore (run from project directory)
eas credentials

# Follow the prompts to create a new keystore
# - Select "Android"
# - Select "Production"
# - Choose "Create a new Keystore"
```

**Penting:** Simpan keystore credentials dengan aman. Anda akan membutuhkannya untuk update app di masa depan.

## Step 4: Build for Play Store

```bash
# Build Android App Bundle (AAB) untuk Play Store
eas build --platform android --type app-bundle

# Atau build APK untuk testing
eas build --platform android --type apk
```

Build process akan:
- Compile React Native code
- Generate signed APK/AAB
- Upload ke EAS servers
- Provide download link

**Waktu build:** ~10-15 menit

## Step 5: Download Build Artifacts

Setelah build selesai:

```bash
# Download AAB file
eas build:list  # List semua builds
eas build:download <build-id>
```

Atau download langsung dari Expo Dashboard:
1. Buka [expo.dev/dashboard](https://expo.dev/dashboard)
2. Pilih project "geo-camera-app"
3. Klik build yang selesai
4. Download AAB file

## Step 6: Upload ke Google Play Console

### 6.1 Buat App di Google Play Console

1. Buka [Google Play Console](https://play.google.com/console)
2. Klik "Create app"
3. Isi details:
   - **App name:** GeoCamera
   - **Default language:** English
   - **App type:** Application
   - **Category:** Photography
   - **Content rating:** Appropriate for all ages

### 6.2 Setup App Signing

1. Di Play Console, buka app Anda
2. Buka **Setup > App signing**
3. Google Play akan auto-generate signing certificate
4. **Penting:** Pastikan Anda menggunakan keystore yang sama untuk semua builds

### 6.3 Upload AAB File

1. Buka **Release > Production** (atau Internal Testing untuk test dulu)
2. Klik **Create new release**
3. Upload AAB file yang sudah di-download
4. Review app details:
   - Screenshots (minimum 2)
   - App description
   - Release notes
   - Target audience

### 6.4 Isi Store Listing

1. Buka **Store listing**
2. Isi:
   - **App name:** GeoCamera
   - **Short description:** Capture photos and videos with automatic geotagging
   - **Full description:**
     ```
     GeoCamera is a powerful photography app that automatically tags all your photos 
     and videos with precise GPS location data, including:
     
     ✓ Latitude and Longitude coordinates
     ✓ GPS accuracy information
     ✓ Reverse geocoding (address lookup)
     ✓ Altitude data
     
     Features:
     • High-quality photo capture
     • 4K video recording
     • Real-time GPS tracking
     • Offline location data storage
     • Share geotagged media
     • View location history
     • Dark mode support
     
     Perfect for:
     - Travel photography
     - Location-based documentation
     - Scientific field research
     - Real estate photography
     - Adventure logging
     
     Permissions:
     - Camera: To capture photos and videos
     - Location: To tag media with GPS data
     - Storage: To save media files
     ```
   - **Screenshots:** Upload 2-5 screenshots
   - **Feature graphic:** 1024x500px image
   - **Icon:** 512x512px (akan auto-generate dari app icon)

### 6.5 Content Rating

1. Buka **Content rating**
2. Isi questionnaire
3. Submit untuk rating

### 6.6 Pricing & Distribution

1. Buka **Pricing & distribution**
2. Pilih **Free**
3. Pilih countries untuk distribusi
4. Review policies

## Step 7: Submit for Review

1. Buka **Release > Production**
2. Review semua details
3. Klik **Review release**
4. Klik **Start rollout to Production**

**Review time:** 1-3 jam biasanya

## Step 8: Monitor Release

1. Di Play Console, buka **Release > Production**
2. Monitor status:
   - **In review:** Sedang di-review Google
   - **Approved:** Siap diluncurkan
   - **Rolled out:** Sudah live di Play Store

## Update App

Untuk update app di masa depan:

```bash
# Update version di app.config.ts
# Contoh: version: "1.0.1"

# Build baru
eas build --platform android --type app-bundle

# Upload AAB baru ke Play Console
# Follow step 6.3 - 6.7
```

**Penting:** Gunakan keystore yang sama untuk semua updates!

## Troubleshooting

### Build gagal dengan error "Keystore not found"

```bash
# Regenerate credentials
eas credentials --platform android --clear
eas credentials
```

### App tidak muncul di Play Store setelah approval

- Tunggu 1-2 jam untuk propagasi
- Cek di Play Store dengan search "GeoCamera"
- Atau buka direct link: `play.google.com/store/apps/details?id=space.manus.geocamera.t20260609`

### Error "Duplicate package name"

Package name sudah digunakan. Ubah di `app.config.ts`:
```typescript
const rawBundleId = "space.manus.geocamera.t20260609.v2";
```

## Best Practices

1. **Version Management**
   - Increment version setiap release
   - Format: MAJOR.MINOR.PATCH (1.0.0)

2. **Release Notes**
   - Jelaskan fitur baru
   - List bug fixes
   - Mention improvements

3. **Screenshots**
   - Gunakan real device screenshots
   - Highlight fitur utama
   - Include location data display

4. **Testing**
   - Test di Internal Testing track dulu
   - Invite testers untuk feedback
   - Fix issues sebelum production release

5. **Security**
   - Jangan commit keystore ke git
   - Backup keystore file dengan aman
   - Gunakan environment variables untuk sensitive data

## Support & Resources

- **Expo Docs:** https://docs.expo.dev
- **EAS Build:** https://docs.expo.dev/build/introduction/
- **Google Play Console:** https://support.google.com/googleplay/android-developer
- **Android Permissions:** https://developer.android.com/guide/topics/permissions/overview

## FAQ

**Q: Berapa lama proses review?**
A: Biasanya 1-3 jam, tapi bisa lebih lama jika ada masalah.

**Q: Bisa test sebelum production?**
A: Ya, gunakan Internal Testing atau Closed Testing track di Play Console.

**Q: Gimana kalau ada bug setelah launch?**
A: Build versi baru, upload AAB baru, dan lakukan rollout baru.

**Q: Apakah perlu bayar untuk upload?**
A: Tidak, tapi perlu Google Play Developer Account ($25 one-time).

---

**Good luck! 🚀**

Jika ada pertanyaan, refer ke dokumentasi resmi atau hubungi Expo support.
