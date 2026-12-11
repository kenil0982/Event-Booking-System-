import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmationDialog from '../components/ConfirmationDialog';

describe('ConfirmationDialog', () => {
  it('renders nothing when closed', () => {
    render(<ConfirmationDialog open={false} title="Delete?" onConfirm={jest.fn()} onCancel={jest.fn()} />);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('confirms and cancels', async () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(
      <ConfirmationDialog
        open
        title="Cancel booking?"
        message="Tickets will be released."
        confirmLabel="Yes, cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole('alertdialog', { name: 'Cancel booking?' })).toHaveTextContent(
      'Tickets will be released.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }));
    expect(onConfirm).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /go back/i }));
    expect(onCancel).toHaveBeenCalled();
  });

  it('closes on Escape', async () => {
    const onCancel = jest.fn();
    render(<ConfirmationDialog open title="Sure?" onConfirm={jest.fn()} onCancel={onCancel} />);

    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalled();
  });
});
