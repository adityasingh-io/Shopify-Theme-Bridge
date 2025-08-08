# 🌟 Shopify Theme Bridge

<div align="center">

![Version](https://img.shields.io/badge/version-2.0-brightgreen)
![Chrome Web Store](https://img.shields.io/badge/Chrome-Web%20Store-blue)
![License](https://img.shields.io/badge/license-MIT-green)

**One-click Shopify theme preview link generator for developers, agencies, and store owners**

[Install Extension](#installation) • [Features](#features) • [Usage](#usage) • [Development](#development)

</div>

---

## 🚀 What is Shopify Theme Bridge?

Transform your Shopify theme development workflow with **one-click preview link generation**. No more manual URL construction, no more hunting for theme IDs, no more copy-paste errors.

**Before Shopify Theme Bridge:**
```
1. Find theme ID in admin → 2. Copy current URL → 3. Add ?preview_theme_id= → 4. Hope it works → 5. Fix typos
⏱️ 30+ seconds per link
```

**After Shopify Theme Bridge:**
```
1. Click extension → 2. Click "Copy Preview Link" → Done! ✨
⏱️ 2 seconds per link
```

---

## ✨ Features

### 🎯 **Smart Detection**
- **Theme Recognition**: Displays actual theme names (Dawn, Debut, etc.) with live/draft status
- **Page Intelligence**: Automatically identifies products, collections, blog posts with specific titles
- **Store Compatibility**: Works on any Shopify store (.myshopify.com or custom domains)

### 🔗 **One-Click Generation**
- **Instant Preview URLs**: Generates `?preview_theme_id=` links with one click
- **Context-Aware Options**: Different buttons based on homepage vs other pages
- **Parameter Preservation**: Keeps existing URL parameters and filters intact

### 🛡️ **Universal Support**
- **Non-Shopify Detection**: Shows friendly error on non-Shopify sites
- **Fallback Methods**: Multiple detection techniques ensure reliability
- **Modern Clipboard**: Uses latest browser APIs for seamless copying

### 🎨 **Beautiful Interface**
- **Clean Design**: Modern card-based layout with Shopify brand colors
- **Visual Status**: ✅ Live themes, 🔒 Draft themes, page type icons
- **Smooth Animations**: Hover effects and micro-interactions

---

## 🎯 Perfect For

| **Theme Developers** | **Agencies** | **Store Owners** |
|:---:|:---:|:---:|
| Test themes across pages instantly | Share preview links with clients | Compare themes safely |
| Eliminate URL construction errors | Streamline approval workflows | Test without affecting live site |
| Speed up development cycles | Professional client presentations | Make informed theme decisions |

---

## 📖 Usage

### 1. **Installation**
- Install from Chrome Web Store
- No setup required - works immediately

### 2. **Basic Workflow**
```bash
1. Navigate to any Shopify store page
2. Click the Shopify Theme Bridge extension icon
3. See theme info: "Dawn ✅ (Live)" + page details
4. Click "Copy Preview Link" 
5. Share the perfect preview URL
```

### 3. **Smart Options**
- **Homepage**: Single "Copy Preview Link" button
- **Other Pages**: Choose between "Copy Home Preview" or "Copy Current Preview"

---

## 🛠️ Development

### **Tech Stack**
- **Manifest V3** - Modern Chrome extension architecture
- **Vanilla JavaScript** - No frameworks, lightweight and fast
- **CSS Grid/Flexbox** - Responsive, modern layouts
- **Chrome APIs** - Clipboard, scripting, active tab access

### **Key Features**
```javascript
// Theme detection using Shopify global object
const theme = window.Shopify.theme;
const themeName = theme.name;  // "Dawn"
const isLive = theme.role === 'main';  // true/false

// Smart URL building
const previewUrl = `${currentUrl}?preview_theme_id=${themeId}`;
```

### **Project Structure**
```
shopify-theme-bridge/
├── manifest.json          # Extension configuration
├── popup.html            # Main interface
├── popup.js              # Core logic
├── popup.css             # Modern styling
└── icons/               # Extension icons
    ├── logo-16.png
    ├── logo-48.png
    └── logo-128.png
```

### **Local Development**
1. Clone the repository
2. Open Chrome → Extensions → Developer mode
3. Click "Load unpacked" → Select project folder
4. Test on any Shopify store

---

## 🔒 Privacy & Security

- **Minimal Permissions**: Only accesses current tab when clicked
- **No Data Collection**: All processing happens locally
- **No External Requests**: Completely self-contained
- **Open Source**: Full transparency in functionality

---

## 🎨 Design Philosophy

**Modern & Professional**
- Shopify brand green (#1d9a6c) with tasteful gradients
- Clean typography and consistent spacing
- Subtle animations and hover effects

**User-Centered**
- Instant visual feedback with success/error states
- Context-aware interface adapts to current page
- One-click actions with clear button labels

**Developer-Friendly**
- Rich debugging information in console
- Robust error handling and fallbacks
- Extensible architecture for future features

---

## 🚀 Roadmap

- [ ] Theme comparison mode
- [ ] Bulk link generation
- [ ] Team collaboration features
- [ ] Mobile responsive testing links
- [ ] Integration with development workflows

---

## 🤝 Contributing

We welcome contributions! Whether it's:
- 🐛 Bug reports
- 💡 Feature suggestions  
- 🔧 Code improvements
- 📖 Documentation updates

<div align="center">

**Made with ❤️ for the Shopify developer community**

⭐ Star this repo if Shopify Theme Bridge saves you time!

</div>