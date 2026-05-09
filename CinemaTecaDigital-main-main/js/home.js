let currentPage = 0;
const moviesPerPage = 20;
let jsPlaylist = [];
let searchTimeout;
let selectedButton = null;

// Detecta se está rodando localmente ou em produção
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/playlist'
    : 'https://api-seven-drab-61.vercel.app/playlist';

/**
 * Debounce search to avoid too many filter calls
 */
function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(searchVideos, 300);
}

/**
 * Filter videos based on search query
 */
function searchVideos() {
    const searchQuery = document.getElementById('searchInput').value.trim().toLowerCase();
    
    if (searchQuery === "") {
        displayMovies(jsPlaylist);
        return;
    }

    const matchedVideos = jsPlaylist.filter(video => 
        video.title.toLowerCase().includes(searchQuery) || 
        (video.description && video.description.toLowerCase().includes(searchQuery))
    );

    currentPage = 0;
    displayMovies(matchedVideos);

    if (matchedVideos.length === 0) {
        const moviesContainer = document.getElementById('movies');
        moviesContainer.innerHTML = '<p class="no-results">Nenhum vídeo encontrado para sua busca.</p>';
    }
}

/**
 * Redirect to video URL
 */
function openVideo(videoURL) {
    window.location.href = videoURL;
}

/**
 * Convert M3U string to JavaScript objects with improved parsing
 */
function convertM3UtoJS(m3uList) {
    if (!m3uList) return [];
    
    const lines = m3uList.trim().split('\n');
    const playlist = [];
    const placeholderImg = "https://via.placeholder.com/180x270?text=Sem+Capa";

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line.startsWith('#EXTINF:')) {
            // Tenta extrair o título de várias formas comuns em M3U
            let title = "Título Desconhecido";
            const titleMatch = /tvg-name="([^"]+)"/.exec(line) || /tvg-id="([^"]+)"/.exec(line) || /,(.+)$/.exec(line);
            if (titleMatch) {
                title = titleMatch[1] || titleMatch[0];
            }

            // Extrai o logo
            const logoMatch = /tvg-logo="([^"]+)"/.exec(line);
            let logo = logoMatch ? logoMatch[1] : placeholderImg;

            // Garante que o logo use HTTPS se for um link externo
            if (logo.startsWith('http://')) {
                logo = logo.replace('http://', 'https://');
            }

            // Extrai a descrição
            const descriptionMatch = /description="([^"]+)"/.exec(line) || /group-title="([^"]+)"/.exec(line);
            const description = descriptionMatch ? descriptionMatch[1] : "";

            // A próxima linha que não começa com # deve ser a URL
            let videoURL = "";
            for (let j = i + 1; j < lines.length; j++) {
                const nextLine = lines[j].trim();
                if (nextLine && !nextLine.startsWith('#')) {
                    videoURL = nextLine;
                    i = j; // Avança o ponteiro principal
                    break;
                }
            }

            if (videoURL) {
                playlist.push({
                    title: title.trim(),
                    logo: logo,
                    description: description,
                    videoURL: videoURL,
                    rating: "",
                    comments: []
                });
            }
        }
    }

    return playlist;
}

/**
 * Create a movie card element
 */
function createMovieElement(movie) {
    const movieDiv = document.createElement('div');
    movieDiv.classList.add('movie');
    movieDiv.setAttribute('role', 'listitem');

    // Botão de Favorito
    const favBtn = document.createElement('button');
    favBtn.classList.add('favorite-btn');
    const isFav = isFavorite(movie.videoURL);
    if (isFav) favBtn.classList.add('active');
    favBtn.innerHTML = isFav ? '❤️' : '🤍';
    favBtn.onclick = (e) => {
        e.stopPropagation();
        toggleFavorite(movie, favBtn);
    };

    const logoElement = document.createElement('img');
    logoElement.src = movie.logo;
    logoElement.alt = `${movie.title} Logo`;
    logoElement.loading = "lazy";
    logoElement.addEventListener('click', () => openDetails(movie));

    const titleElement = document.createElement('h2');
    titleElement.textContent = movie.title;

    const descriptionElement = document.createElement('p');
    descriptionElement.textContent = movie.description;
    descriptionElement.classList.add('movie-description');

    movieDiv.appendChild(favBtn);
    movieDiv.appendChild(logoElement);
    movieDiv.appendChild(titleElement);
    movieDiv.appendChild(descriptionElement);

    return movieDiv;
}

/**
 * Funções de Favoritos
 */
function getFavorites() {
    return JSON.parse(localStorage.getItem('cinemateca_favorites') || '[]');
}

function isFavorite(videoURL) {
    const favs = getFavorites();
    return favs.some(f => f.videoURL === videoURL);
}

function toggleFavorite(movie, btn) {
    let favs = getFavorites();
    const index = favs.findIndex(f => f.videoURL === movie.videoURL);

    if (index > -1) {
        favs.splice(index, 1);
        btn.classList.remove('active');
        btn.innerHTML = '🤍';
    } else {
        favs.push(movie);
        btn.classList.add('active');
        btn.innerHTML = '❤️';
    }

    localStorage.setItem('cinemateca_favorites', JSON.stringify(favs));
}

function loadFavorites(button) {
    if (selectedButton) selectedButton.classList.remove('selected-category');
    selectedButton = button;
    selectedButton.classList.add('selected-category');

    jsPlaylist = getFavorites();
    currentPage = 0;
    displayMovies(jsPlaylist);

    if (jsPlaylist.length === 0) {
        document.getElementById('movies').innerHTML = `
            <div class="no-results">
                <p>Você ainda não tem favoritos.</p>
                <p style="font-size: 0.9rem; margin-top: 10px;">Clique no coração nos filmes para salvá-los aqui!</p>
            </div>
        `;
    }
}

/**
 * Funções do Modal de Detalhes
 */
function openDetails(movie) {
    document.getElementById('modalTitle').textContent = movie.title;
    document.getElementById('modalDescription').textContent = movie.description || "Sem descrição disponível para este título.";
    document.getElementById('modalImage').src = movie.logo;
    document.getElementById('modalPlayBtn').href = movie.videoURL;
    
    document.getElementById('movieModal').style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Trava o scroll do fundo
}

function closeModal() {
    document.getElementById('movieModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Fecha o modal ao clicar fora dele
window.onclick = function(event) {
    const modal = document.getElementById('movieModal');
    if (event.target == modal) {
        closeModal();
    }
}

/**
 * Display a subset of movies based on pagination
 */
function displayMovies(playlistToDisplay) {
    const moviesContainer = document.getElementById('movies');
    moviesContainer.innerHTML = '';

    const startIndex = currentPage * moviesPerPage;
    const endIndex = Math.min(startIndex + moviesPerPage, playlistToDisplay.length);
    const currentMovies = playlistToDisplay.slice(startIndex, endIndex);

    currentMovies.forEach(movie => {
        moviesContainer.appendChild(createMovieElement(movie));
    });

    updatePagination(playlistToDisplay.length);
}

/**
 * Update pagination buttons state
 */
function updatePagination(totalMovies) {
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    
    if (prevBtn) prevBtn.disabled = currentPage === 0;
    if (nextBtn) nextBtn.disabled = (currentPage + 1) * moviesPerPage >= totalMovies;
}

/**
 * Go to next page
 */
function nextPage() {
    if ((currentPage + 1) * moviesPerPage < jsPlaylist.length) {
        currentPage++;
        displayMovies(jsPlaylist);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

/**
 * Go to previous page
 */
function previousPage() {
    if (currentPage > 0) {
        currentPage--;
        displayMovies(jsPlaylist);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

/**
 * Load a specific category from the API
 */
function loadCategory(category, button) {
    if (selectedButton) {
        selectedButton.classList.remove('selected-category');
    }

    selectedButton = button;
    if (selectedButton) {
        selectedButton.classList.add('selected-category');
    }

    const moviesContainer = document.getElementById('movies');
    moviesContainer.innerHTML = `
        <div class="loader">
            <div class="loader-spinner"></div>
            <p>Buscando títulos em ${category.toUpperCase()}...</p>
        </div>
    `;

    fetch(`${API_BASE_URL}/${category}`)
        .then(response => {
            if (!response.ok) throw new Error('Falha ao carregar vídeos');
            return response.text();
        })
        .then(data => {
            jsPlaylist = convertM3UtoJS(data);
            currentPage = 0;
            displayMovies(jsPlaylist);
        })
        .catch(error => {
            console.error('Error loading videos:', error);
            moviesContainer.innerHTML = '<p class="error">Erro ao carregar vídeos. Tente novamente mais tarde.</p>';
        });
}

/**
 * Initial load
 */
document.addEventListener("DOMContentLoaded", function () {
    const defaultButton = document.querySelector(".category-buttons button");
    loadCategory('4k', defaultButton);
});
