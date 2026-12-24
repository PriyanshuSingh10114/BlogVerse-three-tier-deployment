import { useEffect, useState } from 'react';
export async function request(path, body, signal) {
  const res = await fetch('/api/' + path, {
    signal,
    ...(body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  if (!res.ok)
    throw Error(
      res.status === 404
        ? 'Not found'
        : res.status === 429
          ? 'Too many requests. Please wait.'
          : 'Service unavailable. Please try again later.'
    );
  return res.json();
}
export function useApi(path, delay = 0) {
  const [result, set] = useState({});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        request(path, null, controller.signal)
          .then((data) => {
            if (!controller.signal.aborted) set({ ...data, path });
          })
          .catch((e) => {
            if (!controller.signal.aborted) set({ error: e.message, path });
          }),
      delay
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, delay]);
  return result.path === path ? result : { loading: !!path };
}
