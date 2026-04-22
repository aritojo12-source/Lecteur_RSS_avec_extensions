import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./main.css";
//import "./App.css";

function Home() {

  const [articles, setArticles] = useState([]);
  const [url, setUrl] = useState("http://feeds.bbci.co.uk/news/rss.xml");

  const [dark, setDark] = useState(false);
  const [history, setHistory] = useState([]);

  const navigate = useNavigate();

  // vérifier login + charger historique
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/login");
      return;
    }

    const savedHistory = localStorage.getItem("rssHistory");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDark(true);
    }

    getArticles();
  }, []);

  // appliquer dark mode
  useEffect(() => {
    if (dark) {
      document.body.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  const getArticles = async () => {
    try {
      const res = await axios.get(`http://localhost:4000/home?url=${url}`);
      setArticles(res.data);

      if (!history.includes(url)) {
        const newHistory = [url, ...history].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem("rssHistory", JSON.stringify(newHistory));
      }

    } catch (error) {
      console.log(error);
    }
  };

  // supprimer historique
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("rssHistory");
  };

  // logout
  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const user = localStorage.getItem("user");

  const addFavorite = async (article) => {
  const user = localStorage.getItem("user");

  try {

     axios.post("http://localhost:4000/favorites", {
      user: user,
      title: article.title,
      link: article.link,
      pubDate: article.pubDate
    });

    alert("Ajouté aux favoris ⭐");
  } catch (error) {
    console.log(error);
    }
  };

  return (
    <div className="container">

      <div className="top-bar">
        <h1 className="title">RSS Reader</h1>

        <div>
          <span style={{marginRight:"10px"}}>
            👤 {user}
          </span>

          <button
            className="dark-btn"
            onClick={() => setDark(!dark)}
          >
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button onClick={() => navigate("/favorites")}>⭐ Favoris</button>

          <button
            onClick={logout}
            style={{marginLeft:"10px"}}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Input RSS */}
      <div className="search">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Entrer URL RSS..."
        />

        <button onClick={getArticles}>
          Load
        </button>
      </div>

      {/* Historique */}
      <div className="history-container">

        <div className="history-header">
          <h3>Historique</h3>
          <button className="clear-btn" onClick={clearHistory}>
            🗑 Delete
          </button>
        </div>

        <div className="history">
          {history.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                setUrl(item);
                setTimeout(getArticles, 200);
              }}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      <div className="grid">
        {articles.map((article, index) => (
          <div className="card" key={index}>

            {article.image && (
              <img
                src={article.image}
                alt=""
                className="card-image"
              />
            )}

            <div className="card-body">
              <h3>{article.title}</h3>
              <p>{new Date(article.pubDate).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}</p>
              <a
                href={article.link}
                target="_blank"
                rel="noreferrer"
              >
                Lire l'article
              </a>
              <button onClick={() => addFavorite(article)}>⭐ Favori</button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

export default Home;
