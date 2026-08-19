const API_BASE = import.meta.env.VITE_API_BASE || (typeof window !== 'undefined' && window.location.hostname === 'localhost' ? 'http://localhost:3001/api' : '/api');

export async function fetchSection(section) {
  try {
    const res = await fetch(`${API_BASE}/${section}`);
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    console.error(`Failed to fetch ${section}:`, err);
    return null;
  }
}

export async function updateSection(section, data) {
  try {
    const res = await fetch(`${API_BASE}/${section}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (err) {
    console.error(`Failed to update ${section}:`, err);
    return null;
  }
}

export async function uploadImage(endpoint, file, extraFields = {}) {
  try {
    const formData = new FormData();
    formData.append('image', file);
    Object.entries(extraFields).forEach(([key, val]) => formData.append(key, val));
    const res = await fetch(`${API_BASE}/${endpoint}`, { method: 'POST', body: formData });
    return await res.json();
  } catch (err) {
    console.error(`Failed to upload image:`, err);
    return null;
  }
}

export async function submitRSVP(data) {
  try {
    const res = await fetch(`${API_BASE}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (err) {
    console.error('RSVP submission error:', err);
    return { success: false, errors: { name: 'Something went wrong. Please try again.' } };
  }
}

export { API_BASE };
