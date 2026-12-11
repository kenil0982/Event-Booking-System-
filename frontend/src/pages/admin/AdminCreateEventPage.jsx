import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EventForm from '../../components/EventForm';
import { getErrorMessage } from '../../services/api';
import { eventService } from '../../services/eventService';

export default function AdminCreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (payload) => {
    setSubmitting(true);
    setError(null);
    try {
      const event = await eventService.create(payload);
      navigate('/admin/events', { state: { message: `"${event.name}" was created.` } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create the event.'));
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Create event</h1>
      </div>
      <section className="card">
        <EventForm onSubmit={submit} submitLabel="Create event" submitting={submitting} error={error} />
      </section>
    </>
  );
}
