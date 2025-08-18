#!/bin/bash

# CocoaPods Fix Script
echo "🔧 CocoaPods problemų sprendimas..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "0️⃣ Tikriname ir taisome Homebrew permissions..."

# Pataisyti Homebrew permissions jei reikia
if [ -d "/opt/homebrew" ]; then
    if [ ! -w "/opt/homebrew" ]; then
        echo "🔧 Taisome Homebrew permissions..."
        echo "⚠️  Homebrew permissions problema. Paleiskite:"
        echo "sudo chown -R \$(whoami) /opt/homebrew"
        echo "Tada paleiskite script'ą iš naujo."
        exit 1
        chmod u+w /opt/homebrew /opt/homebrew/Cellar /opt/homebrew/Frameworks /opt/homebrew/bin /opt/homebrew/etc /opt/homebrew/include /opt/homebrew/lib /opt/homebrew/opt /opt/homebrew/sbin /opt/homebrew/share /opt/homebrew/var 2>/dev/null || true
        echo "✅ Homebrew permissions pataisyti"
    fi
fi

echo "1️⃣ Šaliname seną CocoaPods..."

# Pašalinti seną CocoaPods (tik per Homebrew)
if command -v brew &> /dev/null; then
    brew uninstall --ignore-dependencies cocoapods 2>/dev/null || true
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
    # Pabandyti per Homebrew
    brew install cocoapods
    
    # Jei vis dar neveikia - pabandyti per gem su naujesnėmis versijomis
    if ! pod --version &> /dev/null; then
        echo "⚠️  Homebrew versija neveikia, bandome per gem..."
        
        # Atnaujinti Ruby ir gems
        echo "📦 Atnaujinamas Ruby ir gems..."
        if command -v brew &> /dev/null; then
            brew install ruby
            # Naudoti brew Ruby
            export PATH="/opt/homebrew/opt/ruby/bin:$PATH"
        fi
        
        # Įdiegti per Homebrew Ruby (be sudo)
        gem install activesupport -v '~> 7.1.0'
        gem install cocoapods
    fi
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
    echo "❌ Vis dar yra problemų. Pabandykite:"
    echo "1. Įsitikinkite kad Homebrew permissions tvarkingi"
    echo "2. Arba naudokite Homebrew Ruby:"
    echo "   brew install ruby"
    echo "   export PATH=\"/opt/homebrew/opt/ruby/bin:\$PATH\""
    echo "   gem install cocoapods"
    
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
