const API_BASE = 'https://rickandmortyapi.com/api/character/';

let currentPage = 1;
let currentStatus = 'alive';
let currentSearch = '';
let totalPages = 1;

const searchInput = document.getElementById('searchInput');
const charactersGrid = document.getElementById('charactersGrid');
const noResults = document.getElementById('noResults');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const radioButtons = document.querySelectorAll('input[name="status"]');

// Funkcja pobierająca dane z API
async function fetchCharacters(page, status, name) {
    try {
        let url = `${API_BASE}?page=${page}&status=${status}`;
        if (name) {
            url += `&name=${name}`;
        }

        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 404) {
                return null;
            }
            throw new Error('Błąd pobierania danych');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Błąd:', error);
        return null;
    }
}

// Funkcja wyświetlająca postacie
function displayCharacters(characters) {
    charactersGrid.innerHTML = '';
    
    characters.forEach(character => {
        const card = document.createElement('div');
        card.className = 'character-card';
        
        card.innerHTML = `
            <img src="${character.image}" alt="${character.name}">
            <h3>${character.name}</h3>
            <p><strong>Status:</strong> ${character.status}</p>
            <p><strong>Gatunek:</strong> ${character.species}</p>
        `;
        
        charactersGrid.appendChild(card);
    });
}

// Aktualizacja paginacji
function updatePagination(info) {
    totalPages = info.pages;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

// Główna funkcja ładująca dane
async function loadCharacters() {
    const data = await fetchCharacters(currentPage, currentStatus, currentSearch);
    
    if (!data || !data.results || data.results.length === 0) {
        charactersGrid.innerHTML = '';
        noResults.style.display = 'block';
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        return;
    }
    
    noResults.style.display = 'none';
    displayCharacters(data.results);
    updatePagination(data.info);
}

// Event listeners
searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.trim();
    currentPage = 1;
    loadCharacters();
});

radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentStatus = e.target.value;
        currentPage = 1;
        loadCharacters();
    });
});

prevBtn.addEventListener('click', async () => {
    if (currentPage > 1) {
        const testPage = currentPage - 1;
        const testData = await fetchCharacters(testPage, currentStatus, currentSearch);
        
        if (testData && testData.results && testData.results.length > 0) {
            currentPage = testPage;
            noResults.style.display = 'none';
            displayCharacters(testData.results);
            updatePagination(testData.info);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
});

nextBtn.addEventListener('click', async () => {
    const testPage = currentPage + 1;
    const testData = await fetchCharacters(testPage, currentStatus, currentSearch);
    
    if (testData && testData.results && testData.results.length > 0) {
        currentPage = testPage;
        noResults.style.display = 'none';
        displayCharacters(testData.results);
        updatePagination(testData.info);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        // Jeśli nie ma następnej strony, blokujemy przycisk
        nextBtn.disabled = true;
    }
});

// Inicjalizacja
loadCharacters();