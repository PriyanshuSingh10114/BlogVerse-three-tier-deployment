import { useState } from 'react';
import { request } from '../api';
export default function Newsletter() {
  const [action, token] = location.hash.slice(1).split('/');
  const [message, set] = useState('');
  if (!['confirm', 'unsubscribe'].includes(action) || !token) return <p>Invalid link</p>;
  return (
    <section className="p-20">
      <button
        className="border rounded p-4"
        disabled={!!message}
        onClick={async () => {
          try {
            await request('newsletter/' + action, { token });
            set('Subscription updated.');
          } catch (e) {
            set(e.message);
          }
        }}
      >
        {action === 'confirm' ? 'Confirm subscription' : 'Unsubscribe'}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
