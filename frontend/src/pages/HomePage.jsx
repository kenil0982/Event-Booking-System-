import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CategoryTabs from '../components/CategoryTabs';
import CategoryTiles from '../components/CategoryTiles';
import CityCards from '../components/CityCards';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import HeroSearch from '../components/HeroSearch';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { eventService } from '../services/eventService';
import { CATEGORIES } from '../utils/categories';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1600&q=70';

const categoryOrder = (c) => {
  const index = CATEGORIES.indexOf(c);
  return index === -1 ? CATEGORIES.length : index;
};

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: events, loading, error, reload } = useAsync(() => eventService.list(), []);
  const [activeCategory, setActiveCategory] = useState('');

  const eventCategories = useMemo(
    () => [...new Set((events ?? []).map((e) => e.category))].sort((a, b) => categoryOrder(a) - categoryOrder(b)),
    [events],
  );
  const visibleEvents = activeCategory ? (events ?? []).filter((e) => e.category === activeCategory) : events;

  const goToSearch = (params) => {
    const query = new URLSearchParams(params).toString();
    navigate(query ? `/search?${query}` : '/search');
  };

  return (
    <div className="page home">
      <section className="hero full-bleed" style={{ '--hero-image': `url(${HERO_IMAGE})` }}>
        <div className="container hero-inner">
          <p className="hero-kicker">{user ? `Hey ${user.name.split(' ')[0]} 👋` : 'Welcome 👋'}</p>
          <h1>
            <span className="hero-accent">Live.</span> Don&apos;t just scroll.
          </h1>
          <p className="hero-sub">Discover the most happening concerts, comedy nights, workshops and festivals around you.</p>
          <HeroSearch onSearch={goToSearch} />
          <ul className="hero-perks">
            <li>⚡ Instant confirmation</li>
            <li>🎟️ Best seats, fair prices</li>
            <li>↩️ Easy cancellation</li>
          </ul>
        </div>
      </section>

      <section className="home-section" aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="section-title">
          Explore by vibe
        </h2>
        <CategoryTiles />
      </section>

      <section className="home-section" aria-labelledby="upcoming-heading">
        <div className="section-head">
          <h2 id="upcoming-heading" className="section-title">
            Trending events <span aria-hidden="true">🤩</span>
          </h2>
          <Link to="/search" className="see-all">
            See all →
          </Link>
        </div>
        {!loading && !error && eventCategories.length > 0 && (
          <CategoryTabs categories={eventCategories} active={activeCategory} onChange={setActiveCategory} />
        )}
        {loading && <LoadingSpinner label="Loading events..." />}
        <ErrorMessage message={error} onRetry={reload} />
        {!loading && !error && (
          <EventGrid events={visibleEvents} emptyMessage="No upcoming events right now. Check back soon!" />
        )}
      </section>

      {!loading && !error && <CityCards events={events} />}

      <section className="promo-banner">
        <div className="promo-copy">
          <h2>Never miss a moment</h2>
          <p>Keep every ticket in one place, get instant confirmations and cancel in a tap if plans change.</p>
          <Link to="/bookings" className="btn btn-light btn-pill">
            View my tickets <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="promo-art" aria-hidden="true">
          <span>🎉</span>
          <span>🎶</span>
          <span>🎭</span>
          <span>🍿</span>
          <span>🎨</span>
        </div>
      </section>
    </div>
  );
}
