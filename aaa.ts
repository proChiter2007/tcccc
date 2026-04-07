// --- Класс 1: Модель книги ---
class BookModel {
    public readonly id: string;
    public readonly createdAt: Date;

    constructor(
        public title: string,
        public author: string
    ) {
        // Генерируем уникальный ID (timestamp + случайное число)
        this.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        this.createdAt = new Date();
    }

    /**
     * Возвращает строку с полной информацией для отображения
     */
    getInfo(): string {
        return `Книга: "${this.title}", Автор: ${this.author}, ID: ${this.id}`;
    }
}

// --- Класс 2: Хранилище книг ---
class BookStorage {
    private books: BookModel[] = [];

    /**
     * Добавляет книгу в массив
     */
    addBook(book: BookModel): void {
        this.books.push(book);
    }

    /**
     * Возвращает копию массива книг
     */
    getBooks(): BookModel[] {
        return [...this.books];
    }

    /**
     * Возвращает количество книг
     */
    getCount(): number {
        return this.books.length;
    }

    /**
     * Проверяет, существует ли книга с таким же названием и автором
     * Сравнение регистронезависимое и с учетом пробелов
     */
    isDuplicate(title: string, author: string): boolean {
        const normalizedInputTitle = title.trim().toLowerCase();
        const normalizedInputAuthor = author.trim().toLowerCase();

        return this.books.some(book => {
            const storedTitle = book.title.trim().toLowerCase();
            const storedAuthor = book.author.trim().toLowerCase();
            return storedTitle === normalizedInputTitle && storedAuthor === normalizedInputAuthor;
        });
    }
}

// --- Класс 3: Управление интерфейсом (UI) ---
class BookApp {
    private storage: BookStorage;
    
    // Элементы DOM
    private titleInput: HTMLInputElement;
    private authorInput: HTMLInputElement;
    private addBtn: HTMLButtonElement;
    private errorDiv: HTMLDivElement;
    private countSpan: HTMLElement;
    private listContainer: HTMLElement;

    constructor() {
        this.storage = new BookStorage();

        // Получаем элементы из DOM
        this.titleInput = document.getElementById('bookTitle') as HTMLInputElement;
        this.authorInput = document.getElementById('bookAuthor') as HTMLInputElement;
        this.addBtn = document.getElementById('addBtn') as HTMLButtonElement;
        this.errorDiv = document.getElementById('errorMessage') as HTMLDivElement;
        this.countSpan = document.getElementById('booksCount') as HTMLElement;
        this.listContainer = document.getElementById('booksList') as HTMLElement;

        // Навешиваем обработчик событий
        this.addBtn.addEventListener('click', () => this.handleAddBook());
    }

    /**
     * Основной метод обработки добавления
     */
    private handleAddBook(): void {
        // Очищаем предыдущие ошибки
        this.hideError();

        const rawTitle = this.titleInput.value;
        const rawAuthor = this.authorInput.value;

        // Нормализуем данные
        const title = this.normalizeString(rawTitle);
        const author = this.normalizeString(rawAuthor);

        // Валидация на пустоту
        if (!title || !author) {
            this.showError('Пожалуйста, заполните оба поля!');
            return;
        }

        // Проверка на дубликат
        if (this.storage.isDuplicate(title, author)) {
            this.showError('Такая книга уже есть в списке');
            return;
        }

        // Создаем модель и добавляем в хранилище
        const newBook = new BookModel(title, author);
        this.storage.addBook(newBook);

        // Обновляем интерфейс
        this.renderBookCard(newBook);
        this.updateCounter();
        this.clearInputs();
    }

    /**
     * Нормализация строки: убирает лишние пробелы
     */
    private normalizeString(str: string): string {
        return str.trim();
    }

    /**
     * Показ сообщения об ошибке
     */
    private showError(message: string): void {
        this.errorDiv.textContent = message;
        this.errorDiv.style.display = 'block';
    }

    /**
     * Скрытие сообщения об ошибке
     */
    private hideError(): void {
        this.errorDiv.style.display = 'none';
        this.errorDiv.textContent = '';
    }

    /**
     * Очистка полей ввода
     */
    private clearInputs(): void {
        this.titleInput.value = '';
        this.authorInput.value = '';
        this.titleInput.focus();
    }

    /**
     * Обновление счетчика книг
     */
    private updateCounter(): void {
        this.countSpan.textContent = this.storage.getCount().toString();
    }

    /**
     * Отрисовка одной карточки книги
     */
    private renderBookCard(book: BookModel): void {
        const card = document.createElement('div');
        card.className = 'book-card';
        
        // Используем метод getInfo() из класса BookModel для части данных
        // Но верстаем красиво через HTML
        card.innerHTML = `
            <h3>${this.escapeHtml(book.title)}</h3>
            <p><strong>Автор:</strong> ${this.escapeHtml(book.author)}</p>
            <p><small>ID: ${book.id}</small></p>
        `;

        this.listContainer.appendChild(card);
    }

    /**
     * Защита от XSS (вставка вредоносного кода через название книги)
     */
    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    new BookApp();
});