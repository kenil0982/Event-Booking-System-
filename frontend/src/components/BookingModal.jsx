import { useEffect, useRef, useState } from 'react';
import { formatCurrency, formatDateTime } from '../utils/format';
import ErrorMessage from './ErrorMessage';

export const MAX_TICKETS_PER_BOOKING = 20;

export default function BookingModal({ event, onConfirm, onClose, submitting = false, error }) {
  const maxTickets = Math.max(1, Math.min(event.availableSeats, MAX_TICKETS_PER_BOOKING));
  const [quantity, setQuantity] = useState(1);
  const [inputError, setInputError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const numericQuantity = Number(quantity);
  const validQuantity = Number.isInteger(numericQuantity) && numericQuantity >= 1;
  const total = validQuantity ? numericQuantity * event.ticketPrice : 0;

  const step = (delta) => {
    setInputError('');
    setQuantity((q) => Math.min(maxTickets, Math.max(1, (Number(q) || 0) + delta)));
  };

  const confirm = (e) => {
    e.preventDefault();
    if (!validQuantity) {
      setInputError('Ticket quantity must be a whole number of at least 1');
      return;
    }
    if (numericQuantity > event.availableSeats) {
      setInputError(`Only ${event.availableSeats} seats are available`);
      return;
    }
    if (numericQuantity > MAX_TICKETS_PER_BOOKING) {
      setInputError(`You can book at most ${MAX_TICKETS_PER_BOOKING} tickets at a time`);
      return;
    }
    onConfirm(numericQuantity);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <h2 id="booking-title">Book tickets</h2>
        <p className="modal-subtitle">
          <strong>{event.name}</strong>
          <br />
          {formatDateTime(event.dateTime)} · {event.venue}
        </p>
        <form onSubmit={confirm} noValidate>
          <label htmlFor="ticket-quantity">Number of tickets</label>
          <div className="quantity-picker">
            <button
              type="button"
              className="btn btn-ghost"
              aria-label="Decrease tickets"
              onClick={() => step(-1)}
              disabled={numericQuantity <= 1}
            >
              −
            </button>
            <input
              ref={inputRef}
              id="ticket-quantity"
              type="number"
              min="1"
              max={maxTickets}
              step="1"
              value={quantity}
              aria-invalid={inputError ? 'true' : 'false'}
              onChange={(e) => {
                setInputError('');
                setQuantity(e.target.value);
              }}
            />
            <button
              type="button"
              className="btn btn-ghost"
              aria-label="Increase tickets"
              onClick={() => step(1)}
              disabled={numericQuantity >= maxTickets}
            >
              +
            </button>
          </div>
          {inputError && <small className="field-error">{inputError}</small>}
          <dl className="booking-summary">
            <div>
              <dt>Price per ticket</dt>
              <dd>{formatCurrency(event.ticketPrice)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd data-testid="booking-total">{formatCurrency(total)}</dd>
            </div>
          </dl>
          <ErrorMessage message={error} />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
