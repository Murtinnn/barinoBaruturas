#!/bin/bash

# Prepare project for Mac transfer
echo "🔄 Paruošiamas projektas Mac perkėlimui..."

# Build project
echo "📦 Building project..."
npm run build

# Create archive for transfer
echo "📁 Kuriamas archyvas..."
cd ..
tar -czf barinoBaruturas-for-mac.tar.gz \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='public/bundle.js' \
    --exclude='build' \
    barinoBaruturas/

echo "✅ Projektas paruoštas!"
echo "📋 Failas sukurtas: barinoBaruturas-for-mac.tar.gz"
echo ""
echo "🚀 Mac kompiuteryje:"
echo "1. Atsisiųskite failą: barinoBaruturas-for-mac.tar.gz"
echo "2. Išarchyvuokite: tar -xzf barinoBaruturas-for-mac.tar.gz"
echo "3. Įdiekite dependencies: cd barinoBaruturas && npm install"
echo "4. Atidarykite Xcode: open ios/barinoBaruturas.xcworkspace"
echo ""
echo "💡 Arba naudokite Git:"
echo "git clone [your-repo-url]"
echo "cd barinoBaruturas"
echo "npm install"
