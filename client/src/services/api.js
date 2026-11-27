import React from 'react';

const API_ROOT = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || '/api';

export async function api(path, options = {}) {
  const { headers: customHeaders, ...fetchOptions } = options;
  const headers = new Headers(customHeaders);
  if (fetchOptions.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_ROOT}${path}`, {
    credentials: 'include',
    ...fetchOptions,
    headers,
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'The request could not be completed.');
  return data;
}

export function useApiData(path) {
  const [state, setState] = React.useState(() => ({ path, data: null, loading: true, error: '' }));

  React.useEffect(() => {
    let active = true;
    setState({ path, data: null, loading: true, error: '' });
    api(path)
      .then((data) => active && setState({ path, data, loading: false, error: '' }))
      .catch((error) => active && setState({ path, data: null, loading: false, error: error.message }));
    return () => { active = false; };
  }, [path]);

  return state.path === path ? state : { data: null, loading: true, error: '' };
}
