// ===================================
// AI Study Guide Extension - Background Script
// ===================================

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('AI Study Guide Extension installed!');
        
        // Open welcome/setup page on first install (optional)
        // chrome.tabs.create({ url: 'welcome.html' });
    }
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSelectedText') {
        // Get selected text from active tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },
                    function: () => window.getSelection().toString()
                }).then(result => {
                    sendResponse({ text: result[0].result });
                }).catch(error => {
                    sendResponse({ error: error.message });
                });
            }
        });
        return true; // Keep message channel open for async response
    }
    
    if (request.action === 'getPageContent') {
        // Get page content from active tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },
                    function: () => {
                        const body = document.body.cloneNode(true);
                        const remove = body.querySelectorAll('script, style, nav, footer, header, aside, iframe');
                        remove.forEach(el => el.remove());
                        return body.innerText.substring(0, 10000);
                    }
                }).then(result => {
                    sendResponse({ text: result[0].result });
                }).catch(error => {
                    sendResponse({ error: error.message });
                });
            }
        });
        return true;
    }
});

// Context menu for right-click extraction (optional enhancement)
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'extractKeywords',
        title: 'Extract Keywords with AI',
        contexts: ['selection']
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'extractKeywords' && info.selectionText) {
        // Store selected text and open popup
        chrome.storage.local.set({ 
            pendingText: info.selectionText 
        }, () => {
            // Open popup programmatically isn't directly possible,
            // but we can open a new tab with the full app
            chrome.tabs.create({ 
                url: chrome.runtime.getURL('fullapp.html') + '?text=' + encodeURIComponent(info.selectionText.substring(0, 5000))
            });
        });
    }
});