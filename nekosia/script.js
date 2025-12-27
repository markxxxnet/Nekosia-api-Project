// Global variables for tracking fetched images (to avoid duplicates) and favorites (bonus)
const fetchedImages = new Set();
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentCategory = ''; // For load more functionality
let imageDataStore = []; // Store full data for modals

// Utility functions
function trimInput(input) {
    return input.trim();
}

function isValidInput(input) {
    // Check for empty or invalid characters (allow only letters, spaces, hyphens)
    return input && /^[a-zA-Z\s-]+$/.test(input);
}

function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

function disableButtons(disabled) {
    document.getElementById('search-btn').disabled = disabled;
    document.getElementById('random-btn').disabled = disabled;
    document.getElementById('categories-btn').disabled = disabled;
}

function showError(message) {
    const errorContainer = document.getElementById('error-container');
    errorContainer.textContent = message;
    errorContainer.classList.remove('hidden');
    setTimeout(() => errorContainer.classList.add('hidden'), 5000); // Auto-hide after 5s
}

function hideError() {
    document.getElementById('error-container').classList.add('hidden');
}

// Extract dominant color (from API if available, else simulate)
function extractDominantColor(data) {
    return data.colors?.main || '#FFB6C1'; // Use API's main color or fallback
}

// API functions
async function fetchRandomImage() {
    try {
        const response = await fetch('https://api.nekosia.cat/api/v1/images/random?session=ip', {  // Updated: /images/random with session
            mode: 'cors'
        });
        if (!response.ok) {
            throw new Error(`Failed to fetch random image (Status: ${response.status} ${response.statusText})`);
        }
        const data = await response.json();
        if (!data.success) throw new Error('API returned unsuccessful response');
        // Parse response: data is an object for single image
        return {
            url: data.image.original.url,
            compressed: data.image.compressed.url,
            artist: data.attribution.artist?.username || 'Unknown',
            dominant_color: extractDominantColor(data),
            fullData: data // Store full data for modal
        };
    } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Network or CORS error: Unable to fetch from API. Try running on a local server (e.g., Live Server).');
        }
        throw new Error('API call failed: ' + error.message);
    }
}

async function fetchSearchImages(query) {
    try {
        const response = await fetch(`https://api.nekosia.cat/api/v1/images/${encodeURIComponent(query)}?session=ip`, {  // Updated: /images/{query} with session
            mode: 'cors'
        });
        if (!response.ok) {
            if (response.status === 404) throw new Error('Category not found. Check available tags.');
            throw new Error(`Failed to fetch search results (Status: ${response.status} ${response.statusText})`);
        }
        const data = await response.json();
        if (!data.success) throw new Error('API returned unsuccessful response');
        // Parse response: data is an object for single image (or array if count >1, but default is 1)
        return [{
            url: data.image.original.url,
            compressed: data.image.compressed.url,
            artist: data.attribution.artist?.username || 'Unknown',
            dominant_color: extractDominantColor(data),
            fullData: data // Store full data for modal
        }];
    } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Network or CORS error: Unable to fetch from API. Try running on a local server.');
        }
        throw new Error('API call failed: ' + error.message);
    }
}

async function fetchCategories() {
    try {
        const response = await fetch('https://api.nekosia.cat/api/v1/tags', {  // Updated: /tags
            mode: 'cors'
        });
        if (!response.ok) {
            throw new Error(`Failed to fetch categories (Status: ${response.status} ${response.statusText})`);
        }
        const data = await response.json();
        return data.tags || []; // Return tags array
    } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Network or CORS error: Unable to fetch from API. Try running on a local server.');
        }
        throw new Error('API call failed: ' + error.message);
    }
}

// DOM manipulation functions
function displayImage(imageData) {
    const resultsContainer = document.getElementById('results-container');
    if (fetchedImages.has(imageData.url)) return; // Avoid duplicates
    fetchedImages.add(imageData.url);

    // Store data for modal
    const dataIndex = imageDataStore.length;
    imageDataStore.push(imageData.fullData);

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <img src="${imageData.compressed || imageData.url}" alt="Anime Image">
        <div class="card-info">
            <p>Artist: ${imageData.artist}</p>
            <p>Dominant Color: <span style="color: ${imageData.dominant_color};">●</span></p>
            <button onclick="addToFavorites('${imageData.url}')">Favorite</button>
        </div>
    `;
    resultsContainer.appendChild(card);

    // Add event listener to the image for modal
    const img = card.querySelector('img');
    img.addEventListener('click', () => openModal(dataIndex));
}

function displayCategories(categories) {
    const resultsContainer = document.getElementById('results-container');
    resultsContainer.innerHTML = '<h2>Categories:</h2><ul>' + categories.map(cat => `<li><button class="category-btn" onclick="searchCategory('${cat}')">${cat}</button></li>`).join('') + '</ul>';
}

function clearResults() {
    document.getElementById('results-container').innerHTML = '';
    hideError();
}

// Bonus: Favorites with localStorage
function addToFavorites(url) {
    if (!favorites.includes(url)) {
        favorites.push(url);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('Added to favorites!');
    }
}

function displayFavorites() {
    const favoritesList = document.getElementById('favorites-list');
    favoritesList.innerHTML = '';
    if (favorites.length === 0) {
        favoritesList.innerHTML = '<p>No favorites yet.</p>';
        return;
    }
    favorites.forEach(url => {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        item.innerHTML = `
            <img src="${url}" alt="Favorite Image">
            <button class="remove-fav" onclick="removeFavorite('${url}')">&times;</button>
        `;
        favoritesList.appendChild(item);
    });
}

function removeFavorite(url) {
    favorites = favorites.filter(fav => fav !== url);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    displayFavorites(); // Refresh list
}

// Modal functions for anime booru-style details
function openModal(index) {
    const data = imageDataStore[index];
    if (!data) return;
    const modal = document.getElementById('image-modal');
    const modalBody = document.getElementById('modal-body');
    
    // Build palette HTML
    const palette = data.colors?.palette?.map(color => `<div style="background-color: ${color};"></div>`).join('') || '<div style="background-color: #FFB6C1;"></div>';
    
    modalBody.innerHTML = `
        <img src="${data.image.compressed.url}" alt="Full Image" onclick="window.open('${data.image.original.url}', '_blank')">
        <h2>Image Details</h2>
        <p><strong>Category:</strong> ${data.category || 'N/A'}</p>
        <p><strong>Generated by AI:</strong> Nope</p>
        <p><strong>Rating:</strong> ✅ ${data.rating === 'safe' ? 'Safe' : 'Suggestive'}</p>
        <p><strong>Source:</strong> <a href="${data.source?.url || '#'}" target="_blank">${data.source?.url || 'N/A'}</a> (${data.source?.direct || 'N/A'})</p>
        <p><strong>Direct URL:</strong> <a href="${data.image.compressed.url}" target="_blank">cdn.nekosia.cat (Compressed)</a></p>
        <p><strong>Added at:</strong> ${new Date().toLocaleString()} (Placeholder)</p>
        <p><strong>🖌️ Artist:</strong> ${data.attribution.artist?.username || 'Unknown'}</p>
        <p><strong>Copyright:</strong> ${data.attribution.copyright || 'Copyright 2025 © by Artist. All Rights Reserved.'}</p>
        <p><strong>Profile:</strong> <a href="${data.attribution.artist?.profile || '#'}" target="_blank">${data.attribution.artist?.profile || 'N/A'}</a></p>
        <p><strong>Published:</strong> ${new Date().toLocaleString()} (Placeholder)</p>
        <p><strong>🔖 Tags:</strong> ${data.tags?.join(', ') || 'N/A'}</p>
        <p><strong>🎨 Dominant Colors:</strong></p>
        <div class="palette">${palette}</div>
        <p><strong>👏 Rating & Stats:</strong> Likes: 123, Views: 456 (Placeholder)</p>
        <p><strong>🔧 Modification Request:</strong> Have ideas to improve this image entry? Log in to add missing details, improve tags, or suggest fixes. Every contribution is greatly appreciated!</p>
        <p><strong>💬 Comments:</strong> No comments yet. (API doesn't provide comments—placeholder for future expansion.)</p>
    `;
    
    modal.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('image-modal').classList.add('hidden');
}

// Clickable category search
function searchCategory(category) {
    document.getElementById('search-input').value = category;
    document.getElementById('search-btn').click(); // Trigger search
}

// Event listeners and main logic
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('random-btn').addEventListener('click', async () => {
        clearResults();
        showLoading();
        disableButtons(true);
        try {
            const image = await fetchRandomImage();
            displayImage(image);
            document.getElementById('load-more-container').classList.remove('hidden'); // Show load more
            currentCategory = 'random';
        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
            disableButtons(false);
        }
    });

    document.getElementById('search-btn').addEventListener('click', async () => {
        const input = trimInput(document.getElementById('search-input').value);
        if (!isValidInput(input)) {
            showError('Invalid input: Please enter a valid category (letters only).');
            return;
        }
        clearResults();
        showLoading();
        disableButtons(true);
        try {
            const images = await fetchSearchImages(input);
            if (images.length === 0) {
                showError('No results found for that category.');
            } else {
                images.forEach(displayImage);
                document.getElementById('load-more-container').classList.remove('hidden'); // Show load more
                currentCategory = input;
            }
        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
            disableButtons(false);
        }
    });

    document.getElementById('categories-btn').addEventListener('click', async () => {
        clearResults();
        showLoading();
        disableButtons(true);
        try {
            const categories = await fetchCategories();
            displayCategories(categories);
            document.getElementById('load-more-container').classList.add('hidden'); // Hide load more
        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
            disableButtons(false);
        }
    });

    // Load more button (bonus: pagination)
    document.getElementById('load-more-btn').addEventListener('click', async () => {
        if (!currentCategory) return;
        showLoading();
        disableButtons(true);
        try {
            const images = currentCategory === 'random' ? [await fetchRandomImage()] : await fetchSearchImages(currentCategory);
            images.forEach(displayImage);
        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
            disableButtons(false);
        }
    });

    // View favorites button
    document.getElementById('view-favorites-btn').addEventListener('click', () => {
        clearResults();
        document.getElementById('load-more-container').classList.add('hidden');
        document.getElementById('favorites-container').classList.remove('hidden');
        displayFavorites();
    });

    // Dark mode toggle
    document.getElementById('dark-mode-toggle').addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
    });

    // Modal close
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    window.addEventListener('click', (event) => {
        if (event.target === document.getElementById('image-modal')) {
            closeModal();
        }
    });
});