#!/bin/bash

# iOS Build Script for TestFlight (MAC ONLY)
echo "🚀 Paruošiama iOS build'ą TestFlight..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    echo "📋 Instrukcijos:"
    echo "1. Naudokite VSCode Remote SSH iš Mac"
    echo "2. Arba nukopijuokite projektą į Mac:"
    echo "   git clone [repo-url]"
    echo "   cd barinoBaruturas"
    echo "   npm install"
    echo "3. Tada paleiskite šį script'ą Mac kompiuteryje"
    exit 1
fi

# Eiti į iOS direktoriją
cd ios

# Patikrinti ar yra Xcode
if ! command -v xcodebuild &> /dev/null; then
    echo "❌ Xcode nėra įdiegtas. Įdiekite Xcode iš App Store."
    exit 1
fi

# Patikrinti ar yra CocoaPods
if ! command -v pod &> /dev/null; then
    echo "❌ CocoaPods nėra įdiegtas."
    echo "📋 Įdiekite CocoaPods:"
    echo "   sudo gem install cocoapods"
    echo "   arba per Homebrew: brew install cocoapods"
    exit 1
fi

# Patikrinti ar yra Pods direktorija
if [ ! -d "Pods" ]; then
    echo "📦 Įdiegiami CocoaPods dependencies..."
    
    # Pabandyti sutvarkyti CocoaPods jei yra Ruby klaida
    if ! pod --version &> /dev/null; then
        echo "⚠️  CocoaPods klaida. Bandome sutvarkyti..."
        if command -v brew &> /dev/null; then
            brew reinstall cocoapods
        fi
    fi
    
    pod install
    if [ $? -ne 0 ]; then
        echo "❌ Nepavyko įdiegti CocoaPods dependencies."
        echo "📋 Bandykite rankiniu būdu:"
        echo "   cd ios && pod install"
        echo "   arba: brew reinstall cocoapods && pod install"
        exit 1
    fi
fi

# Patikrinti development team
echo "🔐 Tikriname development team konfigūraciją..."
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ -z "$TEAM_ID" ]; then
    echo "❌ Nerasta development team."
    echo "📋 Prieš build'ą reikia:"
    echo "1. Prisijungti prie Apple Developer Account Xcode"
    echo "2. Arba rankiniu būdu nustatyti DEVELOPMENT_TEAM project.pbxproj faile"
    echo "3. Arba paleisti: xcode-select --install"
    exit 1
else
    echo "✅ Rastas development team: $TEAM_ID"
    
    # Automatiškai nustatyti development team project faile
    sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj
    echo "✅ Development team nustatytas project faile"
fi

# Patikrinti build direktoriją
if [ ! -d "build" ]; then
    mkdir -p build
fi

# Sukurti archive
echo "📦 Kuriamas archive..."
xcodebuild -workspace barinoBaruturas.xcworkspace \
           -scheme barinoBaruturas \
           -configuration Release \
           -destination generic/platform=iOS \
           -archivePath "./build/barinoBaruturas.xcarchive" \
           archive

if [ $? -eq 0 ]; then
    echo "✅ Archive sukurtas sėkmingai!"
    
    # Eksportuoti IPA
    echo "📱 Eksportuojamas IPA failas..."
    xcodebuild -exportArchive \
               -archivePath "./build/barinoBaruturas.xcarchive" \
               -exportPath "./build/" \
               -exportOptionsPlist "./ExportOptions.plist"
    
    if [ $? -eq 0 ]; then
        echo "🎉 iOS build paruoštas TestFlight! Failas: ./build/barinoBaruturas.ipa"
    else
        echo "❌ Nepavyko eksportuoti IPA failo."
    fi
else
    echo "❌ Nepavyko sukurti archive."
fi
