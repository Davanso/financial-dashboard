import { useState, useEffect } from 'react';
import { getFinancialStats, getTransactions, getBudgets, type FinancialStats, type Transaction, type Budget } from '../services/financeApi';

// Hook for fetching financial statistics
export function useFinancialStats(selectedMonth?: string) {
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const data = await getFinancialStats(selectedMonth);
        setStats(data);
        setError(null);
      } catch (err) {
        setError('Failed to load financial statistics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [selectedMonth]);

  return { stats, loading, error, refetch: () => getFinancialStats(selectedMonth).then(setStats) };
}

// Hook for fetching transactions
export function useTransactions(limit?: number, selectedMonth?: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        setLoading(true);
        // Get all transactions first, don't limit in the API call
        let data = await getTransactions();
        
        // Filter by selected month if provided
        if (selectedMonth) {
          const [year, month] = selectedMonth.split('-').map(Number);
          const monthStart = selectedMonth + '-01';
          const monthEnd = new Date(year, month, 0).toISOString().split('T')[0]; // Last day of the month
          
          data = data.filter(t => t.date >= monthStart && t.date <= monthEnd);
        }
        
        // Apply limit after filtering
        if (limit) {
          data = data.slice(0, limit);
        }
        
        setTransactions(data);
        setError(null);
      } catch (err) {
        setError('Failed to load transactions');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchTransactions();
  }, [limit, selectedMonth]);

  const refetch = async () => {
    let data = await getTransactions();
    if (selectedMonth) {
      const [year, month] = selectedMonth.split('-').map(Number);
      const monthStart = selectedMonth + '-01';
      const monthEnd = new Date(year, month, 0).toISOString().split('T')[0];
      data = data.filter(t => t.date >= monthStart && t.date <= monthEnd);
    }
    if (limit) {
      data = data.slice(0, limit);
    }
    setTransactions(data);
  };

  return { transactions, loading, error, refetch };
}

// Hook for fetching budgets
export function useBudgets(selectedMonth?: string) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBudgets() {
      try {
        setLoading(true);
        const data = await getBudgets(selectedMonth);
        setBudgets(data);
        setError(null);
      } catch (err) {
        setError('Failed to load budgets');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchBudgets();
  }, [selectedMonth]);

  const refetch = async () => {
    const data = await getBudgets(selectedMonth);
    setBudgets(data);
  };

  return { budgets, loading, error, refetch };
}
