#!/bin/bash

# Simple iOS Build - Alternative Method
echo "🚀 Paprastas iOS build metodas..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "📱 Naudosime Expo CLI metodą (paprasčiau nei CocoaPods)"

# Patikrinti ar yra npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm nerastas. Įdiekite Node.js"
    exit 1
fi

# Patikrinti ar yra Expo CLI
if ! command -v expo &> /dev/null; then
    echo "📦 Įdiegiamas Expo CLI..."
    npm install -g @expo/cli
fi

# Patikrinti ar yra EAS CLI
if ! command -v eas &> /dev/null; then
    echo "📦 Įdiegiamas EAS CLI..."
    npm install -g eas-cli
fi

echo "🔧 Konfigūruojame projektą Expo..."

# Sukurti app.json jei nėra
if [ ! -f "app.json" ]; then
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
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.barinobaruturas.app"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      },
      "package": "com.barinobaruturas.app"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
EOF
fi

# Sukurti eas.json
if [ ! -f "eas.json" ]; then
    echo "📋 Kuriamas eas.json..."
    cat > eas.json << 'EOF'
{
  "cli": {
    "version": ">= 5.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "ios": {
        "buildType": "release"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
EOF
fi

echo "🎯 Galite pasirinkti build metodą:"
echo ""
echo "1️⃣ EXPO BUILD (rekomenduojama):"
echo "   eas build --platform ios"
echo ""
echo "2️⃣ LOCAL BUILD (jei turite Apple Developer Account):"
echo "   expo run:ios --device"
echo ""
echo "3️⃣ SIMULATOR BUILD:"
echo "   expo run:ios"
echo ""
echo "📋 Prieš build reikia:"
echo "1. Prisijungti prie Expo: expo login"
echo "2. Apple Developer Account (production build)"
echo ""
echo "🚀 Paleisti build:"
echo "   eas build --platform ios --profile production"
echo ""

# Paklausti ką daryti
read -p "Ar norite paleisti EAS build dabar? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Paleidžiamas EAS build..."
    eas build --platform ios --profile production
else
    echo "✅ Setup baigtas. Paleiskite build rankiniu būdu."
fi
