// ===================================
// AI Study Guide Extension - Popup Script
// ===================================

// Global State
let extractedKeywords = [];
let allCards = [];
let currentCardIndex = 0;

// DOM Elements
const elements = {
    // Settings
    settingsBtn: document.getElementById('settings-btn'),
    settingsPanel: document.getElementById('settings-panel'),
    apiKeyInput: document.getElementById('api-key'),
    toggleKey: document.getElementById('toggle-key'),
    saveSettings: document.getElementById('save-settings'),
    backBtn: document.getElementById('back-btn'),
    
    // Input View
    inputView: document.getElementById('input-view'),
    getSelectionBtn: document.getElementById('get-selection-btn'),
    getPageBtn: document.getElementById('get-page-btn'),
    textInput: document.getElementById('text-input'),
    charCount: document.getElementById('char-count'),
    extractBtn: document.getElementById('extract-btn'),
    noKeyWarning: document.getElementById('no-key-warning'),
    
    // Loading View
    loadingView: document.getElementById('loading-view'),
    
    // Results View
    resultsView: document.getElementById('results-view'),
    keywordCount: document.getElementById('keyword-count'),
    categoryCount: document.getElementById('category-count'),
    listToggle: document.getElementById('list-toggle'),
    cardsToggle: document.getElementById('cards-toggle'),
    keywordsList: document.getElementById('keywords-list'),
    cardsView: document.getElementById('cards-view'),
    
    // Study Cards
    studyCard: document.getElementById('study-card'),
    cardTerm: document.getElementById('card-term'),
    cardDefinition: document.getElementById('card-definition'),
    currentCard: document.getElementById('current-card'),
    totalCards: document.getElementById('total-cards'),
    prevCard: document.getElementById('prev-card'),
    nextCard: document.getElementById('next-card'),
    
    // Export
    copyBtn: document.getElementById('copy-btn'),
    downloadBtn: document.getElementById('download-btn'),
    openAppBtn: document.getElementById('open-app-btn'),
    newBtn: document.getElementById('new-btn'),
    
    // Error View
    errorView: document.getElementById('error-view'),
    errorMessage: document.getElementById('error-message'),
    retryBtn: document.getElementById('retry-btn')
};

// ===================================
// Initialize
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    loadApiKey();
    initSettings();
    initInputView();
    initResultsView();
    initStudyCards();
    initExport();
});

// ===================================
// Settings
// ===================================
function initSettings() {
    // Toggle settings panel
    elements.settingsBtn.addEventListener('click', () => {
        elements.settingsPanel.classList.add('active');
        elements.inputView.style.display = 'none';
        elements.resultsView.style.display = 'none';
    });
    
    // Back button
    elements.backBtn.addEventListener('click', () => {
        elements.settingsPanel.classList.remove('active');
        if (extractedKeywords.length > 0) {
            elements.resultsView.style.display = 'block';
        } else {
            elements.inputView.style.display = 'block';
        }
    });
    
    // Toggle API key visibility
    elements.toggleKey.addEventListener('click', () => {
        const type = elements.apiKeyInput.type === 'password' ? 'text' : 'password';
        elements.apiKeyInput.type = type;
        elements.toggleKey.textContent = type === 'password' ? '👁' : '🔒';
    });
    
    // Save settings
    elements.saveSettings.addEventListener('click', () => {
        const apiKey = elements.apiKeyInput.value.trim();
        if (apiKey) {
            chrome.storage.local.set({ openai_api_key: apiKey }, () => {
                elements.noKeyWarning.style.display = 'none';
                elements.settingsPanel.classList.remove('active');
                elements.inputView.style.display = 'block';
            });
        }
    });
}

function loadApiKey() {
    chrome.storage.local.get(['openai_api_key'], (result) => {
        if (result.openai_api_key) {
            elements.apiKeyInput.value = result.openai_api_key;
            elements.noKeyWarning.style.display = 'none';
        } else {
            elements.noKeyWarning.style.display = 'flex';
        }
    });
}

// ===================================
// Input View
// ===================================
function initInputView() {
    // Character count
    elements.textInput.addEventListener('input', () => {
        elements.charCount.textContent = elements.textInput.value.length;
    });
    
    // Get selected text from page
    elements.getSelectionBtn.addEventListener('click', async () => {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            const result = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                function: () => window.getSelection().toString()
            });
            
            if (result[0].result) {
                elements.textInput.value = result[0].result;
                elements.charCount.textContent = result[0].result.length;
            } else {
                showError('No text selected. Please select some text on the page first.');
            }
        } catch (error) {
            showError('Cannot access this page. Try on a regular webpage.');
        }
    });
    
    // Get page content
    elements.getPageBtn.addEventListener('click', async () => {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            const result = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                function: () => {
                    // Get main content, avoiding scripts and styles
                    const body = document.body.cloneNode(true);
                    const scripts = body.querySelectorAll('script, style, nav, footer, header, aside');
                    scripts.forEach(el => el.remove());
                    return body.innerText.substring(0, 10000);
                }
            });
            
            if (result[0].result) {
                elements.textInput.value = result[0].result;
                elements.charCount.textContent = result[0].result.length;
            }
        } catch (error) {
            showError('Cannot access this page. Try on a regular webpage.');
        }
    });
    
    // Extract button
    elements.extractBtn.addEventListener('click', extractKeywords);
    
    // Retry button
    elements.retryBtn.addEventListener('click', () => {
        showInputView();
    });
}

// ===================================
// Extract Keywords
// ===================================
async function extractKeywords() {
    const text = elements.textInput.value.trim();
    
    if (!text) {
        showError('Please enter some text first.');
        return;
    }
    
    // Get API key
    const result = await chrome.storage.local.get(['openai_api_key']);
    const apiKey = result.openai_api_key;
    
    if (!apiKey) {
        elements.noKeyWarning.style.display = 'flex';
        return;
    }
    
    // Show loading
    showLoadingView();
    
    try {
        const keywords = await callOpenAI(text, apiKey);
        extractedKeywords = keywords;
        displayResults(keywords);
    } catch (error) {
        showError(error.message || 'Failed to extract keywords. Please try again.');
    }
}

async function callOpenAI(text, apiKey) {
    const prompt = `Analyze the following study material and extract the most important keywords and concepts. For each keyword, provide a clear, concise definition.

Group the keywords into relevant categories.

Return the response in this exact JSON format:
{
    "categories": [
        {
            "name": "Category Name",
            "icon": "emoji",
            "keywords": [
                {
                    "term": "Keyword",
                    "definition": "Clear definition..."
                }
            ]
        }
    ]
}

Study Material:
${text.substring(0, 8000)}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert educator. Extract key concepts and provide clear definitions. Always respond with valid JSON only.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 1500
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'API request failed');
    }
    
    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parse JSON
    try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        throw new Error('Invalid response format');
    } catch (e) {
        throw new Error('Failed to parse AI response');
    }
}

// ===================================
// Display Results
// ===================================
function displayResults(data) {
    const categories = data.categories || [];
    let totalKeywords = 0;
    
    // Build keywords list HTML
    let html = '';
    categories.forEach(category => {
        totalKeywords += category.keywords.length;
        html += `
            <div class="keyword-category">
                <div class="category-header">
                    <span class="category-icon">${category.icon || '📚'}</span>
                    <span class="category-name">${category.name}</span>
                    <span class="category-badge">${category.keywords.length}</span>
                </div>
                ${category.keywords.map(kw => `
                    <div class="keyword-item">
                        <div class="keyword-term">${kw.term}</div>
                        <div class="keyword-definition">${kw.definition}</div>
                    </div>
                `).join('')}
            </div>
        `;
    });
    
    elements.keywordsList.innerHTML = html;
    elements.keywordCount.textContent = totalKeywords;
    elements.categoryCount.textContent = categories.length;
    
    // Setup study cards
    setupStudyCards(categories);
    
    // Show results
    showResultsView();
}

// ===================================
// Results View Toggle
// ===================================
function initResultsView() {
    elements.listToggle.addEventListener('click', () => {
        elements.listToggle.classList.add('active');
        elements.cardsToggle.classList.remove('active');
        elements.keywordsList.style.display = 'block';
        elements.cardsView.style.display = 'none';
    });
    
    elements.cardsToggle.addEventListener('click', () => {
        elements.cardsToggle.classList.add('active');
        elements.listToggle.classList.remove('active');
        elements.keywordsList.style.display = 'none';
        elements.cardsView.style.display = 'block';
    });
    
    elements.newBtn.addEventListener('click', () => {
        elements.textInput.value = '';
        elements.charCount.textContent = '0';
        extractedKeywords = [];
        showInputView();
    });
}

// ===================================
// Study Cards
// ===================================
function setupStudyCards(categories) {
    allCards = [];
    categories.forEach(cat => {
        cat.keywords.forEach(kw => {
            allCards.push({
                term: kw.term,
                definition: kw.definition
            });
        });
    });
    
    currentCardIndex = 0;
    elements.totalCards.textContent = allCards.length;
    updateCard();
}

function initStudyCards() {
    // Flip card
    elements.studyCard.addEventListener('click', () => {
        elements.studyCard.classList.toggle('flipped');
    });
    
    // Navigation
    elements.prevCard.addEventListener('click', () => {
        if (currentCardIndex > 0) {
            currentCardIndex--;
            elements.studyCard.classList.remove('flipped');
            updateCard();
        }
    });
    
    elements.nextCard.addEventListener('click', () => {
        if (currentCardIndex < allCards.length - 1) {
            currentCardIndex++;
            elements.studyCard.classList.remove('flipped');
            updateCard();
        }
    });
}

function updateCard() {
    if (allCards.length === 0) return;
    
    const card = allCards[currentCardIndex];
    elements.cardTerm.textContent = card.term;
    elements.cardDefinition.textContent = card.definition;
    elements.currentCard.textContent = currentCardIndex + 1;
    
    elements.prevCard.disabled = currentCardIndex === 0;
    elements.nextCard.disabled = currentCardIndex === allCards.length - 1;
}

// ===================================
// Export Functions
// ===================================
function initExport() {
    // Copy to clipboard
    elements.copyBtn.addEventListener('click', () => {
        const text = generateTextExport();
        navigator.clipboard.writeText(text).then(() => {
            elements.copyBtn.textContent = '✓ Copied!';
            setTimeout(() => {
                elements.copyBtn.textContent = '📋 Copy';
            }, 2000);
        });
    });
    
    // Download as TXT
    elements.downloadBtn.addEventListener('click', () => {
        const text = generateTextExport();
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        chrome.downloads.download({
            url: url,
            filename: 'study-guide.txt',
            saveAs: true
        });
    });
    
    // Open full app
    elements.openAppBtn.addEventListener('click', () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('fullapp.html') });
    });
}

function generateTextExport() {
    let text = '═══════════════════════════════════════\n';
    text += '       AI STUDY GUIDE - KEYWORDS\n';
    text += '═══════════════════════════════════════\n\n';
    
    if (extractedKeywords.categories) {
        extractedKeywords.categories.forEach(category => {
            text += `\n▶ ${category.name.toUpperCase()}\n`;
            text += '─'.repeat(40) + '\n\n';
            
            category.keywords.forEach((kw, index) => {
                text += `${index + 1}. ${kw.term}\n`;
                text += `   ${kw.definition}\n\n`;
            });
        });
    }
    
    text += '\n═══════════════════════════════════════\n';
    text += 'Generated by AI Study Guide Extension\n';
    text += 'Built by Daniel Mugo Gatonye\n';
    
    return text;
}

// ===================================
// View Management
// ===================================
function showInputView() {
    elements.inputView.style.display = 'block';
    elements.loadingView.style.display = 'none';
    elements.resultsView.style.display = 'none';
    elements.errorView.style.display = 'none';
    elements.settingsPanel.classList.remove('active');
}

function showLoadingView() {
    elements.inputView.style.display = 'none';
    elements.loadingView.style.display = 'flex';
    elements.resultsView.style.display = 'none';
    elements.errorView.style.display = 'none';
}

function showResultsView() {
    elements.inputView.style.display = 'none';
    elements.loadingView.style.display = 'none';
    elements.resultsView.style.display = 'block';
    elements.errorView.style.display = 'none';
}

function showError(message) {
    elements.inputView.style.display = 'none';
    elements.loadingView.style.display = 'none';
    elements.resultsView.style.display = 'none';
    elements.errorView.style.display = 'block';
    elements.errorMessage.textContent = message;
}