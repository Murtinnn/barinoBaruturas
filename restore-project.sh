#!/bin/bash

# Restore iOS Project
echo "🔧 Atkuriamas iOS projektas..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

cd ios

echo "1️⃣ Atkuriamas backup..."

# Atkurti backup jei yra
if [ -f "barinoBaruturas.xcodeproj/project.pbxproj.backup" ]; then
    cp barinoBaruturas.xcodeproj/project.pbxproj.backup barinoBaruturas.xcodeproj/project.pbxproj
    echo "✅ Backup atkurtas"
else
    echo "⚠️  Backup nerastas. Regeneruojame projektą..."
    
    cd ..
    
    # Regeneruoti iOS projektą per React Native
    npx react-native upgrade --legacy true
    
    cd ios
fi

echo "2️⃣ Tikriname projekto struktūrą..."

# Patikrinti ar projektas geras
if xcodebuild -list -project barinoBaruturas.xcodeproj &> /dev/null; then
    echo "✅ Xcode projektas geras"
else
    echo "❌ Projektas vis dar sugadintas. Regeneruojame..."
    
    cd ..
    
    # Pašalinti sugadintą iOS direktoriją
    rm -rf ios
    
    # Regeneruoti iOS projektą
    npx @react-native-community/cli init barinoBaruturas --template react-native@latest --skip-install
    
    # Nukopijuoti tik iOS dalį
    if [ -d "barinoBaruturas/ios" ]; then
        mv barinoBaruturas/ios ./ios
        rm -rf barinoBaruturas
    fi
    
    cd ios
fi

echo "3️⃣ Konfigūruojame signing..."

# Gauti team ID
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ ! -z "$TEAM_ID" ]; then
    echo "✅ Rastas team: $TEAM_ID"
    
    # Nustatyti team ID
    sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj
    sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' barinoBaruturas.xcodeproj/project.pbxproj
else
    echo "⚠️  Team ID nerastas - nustatomas automatinis signing"
    sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' barinoBaruturas.xcodeproj/project.pbxproj
fi

echo "4️⃣ Nustatome Bundle ID..."

# Unikalus bundle ID
BUNDLE_ID="com.barinobaruturas.app"
sed -i '' "s/PRODUCT_BUNDLE_IDENTIFIER = \".*\";/PRODUCT_BUNDLE_IDENTIFIER = \"$BUNDLE_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj

cd ..

echo "5️⃣ Bandome build..."

# Bandyti simulator build
npx react-native run-ios --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SĖKMĖ! iOS app veikia simuliatoriuje!"
    echo ""
    echo "📱 Dabar galite bandyti:"
    echo "1. Device build: npx react-native run-ios --device"
    echo "2. Archive: open ios/barinoBaruturas.xcodeproj"
else
    echo ""
    echo "❌ Build vis dar nepavyko."
    echo ""
    echo "📋 Manual sprendimas:"
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. Product → Clean Build Folder"
    echo "3. General tab → Signing → Automatic"
    echo "4. Product → Build"
fi

echo ""
echo "✅ Restore script baigtas!"
