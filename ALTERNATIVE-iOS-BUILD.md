# 🚀 Alternative iOS Build Methods

## Problema su CocoaPods? Naudokite šiuos metodus:

### ⚡ METODAS 1: Expo EAS Build (REKOMENDUOJAMA)

**Privalumai:**
- ✅ Be CocoaPods problemų
- ✅ Be Xcode konfigūracijos  
- ✅ Cloud build
- ✅ Automatinis signing

**Setup:**
```bash
# 1. Paleisti setup
./simple-ios-build.sh

# 2. Prisijungti prie Expo
expo login

# 3. Build
eas build --platform ios --profile production
```

---

### 🔥 METODAS 2: React Native CLI (be CocoaPods)

**Jei nenorite naudoti Expo:**
```bash
# 1. Įdiegti React Native CLI
npm install -g react-native-cli

# 2. Sukurti iOS build be pods
npx react-native run-ios --device
```

---

### 📱 METODAS 3: Xcode Direct Build

**Paprasčiausias būdas:**
```bash
# 1. Atidarykite Xcode
open ios/barinoBaruturas.xcworkspace

# 2. Xcode meniu:
# Product > Archive

# 3. Window > Organizer > Distribute App
```

---

## 🎯 Kuris metodas geriausias?

### **Expo EAS Build** - jei norite:
- ✅ Greitą setup
- ✅ Be CocoaPods klaidų
- ✅ Automatinį TestFlight upload

### **React Native CLI** - jei norite:
- ✅ Pilną kontrolę
- ✅ Custom native modules
- ✅ Local build

### **Xcode Direct** - jei norite:
- ✅ Paprasčiausią būdą
- ✅ Visual interface
- ✅ Debug galimybes

---

## 🚀 Greičiausias sprendimas:

```bash
# Mac kompiuteryje:
git pull
./simple-ios-build.sh
```

**Šis metodas apeina visas CocoaPods problemas!** 🎉
