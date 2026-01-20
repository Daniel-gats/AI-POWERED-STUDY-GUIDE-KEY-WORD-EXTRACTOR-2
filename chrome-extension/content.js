// ===================================
// AI Study Guide Extension - Content Script
// ===================================

// This script runs on web pages and can interact with the DOM

// Listen for messages from the popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSelection') {
        const selectedText = window.getSelection().toString();
        sendResponse({ text: selectedText });
    }
    
    if (request.action === 'getPageText') {
        const bodyClone = document.body.cloneNode(true);
        
        // Remove non-content elements
        const removeSelectors = [
            'script', 'style', 'nav', 'footer', 'header', 
            'aside', 'iframe', '.ad', '.advertisement', 
            '.sidebar', '.menu', '.navigation'
        ];
        
        removeSelectors.forEach(selector => {
            bodyClone.querySelectorAll(selector).forEach(el => el.remove());
        });
        
        const text = bodyClone.innerText
            .replace(/\s+/g, ' ')
            .trim()
            .substring(0, 10000);
        
        sendResponse({ text: text });
    }
    
    return true;
});

// Optional: Add a floating button to extract selected text
// (Can be enabled/disabled in settings)
function createFloatingButton() {
    const button = document.createElement('div');
    button.id = 'ai-study-guide-btn';
    button.innerHTML = '🎓';
    button.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #0891b2 0%, #14b8a6 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(8, 145, 178, 0.4);
        z-index: 999999;
        transition: transform 0.2s, box-shadow 0.2s;
        display: none;
    `;
    
    button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.1)';
        button.style.boxShadow = '0 6px 20px rgba(8, 145, 178, 0.5)';
    });
    
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = '0 4px 15px rgba(8, 145, 178, 0.4)';
    });
    
    button.addEventListener('click', () => {
        const selectedText = window.getSelection().toString();
        if (selectedText) {
            chrome.runtime.sendMessage({
                action: 'openWithText',
                text: selectedText
            });
        }
    });
    
    document.body.appendChild(button);
    
    // Show button when text is selected
    document.addEventListener('mouseup', () => {
        const selectedText = window.getSelection().toString().trim();
        button.style.display = selectedText.length > 10 ? 'flex' : 'none';
    });
}

// Check if floating button is enabled
chrome.storage.local.get(['floatingButton'], (result) => {
    if (result.floatingButton) {
        createFloatingButton();
    }
});