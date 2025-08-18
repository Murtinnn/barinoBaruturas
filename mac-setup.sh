#!/bin/bash

# Mac Setup Script for iOS Development
echo "🍎 Paruošiama Mac aplinka iOS development..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

# Patikrinti ar yra Homebrew
if ! command -v brew &> /dev/null; then
    echo "📦 Įdiegiamas Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi

# Patikrinti ar yra Node.js
if ! command -v node &> /dev/null; then
    echo "📦 Įdiegiamas Node.js..."
    brew install node
fi

# Patikrinti ar yra CocoaPods
if ! command -v pod &> /dev/null; then
    echo "📦 Įdiegiamas CocoaPods..."
    # Visada naudoti Homebrew (be sudo)
    if command -v brew &> /dev/null; then
        brew install cocoapods
    else
        echo "❌ Homebrew nerastas. Įdiekite Homebrew pirmiau:"
        echo "/bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
        exit 1
    fi
fi

# Patikrinti CocoaPods veikimą ir pabandyti sutvarkyti Ruby problemas
echo "🔧 Tikriname CocoaPods konfigūraciją..."
if ! pod --version &> /dev/null; then
    echo "⚠️  CocoaPods Ruby klaida. Bandome sutvarkyti..."
    
    # Pabandyti reinstall per Homebrew
    if command -v brew &> /dev/null; then
        echo "📦 Reinstalling CocoaPods per Homebrew..."
        brew uninstall --ignore-dependencies cocoapods
        brew install cocoapods
    else
        # Pabandyti atnaujinti gem
        echo "📦 Atnaujinamas Ruby ir gems..."
        sudo gem update --system
        sudo gem install cocoapods
    fi
fi

# Patikrinti ar yra Xcode command line tools
if ! command -v xcodebuild &> /dev/null; then
    echo "📦 Įdiegiami Xcode command line tools..."
    xcode-select --install
    echo "⏳ Palaukite kol bus įdiegti Xcode tools ir paleiskite script'ą iš naujo"
    exit 0
fi

# Įdiegti npm dependencies
echo "📦 Įdiegiami npm dependencies..."
npm install --legacy-peer-deps

# Įdiegti iOS dependencies
echo "📦 Įdiegiami iOS dependencies..."
cd ios
pod install
cd ..

# Patikrinti development team
echo "🔐 Tikriname development team..."
cd ios
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ -z "$TEAM_ID" ]; then
    echo "⚠️  Development team nerastas."
    echo "📋 Reikia:"
    echo "1. Atidarykite Xcode"
    echo "2. Eikite į Preferences > Accounts"
    echo "3. Pridėkite savo Apple ID"
    echo "4. Pasirinkite development team"
else
    echo "✅ Rastas development team: $TEAM_ID"
    # Automatiškai nustatyti development team
    sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj
    echo "✅ Development team nustatytas automatiškai"
fi

cd ..

echo ""
echo "🎉 Mac setup baigtas!"
echo ""
echo "📋 Kitas žingsniai:"
echo "1. Atidarykite ios/barinoBaruturas.xcworkspace Xcode"
echo "2. Patikrinkite Signing & Capabilities"
echo "3. Paleiskite: ./ios-build.sh"
echo ""
