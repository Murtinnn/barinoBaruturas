#!/bin/bash

# Quick Fix for ActiveSupport Logger Error
echo "🔧 Greitas CocoaPods ActiveSupport fix..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Pašaliname probleminę ActiveSupport versiją..."

# Pašalinti probleminę ActiveSupport versiją
gem uninstall activesupport -v 7.0.6 --force 2>/dev/null || true

echo "2️⃣ Įdiegiame naują ActiveSupport versiją..."

# Įdiegti naują ActiveSupport versiją
gem install activesupport -v '~> 7.1.0'

echo "3️⃣ Pašaliname ir reinstall CocoaPods..."

# Pašalinti CocoaPods
gem uninstall cocoapods --force 2>/dev/null || true

# Įdiegti CocoaPods
gem install cocoapods

echo "4️⃣ Tikriname ar veikia..."

# Patikrinti ar veikia
if pod --version; then
    echo "✅ CocoaPods veikia!"
    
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
        fi
    else
        echo "⚠️  iOS direktorija nerasta."
    fi
else
    echo "❌ CocoaPods vis dar neveikia."
    echo "📋 Pabandykite Homebrew permissions fix:"
    echo "   sudo chown -R \$(whoami) /opt/homebrew"
    echo "   chmod u+w /opt/homebrew"
    echo "   Tada paleiskite script'ą iš naujo"
fi

echo ""
echo "✅ Quick fix script'as baigtas!"
