import React, { useState, useEffect } from 'react';
import './App.css'; 

// ==========================================
// 1. SEARCH BAR COMPONENT (Controlled Component)
// ==========================================
function SearchBar({ onSearch }) {
  const [input, setInput] = useState(''); // Controlled input state[cite: 1]

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <input
        type="text"
        placeholder="Search for books by title or author (e.g., 'dune')..."
        value={input}
        onChange={(e) => setInput(e.target.value)} // State drives input value[cite: 1]
        className="search-input"
      />
      <button type="submit" className="search-button">Search</button>
    </form>
  );
}

// ==========================================
// 2. BOOK CARD COMPONENT (Receives Props)
// ==========================================
function BookCard({ book, onSelect }) {
  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
    : 'https://via.placeholder.com/150x220?text=No+Cover';

  return (
    <div className="book-card" onClick={() => onSelect(book)}>
      <img src={coverUrl} alt={`Cover of ${book.title}`} className="book-cover" />
      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">
          <strong>Author:</strong> {book.author_name ? book.author_name.join(', ') : 'Unknown'}
        </p>
        <p className="book-year">
          <strong>First Published:</strong> {book.first_publish_year || 'N/A'}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// 3. BOOK GRID COMPONENT
// ==========================================
function BookGrid({ books, onSelectBook }) {
  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard 
          key={book.key} 
          book={book} 
          onSelect={onSelectBook} 
        />
      ))}
    </div>
  );
}

// ==========================================
// 4. BOOK DETAILS MODAL COMPONENT
// ==========================================
function BookDetailsModal({ book, onClose }) {
  if (!book) return null;

  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
    : 'https://via.placeholder.com/150x220?text=No+Cover';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>&times;</button>
        <div className="modal-body">
          <img src={coverUrl} alt={book.title} className="modal-cover" />
          <div className="modal-info">
            <h2>{book.title}</h2>
            <p><strong>Author(s):</strong> {book.author_name ? book.author_name.join(', ') : 'Unknown'}</p>
            <p><strong>First Published:</strong> {book.first_publish_year || 'N/A'}</p>
            <p><strong>Number of Editions:</strong> {book.edition_count || 'N/A'}</p>
            
            <h3>Subject / Genre Tags:</h3>
            <div className="tags-container">
              {book.subject && book.subject.length > 0 ? (
                book.subject.slice(0, 10).map((tag, index) => (
                  <span key={index} className="tag">{tag}</span>
                ))
              ) : (
                <p className="no-tags">No tags available for this book.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. MAIN APP COMPONENT (State & Side Effects)
// ==========================================
export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    if (!searchQuery) return;

    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}`
        );
        if (!response.ok) {
          throw new Error('Something went wrong while fetching data.');
        }
        const data = await response.json();
        setBooks(data.docs || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [searchQuery]); // Dependency array reacts to query changes[cite: 1]

  return (
    <div className="app-container">
      <header>
        <h1><span className="emoji">📚</span> Open Library Book Explorer</h1>
        <SearchBar onSearch={setSearchQuery} />
      </header>

      <main>
        {/* Conditional Rendering Pipeline[cite: 1] */}
        {loading && <div className="loader">Loading books... Please wait.</div>}
        
        {error && <div className="error-message">⚠️ Error: {error}</div>}
        
        {!loading && !error && searchQuery && books.length === 0 && (
          <div className="empty-state">No books found for "{searchQuery}".</div>
        )}
        
        {!loading && !error && books.length > 0 && (
          <BookGrid books={books} onSelectBook={setSelectedBook} />
        )}
      </main>

      {/* Book details overlay display logic[cite: 1] */}
      {selectedBook && (
        <BookDetailsModal 
          book={selectedBook} 
          onClose={() => setSelectedBook(null)} 
        />
      )}
    </div>
  );
}