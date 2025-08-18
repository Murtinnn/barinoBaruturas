#!/bin/bash

# RECREATE iOS Project from scratch
echo "🔥 Kuriamas NAUJAS iOS projektas nuo nulio..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Backup ir šalinimas..."

# Backup dabartinio iOS
if [ -d "ios" ]; then
    mv ios ios_backup_$(date +%s)
    echo "✅ iOS backup sukurtas"
fi

echo "2️⃣ Kuriamas naujas React Native projektas..."

# Sukurti laikiną RN projektą tik iOS daliai
npx @react-native-community/cli@latest init TempProject --skip-install

if [ -d "TempProject/ios" ]; then
    echo "✅ Laikinas projektas sukurtas"
    
    # Nukopijuoti iOS dalį
    mv TempProject/ios ./ios
    
    # Išvalyti laikinį projektą
    rm -rf TempProject
    
    echo "✅ iOS direktorija nukopijuota"
else
    echo "❌ Nepavyko sukurti laikino projekto"
    exit 1
fi

echo "3️⃣ Konfigūruojamas naujas projektas..."

cd ios

# Pervardinti projektą
if [ -d "TempProject.xcodeproj" ]; then
    mv TempProject.xcodeproj barinoBaruturas.xcodeproj
fi

# Pakeisti visus TempProject į barinoBaruturas
find . -name "*.pbxproj" -exec sed -i '' 's/TempProject/barinoBaruturas/g' {} \;
find . -name "*.plist" -exec sed -i '' 's/TempProject/barinoBaruturas/g' {} \;

# Pervardinti direktorijas
if [ -d "TempProject" ]; then
    mv TempProject barinoBaruturas
fi

echo "4️⃣ Bundle Identifier ir signing..."

# Unikalus Bundle ID
BUNDLE_ID="com.barinobaruturas.app"
find . -name "*.pbxproj" -exec sed -i '' "s/PRODUCT_BUNDLE_IDENTIFIER = \".*\";/PRODUCT_BUNDLE_IDENTIFIER = \"$BUNDLE_ID\";/g" {} \;

# Gauti team ID
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ ! -z "$TEAM_ID" ]; then
    echo "✅ Team: $TEAM_ID"
    find . -name "*.pbxproj" -exec sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" {} \;
fi

# Automatinis signing
find . -name "*.pbxproj" -exec sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' {} \;

echo "5️⃣ App pavadinimas ir ikona..."

# App pavadinimas
find . -name "Info.plist" -exec sed -i '' 's/<string>TempProject<\/string>/<string>Barino Baruturas<\/string>/g' {} \;

cd ..

echo "6️⃣ Bandome build..."

# Bandyti build
npx react-native run-ios --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SĖKMĖ! Naujas iOS projektas veikia!"
    echo ""
    echo "📱 Galite bandyti:"
    echo "1. Device build: npx react-native run-ios --device"
    echo "2. Archive: open ios/barinoBaruturas.xcodeproj"
else
    echo ""
    echo "❌ Build nepavyko. Manual žingsniai:"
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. General → Team → Pasirinkite savo team"
    echo "3. Build Settings → Signing → Automatic"
    echo "4. Product → Clean Build Folder"
    echo "5. Product → Build"
fi

echo ""
echo "✅ Recreate iOS script baigtas!"
echo ""
echo "💡 Naujas projektas:"
echo "- ✅ Be CocoaPods problemų"
echo "- ✅ Šviežias Xcode projektas"
echo "- ✅ Automatinis signing"
echo "- ✅ Teisingas Bundle ID"
