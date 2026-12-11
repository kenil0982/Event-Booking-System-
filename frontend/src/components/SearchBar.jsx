import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, initialValue = '' }) {
  const [term, setTerm] = useState(initialValue);

  useEffect(() => setTerm(initialValue), [initialValue]);

  const submit = (e) => {
    e.preventDefault();
    onSearch(term.trim());
  };

  return (
    <form className="search-bar" role="search" onSubmit={submit}>
      <label htmlFor="event-search" className="sr-only">
        Search events
      </label>
      <input
        id="event-search"
        type="search"
        placeholder="Search events by name..."
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        Search
      </button>
    </form>
  );
}
