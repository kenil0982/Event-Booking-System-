import { Link } from 'react-router-dom';
import { groupEventsByCity } from '../utils/format';
import Icon from './Icon';

export default function CityCards({ events }) {
  const cities = groupEventsByCity(events).slice(0, 7);
  if (cities.length === 0) return null;

  return (
    <section className="home-section" aria-labelledby="cities-heading">
      <h2 id="cities-heading" className="section-title">
        Explore cities near you
      </h2>
      <div className="city-grid">
        {cities.map(({ city, count }) => (
          <Link key={city} to={`/search?venue=${encodeURIComponent(city)}`} className="city-card">
            <span className="city-icon">
              <Icon name="pin" size={22} />
            </span>
            <span>
              <strong>{city}</strong> <span className="muted">{`${count} event${count === 1 ? '' : 's'}`}</span>
            </span>
          </Link>
        ))}
        <Link to="/search" className="city-card city-card-search">
          <span className="city-icon">
            <Icon name="search" size={22} />
          </span>
          <span>
            <strong>Search all events</strong> <span className="muted">Use smart filters</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
