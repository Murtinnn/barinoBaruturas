#!/bin/bash

# Final Fix for ActiveSupport Logger Error
echo "🔧 Galutinis ActiveSupport fix..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Pašaliname probleminę ActiveSupport 7.0.6..."

# Pašalinti probleminę versiją
gem uninstall activesupport -v 7.0.6 --force --ignore-dependencies 2>/dev/null || true

echo "2️⃣ Įdiegiame tinkamą ActiveSupport versiją..."

# Įdiegti tinkamą versiją
gem install activesupport -v 7.1.5

echo "3️⃣ Reinstall CocoaPods..."

# Pašalinti CocoaPods
gem uninstall cocoapods --force --ignore-dependencies 2>/dev/null || true

# Įdiegti CocoaPods
gem install cocoapods

echo "4️⃣ Išvalyti CocoaPods cache..."

# Išvalyti cache
rm -rf ~/.cocoapods/repos/master
rm -rf ~/.cocoapods/repos/trunk
pod repo remove master 2>/dev/null || true
pod repo remove trunk 2>/dev/null || true
pod setup

echo "5️⃣ Tikriname ar veikia..."

if pod --version; then
    echo "✅ CocoaPods veikia!"
    
    echo "6️⃣ Įdiegiame iOS dependencies..."
    
    if [ -d "ios" ]; then
        cd ios
        
        # Išvalyti senus pods
        rm -rf Pods
        rm -rf Podfile.lock
        
        echo "📦 Paleidžiame pod install..."
        pod install --repo-update
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 SĖKMĖ! iOS dependencies įdiegti!"
            echo ""
            echo "Dabar galite:"
            echo "1. Atidarykite Xcode: open ios/barinoBaruturas.xcworkspace"
            echo "2. Product → Archive"
            echo "3. Distribute App → App Store Connect"
        else
            echo "❌ Vis dar nepavyko. Bandykite rankiniu būdu:"
            echo "cd ios && rm -rf Pods && pod install --repo-update"
        fi
    fi
else
    echo "❌ CocoaPods vis dar neveikia. Pabandykite:"
    echo "sudo chown -R \$(whoami) /opt/homebrew"
    echo "Tada paleiskite script'ą iš naujo"
fi

echo ""
echo "✅ Final fix script'as baigtas!"
