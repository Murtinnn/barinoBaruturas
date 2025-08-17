# 🚀 Git Workflow - Barino Baruturas

## 📋 Situacija dabar:
- **Serveris**: `/var/www/barino-baruturas.lt/barinoBaruturas/` - čia yra visas kodas
- **Mac**: Reikia nukopijuoti projektą ir dirbti su Xcode
- **Git**: Sinchronizuoti pakeitimus tarp serverio ir Mac

## 🔄 DETALUS WORKFLOW:

### ŽINGSNIS 1: Serveryje - Paruošti Git
```bash
cd /var/www/barino-baruturas.lt/barinoBaruturas

# Pridėti visus failus
git add .

# Sukurti commit
git commit -m "iOS setup complete - ready for Mac"

# Patikrinti remote (jei nėra - reikės sukurti)
git remote -v
```

### ŽINGSNIS 2: GitHub/GitLab setup
**Jei dar neturite remote repository:**

1. Eikite į [github.com](https://github.com) arba [gitlab.com](https://gitlab.com)
2. Sukurkite naują repository: `barinoBaruturas`
3. Nukopijuokite repository URL

**Serveryje pridėti remote:**
```bash
git remote add origin https://github.com/[username]/barinoBaruturas.git
git branch -M main
git push -u origin main
```

### ŽINGSNIS 3: Mac kompiuteryje - Clone projektą
```bash
# Terminal Mac kompiuteryje:
cd ~/Desktop  # arba kur norite laikyti projektą

# Klonuoti projektą
git clone https://github.com/[username]/barinoBaruturas.git

# Eiti į projektą
cd barinoBaruturas

# Įdiegti dependencies
npm install

# Patikrinti iOS dependencies (jei reikia)
cd ios
pod install  # jei turite CocoaPods
cd ..
```

### ŽINGSNIS 4: Mac - Atidaryti Xcode
```bash
# Mac Terminal:
cd ~/Desktop/barinoBaruturas
open ios/barinoBaruturas.xcworkspace
```

## 🔄 KASDIENINIS WORKFLOW:

### A) Keičiate kodą SERVERYJE:
```bash
# 1. Redaguojate failus serveryje
# 2. Build:
npm run build

# 3. Git commit:
git add .
git commit -m "Aprašymas pakeitimų"
git push
```

### B) Atnaujinate Mac kompiuterį:
```bash
# Mac Terminal:
cd ~/Desktop/barinoBaruturas

# Gauti naujausius pakeitimus
git pull

# Jei keičiasi dependencies
npm install

# Jei keičiasi iOS dependencies
cd ios && pod install && cd ..

# Atidaryti Xcode
open ios/barinoBaruturas.xcworkspace
```

### C) iOS Build ir TestFlight:
```bash
# Mac kompiuteryje:
cd ~/Desktop/barinoBaruturas

# Paleisti iOS build script
./ios-build.sh

# ARBA rankiniu būdu Xcode:
# 1. Product → Archive
# 2. Distribute App → App Store Connect
```

## 📱 XCODE WORKFLOW:

### 1. Signing & Capabilities:
- **Team**: Pasirinkite savo Apple Developer Team
- **Bundle Identifier**: `com.barinobaruturas.app` (jau sukonfigūruota)
- **Signing**: Automatic

### 2. Build ir Upload:
- **Product → Archive**
- **Window → Organizer** (po Archive)
- **Distribute App → App Store Connect**
- **Upload** (automatiškai pasirinks certificates)

### 3. TestFlight:
- Eikite į [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
- **TestFlight** sekcija
- Pridėkite testers
- Išsiųskite kvietimus

## 🚨 SVARBU - NESUKLYSTI:

### Git komandos serveryje:
```bash
# VISADA prieš darydami pakeitimus:
git status  # pamatyti kas pakeista
git add .   # pridėti visus pakeitimus
git commit -m "Aiškus aprašymas"  # išsaugoti pakeitimus
git push    # nusiųsti į GitHub/GitLab
```

### Git komandos Mac:
```bash
# VISADA prieš atidarydami Xcode:
git pull    # gauti naujausius pakeitimus
npm install # atnaujinti dependencies

# Po iOS build (jei keičiate iOS konfigūraciją):
git add .
git commit -m "iOS build configuration update"
git push
```

## 🔧 TROUBLESHOOTING:

### Jei Git konfliktai:
```bash
git status              # pamatyti konfliktus
# Redaguoti failus rankiniu būdu
git add .
git commit -m "Resolve conflicts"
```

### Jei npm install klaidos:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Jei iOS build klaidos:
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

## 📞 SUPPORT:
Jei kyla problemų su Git - kreipkitės!

---

## 🎯 TRUMPAI:

**Serveryje**: Kodas → `npm run build` → `git push`
**Mac**: `git pull` → `npm install` → Xcode → TestFlight
