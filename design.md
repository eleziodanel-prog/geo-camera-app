# GeoCamera App - Design Plan

## Overview
GeoCamera adalah aplikasi kamera mobile yang memungkinkan pengguna mengambil foto dan merekam video dengan informasi lokasi (geotagging) yang disematkan secara otomatis. Setiap media yang diambil akan mencakup detail lokasi (latitude, longitude, alamat, akurasi) yang ditampilkan dalam metadata dan overlay pada preview.

## Screen List

### 1. **Home Screen (Camera Screen)**
- Tampilan utama dengan live camera preview
- Tombol capture (foto) dan record (video)
- Indikator status lokasi (GPS connected/searching)
- Overlay informasi lokasi real-time (lat, lon, akurasi, alamat)
- Tombol akses galeri (untuk melihat media yang sudah diambil)
- Tombol settings/permissions

### 2. **Gallery Screen**
- Grid view dari semua foto dan video yang telah diambil
- Thumbnail preview untuk setiap media
- Indikator jenis media (foto/video)
- Tap untuk melihat detail media

### 3. **Media Detail Screen**
- Full-screen preview dari foto atau video
- Informasi lokasi lengkap (latitude, longitude, alamat, akurasi, timestamp)
- Map preview menunjukkan lokasi pengambilan
- Tombol share, delete, download
- Tombol back ke gallery

### 4. **Settings Screen**
- Permission management (camera, location, storage)
- Pilihan format lokasi (decimal, DMS)
- Pilihan kualitas video
- Pilihan resolusi foto
- Info app

## Primary Content and Functionality

### Home Screen (Camera)
- **Live Camera Preview**: Full-screen camera feed
- **Location Overlay**: Real-time display lokasi
  - Latitude & Longitude (decimal format)
  - Accuracy (dalam meter)
  - Alamat (reverse geocoding)
  - Status GPS (searching/connected)
- **Capture Button**: Ambil foto dengan geotagging
- **Record Button**: Mulai/stop merekam video dengan geotagging
- **Gallery Button**: Akses media library
- **Status Indicators**:
  - GPS status (icon + text)
  - Recording status (timer untuk video)
  - Battery indicator

### Gallery Screen
- **Media Grid**: 3-4 kolom grid dari thumbnails
- **Media Info**: Timestamp dan jenis media pada setiap thumbnail
- **Selection**: Tap untuk membuka detail
- **Empty State**: Pesan jika belum ada media

### Media Detail Screen
- **Full Preview**: Foto atau video player
- **Location Info Panel**:
  - Latitude/Longitude
  - Accuracy
  - Address (reverse geocoded)
  - Timestamp
- **Map Preview**: Miniature map menunjukkan lokasi
- **Action Buttons**: Share, Delete, Download

### Settings Screen
- **Permissions Section**: Status dan toggle untuk camera, location, storage
- **Format Options**: Pilihan format koordinat
- **Quality Settings**: Resolusi foto dan video
- **About**: Versi app dan credits

## Key User Flows

### Flow 1: Ambil Foto dengan Lokasi
1. User membuka app → Home Screen (Camera)
2. App meminta permission camera dan location
3. User melihat live camera preview dengan overlay lokasi
4. User menunggu GPS connected (status berubah dari "searching" ke "connected")
5. User tap tombol capture → foto diambil dengan geotagging
6. Konfirmasi foto tersimpan → preview thumbnail muncul
7. User dapat tap gallery untuk melihat foto

### Flow 2: Rekam Video dengan Lokasi
1. User membuka app → Home Screen (Camera)
2. App meminta permission camera, location, dan microphone
3. User melihat live camera preview dengan overlay lokasi
4. User tap tombol record → recording dimulai (timer muncul)
5. Lokasi terus diupdate selama recording
6. User tap stop recording → video disimpan dengan geotagging
7. Konfirmasi video tersimpan

### Flow 3: Lihat Media dan Detail Lokasi
1. User tap gallery button → Gallery Screen
2. User melihat grid dari semua media
3. User tap media → Media Detail Screen
4. User melihat preview penuh + informasi lokasi lengkap + map
5. User dapat share atau delete media

### Flow 4: Manage Permissions
1. User tap settings → Settings Screen
2. User melihat status permissions
3. User dapat toggle permissions (akan membuka system settings)
4. User dapat mengubah format lokasi dan kualitas

## Color Choices

### Primary Colors
- **Primary Blue**: `#0a7ea4` - Tombol utama, accent, highlight
- **Background**: `#ffffff` (light) / `#151718` (dark)
- **Surface**: `#f5f5f5` (light) / `#1e2022` (dark)
- **Foreground**: `#11181C` (light) / `#ECEDEE` (dark)
- **Muted**: `#687076` (light) / `#9BA1A6` (dark)

### Status Colors
- **Success Green**: `#22C55E` - GPS connected, save success
- **Warning Orange**: `#F59E0B` - GPS searching, low accuracy
- **Error Red**: `#EF4444` - Permission denied, error states

### Overlay Colors (Camera Screen)
- **Location Overlay Background**: Semi-transparent dark (`rgba(0, 0, 0, 0.6)`)
- **Location Text**: White (`#FFFFFF`)
- **GPS Status Indicator**: Green (connected) / Orange (searching) / Red (error)

## Layout Specifications

### Camera Screen
- **Safe Area**: Full screen with safe area padding
- **Camera Preview**: Fills entire screen
- **Overlay Stack** (bottom-to-top):
  - Location info panel (semi-transparent, bottom-left/center)
  - Recording timer (if recording, top-right)
  - GPS status indicator (top-left)
  - Capture/Record buttons (bottom-center)
  - Gallery + Settings buttons (bottom-left/right)

### Gallery Screen
- **Grid**: 3-column grid with equal spacing
- **Thumbnail Size**: Square, responsive to screen width
- **Padding**: 8px between items, 16px screen margin

### Media Detail Screen
- **Preview Area**: Top 60% of screen
- **Info Panel**: Bottom 40%, scrollable
- **Action Buttons**: Sticky at bottom

## Typography
- **Heading**: Bold, 24px (screen titles)
- **Body**: Regular, 16px (main text)
- **Caption**: Regular, 12px (secondary info, timestamps)
- **Mono**: Monospace, 12px (coordinates, technical info)

## Interaction Patterns
- **Tap**: Select media, open screens, toggle settings
- **Long Press**: (Optional) Multi-select or context menu
- **Swipe**: Navigate between screens (if using tab navigation)
- **Pull-to-Refresh**: Refresh gallery (optional)

## Accessibility
- **Contrast**: All text meets WCAG AA standards
- **Touch Targets**: Minimum 44px for buttons
- **Labels**: All interactive elements have descriptive labels
- **Dark Mode**: Full support with automatic color switching
