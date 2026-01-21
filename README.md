# 🎓 AI-Powered Study Guide Keyword Extractor

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/AI-OpenAI%20GPT-orange.svg" alt="AI">
</p>

<p align="center">
  <strong>Extract key concepts from any study material using AI</strong><br>
  Web App + Chrome Extension
</p>

---

## 📖 Overview

AI Study Guide is a powerful tool that helps students extract key concepts, keywords, and definitions from their study materials using OpenAI's GPT technology. Available as both a **web application** and a **Chrome extension**.

## ✨ Features

### Web Application
- 📝 **Text Input** - Paste study material directly
- 📁 **File Upload** - Support for PDF, DOCX, and TXT files
- 🤖 **AI-Powered** - Uses GPT-3.5-turbo for intelligent extraction
- 📋 **List View** - Keywords organized by categories
- 🎴 **Study Cards** - Interactive flip cards for memorization
- 📋 **Copy to Clipboard** - One-click copy
- 📄 **Export TXT** - Download as text file
- 📕 **Export PDF** - Professional PDF study guide

### Chrome Extension
- 📋 **Get Selected Text** - Extract from highlighted text on any webpage
- 📄 **Get Page Content** - Analyze entire webpage
- ⚡ **Quick Access** - Always available in browser toolbar
- 🎴 **Mini Study Cards** - Study directly in the popup
- 💾 **Export Options** - Copy or download results

## 🚀 Quick Start

### Web Application

1. Navigate to the `web-app` folder
2. Open `index.html` in your browser
3. Enter your OpenAI API key
4. Paste text or upload a document
5. Click "Extract Keywords with AI"

### Chrome Extension

1. Navigate to `chrome-extension/icons/` and open `generate-icons.html`
2. Download all icon files
3. Go to `chrome://extensions/` in Chrome
4. Enable "Developer mode"
5. Click "Load unpacked" and select the `chrome-extension` folder
6. Click the extension icon and add your API key

## 📁 Project Structure

```
AI-STUDY-GUIDE-PROJECT/
├── README.md
├── LICENSE
├── web-app/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── generate-docs.html
└── chrome-extension/
    ├── manifest.json
    ├── popup.html
    ├── popup.css
    ├── popup.js
    ├── background.js
    ├── content.js
    ├── content.css
    ├── fullapp.html
    ├── installation-guide.html
    ├── README.md
    └── icons/
        ├── generate-icons.html
        ├── icon16.png
        ├── icon32.png
        ├── icon48.png
        └── icon128.png
```

## 🔑 Getting an OpenAI API Key

1. Visit [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy the key and use it in the application

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **AI**: OpenAI GPT-3.5-turbo API
- **PDF Processing**: PDF.js
- **Word Processing**: Mammoth.js
- **PDF Export**: jsPDF
- **Chrome Extension**: Manifest V3

## 📸 Screenshots & Demo

### 🌐 Web Application

<table>
<tr>
<td width="50%">

**Input Section**
- Paste text or upload files (PDF, DOCX, TXT)
- Enter OpenAI API key
- Click to extract keywords

</td>
<td width="50%">

**Results Section**
- Keywords organized by category
- Interactive study flashcards
- Export as PDF, TXT, or copy

</td>
</tr>
</table>

### 🧩 Chrome Extension

<table>
<tr>
<td width="33%">

**Quick Actions**
- Get selected text from any page
- Analyze entire webpage
- Paste text directly

</td>
<td width="33%">

**Results View**
- Categorized keywords
- Flip study cards
- Mini progress tracker

</td>
<td width="33%">

**Export Options**
- Copy to clipboard
- Download as TXT
- Open full app

</td>
</tr>
</table>

### 🎬 How It Works

```
1. 📝 Add study material (paste or upload)
2. 🔑 Enter OpenAI API key
3. ✨ Click "Extract Keywords"
4. 📚 Review keywords & definitions
5. 🎴 Study with flashcards
6. 💾 Export your study guide
```

### 🔗 Live Demo

👉 **[Try the Web App](https://daniel-gats.github.io/AI-POWERED-STUDY-GUIDE-KEY-WORD-EXTRACTOR-2/web-app/)**

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Daniel Mugo Gatonye**

- Email: dmugo577@gmail.com
- GitHub: [@Daniel-gats](https://github.com/Daniel-gats)
- Portfolio: [View Portfolio](../portfolio/index.html)

## 🙏 Acknowledgments

- OpenAI for the powerful GPT API
- PDF.js by Mozilla
- Mammoth.js for Word document processing
- jsPDF for PDF generation

---

<p align="center">
  Made with ❤️ by Daniel Mugo Gatonye
</p>
