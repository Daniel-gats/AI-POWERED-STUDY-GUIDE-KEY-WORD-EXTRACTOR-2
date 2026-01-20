# 🎓 AI Study Guide - Chrome Extension

Extract key concepts and keywords from any study material using AI, right from your browser!

## Features

- **📋 Get Selected Text** - Highlight any text on a webpage and extract keywords
- **📄 Get Page Content** - Analyze entire webpage content with one click
- **✨ AI-Powered** - Uses OpenAI GPT-3.5 for intelligent keyword extraction
- **🎴 Study Cards** - Flip cards for memorization
- **💾 Export** - Copy or download your study guide

## Installation

### Step 1: Download Icons
1. Open `icons/generate-icons.html` in your browser
2. Click "Download All Icons" 
3. Save the PNG files to the `icons/` folder

### Step 2: Load Extension in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the `ai-study-guide-extension` folder
5. The extension icon will appear in your toolbar!

### Step 3: Add Your API Key
1. Click the extension icon
2. Click the ⚙️ settings button
3. Enter your OpenAI API key
4. Click "Save Settings"

## Usage

1. **Paste Text**: Type or paste study material directly
2. **Get Selected**: Select text on any webpage, then click "Get Selected Text"
3. **Get Page**: Click "Get Page Content" to analyze the current page
4. Click **Extract Keywords** to generate your study guide

## Files Structure

```
ai-study-guide-extension/
├── manifest.json       # Extension configuration
├── popup.html          # Popup interface
├── popup.css           # Popup styles
├── popup.js            # Popup functionality
├── background.js       # Background service worker
├── content.js          # Content script for page interaction
├── content.css         # Content script styles
├── fullapp.html        # Full-page app version
├── icons/
│   ├── generate-icons.html  # Icon generator tool
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Get an OpenAI API Key

1. Visit [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to API Keys section
4. Create a new secret key
5. Copy and paste into the extension settings

## Built By

**Daniel Mugo Gatonye**
- Email: dmugo577@gmail.com
- GitHub: [github.com/Daniel-gats](https://github.com/Daniel-gats)

## License

MIT License - Feel free to use and modify!
