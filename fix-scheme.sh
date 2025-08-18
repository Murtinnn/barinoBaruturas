#!/bin/bash

# Fix iOS Scheme Names
echo "🔧 Taisymas iOS scheme pavadinimų..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

cd ios

echo "1️⃣ Tikriname schemes..."

# Parodyti esamus schemes
echo "Esami schemes:"
xcodebuild -list -project barinoBaruturas.xcodeproj

echo ""
echo "2️⃣ Pakeičiame TempProject į barinoBaruturas..."

# Pakeisti visus TempProject į barinoBaruturas visuose failuose
find . -type f -name "*.xcscheme" -exec sed -i '' 's/TempProject/barinoBaruturas/g' {} \;
find . -type f -name "*.pbxproj" -exec sed -i '' 's/TempProject/barinoBaruturas/g' {} \;
find . -type f -name "*.plist" -exec sed -i '' 's/TempProject/barinoBaruturas/g' {} \;

# Pervardinti scheme failus
if [ -d "barinoBaruturas.xcodeproj/xcshareddata/xcschemes" ]; then
    cd barinoBaruturas.xcodeproj/xcshareddata/xcschemes
    
    if [ -f "TempProject.xcscheme" ]; then
        mv TempProject.xcscheme barinoBaruturas.xcscheme
        echo "✅ Scheme failas pervardytas"
    fi
    
    cd ../../../
fi

# Pervardinti target direktorijas jei reikia
if [ -d "TempProject" ]; then
    mv TempProject barinoBaruturas
    echo "✅ Target direktorija pervardyta"
fi

echo "3️⃣ Išvalymas backup Podfile..."

# Pašalinti backup ios direktorijas kad nebūtų kelių Podfile
rm -rf ../ios_backup_*

echo "4️⃣ Tikriname schemes po pakeitimų..."

# Patikrinti schemes
echo "Schemes po pakeitimų:"
xcodebuild -list -project barinoBaruturas.xcodeproj

cd ..

echo "5️⃣ Bandome build su teisingais schemes..."

# Bandyti build su explicit scheme
npx react-native run-ios --scheme barinoBaruturas --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SĖKMĖ! Build veikia su teisingais schemes!"
else
    echo ""
    echo "❌ Vis dar klaidos. Pabandykite Xcode:"
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. Product → Scheme → Manage Schemes"
    echo "3. Ištrinkite TempProject scheme"
    echo "4. Palikite tik barinoBaruturas scheme"
    echo "5. Product → Build"
fi

echo ""
echo "✅ Fix scheme script baigtas!"
