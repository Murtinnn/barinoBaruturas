#!/bin/bash

# Fix TestFlight Upload Errors
echo "🔧 Taisymas TestFlight upload klaidų..."

# Patikrinti ar tai Mac sistema
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Šis script'as veiks tik Mac kompiuteryje!"
    exit 1
fi

cd ios

echo "1️⃣ Taisymas Info.plist - pridedame LSApplicationCategoryType..."

# Rasti Info.plist failą
INFO_PLIST=""
if [ -f "barinoBaruturas/Info.plist" ]; then
    INFO_PLIST="barinoBaruturas/Info.plist"
elif [ -f "barinoBaruturas/Supporting Files/Info.plist" ]; then
    INFO_PLIST="barinoBaruturas/Supporting Files/Info.plist"
else
    echo "⚠️  Info.plist nerastas, ieškome..."
    INFO_PLIST=$(find . -name "Info.plist" -not -path "*/build/*" | head -1)
fi

if [ ! -z "$INFO_PLIST" ]; then
    echo "✅ Rastas Info.plist: $INFO_PLIST"
    
    # Pridėti LSApplicationCategoryType
    /usr/libexec/PlistBuddy -c "Add :LSApplicationCategoryType string public.app-category.business" "$INFO_PLIST" 2>/dev/null || \
    /usr/libexec/PlistBuddy -c "Set :LSApplicationCategoryType public.app-category.business" "$INFO_PLIST"
    
    echo "✅ LSApplicationCategoryType pridėtas"
else
    echo "❌ Info.plist nerastas"
fi

echo "2️⃣ Kuriame app ikoną..."

# Sukurti app ikoną jei nėra
ICON_DIR="barinoBaruturas/Images.xcassets/AppIcon.appiconset"
if [ ! -d "$ICON_DIR" ]; then
    mkdir -p "$ICON_DIR"
fi

# Sukurti Contents.json ikonai
cat > "$ICON_DIR/Contents.json" << 'EOF'
{
  "images" : [
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "20x20"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "20x20"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "29x29"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "29x29"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "40x40"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "40x40"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "60x60"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "60x60"
    },
    {
      "idiom" : "ios-marketing",
      "scale" : "1x",
      "size" : "1024x1024"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
EOF

# Sukurti placeholder ikoną jei nėra
if [ ! -f "$ICON_DIR/icon-1024.png" ]; then
    echo "📱 Kuriama placeholder ikona..."
    
    # Sukurti simple ikoną per sips (built-in macOS tool)
    # Sukurti 1024x1024 placeholder
    python3 -c "
from PIL import Image, ImageDraw, ImageFont
import os

# Sukurti 1024x1024 ikoną
img = Image.new('RGB', (1024, 1024), color='#0b3d2c')
draw = ImageDraw.Draw(img)

# Pridėti tekstą
try:
    font = ImageFont.truetype('/System/Library/Fonts/Arial.ttf', 200)
except:
    font = ImageFont.load_default()

text = 'BB'
bbox = draw.textbbox((0, 0), text, font=font)
text_width = bbox[2] - bbox[0]
text_height = bbox[3] - bbox[1]
x = (1024 - text_width) // 2
y = (1024 - text_height) // 2

draw.text((x, y), text, fill='white', font=font)
img.save('$ICON_DIR/icon-1024.png')
print('✅ Ikona sukurta')
" 2>/dev/null || echo "⚠️  Python PIL nepavyko, naudokite custom ikoną"

fi

cd ..

echo "3️⃣ Rebuild ir archive..."

# Clean build
cd ios
xcodebuild clean -project barinoBaruturas.xcodeproj -scheme barinoBaruturas

# Archive iš naujo
xcodebuild -project barinoBaruturas.xcodeproj -scheme barinoBaruturas -configuration Release -destination generic/platform=iOS -archivePath "./build/barinoBaruturas.xcarchive" archive

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 Archive sukurtas sėkmingai!"
    echo ""
    echo "📱 Dabar bandykite upload iš naujo:"
    echo "1. Window → Organizer"
    echo "2. Pasirinkite naują archive"
    echo "3. Distribute App → App Store Connect"
else
    echo "❌ Archive nepavyko"
fi

echo ""
echo "✅ Fix upload errors script baigtas!"
