import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./favorites.css";

function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const user = localStorage.getItem("user");
  const navigate = useNavigate();

  const loadFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`http://localhost:4000/favorites/${user}`);
      setFavorites(res.data);
    } catch (err) {
      setError("Impossible de charger vos favoris");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const deleteFavorite = async (id) => {
    try {
      setDeletingId(id);
      await axios.delete(`http://localhost:4000/favorites/${id}`);
      await loadFavorites();
    } catch (err) {
      setError("Erreur lors de la suppression");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const goToHome = () => {
    navigate("/home");
  };

  if (loading) {
    return (
      <div className="favorites-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de vos favoris...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="favorites-container">
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <button onClick={loadFavorites} className="retry-btn">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-container">
      <div className="favorites-header">
        <div className="header-content">
          <div className="title-section">
            <button onClick={goToHome} className="back-button" aria-label="Retour à l'accueil">
              <span className="back-icon">←</span>
              Back
            </button>
            <span className="star-icon">⭐</span>
            <h1>Mes Favoris</h1>
          </div>
          <div className="stats">
            <span className="count-badge">
              {favorites.length} article{favorites.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Aucun favori pour le moment</h3>
          <p>Commencez à ajouter des articles à vos favoris pour les retrouver ici.</p>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((item) => (
            <article className="favorite-card" key={item._id}>
              <div className="card-header">
                <h3>{item.title}</h3>
                <button
                  onClick={() => deleteFavorite(item._id)}
                  className="delete-btn"
                  disabled={deletingId === item._id}
                  aria-label="Supprimer des favoris"
                >
                  {deletingId === item._id ? (
                    <span className="btn-spinner"></span>
                  ) : (
                    <span className="delete-icon">🗑️</span>
                  )}
                </button>
              </div>
              
              {item.description && (
                <p className="description">{item.description.substring(0, 150)}...</p>
              )}
              
              <div className="card-footer">
                <div className="meta-info">
                  <span className="date-icon">📅</span>
                  <span className="date">
                    {new Date(item.pubDate).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                
                <a 
                  href={item.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="read-link"
                >
                  Lire l'article
                  <span className="link-arrow">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorites;