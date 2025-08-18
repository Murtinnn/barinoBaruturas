# Mac Setup Instrukcijos iOS Build

## Reikalavimai
- Mac kompiuteris su macOS 12.0+
- Xcode 14.0+ (iš App Store)
- Apple Developer Account
- CocoaPods

## 1. Xcode Setup

### Įdiegti Xcode
```bash
# Atsisiųsti iš App Store arba
xcode-select --install
```

### Prisijungti prie Apple Developer Account
1. Atidarykite Xcode
2. Eikite į `Xcode > Preferences > Accounts`
3. Spauskite `+` ir prisijunkite su Apple ID
4. Pasirinkite savo Developer Team

## 2. CocoaPods Setup

### Įdiegti CocoaPods
```bash
# Per gem (rekomenduojama)
sudo gem install cocoapods

# Arba per Homebrew
brew install cocoapods

# Patikrinti versiją
pod --version
```

## 3. Projekto Setup

### Klonuoti projektą
```bash
git clone [your-repo-url]
cd barinoBaruturas
npm install
```

### Įdiegti iOS dependencies
```bash
cd ios
pod install
cd ..
```

## 4. Build Konfigūracija

### Patikrinti development team
1. Atidarykite `ios/barinoBaruturas.xcworkspace` Xcode
2. Pasirinkite projektą kairėje
3. Eikite į `Signing & Capabilities`
4. Pasirinkite savo Team iš dropdown
5. Patikrinkite ar Bundle Identifier unikalus

### Build Settings
- **Bundle Identifier**: `com.barinobaruturas.app` (arba unikalus)
- **Version**: Atitinkanti App Store Connect
- **Build Number**: Didesnis nei prieš tai uploaded

## 5. Paleisti Build

```bash
./ios-build.sh
```

## 6. Upload į TestFlight

### Per Xcode
1. Atidarykite `ios/barinoBaruturas.xcworkspace`
2. Product > Archive
3. Window > Organizer
4. Distribute App > App Store Connect
5. Upload

### Per Terminal (po build)
```bash
xcrun altool --upload-app -f "./ios/build/barinoBaruturas.ipa" -u "your-apple-id@email.com" -p "app-specific-password"
```

## Troubleshooting

### Pods klaidos
```bash
cd ios
pod deintegrate
pod install
```

### Signing klaidos
1. Pašalinkite ir pridėkite iš naujo Apple Account Xcode
2. Patikrinkite ar Certificate galioja Developer Portal
3. Regeneruokite Provisioning Profile

### Build klaidos
```bash
# Išvalyti build cache
cd ios
rm -rf build/
rm -rf DerivedData/
xcodebuild clean -workspace barinoBaruturas.xcworkspace -scheme barinoBaruturas
```

### CocoaPods version conflicts
```bash
sudo gem uninstall cocoapods
sudo gem install cocoapods -v 1.12.1
pod install
```

## App Store Connect

1. Sukurkite App Store Connect account
2. Sukurkite naują app su Bundle ID
3. Užpildykite App Information
4. Paruoškite TestFlight testers sąrašą

## Automatinis Build (CI/CD)

Galite naudoti GitHub Actions arba Fastlane automatiniam build procesui.

### Fastlane Setup
```bash
cd ios
bundle install
bundle exec fastlane init
```
