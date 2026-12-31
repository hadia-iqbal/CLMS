import { useState, useEffect, useCallback } from 'react';
import { getContractById } from '../api/contractApi';

// Single contract ki poori details fetch karta hai (vendor, owner, documents, renewals)
export function useContractDetails(id) {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContract = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getContractById(id); // 👈 BACKEND CALL
      if (result.error) {
        setError(result.error);
        setContract(null);
      } else {
        setContract(result.data);
      }
    } catch (err) {
      setError('Failed to load contract details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContract();
  }, [fetchContract]);

  return { contract, loading, error, refetch: fetchContract };
}