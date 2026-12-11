import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import EventGrid from '../components/EventGrid';
import FilterPanel from '../components/FilterPanel';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { useAsync } from '../hooks/useAsync';
import { eventService } from '../services/eventService';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryString = searchParams.toString();
  const params = Object.fromEntries(searchParams.entries());
  const { name = '', ...filters } = params;

  const { data: events, loading, error } = useAsync(() => eventService.search(params), [queryString]);

  const update = (next) => {
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v != null));
    const query = new URLSearchParams(cleaned).toString();
    navigate(query ? `/search?${query}` : '/search');
  };

  return (
    <div className="page">
      <div className="page-banner">
        <div>
          <Link to="/" className="back-link">
            ← All events
          </Link>
          <h1>Search results</h1>
          <p>Find concerts, comedy, workshops and more by name, venue, date or budget.</p>
        </div>
        <SearchBar initialValue={name} onSearch={(term) => update({ ...filters, name: term })} />
      </div>
      <div className="layout-with-sidebar">
        <aside className="sidebar">
          <h2 className="sidebar-title">Filters</h2>
          <FilterPanel
            key={queryString}
            initialFilters={filters}
            onApply={(next) => update({ name, ...next })}
            onReset={() => update({ name })}
          />
        </aside>
        <section aria-live="polite">
          {loading && <LoadingSpinner label="Searching..." />}
          <ErrorMessage message={error} />
          {!loading && !error && (
            <>
              <p className="result-count">
                {events.length} event{events.length === 1 ? '' : 's'} found
              </p>
              <EventGrid events={events} emptyMessage="No events match your search. Try adjusting your filters." />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
