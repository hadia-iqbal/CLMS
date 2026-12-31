import { useState, useEffect, useCallback } from 'react';
import { getContracts } from '../api/contractApi'; // <- YAHAN SE BACKEND DATA AATA HAI

// Page ke liye "data + loading + error" state manage karta hai
export function useContracts(initialParams = { page: 1, limit: 20 }) {
  const [contracts, setContracts] = useState([]); // backend se aaya data
  const [meta, setMeta] = useState({ page: 1, limit: 20, totalRecords: 0, totalPages: 0 }); // pagination info
  const [params, setParams] = useState(initialParams); // search/filter/page — change hone par naya data fetch hota hai
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useCallback zaroori — warna har render par naya function banega, useEffect loop ban sakta hai
  const fetchContracts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      //  ASAL BACKEND CALL YAHAN
      const result = await getContracts(params);
      if (result.error) {
        setError(result.error);
        setContracts([]);
      } else {
        setContracts(result.data);
        setMeta(result.meta);
      }
    } catch (err) {
      setError('Failed to load contracts');
    } finally {
      setLoading(false);
    }
  }, [params]);

  // Jab bhi params (search/filter/page) change ho, ye automatically dobara chalega
  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // refetch — create/update/revoke ke baad list refresh karne ke liye
  return { contracts, meta, params, setParams, loading, error, refetch: fetchContracts };
}