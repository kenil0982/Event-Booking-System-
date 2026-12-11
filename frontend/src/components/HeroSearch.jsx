import { useState } from 'react';
import { CATEGORIES } from '../utils/categories';
import Icon from './Icon';

export default function HeroSearch({ onSearch, categories = CATEGORIES }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const params = {};
    if (name.trim()) params.name = name.trim();
    if (category) params.category = category;
    onSearch(params);
  };

  return (
    <form className="hero-search" role="search" onSubmit={submit}>
      <Icon name="search" size={20} className="hero-search-icon" />
      <label htmlFor="hero-search-input" className="sr-only">
        Search events
      </label>
      <input
        id="hero-search-input"
        type="search"
        placeholder="Search events, artists, venues..."
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <span className="hero-search-divider" aria-hidden="true" />
      <label htmlFor="hero-search-category" className="sr-only">
        Category
      </label>
      <select id="hero-search-category" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn-primary">
        Search
      </button>
    </form>
  );
}
