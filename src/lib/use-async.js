import { useEffect, useState } from "react";
import { beginLoad, endLoad } from "@/lib/prerender";

// Tiny data-loading hook that replaces server-component awaits.
// `fn` is an async function returning the data; re-runs when `deps` change.
// Returns { data, loading }. On a thrown error, data is null.
// Every load is counted so the build-time prerender waits for the data
// before saving the page (src/lib/prerender.js).
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true });
  useEffect(() => {
    let active = true;
    let settled = false;
    const settle = () => {
      if (!settled) {
        settled = true;
        endLoad();
      }
    };
    beginLoad();
    setState((s) => (s.loading ? s : { data: s.data, loading: true }));
    Promise.resolve()
      .then(fn)
      .then((data) => active && setState({ data, loading: false }))
      .catch((err) => {
        console.error(err);
        if (active) setState({ data: null, loading: false });
      })
      .finally(settle);
    return () => {
      active = false;
      settle();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
