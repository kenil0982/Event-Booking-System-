import { Link } from 'react-router-dom';
import { CATEGORIES, getCategoryMeta } from '../utils/categories';

export default function CategoryTiles({ categories = CATEGORIES }) {
  return (
    <nav className="category-tiles" aria-label="Browse categories">
      {categories.map((name) => {
        const meta = getCategoryMeta(name);
        return (
          <Link
            key={name}
            to={`/search?category=${encodeURIComponent(name)}`}
            className="category-tile"
            style={{ '--tile-color': meta.color, '--tile-tint': meta.tint }}
          >
            <span className="category-tile-name">{name}</span>
            <span className="category-tile-art" aria-hidden="true">
              {meta.image && <img src={meta.image} alt="" loading="lazy" />}
              <span className="category-tile-emoji">{meta.emoji}</span>
            </span>
          </Link>
        );
      })}
      <Link to="/search" className="category-tile category-tile-all">
        <span className="category-tile-name">
          <small>View all</small> <strong>Categories</strong>
        </span>
      </Link>
    </nav>
  );
}
