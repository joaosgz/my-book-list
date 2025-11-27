// Dados iniciais com os livros originais - COM IMAGENS QUE FUNCIONAM
const initialBooks = [
    {
        id: 1,
        title: "Harry Potter e a Pedra Filosofal",
        author: "J.K. Rowling",
        cover: "https://m.media-amazon.com/images/I/51lRMYwP-4L._SY445_SX342_ControlCacheEqualizer_.jpg",
        genre: "fantasy",
        rating: 5,
        review: "Uma história mágica que inicia uma das maiores sagas já escritas.",
        votes: 150
    },
    {
        id: 2,
        title: "Percy Jackson e o Ladrão de Raios",
        author: "Rick Riordan",
        cover: "https://m.media-amazon.com/images/I/61JenSx3wKL._SY466_.jpg",
        genre: "adventure",
        rating: 4,
        review: "Mitologia grega moderna, divertida e muito bem escrita.",
        votes: 120
    },
    {
        id: 3,
        title: "Dom Casmurro",
        author: "Machado de Assis",
        cover: "https://m.media-amazon.com/images/I/416E0ngf0xL._SY445_SX342_ML2_.jpg",
        genre: "romance",
        rating: 5,
        review: "Uma obra-prima brasileira com discussões eternas.",
        votes: 95
    },
    {
        id: 4,
        title: "A Guerra dos Mundos",
        author: "H.G. Wells",
        cover: "https://m.media-amazon.com/images/I/51Mn4zx6DBS._SY445_SX342_ML2_.jpg",
        genre: "scifi",
        rating: 4.5,
        review: "Clássico da ficção científica sobre invasão alienígena.",
        votes: 80
    }
];

// Estado da aplicação
let books = [];
let currentFilter = 'all';

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    
});

function initializeApp() {
    console.log('=== INICIANDO APLICAÇÃO ===');
    
    // Forçar reset para garantir que funcione
    localStorage.removeItem('books');
    
    // Carregar livros iniciais
    books = [...initialBooks].map(b => ({ ...b, favorite: false }));
    localStorage.setItem('books', JSON.stringify(books));
    
    console.log('Livros carregados:', books);
    
    // Configurar navegação
    setupNavigation();
    
    // Carregar páginas
    loadHomePage();
    loadRankingPage();
    
    // Configurar filtros do ranking
    renderRankingFilters();
    setupRankingFilters();
    
    // Configurar tema
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light");
        document.getElementById("themeToggle").textContent = "🌙 Tema Escuro";
    }

    loadFavoritesPage();

}

// Configurar navegação entre páginas
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetPage = this.getAttribute('data-page');
            
            // Atualizar botões ativos
            navButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Mostrar página correspondente
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById(`${targetPage}-page`).classList.add('active');
        });
    });
}

// Carregar página inicial - CORRIGIDO
function loadHomePage() {
    const bookList = document.getElementById('book-list');
    bookList.innerHTML = '';
    
    console.log('Carregando página inicial com', books.length, 'livros');
    
    if (books.length === 0) {
        bookList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <h3>Nenhum livro encontrado</h3>
                <p>Adicione alguns livros para começar</p>
            </div>
        `;
        return;
    }
    
    books.forEach(book => {
        console.log('Criando card para:', book.title);
        const bookCard = createBookCard(book);
        bookList.appendChild(bookCard);
    });
}

// Carregar página de ranking
function loadRankingPage() {
    updateRanking();
}

// Configurar filtros do ranking
// --- GERA FILTROS DINAMICAMENTE A PARTIR DAS OPÇÕES DO <select id="genre"> ---
function renderRankingFilters() {
    const rankingControls = document.querySelector('.ranking-controls');
    if (!rankingControls) return;

    // Começa com botão "Todos"
    rankingControls.innerHTML = `<button class="filter-btn active" data-filter="all">Todos</button>`;

    // Pega as opções do select de gênero (exceto o placeholder vazio)
    const genreSelect = document.getElementById('genre');
    if (!genreSelect) return;

    // Itera sobre as opções do select e cria botões (pulando value vazio)
    Array.from(genreSelect.options).forEach(opt => {
        const val = opt.value;
        const text = opt.text;
        if (!val) return; // pula "Selecione o gênero"
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.setAttribute('data-filter', val);
        btn.textContent = text;
        rankingControls.appendChild(btn);
    });
}

// --- SUBSTITUIÇÃO: configura listeners dos botões de filtro ---
function setupRankingFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Atualiza visual (active)
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Atualiza filtro atual e ranking
            currentFilter = this.getAttribute('data-filter');
            updateRanking();
        });
    });
}

// Atualizar ranking
function updateRanking() {
    const rankingList = document.getElementById('ranking-list');
    rankingList.innerHTML = '';
    
    let filteredBooks = [...books];
    
    if (currentFilter !== 'all') {
        filteredBooks = filteredBooks.filter(book => book.genre === currentFilter);
    }
    
    filteredBooks.sort((a, b) => {
        if (b.rating !== a.rating) {
            return b.rating - a.rating;
        }
        return b.votes - a.votes;
    });
    
    if (filteredBooks.length === 0) {
        rankingList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>Nenhum livro encontrado</h3>
                <p>Tente alterar o filtro ou adicionar mais livros</p>
            </div>
        `;
        return;
    }
    
    filteredBooks.forEach((book, index) => {
        const rankItem = document.createElement('div');
        rankItem.className = 'ranking-item';
        
        const rankClass = index < 3 ? `rank-${index + 1}` : '';
        
        rankItem.innerHTML = `
            <div class="rank-number ${rankClass}">${index + 1}</div>
            <img src="${book.cover}" alt="${book.title}" onerror="this.src='https://via.placeholder.com/200x300/333333/ffffff?text=Imagem+Não+Disponível'">
            <div class="ranking-info">
                <h3>${book.title}</h3>
                <p class="book-meta">${book.author} • ${getGenreName(book.genre)}</p>
                <div class="rating">${generateStars(book.rating)} ${book.rating}/5</div>
                <div class="ranking-stats">
                    <span>${book.votes} avaliações</span>
                </div>
            </div>
        `;
        
        rankingList.appendChild(rankItem);
    });
}

// Criar cartão de livro
function createBookCard(book) {
    const bookCard = document.createElement('div');
    bookCard.className = 'book-card';
    bookCard.setAttribute('data-id', book.id);

    bookCard.innerHTML = `
        <div class="book-image">
            <img src="${book.cover}" alt="${book.title}" 
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/300x400/333333/ffffff?text=Capa+Não+Disponível'">
        </div>

        <div class="book-info">
            <h3>${book.title}</h3>
            <p class="book-meta">${book.author} • ${getGenreName(book.genre)}</p>

            <div class="rating">
                <span class="stars">${generateStars(book.rating)}</span> 
                <span>${book.rating}/5</span>
            </div>

            <div class="review-section">
                <span class="show-review" onclick="toggleReview(this)">📖 Ver resenha</span>
                <p class="review">${book.review}</p>
            </div>

            <div class="book-actions">
                <button class="edit-btn" onclick="editBook(${book.id})">Editar</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Excluir</button>
                <button class="favorite-btn ${book.favorite ? 'favorite-active' : ''}" onclick="toggleFavorite(${book.id})">⭐</button>

            </div>
        </div>
    `;
    
    return bookCard;
}


// Obter nome do gênero
function getGenreName(genreKey) {
    const genres = {
        'fantasy': 'Fantasia',
        'adventure': 'Aventura',
        'romance': 'Romance',
        'scifi': 'Ficção Científica',
        'mystery': 'Mistério',
        'horror': 'Terror',
        'biography': 'Biografia',
        'history': 'História',
        'other': 'Outro'
    };
    
    return genres[genreKey] || genreKey;
}

// ➕ Abrir/Fechar popup de adicionar livros
const addPopup = document.getElementById("addPopup");
document.getElementById("addBtn").onclick = () => toggleAdd();

function toggleAdd() { 
    addPopup.style.display = addPopup.style.display === "flex" ? "none" : "flex"; 
}

// 🧾 Adicionar livro ao site
function addBook() {
    if (!title.value || !author.value || !cover.value || !genre.value || !rating.value) {
        alert("Por favor, preencha todos os campos obrigatórios!");
        return;
    }

    const editingId = addPopup.getAttribute("data-editing");

    if (editingId) {
        // ✏️ Estamos editando um livro existente
        const index = books.findIndex(b => b.id == editingId);

        books[index].title = title.value;
        books[index].author = author.value;
        books[index].cover = cover.value;
        books[index].genre = genre.value;
        books[index].rating = parseFloat(rating.value);
        books[index].review = review.value;

        addPopup.removeAttribute("data-editing");
        showNotification("Livro atualizado com sucesso!");

    } else {
        // ➕ Novo livro
        const newBook = {
            id: Date.now(),
            title: title.value,
            author: author.value,
            cover: cover.value,
            genre: genre.value,
            rating: parseFloat(rating.value),
            review: review.value || "Sem resenha.",
            votes: 1
        };

        books.push(newBook);
        showNotification("Livro adicionado com sucesso!");
    }

    localStorage.setItem('books', JSON.stringify(books));

    loadHomePage();
    updateRanking();

    title.value = author.value = cover.value = "";
    genre.value = rating.value = review.value = "";
    toggleAdd();
}


// Função para gerar estrelas baseadas na nota
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + (halfStar ? '½' : '') + '☆'.repeat(emptyStars);
}

// 🔽 Expandir Resenha
function toggleReview(el) {
    const review = el.nextElementSibling;
    review.classList.toggle("open");
    el.innerText = review.classList.contains("open") ? "📕 Ocultar resenha" : "📖 Ver resenha";
}

// 🌙 Tema claro/escuro
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("light");
    localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
    document.getElementById("themeToggle").textContent = document.body.classList.contains("light") ? "🌙 Tema Escuro" : "☀️ Tema Claro";
};

// 🔐 LOGIN/CADASTRO
const authModal = document.getElementById("authModal");
document.getElementById("userBtn").onclick = () => authModal.style.display = "flex";
document.getElementById("closeAuth").onclick = () => authModal.style.display = "none";

window.onclick = (event) => {
    if (event.target === authModal) authModal.style.display = "none";
    if (event.target === addPopup) addPopup.style.display = "none";
}

document.getElementById("registerUser").onclick = () => {
    let u = userName.value, p = userPass.value;
    if (!u || !p) return authMsg.innerText = "Por favor, preencha todos os campos!";
    if (localStorage.getItem("user_" + u)) return authMsg.innerText = "Usuário já existe.";
    localStorage.setItem("user_" + u, p);
    authMsg.innerText = "Cadastro concluído! Faça login.";
    authMsg.style.color = "green";
    userName.value = "";
    userPass.value = "";
};

document.getElementById("loginUser").onclick = () => {
    let u = userName.value, p = userPass.value;
    if (!u || !p) return authMsg.innerText = "Por favor, preencha todos os campos!";
    if (localStorage.getItem("user_" + u) === p) {
        authMsg.innerText = "Login bem-sucedido!";
        authMsg.style.color = "green";
        authModal.style.display = "none";
        userBtn.textContent = "👤 " + u;
        localStorage.setItem("currentUser", u);
        userName.value = "";
        userPass.value = "";
    } else {
        authMsg.innerText = "Usuário ou senha incorretos.";
        authMsg.style.color = "red";
    }
};

// Verificar se há usuário logado
document.addEventListener("DOMContentLoaded", () => {
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) userBtn.textContent = "👤 " + currentUser;
});

// Função para mostrar notificações
function showNotification(message) {
    const notification = document.createElement("div");
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: var(--accent-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 4px;
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        z-index: 1001;
        animation: slideInRight 0.3s, fadeOut 0.3s 2.7s;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        if (notification.parentNode) notification.parentNode.removeChild(notification);
    }, 3000);
}

// Adicionar CSS para animações
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

// Função para forçar reload das imagens
function reloadImages() {
    const images = document.querySelectorAll('.book-card img');
    images.forEach(img => {
        const src = img.src;
        img.src = '';
        img.src = src;
    });
}

// Função para deletar os livros
function deleteBook(id) {
    if (!confirm("Tem certeza que deseja remover este livro?")) return;

    books = books.filter(book => book.id !== id);
    localStorage.setItem('books', JSON.stringify(books));

    loadHomePage();
    updateRanking();
    showNotification("Livro removido com sucesso!");
}

// Função para editar o livro
function editBook(id) {
    const book = books.find(b => b.id === id);
    if (!book) return;

    // Abre o popup já existente
    addPopup.style.display = "flex";

    // Preenche o formulário com os dados atuais
    title.value = book.title;
    author.value = book.author;
    cover.value = book.cover;
    genre.value = book.genre;
    rating.value = book.rating;
    review.value = book.review;

    // Marca que estamos editando
    addPopup.setAttribute("data-editing", id);
}

// Função para favoritar os livros
function toggleFavorite(id) {
    const book = books.find(b => b.id === id);
    book.favorite = !book.favorite;

    localStorage.setItem('books', JSON.stringify(books));

    loadHomePage();
    updateRanking();
    loadFavoritesPage();

    showNotification(book.favorite ? "Adicionado aos favoritos!" : "Removido dos favoritos!");
}

function loadFavoritesPage() {
    const favList = document.getElementById('favorites-list');
    favList.innerHTML = '';

    const favoriteBooks = books.filter(b => b.favorite);

    if (favoriteBooks.length === 0) {
        favList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">⭐</div>
                <h3>Nenhum favorito ainda</h3>
                <p>Adicione livros clicando na estrela ⭐</p>
            </div>
        `;
        return;
    }

    favoriteBooks.forEach(book => {
        const card = createBookCard(book);
        favList.appendChild(card);
    });
}
