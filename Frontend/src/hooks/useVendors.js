import { useState, useEffect, useCallback } from 'react';
import { getVendors } from '../api/vendorApi'; // <- YAHAN SE BACKEND DATA AATA HAI

// Page ke liye "data + loading + error" state manage karta hai
export function useVendors(initialParams = { page: 1, limit: 20 }) {
  const [vendors, setVendors] = useState([]); // backend se aaya hua data
  const [meta, setMeta] = useState({ page: 1, limit: 20, totalRecords: 0, totalPages: 0 }); // pagination info
  const [params, setParams] = useState(initialParams); // search/page — change hone par naya data fetch hota hai
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // YAHAN ASAL BACKEND CALL HO RAHI HAI
      const result = await getVendors(params);
      if (result.error) {
        setError(result.error);
        setVendors([]);
      } else {
        setVendors(result.data);
        setMeta(result.meta);
      }
    } catch (err) {
      setError('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  }, [params]);

  // params (search/page) change hote hi automatically dobara fetch
  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // refetch — create/update/delete ke baad list refresh karne ke liye
  return { vendors, meta, params, setParams, loading, error, refetch: fetchVendors };
}