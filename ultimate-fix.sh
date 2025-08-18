#!/bin/bash

# ULTIMATE iOS Fix - Išspręsti visas problemas
echo "🔥 ULTIMATE iOS BUILD FIX!"

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Šaliname visus CocoaPods references iš Xcode projekto..."

cd ios

# Backup originalus projektas
cp barinoBaruturas.xcodeproj/project.pbxproj barinoBaruturas.xcodeproj/project.pbxproj.backup

# Pašalinti CocoaPods references iš project.pbxproj
sed -i '' '/Pods/d' barinoBaruturas.xcodeproj/project.pbxproj
sed -i '' '/libPods/d' barinoBaruturas.xcodeproj/project.pbxproj
sed -i '' '/Pods-barinoBaruturas/d' barinoBaruturas.xcodeproj/project.pbxproj
sed -i '' '/\.xcconfig/d' barinoBaruturas.xcodeproj/project.pbxproj

echo "2️⃣ Nustatome Apple Developer Account automatiškai..."

# Gauti Apple Developer Team ID
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ -z "$TEAM_ID" ]; then
    echo "⚠️  Apple Developer Team ID nerastas."
    echo "📋 Reikia:"
    echo "1. Atidarykite Xcode"
    echo "2. Preferences → Accounts → Add Apple ID"
    echo "3. Pasirinkite Development Team"
    echo ""
    echo "Arba naudokite automatinį signing:"
    
    # Nustatyti automatinį signing
    sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' barinoBaruturas.xcodeproj/project.pbxproj
    sed -i '' 's/DEVELOPMENT_TEAM = "";/DEVELOPMENT_TEAM = "";/g' barinoBaruturas.xcodeproj/project.pbxproj
    sed -i '' 's/PROVISIONING_PROFILE_SPECIFIER = "";/PROVISIONING_PROFILE_SPECIFIER = "";/g' barinoBaruturas.xcodeproj/project.pbxproj
    
    echo "✅ Nustatytas automatinis signing"
else
    echo "✅ Rastas Development Team: $TEAM_ID"
    
    # Nustatyti team ID automatiškai
    sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj
    sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' barinoBaruturas.xcodeproj/project.pbxproj
    
    echo "✅ Development Team nustatytas automatiškai"
fi

echo "3️⃣ Išvalyti build artifacts..."

# Išvalyti senus build failus
rm -rf build/
rm -rf DerivedData/
rm -rf Pods/
rm -f Podfile.lock

echo "4️⃣ Konfigūruojame Bundle Identifier..."

# Pakeisti bundle identifier į unikalų
BUNDLE_ID="com.barinobaruturas.app.$(date +%s)"
sed -i '' "s/com.barinobaruturas.app/$BUNDLE_ID/g" barinoBaruturas.xcodeproj/project.pbxproj

echo "✅ Bundle ID: $BUNDLE_ID"

echo "5️⃣ Nustatome Debug konfigūraciją (lengviau build'inti)..."

# Pakeisti iš Release į Debug (lengviau)
sed -i '' 's/SWIFT_OPTIMIZATION_LEVEL = "-O";/SWIFT_OPTIMIZATION_LEVEL = "-Onone";/g' barinoBaruturas.xcodeproj/project.pbxproj

cd ..

echo "6️⃣ Bandome build per React Native CLI (be CocoaPods)..."

# Bandyti build be CocoaPods
npx react-native run-ios --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SIMULATOR BUILD SĖKMINGAS!"
    echo ""
    echo "📱 Dabar bandykite device build:"
    echo "npx react-native run-ios --device"
    echo ""
    echo "📦 Arba Archive per Xcode:"
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. Product → Archive"
else
    echo "❌ Simulator build nepavyko."
    echo ""
    echo "📋 Manual žingsniai:"
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. Build Settings → Signing → Automatic"
    echo "3. General → Team → Pasirinkite savo team"
    echo "4. Product → Build"
fi

echo ""
echo "✅ Ultimate fix baigtas!"
echo ""
echo "💡 Pagrindiniai pakeitimai:"
echo "- ✅ Pašalinti visi CocoaPods references"
echo "- ✅ Nustatytas automatinis signing"
echo "- ✅ Unikalus Bundle ID"
echo "- ✅ Debug konfigūracija"
echo "- ✅ Build per React Native CLI"
