#!/bin/bash

# CocoaPods Fix Script
echo "🔧 CocoaPods problemų sprendimas..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Šaliname seną CocoaPods..."

# Pašalinti seną CocoaPods
if command -v gem &> /dev/null; then
    sudo gem uninstall cocoapods --all
fi

if command -v brew &> /dev/null; then
    brew uninstall --ignore-dependencies cocoapods 2>/dev/null || true
fi

echo "2️⃣ Valome cache..."

# Išvalyti cache
rm -rf ~/.cocoapods
rm -rf ~/Library/Caches/CocoaPods

echo "3️⃣ Įdiegiame CocoaPods per Homebrew..."

# Įdiegti per Homebrew (stabiliau nei gem)
if command -v brew &> /dev/null; then
    brew install cocoapods
else
    echo "❌ Homebrew nerastas. Įdiekite Homebrew pirmiau:"
    echo "/bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    exit 1
fi

echo "4️⃣ Tikriname CocoaPods..."

# Patikrinti ar veikia
if pod --version; then
    echo "✅ CocoaPods sėkmingai įdiegtas!"
    pod --version
else
    echo "❌ Vis dar yra problemų. Bandome per gem..."
    
    # Pabandyti per gem
    sudo gem install cocoapods
    
    if pod --version; then
        echo "✅ CocoaPods veikia per gem!"
    else
        echo "❌ CocoaPods vis dar neveikia."
        echo "📋 Bandykite:"
        echo "1. Atnaujinti Xcode command line tools:"
        echo "   sudo xcode-select --install"
        echo "2. Atnaujinti Ruby:"
        echo "   brew install ruby"
        echo "3. Pabandyti iš naujo:"
        echo "   ./fix-cocoapods.sh"
        exit 1
    fi
fi

echo "5️⃣ Įdiegiame iOS dependencies..."

# Eiti į iOS direktoriją ir įdiegti dependencies
if [ -d "ios" ]; then
    cd ios
    echo "📦 Paleidžiame pod install..."
    pod install
    
    if [ $? -eq 0 ]; then
        echo "✅ iOS dependencies sėkmingai įdiegti!"
        echo ""
        echo "🎉 Dabar galite paleisti:"
        echo "   ./ios-build.sh"
    else
        echo "❌ Nepavyko įdiegti iOS dependencies."
        echo "📋 Pabandykite rankiniu būdu:"
        echo "   cd ios"
        echo "   pod deintegrate"
        echo "   pod install"
    fi
else
    echo "⚠️  iOS direktorija nerasta."
    echo "Paleiskite script'ą iš projekto root direktorijos."
fi

echo ""
echo "✅ CocoaPods fix script'as baigtas!"
