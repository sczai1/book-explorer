import React, { useState, useEffect } from "react";
import "./App.css";

const POPULAR_GENRES = [
  { id: "fiction", title: "Classical & Historical Fiction", query: "subject:fiction" },
  { id: "mystery", title: "Mystery, Noir & Thrillers", query: "subject:mystery" },
  { id: "scifi", title: "Sci-Fi & Speculative Fantasy", query: "subject:science_fiction" }
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [genreData, setGenreData] = useState({});
  const [expandedGenres, setExpandedGenres] = useState({});

  useEffect(() => {
    const fetchGenreData = async () => {
      const cache = {};
      for (const genre of POPULAR_GENRES) {
        try {
          const response = await fetch(`https://openlibrary.org/search.json?q=${genre.query}&limit=12`);
          const data = await response.json();
          cache[genre.id] = data.docs || [];
        } catch (err) {
          console.error(err);
        }
      }
      setGenreData(cache);
    };
    fetchGenreData();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}&limit=12`);
      const data = await response.json();
      setSearchResults(data.docs || []);
    } catch (err) {
      setError("Failed to query the archives. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSearchQuery("");
    setSearchResults([]);
    setHasSearched(false);
  };

  const toggleGenreExpand = (genreId) => {
    setExpandedGenres(prev => ({
      ...prev,
      [genreId]: !prev[genreId]
    }));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">What book are you looking for?</h1>
        <p className="app-subtitle">A dedicated cataloguing engine for researchers, scholars, and serious bibliophiles.</p>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!e.target.value) {
                setSearchResults([]);
                setHasSearched(false);
              }
            }}
            placeholder="Query by title, historical author, or system code..."
            className="search-input"
          />
          <button type="submit" className="search-button">
            Search Archive
          </button>
        </form>
      </header>

      <main className="main-content">
        {isLoading && <div className="status-text text-sepia">Consulting indexes...</div>}
        {error && <div className="status-text text-red">{error}</div>}

        {!isLoading && !error && hasSearched && searchResults.length === 0 && (
          <div className="empty-state-container">
            <p className="empty-state-text">No books found.</p>
            <button onClick={handleReset} className="empty-state-button">Return to Ledger</button>
          </div>
        )}

        {!isLoading && !error && searchResults.length > 0 && (
          <div className="results-section">
            <div className="results-header">
              <h2>Archival Search Results</h2>
              <button onClick={handleReset} className="clear-button">Reset Query</button>
            </div>
            <div className="book-grid">
              {searchResults.map((book) => (
                <BookCard key={book.key} book={book} onSelect={setSelectedBook} />
              ))}
            </div>
          </div>
        )}

        {!isLoading && !error && !hasSearched && (
          <div className="shelves-container">
            {POPULAR_GENRES.map((genre) => {
              const isExpanded = expandedGenres[genre.id];
              const booksToShow = genreData[genre.id] 
                ? (isExpanded ? genreData[genre.id].slice(0, 9) : genreData[genre.id].slice(0, 3)) 
                : [];

              return (
                <div key={genre.id} className="genre-shelf">
                  <div className="shelf-header">
                    <h2>{genre.title}</h2>
                    <button onClick={() => toggleGenreExpand(genre.id)} className="toggle-button">
                      {isExpanded ? "Collapse Collection ──" : "Expand Collection ──"}
                    </button>
                  </div>

                  {isExpanded ? (
                    <div className="book-grid">
                      {booksToShow.map((book) => (
                        <BookCard key={book.key} book={book} onSelect={setSelectedBook} />
                      ))}
                    </div>
                  ) : (
                    <div className="shelf-scroll">
                      {booksToShow.map((book) => (
                        <div key={book.key} className="shelf-item">
                          <BookCard book={book} onSelect={setSelectedBook} />
                        </div>
                      ))}
                      {booksToShow.length === 0 && <div className="loading-text">Loading ledger section...</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {selectedBook && <BookDetailsModal book={selectedBook} onClose={() => setSelectedBook(null)} />}
    </div>
  );
}

function BookCard({ book, onSelect }) {
  const coverUrl = book.cover_i 
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` 
    : "https://via.placeholder.com/360x460?text=No+Archived+Cover";

  return (
    <div onClick={() => onSelect(book)} className="book-card">
      <div className="card-image-wrapper">
        <img src={coverUrl} alt={book.title} className="card-image" />
      </div>
      <div className="card-info">
        <div>
          <h4 className="card-title">{book.title}</h4>
          <p className="card-author">{book.author_name ? book.author_name[0] : "Anonymous Scholar"}</p>
        </div>
        <div className="card-meta">
          <span className="meta-label">Reg. Year:</span>
          <span className="card-year">{book.first_publish_year || "Unknown"}</span>
        </div>
      </div>
    </div>
  );
}

function BookDetailsModal({ book, onClose }) {
  const coverUrl = book.cover_i 
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg` 
    : "https://via.placeholder.com/200x300?text=No+Archived+Cover";

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={onClose} className="close-button">✕</button>
        <div className="modal-image-wrapper">
          <img src={coverUrl} alt={book.title} className="modal-image" />
        </div>
        <div className="modal-details">
          <div className="modal-badge">Registry Entry</div>
          <h2 className="modal-title">{book.title}</h2>
          <p className="modal-author">Authored by: {book.author_name ? book.author_name.join(", ") : "Unknown"}</p>
          <hr className="modal-divider" />
          <p className="modal-info-text"><strong>First Printing:</strong> {book.first_publish_year || "Antiquity"}</p>
          <p className="modal-info-text"><strong>Known Editions:</strong> {book.edition_count || "1"}</p>
          
          {book.subject && (
            <div className="modal-genres">
              <p className="genres-heading">Subject Classifications:</p>
              <div className="tags-container">
                {book.subject.slice(0, 4).map((sub, index) => (
                  <span key={index} className="genre-tag">{sub}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}