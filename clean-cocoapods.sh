#!/bin/bash

# CLEAN CocoaPods References
echo "🧹 VISIŠKAI šaliname CocoaPods references..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

cd ios

echo "1️⃣ Backup ir clean..."

# Backup
cp barinoBaruturas.xcodeproj/project.pbxproj barinoBaruturas.xcodeproj/project.pbxproj.backup2

echo "2️⃣ Šaliname CocoaPods build phases..."

# Pašalinti CocoaPods build phases iš Xcode projekto
python3 << 'EOF'
import re

# Skaityti project.pbxproj
with open('barinoBaruturas.xcodeproj/project.pbxproj', 'r') as f:
    content = f.read()

# Pašalinti CocoaPods build phases
patterns = [
    r'[A-F0-9]{24} /\* \[CP\].*?\*/ = \{.*?\};',
    r'[A-F0-9]{24} /\* \[CP\].*?\*/,',
    r'shellScript = ".*?\\n";.*?(?=\t\t\t\};)',
    r'name = "\[CP\].*?";',
    r'runOnlyForDeploymentPostprocessing = 0;\s*shellScript.*?(?=\t\t\};)'
]

for pattern in patterns:
    content = re.sub(pattern, '', content, flags=re.DOTALL)

# Pašalinti CocoaPods failus
pods_patterns = [
    r'[A-F0-9]{24} /\* Pods.*?\*/.*?;',
    r'[A-F0-9]{24} /\* libPods.*?\*/.*?;',
    r'path = "Pods.*?";',
    r'baseConfigurationReference = [A-F0-9]{24} /\* Pods.*?\*/;'
]

for pattern in pods_patterns:
    content = re.sub(pattern, '', content, flags=re.DOTALL)

# Išsaugoti
with open('barinoBaruturas.xcodeproj/project.pbxproj', 'w') as f:
    f.write(content)

print("✅ CocoaPods references pašalinti")
EOF

echo "3️⃣ Šaliname Pods direktorijas..."

# Pašalinti Pods
rm -rf Pods/
rm -f Podfile.lock
rm -rf build/
rm -rf DerivedData/

echo "4️⃣ Nustatome signing..."

# Gauti team ID
TEAM_ID=$(security find-identity -v -p codesigning | grep "iPhone Developer\|Apple Development\|iPhone Distribution\|Apple Distribution" | head -1 | grep -o '([A-Z0-9]\{10\})' | tr -d '()')

if [ ! -z "$TEAM_ID" ]; then
    echo "✅ Team: $TEAM_ID"
    sed -i '' "s/DEVELOPMENT_TEAM = \"\";/DEVELOPMENT_TEAM = \"$TEAM_ID\";/g" barinoBaruturas.xcodeproj/project.pbxproj
fi

# Automatinis signing
sed -i '' 's/CODE_SIGN_STYLE = Manual;/CODE_SIGN_STYLE = Automatic;/g' barinoBaruturas.xcodeproj/project.pbxproj

cd ..

echo "5️⃣ Bandome build BE CocoaPods..."

# Build be CocoaPods
npx react-native run-ios --simulator="iPhone 15"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 SĖKMĖ! App veikia BE CocoaPods!"
else
    echo ""
    echo "❌ Vis dar klaidos. MANUAL sprendimas:"
    echo ""
    echo "1. open ios/barinoBaruturas.xcodeproj"
    echo "2. Build Settings → Search 'pods'"
    echo "3. Ištrinkite visus Pods references"
    echo "4. Build Phases → Ištrinkite [CP] scripts"
    echo "5. General → Signing → Automatic"
    echo "6. Product → Clean → Build"
fi

echo ""
echo "✅ Clean CocoaPods script baigtas!"
