import { useEffect, useState } from 'react';
import { opportunitiesApi } from '../api/client';

export function useOpportunities({ page, search, domain, location, experience, limit = 9 }) {
  const [state, setState] = useState({
    data: [],
    facets: { domains: [] },
    pagination: { page: 1, pages: 1, total: 0 },
    loading: true,
    error: '',
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    opportunitiesApi
      .list({
        page,
        limit,
        search: search || undefined,
        domain: domain || undefined,
        location: location || undefined,
        experience: experience || undefined,
      })
      .then((res) => {
        if (cancelled) return;
        setState({
          data: res.data,
          facets: res.facets || { domains: [] },
          pagination: res.pagination,
          loading: false,
          error: '',
        });
      })
      .catch((e) => {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false, error: e.userMessage }));
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, domain, location, experience, limit]);

  return state;
}

export function useOpportunity(id) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: '' });
    opportunitiesApi
      .get(id)
      .then((data) => !cancelled && setState({ data, loading: false, error: '' }))
      .catch((e) => !cancelled && setState({ data: null, loading: false, error: e.userMessage }));
    return () => {
      cancelled = true;
    };
  }, [id]);
  return state;
}
