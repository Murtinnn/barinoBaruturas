#!/bin/bash

# No-Sudo Fix for CocoaPods
echo "🔧 CocoaPods fix BE SUDO..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

echo "1️⃣ Naudosime user-level Ruby ir gems..."

# Naudoti rbenv arba rvm jei yra
if command -v rbenv &> /dev/null; then
    echo "✅ Naudojame rbenv Ruby"
    eval "$(rbenv init -)"
elif command -v rvm &> /dev/null; then
    echo "✅ Naudojame RVM Ruby"
    source ~/.rvm/scripts/rvm
else
    echo "📦 Įdiegiame rbenv (Ruby version manager be sudo)..."
    
    # Įdiegti rbenv per git (be sudo)
    if [ ! -d ~/.rbenv ]; then
        git clone https://github.com/rbenv/rbenv.git ~/.rbenv
        cd ~/.rbenv && src/configure && make -C src
        echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.zshrc
        echo 'eval "$(rbenv init -)"' >> ~/.zshrc
    fi
    
    # Įdiegti ruby-build
    if [ ! -d ~/.rbenv/plugins/ruby-build ]; then
        git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build
    fi
    
    # Aktyvuoti rbenv
    export PATH="$HOME/.rbenv/bin:$PATH"
    eval "$(rbenv init -)"
    
    # Įdiegti naują Ruby versiją
    rbenv install 3.2.0
    rbenv global 3.2.0
fi

echo "2️⃣ Tikriname Ruby versiją..."
ruby --version

echo "3️⃣ Konfigūruojame gem be sudo..."

# Konfigūruoti gem kad naudotų user directory
gem env home
export GEM_HOME="$HOME/.gem"
export PATH="$HOME/.gem/bin:$PATH"

# Pridėti į shell profile
echo 'export GEM_HOME="$HOME/.gem"' >> ~/.zshrc
echo 'export PATH="$HOME/.gem/bin:$PATH"' >> ~/.zshrc

echo "4️⃣ Įdiegiame gems be sudo..."

# Įdiegti gems į user directory
gem install activesupport -v 7.1.5 --user-install
gem install cocoapods --user-install

echo "5️⃣ Tikriname ar veikia..."

# Atnaujinti PATH ir patikrinti
source ~/.zshrc
export PATH="$HOME/.gem/bin:$PATH"

if command -v pod &> /dev/null && pod --version; then
    echo "✅ CocoaPods veikia!"
    
    echo "6️⃣ Įdiegiame iOS dependencies..."
    
    if [ -d "ios" ]; then
        cd ios
        rm -rf Pods Podfile.lock
        pod install --repo-update
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 SĖKMĖ! Dabar galite:"
            echo "open ios/barinoBaruturas.xcworkspace"
        fi
    fi
else
    echo "❌ Vis dar neveikia. Alternatyvus sprendimas:"
    echo ""
    echo "🔄 NAUDOKITE REACT NATIVE WEB:"
    echo "npm run build"
    echo "npm start"
    echo ""
    echo "🔄 ARBA DEPLOY WEB VERSION:"
    echo "Jūsų app veiks kaip web aplikacija be iOS build problemų!"
fi

echo ""
echo "✅ No-sudo fix baigtas!"
