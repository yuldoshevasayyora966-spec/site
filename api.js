export const API = '/api';     // was 'http://localhost:3000/api'

/**
 * Fetch all guestbook messages from the API.
 * @returns {Promise<Array<{id: number, name: string, message: string, created_at: string}>>}
 */
export async function getMessages() {
  const res = await fetch(`${API}/messages`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

/**
 * Post a new guestbook message to the API.
 * @param {string} name
 * @param {string} message
 * @returns {Promise<{id: number, name: string, message: string, created_at: string}>}
 */
export async function postMessage(name, message) {
  const res = await fetch(`${API}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, message })
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}
