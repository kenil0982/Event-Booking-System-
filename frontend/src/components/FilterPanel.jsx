import { useState } from 'react';
import { validateFilters } from '../utils/validation';
import FormField from './FormField';

export const CATEGORIES = ['Music', 'Conference', 'Comedy', 'Sports', 'Theatre', 'Art', 'Food', 'Workshop'];

const empty = { venue: '', category: '', startDate: '', endDate: '', minPrice: '', maxPrice: '' };

export default function FilterPanel({ initialFilters = {}, onApply, onReset }) {
  const [values, setValues] = useState({ ...empty, ...initialFilters });
  const [errors, setErrors] = useState({});

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const apply = (e) => {
    e.preventDefault();
    const nextErrors = validateFilters(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const filters = Object.fromEntries(
      Object.entries(values)
        .filter(([key]) => key in empty)
        .map(([k, v]) => [k, String(v).trim()])
        .filter(([, v]) => v !== ''),
    );
    onApply(filters);
  };

  const reset = () => {
    setValues(empty);
    setErrors({});
    onReset();
  };

  return (
    <form className="filter-panel" onSubmit={apply} noValidate aria-label="Filter events">
      <FormField id="filter-category" label="Category">
        {(props) => (
          <select {...props} name="category" value={values.category} onChange={change}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField id="filter-venue" label="Venue">
        {(props) => <input {...props} name="venue" placeholder="Any venue" value={values.venue} onChange={change} />}
      </FormField>
      <FormField id="filter-start" label="From date" error={errors.startDate}>
        {(props) => <input {...props} type="date" name="startDate" value={values.startDate} onChange={change} />}
      </FormField>
      <FormField id="filter-end" label="To date" error={errors.endDate}>
        {(props) => <input {...props} type="date" name="endDate" value={values.endDate} onChange={change} />}
      </FormField>
      <FormField id="filter-min" label="Min price (₹)" error={errors.minPrice}>
        {(props) => (
          <input {...props} type="number" min="0" name="minPrice" value={values.minPrice} onChange={change} />
        )}
      </FormField>
      <FormField id="filter-max" label="Max price (₹)" error={errors.maxPrice}>
        {(props) => (
          <input {...props} type="number" min="0" name="maxPrice" value={values.maxPrice} onChange={change} />
        )}
      </FormField>
      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">
          Apply filters
        </button>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Reset
        </button>
      </div>
    </form>
  );
}
