/* ─── References to DOM elements ─────────────────────────────────────────── */
const nonShopifyError    = document.getElementById('nonShopifyError');
const shopifyContent     = document.getElementById('shopifyContent');
const currentUrlInput    = document.getElementById('currentUrl');
const themeIdInput       = document.getElementById('themeId');
const messageArea        = document.getElementById('messageArea');
const buttonsArea        = document.getElementById('buttonsArea');
const copyHomePreviewBtn = document.getElementById('copyHomePreviewBtn');
const copyHomeBtn        = document.getElementById('copyHomeBtn');
const copyCurrentBtn     = document.getElementById('copyCurrentBtn');

// New info display elements
const themeNameDisplay   = document.getElementById('themeName');
const pageInfoDisplay    = document.getElementById('pageInfo');
const storeNameDisplay   = document.getElementById('storeName');

// We'll store enhanced page data here once fetched:
let pageData = null;

/* ─── showMessage(text, type): type = "info" | "success" | "error" ───────── */
function showMessage(text, type = 'info') {
    messageArea.textContent = text;
    messageArea.className = 'message-area';
    if (type === 'success') messageArea.classList.add('success');
    if (type === 'error')   messageArea.classList.add('error');
    if (type === 'info')    messageArea.classList.add('info');
    setTimeout(() => {
        if (messageArea.textContent === text) {
            messageArea.textContent = '';
            messageArea.className = 'message-area';
        }
    }, 3000);
}

/* ─── isHomePage(url): returns true if pathname is "/" or empty ───────────── */
function isHomePage(urlString) {
    try {
        const u = new URL(urlString);
        const path = u.pathname || '/';
        return path === '/' || path === '';
    } catch {
        return false;
    }
}

/* ─── buildPreviewUrl(baseUrl, themeId): returns URL with preview_theme_id param ─ */
function buildPreviewUrl(baseUrl, themeId) {
    try {
        const u = new URL(baseUrl);
        u.searchParams.delete('preview_theme_id');
        u.searchParams.set('preview_theme_id', themeId);
        return u.toString();
    } catch (err) {
        console.error('buildPreviewUrl error:', err);
        return null;
    }
}

/* ─── fetchPageData(): enhanced method to grab theme & page details ─────── */
async function fetchPageData() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs || tabs.length === 0) {
        showMessage('No active tab found.', 'error');
        return null;
    }
    const activeTab = tabs[0];
    if (!activeTab.id) {
        showMessage('Cannot determine active tab ID.', 'error');
        return null;
    }

    try {
        const [resultObj] = await chrome.scripting.executeScript({
            target: { tabId: activeTab.id },
            world: 'MAIN',
            func: () => {
                return new Promise((resolve) => {
                    // Check if this is a Shopify store
                    const isShopifyStore = !!(
                        window.Shopify ||
                        document.querySelector('script[data-application="storefront-renderer"]') ||
                        document.querySelector('meta[name="shopify-checkout-api-token"]') ||
                        window.location.hostname.includes('.myshopify.com') ||
                        document.querySelector('script[src*="shopify"]')
                    );

                    if (!isShopifyStore) {
                        resolve({
                            isShopify: false,
                            url: window.location.href,
                            title: document.title
                        });
                        return;
                    }

                    let attempts = 0;
                    const MAX_ATTEMPTS = 10;
                    const RETRY_INTERVAL = 500;

                    function extractPageData() {
                        attempts++;

                        // Theme detection
                        const scriptEl = document.querySelector(
                            'script[data-application="storefront-renderer"][data-theme-instance-id]'
                        );
                        const themeId = scriptEl ? scriptEl.getAttribute('data-theme-instance-id') : null;

                        // Theme name and status detection using Shopify global object
                        let themeName = 'Unknown Theme';
                        let themeRole = null;
                        let isLiveTheme = null;
                        
                        console.log('=== THEME DETECTION DEBUG ===');
                        console.log('window.Shopify exists:', !!window.Shopify);
                        console.log('window.Shopify:', window.Shopify);
                        
                        // Primary method: Use Shopify.theme global object
                        if (window.Shopify) {
                            console.log('window.Shopify.theme exists:', !!window.Shopify.theme);
                            console.log('window.Shopify.theme:', window.Shopify.theme);
                            
                            if (window.Shopify.theme) {
                                console.log('Theme name from Shopify.theme:', window.Shopify.theme.name);
                                console.log('Theme role from Shopify.theme:', window.Shopify.theme.role);
                                
                                themeName = window.Shopify.theme.name || 'Unknown Theme';
                                themeRole = window.Shopify.theme.role;
                                
                                // Determine if theme is live based on role
                                if (themeRole === 'main') {
                                    isLiveTheme = true;
                                } else if (themeRole === 'unpublished') {
                                    isLiveTheme = false;
                                }
                                
                                console.log('Final theme name from Shopify:', themeName);
                                console.log('Final theme role from Shopify:', themeRole);
                            }
                        }
                        
                        // Fallback: Try to get theme data from OnlineStorePreviewBarNextData
                        if (themeName === 'Unknown Theme') {
                            console.log('Trying OnlineStorePreviewBarNextData fallback...');
                            try {
                                const previewBarData = document.querySelector('#OnlineStorePreviewBarNextData');
                                console.log('PreviewBarData element found:', !!previewBarData);
                                
                                if (previewBarData) {
                                    console.log('PreviewBarData content:', previewBarData.textContent);
                                    const data = JSON.parse(previewBarData.textContent);
                                    console.log('Parsed preview bar data:', data);
                                    
                                    if (data.theme) {
                                        console.log('Theme from preview bar:', data.theme);
                                        themeName = data.theme.name || 'Unknown Theme';
                                        console.log('Final theme name from preview bar:', themeName);
                                    }
                                }
                            } catch (error) {
                                console.log('Could not parse OnlineStorePreviewBarNextData:', error);
                            }
                        }
                        
                        // Final fallback: Try meta tags
                        if (themeName === 'Unknown Theme') {
                            console.log('Trying meta tag fallback...');
                            const themeMeta = document.querySelector('meta[name="theme-name"]');
                            console.log('Theme meta tag found:', !!themeMeta);
                            if (themeMeta) {
                                console.log('Theme meta content:', themeMeta.content);
                                themeName = themeMeta.content;
                            }
                        }
                        
                        console.log('=== FINAL THEME DATA ===');
                        console.log('Theme Name:', themeName);
                        console.log('Theme Role:', themeRole);
                        console.log('Is Live Theme:', isLiveTheme);

                        // Page type and details detection
                        let pageType = 'unknown';
                        let pageDetails = {};

                        // Check URL patterns and page structure
                        const path = window.location.pathname;
                        const url = new URL(window.location.href);

                        if (path === '/' || path === '') {
                            pageType = 'home';
                            pageDetails = { title: 'Homepage' };
                        } else if (path.includes('/products/')) {
                            pageType = 'product';
                            const productTitle = document.querySelector('h1[class*="product"], .product-title, [data-product-title]')?.textContent?.trim() ||
                                               document.querySelector('meta[property="og:title"]')?.content ||
                                               document.title.split(' | ')[0];
                            pageDetails = { 
                                title: productTitle || 'Product Page',
                                handle: path.split('/products/')[1]?.split('?')[0]
                            };
                        } else if (path.includes('/collections/')) {
                            pageType = 'collection';
                            const collectionTitle = document.querySelector('h1[class*="collection"], .collection-title, [data-collection-title]')?.textContent?.trim() ||
                                                   document.querySelector('meta[property="og:title"]')?.content ||
                                                   document.title.split(' | ')[0];
                            pageDetails = { 
                                title: collectionTitle || 'Collection Page',
                                handle: path.split('/collections/')[1]?.split('?')[0]
                            };
                        } else if (path.includes('/blogs/')) {
                            pageType = 'blog';
                            if (path.split('/').length > 3) {
                                pageType = 'article';
                                pageDetails = { title: document.title.split(' | ')[0] };
                            } else {
                                pageDetails = { title: 'Blog Page' };
                            }
                        } else if (path.includes('/pages/')) {
                            pageType = 'page';
                            pageDetails = { 
                                title: document.querySelector('h1')?.textContent?.trim() || 'Custom Page',
                                handle: path.split('/pages/')[1]?.split('?')[0]
                            };
                        } else if (path.includes('/cart')) {
                            pageType = 'cart';
                            pageDetails = { title: 'Shopping Cart' };
                        } else if (path.includes('/account')) {
                            pageType = 'account';
                            pageDetails = { title: 'Customer Account' };
                        } else if (path.includes('/search')) {
                            pageType = 'search';
                            const query = url.searchParams.get('q') || '';
                            pageDetails = { title: query ? `Search: ${query}` : 'Search Results' };
                        }

                        if (themeId || attempts >= MAX_ATTEMPTS) {
                            resolve({
                                isShopify: true,
                                themeId: themeId,
                                themeName: themeName,
                                themeRole: themeRole,
                                isLiveTheme: isLiveTheme,
                                url: window.location.href,
                                title: document.title,
                                pageType: pageType,
                                pageDetails: pageDetails,
                                storeName: window.Shopify?.shop || document.title.split(' | ').pop() || 'Store'
                            });
                        } else {
                            setTimeout(extractPageData, RETRY_INTERVAL);
                        }
                    }
                    extractPageData();
                });
            }
        });
        return resultObj.result;
    } catch (err) {
        console.error('popup.js: Error during executeScript:', err);
        showMessage('Failed to read page data.', 'error');
        return null;
    }
}

/* ─── enableButtons(themeId): show & wire up copy buttons ─────────────────── */
function enableButtons(themeId) {
    if (!pageData || !pageData.url) return;

    const currentIsHome = isHomePage(pageData.url);
    const homeUrl       = (() => {
        try {
            const u = new URL(pageData.url);
            return u.origin + '/';
        } catch {
            return null;
        }
    })();

    // Always un-hide the container
    buttonsArea.classList.remove('hidden');

    if (currentIsHome) {
        // Only show “Copy Preview Link” for home
        copyHomePreviewBtn.classList.remove('hidden');
        // On click: copy homeUrl + preview_theme_id
        copyHomePreviewBtn.addEventListener('click', () => {
            if (!homeUrl) {
                showMessage('Invalid home URL.', 'error');
                return;
            }
            const preview = buildPreviewUrl(homeUrl, themeId);
            if (preview) {
                copyToClipboard(preview);
                showMessage('Preview link copied! ✨', 'success');
            } else {
                showMessage('Failed to build preview URL. 😞', 'error');
            }
        });
    } else {
        // Show both “Copy Home Preview” and “Copy Current Preview”
        copyHomeBtn.classList.remove('hidden');
        copyCurrentBtn.classList.remove('hidden');

        // Copy Home Preview
        copyHomeBtn.addEventListener('click', () => {
            if (!homeUrl) {
                showMessage('Invalid home URL. 😕', 'error');
                return;
            }
            const preview = buildPreviewUrl(homeUrl, themeId);
            if (preview) {
                copyToClipboard(preview);
                showMessage('Home preview link copied! ✨', 'success');
            } else {
                showMessage('Failed to build home preview. 😞', 'error');
            }
        });

        // Copy Current Preview
        copyCurrentBtn.addEventListener('click', () => {
            const preview = buildPreviewUrl(pageData.url, themeId);
            if (preview) {
                copyToClipboard(preview);
                showMessage('Current preview link copied! 🚀', 'success');
            } else {
                showMessage('Failed to build current preview. 😞', 'error');
            }
        });
    }
}

/* ─── copyToClipboard(text): modern clipboard API with fallback ──────── */
async function copyToClipboard(text) {
    try {
        // Try modern clipboard API first
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            // Fallback to older method
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.left = '-999999px';
            textarea.style.top = '-999999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }
    } catch (err) {
        console.error('Failed to copy text: ', err);
        // Still try the fallback method
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-999999px';
        textarea.style.top = '-999999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
    }
}

/* ─── onThemeIdReady(themeId): hides message, enables buttons ───────────── */
function onThemeIdReady(themeId) {
    showMessage('', 'info');      // clear any “enter theme ID” prompt
    enableButtons(themeId);
}

/* ─── getPageTypeEmoji(): returns emoji based on page type ─────────────── */
function getPageTypeEmoji(pageType) {
    const emojiMap = {
        'home': '🏠',
        'product': '🛍️',
        'collection': '📂',
        'blog': '📝',
        'article': '📄',
        'page': '📋',
        'cart': '🛒',
        'account': '👤',
        'search': '🔍',
        'unknown': '❓'
    };
    return emojiMap[pageType] || emojiMap['unknown'];
}

/* ─── updateInfoCards(): populate the info cards with page data ───────── */
function updateInfoCards(data) {
    // Update theme name with live/draft status based on role
    let themeDisplayName = data.themeName || 'Unknown Theme';
    if (data.themeRole) {
        if (data.themeRole === 'main') {
            themeDisplayName += ' ✅ (Live)';
        } else if (data.themeRole === 'unpublished') {
            themeDisplayName += ' 🔒 (Draft)';
        } else {
            themeDisplayName += ` (${data.themeRole})`;
        }
    }
    themeNameDisplay.textContent = themeDisplayName;
    
    // Update page info with emoji and title
    const pageEmoji = getPageTypeEmoji(data.pageType);
    const pageTitle = data.pageDetails?.title || 'Unknown Page';
    pageInfoDisplay.textContent = `${pageEmoji} ${pageTitle}`;
    
    // Update store name
    storeNameDisplay.textContent = data.storeName || 'Shopify Store';
}

/* ─── DOMContentLoaded: enhanced initialization with non-Shopify detection ─── */
document.addEventListener('DOMContentLoaded', async () => {
    // 1) Fetch enhanced page data
    pageData = await fetchPageData();

    if (!pageData) {
        showMessage('Failed to load page data.', 'error');
        return;
    }

    // 2) Check if this is a Shopify store
    if (!pageData.isShopify) {
        // Show non-Shopify error and hide main content
        nonShopifyError.classList.remove('hidden');
        shopifyContent.classList.add('hidden');
        return;
    }

    // 3) This is a Shopify store - show main content
    nonShopifyError.classList.add('hidden');
    shopifyContent.classList.remove('hidden');

    // 4) Populate the info cards
    updateInfoCards(pageData);

    // 5) Fill in the URL
    currentUrlInput.value = pageData.url;

    // 6) Handle theme ID
    if (pageData.themeId !== null) {
        // Auto-fill Theme ID, then enable buttons immediately
        themeIdInput.value = pageData.themeId;
        onThemeIdReady(pageData.themeId);
    } else {
        // No theme ID auto-detected; prompt user to enter one
        themeIdInput.placeholder = 'Enter theme ID (numeric)';
        showMessage('Theme ID not detected. Enter manually. 🤔', 'info');

        // Listen for manual entry (on blur or Enter key)
        themeIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const val = themeIdInput.value.trim();
                if (/^\d+$/.test(val)) {
                    onThemeIdReady(val);
                } else {
                    showMessage('Theme ID must be numeric. 🔢', 'error');
                }
            }
        });
        themeIdInput.addEventListener('blur', () => {
            const val = themeIdInput.value.trim();
            if (val && /^\d+$/.test(val)) {
                onThemeIdReady(val);
            }
        });
    }
});
