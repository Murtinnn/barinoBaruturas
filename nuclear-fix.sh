#!/bin/bash

# NUCLEAR FIX - Minimal iOS project without CocoaPods
echo "☢️ NUCLEAR FIX - Minimalistinis iOS projektas BE COCOAPODS!"

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Backup ir total cleanup..."

# Backup viskas
if [ -d "ios" ]; then
    mv ios ios_nuclear_backup_$(date +%s)
fi

echo "2️⃣ Kuriamas MINIMAL React Native projektas..."

# Sukurti minimal RN projektą su --template react-native-template-bare-minimum
npx create-react-native-app TempMinimal --template bare --no-install

if [ ! -d "TempMinimal" ]; then
    echo "❌ Nepavyko sukurti minimal projekto. Bandome kitaip..."
    
    # Alternative - sukurti per expo
    npx create-expo-app TempMinimal --template bare-minimum
fi

if [ -d "TempMinimal/ios" ]; then
    echo "✅ Minimal projektas sukurtas"
    
    # Nukopijuoti iOS dalį
    mv TempMinimal/ios ./ios
    
    # Išvalyti laikinį projektą
    rm -rf TempMinimal
else
    echo "❌ Nepavyko sukurti minimal projekto"
    
    # Last resort - manual iOS projektas
    echo "3️⃣ Kuriamas manual iOS projektas..."
    
    mkdir -p ios
    cd ios
    
    # Sukurti minimal Xcode projektą
    cat > create_project.swift << 'EOF'
import Foundation
import XCTest

// Minimal iOS project creation
print("Creating minimal iOS project...")
EOF
    
    # Sukurti basic Xcode projektą per command line
    # Šis metodas sukurs clean projektą be CocoaPods
    cd ..
    
    echo "Manual projekto kūrimas..."
    echo "Naudokite Xcode: File → New → Project → iOS → Single View App"
    echo "Product Name: barinoBaruturas"
    echo "Bundle ID: com.barinobaruturas.app"
    
    exit 1
fi

echo "3️⃣ Konfigūruojame minimal projektą..."

cd ios

# Pervardinti projektą
if [ -d "TempMinimal.xcodeproj" ]; then
    mv TempMinimal.xcodeproj barinoBaruturas.xcodeproj
fi

# Pakeisti visus pavadinimus
find . -type f \( -name "*.pbxproj" -o -name "*.plist" -o -name "*.xcscheme" -o -name "*.h" -o -name "*.m" -o -name "*.swift" \) -exec sed -i '' 's/TempMinimal/barinoBaruturas/g' {} \;

# Pervardinti direktorijas
if [ -d "TempMinimal" ]; then
    mv TempMinimal barinoBaruturas
fi

echo "4️⃣ PAŠALINAME VISUS CocoaPods references..."

# Radikaliai pašalinti VISAS CocoaPods references
find . -name "*.pbxproj" -exec sed -i '' '/Pods/d' {} \;
find . -name "*.pbxproj" -exec sed -i '' '/libPods/d' {} \;
find . -name "*.pbxproj" -exec sed -i '' '/\.xcconfig/d' {} \;
find . -name "*.pbxproj" -exec sed -i '' '/\[CP\]/d' {} \;

# Pašalinti CocoaPods failus
rm -rf Pods/
rm -f Podfile*
rm -rf build/
rm -rf DerivedData/

echo "5️⃣ Bundle ID ir signing..."

# Bundle ID
BUNDLE_ID="com.barinobaruturas.app.minimal"
find . -name "*.pbxproj" -exec sed -i '' "s/PRODUCT_BUNDLE_IDENTIFIER = \".*\";/PRODUCT_BUNDLE_IDENTIFIER = \"$BUNDLE_ID\";/g" {} \;

# Team ID
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ ! -z "$TEAM_ID" ]; then
    echo "✅ Team: $TEAM_ID"
    find . -name "*.pbxproj" -exec sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" {} \;
fi

# Automatinis signing
find . -name "*.pbxproj" -exec sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' {} \;

cd ..

echo "6️⃣ NUCLEAR BUILD TEST..."

# Bandyti build
npx react-native run-ios --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "☢️ NUCLEAR SUCCESS! Minimal iOS projektas veikia!"
else
    echo ""
    echo "❌ Nuclear fix nepavyko."
    echo ""
    echo "🔧 LAST RESORT - Manual Xcode projektas:"
    echo "1. Atidarykite Xcode"
    echo "2. File → New → Project"
    echo "3. iOS → Single View App"
    echo "4. Product Name: barinoBaruturas"
    echo "5. Bundle ID: com.barinobaruturas.app"
    echo "6. Sukurkite projektą ios/ direktorijoje"
    echo "7. Pridėkite React Native bridge manually"
fi

echo ""
echo "☢️ Nuclear fix baigtas!"
