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
