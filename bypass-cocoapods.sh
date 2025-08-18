#!/bin/bash

# RADIKALUS SPRENDIMAS - Apeiti CocoaPods
echo "🔥 RADIKALUS iOS build - BE COCOAPODS!"

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Konvertuojame į Expo Bare Workflow..."

# Patikrinti ar yra npx
if ! command -v npx &> /dev/null; then
    echo "❌ npm/npx nerastas. Įdiekite Node.js"
    exit 1
fi

# Sukurti expo konfigūraciją
echo "📋 Kuriamas app.json..."
cat > app.json << 'EOF'
{
  "expo": {
    "name": "Barino Baruturas",
    "slug": "barino-baruturas",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0b3d2c"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.barinobaruturas.app"
    },
    "plugins": [
      [
        "expo-build-properties",
        {
          "ios": {
            "useFrameworks": "static"
          }
        }
      ]
    ]
  }
}
EOF

echo "2️⃣ Sukuriame metro.config.js..."
cat > metro.config.js << 'EOF'
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
EOF

echo "3️⃣ Atnaujinamas package.json..."

# Pridėti Expo dependencies į package.json
if command -v jq &> /dev/null; then
    # Naudoti jq jei yra
    jq '.dependencies["expo"] = "~50.0.0" | .dependencies["@expo/webpack-config"] = "^19.0.0"' package.json > package.json.tmp && mv package.json.tmp package.json
else
    # Manual backup ir update
    cp package.json package.json.backup
    echo "⚠️  Reikia rankiniu būdu pridėti į package.json dependencies:"
    echo '"expo": "~50.0.0",'
    echo '"@expo/webpack-config": "^19.0.0"'
fi

echo "4️⃣ Įdiegiame Expo dependencies..."
npm install --legacy-peer-deps expo @expo/webpack-config

echo "5️⃣ BYPASS CocoaPods - naudojame Expo prebuild..."

# Expo prebuild sukuria iOS projektą BE CocoaPods problemų
npx expo install --fix
npx expo prebuild --platform ios --clear

echo "6️⃣ Tikriname iOS projektą..."

if [ -d "ios" ]; then
    echo "✅ iOS projektas sukurtas!"
    
    echo "7️⃣ Build per Expo (BE COCOAPODS)..."
    
    # Build per Expo - apeina CocoaPods
    npx expo run:ios --device
    
    if [ $? -ne 0 ]; then
        echo "📱 Bandome simulator build..."
        npx expo run:ios
    fi
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "🎉 SĖKMĖ! iOS app sukurtas!"
        echo ""
        echo "📱 Jei norite Archive TestFlight:"
        echo "1. open ios/*.xcworkspace"  
        echo "2. Product → Archive"
        echo "3. Distribute App"
    else
        echo "❌ Build nepavyko. Pabandykite:"
        echo "open ios/*.xcworkspace"
        echo "Tada Xcode build rankiniu būdu"
    fi
else
    echo "❌ iOS projektas nesukurtas"
fi

echo ""
echo "✅ Bypass CocoaPods script'as baigtas!"
echo ""
echo "💡 Šis metodas:"
echo "- ✅ Apeina CocoaPods problemas"
echo "- ✅ Naudoja Expo prebuild"  
echo "- ✅ Sukuria tikrą native iOS app"
echo "- ✅ Nepriklausomas nuo Ruby versijų"
