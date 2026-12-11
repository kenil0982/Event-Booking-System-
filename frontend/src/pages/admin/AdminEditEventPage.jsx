import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import EventForm from '../../components/EventForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAsync } from '../../hooks/useAsync';
import { getErrorMessage } from '../../services/api';
import { eventService } from '../../services/eventService';

export default function AdminEditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: event, loading, error } = useAsync(() => eventService.get(id), [id]);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const submit = async (payload) => {
    setSubmitting(true);
    setSaveError(null);
    try {
      const updated = await eventService.update(id, payload);
      navigate('/admin/events', { state: { message: `"${updated.name}" was updated.` } });
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Could not update the event.'));
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Edit event</h1>
      </div>
      {loading && <LoadingSpinner label="Loading event..." />}
      <ErrorMessage message={error} />
      {event && (
        <section className="card">
          <EventForm
            initialValues={event}
            onSubmit={submit}
            submitLabel="Save changes"
            submitting={submitting}
            error={saveError}
          />
        </section>
      )}
    </>
  );
}
