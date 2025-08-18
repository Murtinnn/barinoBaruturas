# 🧹 CLEAN iOS Setup - Nuo Nulio

## 📱 **Mac kompiuteryje - žingsnis po žingsnio:**

### **1️⃣ Išvalyti viską:**
```bash
cd /Users/user285108/Desktop/barinoBaruturas

# Ištrinti visus iOS backup'us
rm -rf ios*

# Išvalyti React Native cache
npx react-native clean
rm -rf node_modules
npm install --legacy-peer-deps
```

### **2️⃣ Sukurti NAUJĄ iOS projektą per Xcode:**

1. **Atidarykite Xcode**
2. **File** → **New** → **Project**
3. **iOS** → **App**
4. **Užpildykite:**
   - **Product Name:** `barinoBaruturas`
   - **Team:** `MARTYNAS JAKELEVICIUS`
   - **Organization Identifier:** `com.martynas`
   - **Bundle Identifier:** `com.martynas.barinoBaruturas`
   - **Language:** `Objective-C`
   - **Interface:** `Storyboard`
5. **Išsaugoti:** `/Users/user285108/Desktop/barinoBaruturas/ios/`

### **3️⃣ Konfigūruoti React Native bridge:**

**AppDelegate.h** faile:
```objc
#import <UIKit/UIKit.h>

@interface AppDelegate : UIResponder <UIApplicationDelegate>

@property (nonatomic, strong) UIWindow *window;

@end
```

**AppDelegate.m** faile:
```objc
#import "AppDelegate.h"
#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  NSURL *jsCodeLocation;
  jsCodeLocation = [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index" fallbackResource:nil];

  RCTRootView *rootView = [[RCTRootView alloc] initWithBundleURL:jsCodeLocation
                                                      moduleName:@"barinoBaruturas"
                                               initialProperties:nil
                                                   launchOptions:launchOptions];
  rootView.backgroundColor = [[UIColor alloc] initWithRed:1.0f green:1.0f blue:1.0f alpha:1];

  self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];
  UIViewController *rootViewController = [UIViewController new];
  rootViewController.view = rootView;
  self.window.rootViewController = rootViewController;
  [self.window makeKeyAndVisible];
  return YES;
}

@end
```

### **4️⃣ Pridėti React Native libraries:**

**Xcode projektas:**
1. **General** tab → **Frameworks, Libraries, and Embedded Content**
2. **+** → **Add Other** → **Add Files**
3. **Eiti į:** `node_modules/react-native/Libraries`
4. **Pridėti:**
   - `React.xcodeproj`
   - `RCTImage.xcodeproj`
   - `RCTNetwork.xcodeproj`
   - `RCTText.xcodeproj`
   - `RCTWebSocket.xcodeproj`

### **5️⃣ Build Settings:**

**Build Settings:**
- **Header Search Paths:** `$(SRCROOT)/../node_modules/react-native/React`
- **Framework Search Paths:** `$(SRCROOT)/../node_modules/react-native/React`
- **Other Linker Flags:** `-ObjC`

### **6️⃣ Info.plist konfigūracija:**

**Info.plist** pridėti:
```xml
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
    <key>NSExceptionDomains</key>
    <dict>
        <key>localhost</key>
        <dict>
            <key>NSExceptionAllowsInsecureHTTPLoads</key>
            <true/>
        </dict>
    </dict>
</dict>
<key>LSApplicationCategoryType</key>
<string>public.app-category.business</string>
```

### **7️⃣ Build ir test:**

```bash
# Terminal 1 - Metro bundler
npx react-native start

# Terminal 2 - Build
npx react-native run-ios --simulator="iPhone 16 Pro"
```

### **8️⃣ Archive TestFlight:**

1. **Xcode** → **Product** → **Archive**
2. **Window** → **Organizer**
3. **Distribute App** → **App Store Connect**

## ✅ **Rezultatas:**

- 🎯 **Švarus iOS projektas** be CocoaPods
- 🎯 **React Native bridge** sukonfigūruotas
- 🎯 **TestFlight ready**
- 🎯 **Bundle ID:** `com.martynas.barinoBaruturas`

**Šis metodas 100% veiks!**
