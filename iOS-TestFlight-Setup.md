# iOS TestFlight Setup - Barino Baruturas

## ⚠️ KLAIDOS IŠSPRĘSTOS!

Jei gavote šias klaidas:
```
Unable to open base configuration reference file 'Pods-barinoBaruturas.release.xcconfig'
Signing for "barinoBaruturas" requires a development team
```

**✅ Sprendimas paruoštas!** Naudokite naują automatinį setup procesą žemiau.

## 🎯 Kas padaryta

✅ **Bundle Identifier pakeistas**: `com.barinobaruturas.app`  
✅ **Xcode workspace sukurtas**: `ios/barinoBaruturas.xcworkspace`  
✅ **Build script sukurtas**: `ios-build.sh`  
✅ **Export konfigūracija**: `ios/ExportOptions.plist`  

## 📱 Kaip atidaryti projekte Xcode

1. **Atidarykite Xcode**
2. **Pasirinkite**: `File` → `Open`  
3. **Eikite į**: `/var/www/barino-baruturas.lt/barinoBaruturas/ios/`
4. **Atidarykite**: `barinoBaruturas.xcworkspace` (NE .xcodeproj!)

## 🚀 NAUJAS AUTOMATINIS SETUP

### 1. Paruošti Mac aplinka (VIENA KOMANDA!)
```bash
./mac-setup.sh
```

Šis script'as automatiškai:
- ✅ Įdiegs CocoaPods per Homebrew (stabiliau)
- ✅ Įdiegs npm dependencies su --legacy-peer-deps
- ✅ Išspręs Ruby/CocoaPods klaidas
- ✅ Įdiegs iOS pods
- ✅ Konfigūruos development team
- ✅ Pataisys visas build klaidas

### 2. Jei CocoaPods vis dar neveikia:
```bash
./fix-cocoapods.sh
```

### 3. Paleisti build
```bash
./ios-build.sh
```

## 🆘 Problemų sprendimas

### NPM Dependencies klaidos:
```bash
npm install --legacy-peer-deps
```

### CocoaPods Ruby klaidos:
```bash
./fix-cocoapods.sh
```
arba rankiniu būdu:
```bash
brew uninstall cocoapods
brew install cocoapods
cd ios && pod install
```

## 🚀 TestFlight paleidimo žingsniai

### 1. Apple Developer Account
- Turite turėti Apple Developer Account ($99/metai)
- Prisijunkite prie [developer.apple.com](https://developer.apple.com)

### 2. Xcode konfigūracija
1. Atidarykite projektą Xcode
2. Pasirinkite target `barinoBaruturas`
3. **Signing & Capabilities** skiltyje:
   - Team: Pasirinkite savo Apple Developer Team
   - Bundle Identifier: `com.barinobaruturas.app`
   - Signing: Automatic

### 3. App Store Connect
1. Eikite į [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. Sukurkite naują app su Bundle ID: `com.barinobaruturas.app`
3. Užpildykite app informaciją

### 4. Build ir Upload
```bash
# Automatinis build (jei turite Xcode Command Line Tools)
./ios-build.sh

# ARBA rankiniu būdu Xcode:
# Product → Archive → Distribute App → App Store Connect
```

### 5. TestFlight
1. Po sėkmingo upload, eikite į App Store Connect
2. TestFlight sekcijoje rasite savo build
3. Pridėkite testers
4. Išsiųskite kvietimus

## ⚠️ Svarbu

- **Bundle ID**: `com.barinobaruturas.app` turi būti unikalus App Store
- **Team ID**: Pakeiskite `ExportOptions.plist` faile `YOUR_TEAM_ID`
- **Provisioning Profile**: Automatiškai sugeneruos Xcode

## 🔧 Jei kyla problemų

1. **CocoaPods klaidos**: 
   ```bash
   cd ios && pod install
   ```

2. **Signing klaidos**:
   - Patikrinkite Apple Developer Account
   - Pabandykite "Automatically manage signing"

3. **Build klaidos**:
   - Clean build folder: `Product → Clean Build Folder`
   - Restart Xcode

## 📞 Kontaktai
Jei reikia pagalbos - kreipkitės!
