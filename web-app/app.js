// ===================================
// AI Study Guide - Keyword Extractor
// ===================================

// Set PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Global state
let extractedKeywords = [];
let currentCardIndex = 0;
let extractedText = '';

// DOM Elements
const elements = {
    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Text Input
    textInput: document.getElementById('text-input'),
    charCounter: document.getElementById('char-counter'),
    
    // File Upload
    uploadZone: document.getElementById('upload-zone'),
    fileInput: document.getElementById('file-input'),
    filePreview: document.getElementById('file-preview'),
    fileName: document.getElementById('file-name'),
    fileSize: document.getElementById('file-size'),
    previewText: document.getElementById('preview-text'),
    removeFile: document.getElementById('remove-file'),
    
    // API Key
    apiKey: document.getElementById('api-key'),
    toggleKey: document.getElementById('toggle-key'),
    
    // Extract
    extractBtn: document.getElementById('extract-btn'),
    loadingState: document.getElementById('loading-state'),
    
    // Results
    resultsSection: document.getElementById('results-section'),
    viewBtns: document.querySelectorAll('.view-btn'),
    listView: document.getElementById('list-view'),
    cardsView: document.getElementById('cards-view'),
    keywordsContainer: document.getElementById('keywords-container'),
    keywordCount: document.getElementById('keyword-count'),
    categoryCount: document.getElementById('category-count'),
    
    // Study Cards
    studyCard: document.getElementById('study-card'),
    cardKeyword: document.getElementById('card-keyword'),
    cardDefinition: document.getElementById('card-definition'),
    currentCard: document.getElementById('current-card'),
    totalCards: document.getElementById('total-cards'),
    prevCard: document.getElementById('prev-card'),
    nextCard: document.getElementById('next-card'),
    progressFill: document.getElementById('cards-progress-fill'),
    
    // Export
    copyBtn: document.getElementById('copy-btn'),
    exportTxtBtn: document.getElementById('export-txt-btn'),
    exportPdfBtn: document.getElementById('export-pdf-btn'),
    startOverBtn: document.getElementById('start-over-btn'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
};

// ===================================
// Initialize App
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initTextInput();
    initFileUpload();
    initApiKey();
    initExtractButton();
    initResultsView();
    initStudyCards();
    initExport();
    
    // Load saved API key
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
        elements.apiKey.value = savedKey;
    }
});

// ===================================
// Tab Navigation
// ===================================
function initTabs() {
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            
            // Update buttons
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update content
            elements.tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tab}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

// ===================================
// Text Input
// ===================================
function initTextInput() {
    elements.textInput.addEventListener('input', () => {
        const count = elements.textInput.value.length;
        elements.charCounter.textContent = count.toLocaleString();
        extractedText = elements.textInput.value;
    });
}

// ===================================
// File Upload
// ===================================
function initFileUpload() {
    // Click to upload
    elements.uploadZone.addEventListener('click', () => {
        elements.fileInput.click();
    });
    
    // Drag and drop
    elements.uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.add('dragover');
    });
    
    elements.uploadZone.addEventListener('dragleave', () => {
        elements.uploadZone.classList.remove('dragover');
    });
    
    elements.uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });
    
    // File input change
    elements.fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });
    
    // Remove file
    elements.removeFile.addEventListener('click', () => {
        resetFileUpload();
    });
}

async function handleFile(file) {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const extension = file.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(file.type) && !['pdf', 'docx', 'txt'].includes(extension)) {
        showToast('Please upload a PDF, DOCX, or TXT file', 'error');
        return;
    }
    
    // Show file info
    elements.fileName.textContent = file.name;
    elements.fileSize.textContent = formatFileSize(file.size);
    elements.uploadZone.style.display = 'none';
    elements.filePreview.style.display = 'block';
    elements.previewText.innerHTML = '<em>Extracting text...</em>';
    
    try {
        let text = '';
        
        if (extension === 'pdf' || file.type === 'application/pdf') {
            text = await extractTextFromPDF(file);
        } else if (extension === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            text = await extractTextFromDocx(file);
        } else {
            text = await extractTextFromTxt(file);
        }
        
        extractedText = text;
        elements.previewText.textContent = text.substring(0, 500) + (text.length > 500 ? '...' : '');
        showToast('Text extracted successfully!', 'success');
        
    } catch (error) {
        console.error('Error extracting text:', error);
        showToast('Error extracting text from file', 'error');
        resetFileUpload();
    }
}

async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        text += pageText + '\n\n';
    }
    
    return text.trim();
}

async function extractTextFromDocx(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
}

async function extractTextFromTxt(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

function resetFileUpload() {
    elements.fileInput.value = '';
    elements.uploadZone.style.display = 'block';
    elements.filePreview.style.display = 'none';
    extractedText = '';
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ===================================
// API Key
// ===================================
function initApiKey() {
    elements.toggleKey.addEventListener('click', () => {
        const type = elements.apiKey.type === 'password' ? 'text' : 'password';
        elements.apiKey.type = type;
        elements.toggleKey.textContent = type === 'password' ? '👁' : '🔒';
    });
    
    // Save API key on change
    elements.apiKey.addEventListener('change', () => {
        if (elements.apiKey.value) {
            localStorage.setItem('openai_api_key', elements.apiKey.value);
        }
    });
}

// ===================================
// Extract Keywords
// ===================================
function initExtractButton() {
    elements.extractBtn.addEventListener('click', extractKeywords);
}

async function extractKeywords() {
    // Validation
    if (!extractedText.trim()) {
        showToast('Please add some text or upload a file first', 'error');
        return;
    }
    
    if (!elements.apiKey.value.trim()) {
        showToast('Please enter your OpenAI API key', 'error');
        return;
    }
    
    // Show loading
    elements.extractBtn.style.display = 'none';
    elements.loadingState.style.display = 'block';
    
    try {
        const keywords = await callOpenAI(extractedText, elements.apiKey.value);
        extractedKeywords = keywords;
        displayResults(keywords);
        showToast('Keywords extracted successfully!', 'success');
        
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message || 'Error extracting keywords', 'error');
        elements.extractBtn.style.display = 'flex';
        elements.loadingState.style.display = 'none';
    }
}

async function callOpenAI(text, apiKey) {
    const prompt = `Analyze the following study material and extract the most important keywords and concepts. For each keyword, provide a clear, concise definition that would help a student understand and remember the concept.

Group the keywords into relevant categories (e.g., "Key Concepts", "Important Terms", "Processes", "People", etc.).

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
${text.substring(0, 12000)}`;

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
                    content: 'You are an expert educator and study guide creator. Extract key concepts and provide clear, memorable definitions. Always respond with valid JSON.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 2000
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'API request failed');
    }
    
    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parse JSON from response
    try {
        // Try to extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        throw new Error('Invalid response format');
    } catch (e) {
        console.error('Parse error:', e);
        throw new Error('Failed to parse AI response');
    }
}

// ===================================
// Display Results
// ===================================
function displayResults(data) {
    elements.loadingState.style.display = 'none';
    elements.resultsSection.style.display = 'block';
    
    // Scroll to results
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
    
    const categories = data.categories || [];
    let totalKeywords = 0;
    
    // Build keywords list
    let html = '';
    categories.forEach(category => {
        totalKeywords += category.keywords.length;
        html += `
            <div class="keyword-category">
                <div class="category-header">
                    <span class="category-icon">${category.icon || '📚'}</span>
                    <span class="category-name">${category.name}</span>
                    <span class="category-count">${category.keywords.length} terms</span>
                </div>
                <div class="keyword-list">
                    ${category.keywords.map(kw => `
                        <div class="keyword-item">
                            <span class="keyword-term">${kw.term}</span>
                            <span class="keyword-definition">${kw.definition}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    elements.keywordsContainer.innerHTML = html;
    elements.keywordCount.textContent = totalKeywords;
    elements.categoryCount.textContent = categories.length;
    
    // Setup study cards
    setupStudyCards(categories);
}

// ===================================
// Results View Toggle
// ===================================
function initResultsView() {
    elements.viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            
            elements.viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            if (view === 'list') {
                elements.listView.classList.add('active');
                elements.cardsView.classList.remove('active');
            } else {
                elements.listView.classList.remove('active');
                elements.cardsView.classList.add('active');
            }
        });
    });
}

// ===================================
// Study Cards
// ===================================
let allCards = [];

function setupStudyCards(categories) {
    allCards = [];
    categories.forEach(cat => {
        cat.keywords.forEach(kw => {
            allCards.push({
                term: kw.term,
                definition: kw.definition,
                category: cat.name
            });
        });
    });
    
    currentCardIndex = 0;
    elements.totalCards.textContent = allCards.length;
    updateCard();
}

function initStudyCards() {
    // Card flip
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
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!elements.cardsView.classList.contains('active')) return;
        
        if (e.key === 'ArrowLeft') {
            elements.prevCard.click();
        } else if (e.key === 'ArrowRight') {
            elements.nextCard.click();
        } else if (e.key === ' ') {
            e.preventDefault();
            elements.studyCard.click();
        }
    });
}

function updateCard() {
    if (allCards.length === 0) return;
    
    const card = allCards[currentCardIndex];
    elements.cardKeyword.textContent = card.term;
    elements.cardDefinition.textContent = card.definition;
    elements.currentCard.textContent = currentCardIndex + 1;
    
    // Update progress
    const progress = ((currentCardIndex + 1) / allCards.length) * 100;
    elements.progressFill.style.width = `${progress}%`;
    
    // Update button states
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
            showToast('Copied to clipboard!', 'success');
        });
    });
    
    // Export as TXT
    elements.exportTxtBtn.addEventListener('click', () => {
        const text = generateTextExport();
        downloadFile(text, 'study-guide.txt', 'text/plain');
        showToast('TXT file downloaded!', 'success');
    });
    
    // Export as PDF
    elements.exportPdfBtn.addEventListener('click', () => {
        generatePDFExport();
        showToast('PDF file downloaded!', 'success');
    });
    
    // Start over
    elements.startOverBtn.addEventListener('click', () => {
        elements.resultsSection.style.display = 'none';
        elements.extractBtn.style.display = 'flex';
        elements.textInput.value = '';
        elements.charCounter.textContent = '0';
        resetFileUpload();
        extractedText = '';
        extractedKeywords = [];
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
    text += 'Generated by AI Study Guide Keyword Extractor\n';
    text += 'Built by Daniel Mugo Gatonye\n';
    
    return text;
}

function generatePDFExport() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    let y = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const lineHeight = 7;
    
    // Title
    doc.setFontSize(20);
    doc.setTextColor(8, 145, 178);
    doc.text('AI Study Guide - Keywords', margin, y);
    y += 15;
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Generated by AI Study Guide Keyword Extractor', margin, y);
    y += 15;
    
    if (extractedKeywords.categories) {
        extractedKeywords.categories.forEach(category => {
            // Check for page break
            if (y > pageHeight - 40) {
                doc.addPage();
                y = 20;
            }
            
            // Category header
            doc.setFontSize(14);
            doc.setTextColor(8, 145, 178);
            doc.text(`${category.icon || '📚'} ${category.name}`, margin, y);
            y += 10;
            
            doc.setFontSize(10);
            doc.setTextColor(0);
            
            category.keywords.forEach(kw => {
                // Check for page break
                if (y > pageHeight - 30) {
                    doc.addPage();
                    y = 20;
                }
                
                // Term
                doc.setFont(undefined, 'bold');
                doc.text(`• ${kw.term}`, margin, y);
                y += lineHeight;
                
                // Definition (with word wrap)
                doc.setFont(undefined, 'normal');
                const splitDef = doc.splitTextToSize(kw.definition, 170);
                splitDef.forEach(line => {
                    if (y > pageHeight - 20) {
                        doc.addPage();
                        y = 20;
                    }
                    doc.text(line, margin + 5, y);
                    y += lineHeight;
                });
                y += 3;
            });
            
            y += 10;
        });
    }
    
    doc.save('study-guide.pdf');
}

function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// ===================================
// Toast Notification
// ===================================
function showToast(message, type = 'success') {
    elements.toast.className = `toast ${type}`;
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// ===================================
// Console Message
// ===================================
console.log(`
%c🎓 AI Study Guide - Keyword Extractor

%cBuilt by Daniel Mugo Gatonye
Extract key concepts from any study material using AI!

📧 Contact: dmugo577@gmail.com
🐙 GitHub: github.com/Daniel-gats
`, 
'font-size: 18px; font-weight: bold; color: #0891b2;',
'font-size: 12px; color: #64748b;'
);