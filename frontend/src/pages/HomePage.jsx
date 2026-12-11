import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import FilterPanel from '../components/FilterPanel';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { eventService } from '../services/eventService';

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: events, loading, error, reload } = useAsync(() => eventService.list(), []);

  const goToSearch = (params) => {
    const query = new URLSearchParams(params).toString();
    navigate(query ? `/search?${query}` : '/search');
  };

  return (
    <div className="page">
      <section className="hero">
        <h1>Find your next unforgettable experience</h1>
        <p>{user ? `Hi ${user.name.split(' ')[0]}, ` : ''}browse concerts, conferences, comedy and more.</p>
        <SearchBar onSearch={(name) => goToSearch(name ? { name } : {})} />
      </section>
      <div className="layout-with-sidebar">
        <aside className="sidebar">
          <h2 className="sidebar-title">Filters</h2>
          <FilterPanel onApply={goToSearch} onReset={() => {}} />
        </aside>
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading" className="section-title">
            Upcoming events
          </h2>
          {loading && <LoadingSpinner label="Loading events..." />}
          <ErrorMessage message={error} onRetry={reload} />
          {!loading && !error && (
            <EventGrid events={events} emptyMessage="No upcoming events right now. Check back soon!" />
          )}
        </section>
      </div>
    </div>
  );
}
