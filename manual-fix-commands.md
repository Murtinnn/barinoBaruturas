# 🆘 Manual Fix Commands - CocoaPods & Homebrew

## Jei gavote klaidas su CocoaPods ir Homebrew, paleiskite šias komandas Mac kompiuteryje:

### 1️⃣ Pataisyti Homebrew permissions (JEI REIKIA):
```bash
# Tik jei gavote permissions klaidas:
sudo chown -R $(whoami) /opt/homebrew
chmod u+w /opt/homebrew
```

### 2️⃣ Išvalyti ir reinstall CocoaPods (BE SUDO):
```bash
# Pašalinti seną CocoaPods
brew uninstall --ignore-dependencies cocoapods

# Išvalyti cache
rm -rf ~/.cocoapods
rm -rf ~/Library/Caches/CocoaPods

# Atnaujinti Ruby per Homebrew
brew install ruby

# Pridėti Homebrew Ruby į PATH
export PATH="/opt/homebrew/opt/ruby/bin:$PATH"
echo 'export PATH="/opt/homebrew/opt/ruby/bin:$PATH"' >> ~/.zshrc

# Įdiegti naują ActiveSupport ir CocoaPods (per Homebrew Ruby)
gem install activesupport -v '~> 7.1.0'
gem install cocoapods

# Patikrinti ar veikia
pod --version
```

### 3️⃣ Įdiegti iOS dependencies:
```bash
cd ios
pod install
```

### 4️⃣ Jei vis dar neveikia - alternatyvus būdas (BE SUDO):
```bash
# Naudoti tik Homebrew Ruby
brew install ruby
export PATH="/opt/homebrew/opt/ruby/bin:$PATH"

# Pridėti į shell profile
echo 'export PATH="/opt/homebrew/opt/ruby/bin:$PATH"' >> ~/.zshrc

# Įdiegti per Homebrew Ruby
gem install cocoapods

cd ios
pod install
```

## 🚀 Po sėkmingo fix:
```bash
./ios-build.sh
```

## 💡 Pastaba:
Šios problemos kyla dėl:
- Homebrew permissions problemų
- Ruby versijų konfliktų  
- ActiveSupport 7.0.6 su Logger NameError
- CocoaPods compatibility su naujesniu Ruby

Šie manual fix commands turėtų išspręsti visas problemas.
