import { useState } from 'react';
import { toDateTimeLocal } from '../utils/format';
import { validateEventForm } from '../utils/validation';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

const blank = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  availableSeats: '',
  imageUrl: '',
};

function toFormValues(initial) {
  if (!initial) return blank;
  return {
    eventCode: initial.eventCode ?? '',
    name: initial.name ?? '',
    venue: initial.venue ?? '',
    category: initial.category ?? '',
    dateTime: toDateTimeLocal(initial.dateTime),
    ticketPrice: initial.ticketPrice ?? '',
    availableSeats: initial.availableSeats ?? '',
    imageUrl: initial.imageUrl ?? '',
  };
}

export default function EventForm({ initialValues, onSubmit, submitLabel = 'Save', submitting = false, error }) {
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const nextErrors = validateEventForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      eventCode: values.eventCode.trim(),
      name: values.name.trim(),
      venue: values.venue.trim(),
      category: values.category.trim(),
      dateTime: new Date(values.dateTime).toISOString(),
      ticketPrice: Number(values.ticketPrice),
      availableSeats: Number(values.availableSeats),
      imageUrl: String(values.imageUrl).trim() || null,
    });
  };

  const field = (name, label, type = 'text', extra = {}) => (
    <FormField id={`event-${name}`} label={label} error={errors[name]}>
      {(props) => <input {...props} {...extra} type={type} name={name} value={values[name]} onChange={change} />}
    </FormField>
  );

  return (
    <form className="form form-grid" onSubmit={submit} noValidate>
      <ErrorMessage message={error} />
      {field('eventCode', 'Event code', 'text', { placeholder: 'e.g. MUS-001' })}
      {field('name', 'Event name')}
      {field('venue', 'Venue')}
      {field('category', 'Category', 'text', { list: 'category-options' })}
      <datalist id="category-options">
        {['Music', 'Conference', 'Comedy', 'Sports', 'Theatre', 'Art', 'Food', 'Workshop'].map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {field('dateTime', 'Date and time', 'datetime-local')}
      {field('ticketPrice', 'Ticket price (₹)', 'number', { min: 0, step: '0.01' })}
      {field('availableSeats', 'Available seats', 'number', { min: 0, step: 1 })}
      {field('imageUrl', 'Image URL (optional)', 'url')}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
