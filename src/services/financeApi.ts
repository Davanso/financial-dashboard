import { supabase } from '../lib/supabase';

// Helper function to get current user ID
async function getCurrentUserId(): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id || null;
}

// Type definitions for your database tables
export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'investment';
  amount: number;
  category: string;
  description: string;
  date: string;
  payment_method?: string;
  installment_id?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  spent: number;
  month: string;
}

export interface FinancialStats {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  totalInvestments: number;
  creditCards: number;
  balanceChange: number;
  incomeChange: number;
  expensesChange: number;
  investmentsChange: number;
  creditCardsChange: number;
}

// Calculate financial statistics from transactions for a specific month
export async function getFinancialStats(selectedMonth?: string): Promise<FinancialStats | null> {
  try {
    // Calculate date ranges
    let currentMonthStart: string;
    let currentMonthEnd: string;
    let lastMonthStart: string;
    let lastMonthEnd: string;
    
    if (selectedMonth) {
      // selectedMonth is in format "YYYY-MM"
      currentMonthStart = selectedMonth + '-01';
      const [year, month] = selectedMonth.split('-').map(Number);
      // Get last day of current month
      currentMonthEnd = new Date(year, month, 0).toISOString().split('T')[0];
      
      // Get last month range
      const lastMonthDate = new Date(year, month - 2, 1); // month-2 because months are 0-indexed
      lastMonthStart = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth(), 1).toISOString().split('T')[0];
      lastMonthEnd = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0).toISOString().split('T')[0];
    } else {
      const now = new Date();
      currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
      lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
      lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
    }
    
    // Get current month transactions
    const { data: currentMonthTxns, error: currentError } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', currentMonthStart)
      .lte('date', currentMonthEnd);

    if (currentError) throw currentError;

    // Get last month transactions
    const { data: lastMonthTxns, error: lastError } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', lastMonthStart)
      .lte('date', lastMonthEnd);

    if (lastError) throw lastError;

    // Calculate totals for current month only (not cumulative)
    const totalIncome = currentMonthTxns
      ?.filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const totalExpenses = currentMonthTxns
      ?.filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const totalBalance = totalIncome - totalExpenses;

    // Calculate current month totals
    const currentMonthIncome = currentMonthTxns
      ?.filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const currentMonthExpenses = currentMonthTxns
      ?.filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    // Calculate last month totals
    const lastMonthIncome = lastMonthTxns
      ?.filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const lastMonthExpenses = lastMonthTxns
      ?.filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    // Calculate investments totals
    const currentMonthInvestments = currentMonthTxns
      ?.filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const lastMonthInvestments = lastMonthTxns
      ?.filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    // Calculate percentage changes
    const incomeChange = lastMonthIncome > 0 
      ? ((currentMonthIncome - lastMonthIncome) / lastMonthIncome) * 100 
      : 0;

    const expensesChange = lastMonthExpenses > 0 
      ? ((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100 
      : 0;

    const investmentsChange = lastMonthInvestments > 0
      ? ((currentMonthInvestments - lastMonthInvestments) / lastMonthInvestments) * 100
      : 0;

    const lastMonthBalance = lastMonthIncome - lastMonthExpenses - lastMonthInvestments;
    const currentMonthBalance = currentMonthIncome - currentMonthExpenses - currentMonthInvestments;
    const balanceChange = lastMonthBalance > 0 
      ? ((currentMonthBalance - lastMonthBalance) / lastMonthBalance) * 100 
      : 0;

    // Credit cards calculation based on payment method
    
    const creditCardTxns = currentMonthTxns?.filter(t => {
      if (t.type !== 'expense' || !t.payment_method) {
        return false;
      }
      const method = t.payment_method.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const isCredit = method.includes('credito') || method.includes('cartao de credito');
      return isCredit;
    });
    
    const creditCards = creditCardTxns?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const lastMonthCreditCards = lastMonthTxns
      ?.filter(t => {
        if (t.type !== 'expense' || !t.payment_method) return false;
        const method = t.payment_method.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return method.includes('credito') || method.includes('cartao de credito');
      })
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

    const creditCardsChange = lastMonthCreditCards > 0
      ? ((creditCards - lastMonthCreditCards) / lastMonthCreditCards) * 100
      : 0;

    return {
      totalBalance,
      totalIncome,
      totalExpenses,
      totalInvestments: currentMonthInvestments,
      creditCards,
      balanceChange: Number(balanceChange.toFixed(2)),
      incomeChange: Number(incomeChange.toFixed(2)),
      expensesChange: Number(expensesChange.toFixed(2)),
      investmentsChange: Number(investmentsChange.toFixed(2)),
      creditCardsChange: Number(creditCardsChange.toFixed(2)),
    };
  } catch (error) {
    console.error('Error calculating financial stats:', error);
    return null;
  }
}

// Fetch all transactions
export async function getTransactions(limit?: number): Promise<Transaction[]> {
  try {
    let query = supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }
}

// Add a new expense transaction
export async function addExpense(expense: Omit<Transaction, 'id' | 'created_at' | 'type'>) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert([{ ...expense, type: 'expense', user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adding expense:', error);
    return { data: null, error };
  }
}

// Add a new income transaction
export async function addIncome(income: Omit<Transaction, 'id' | 'created_at' | 'type'>) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert([{ ...income, type: 'income', user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adding income:', error);
    return { data: null, error };
  }
}

// Add a new investment transaction
export async function addInvestment(investment: Omit<Transaction, 'id' | 'created_at' | 'type'>) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert([{ ...investment, type: 'investment', user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adding investment:', error);
    return { data: null, error };
  }
}

// Fetch budgets with calculated spent from transactions
export async function getBudgets(selectedMonth?: string): Promise<Budget[]> {
  try {
    // Parse selected month or use current month
    let monthStart: string;
    let monthEnd: string;
    
    if (selectedMonth) {
      // selectedMonth is in format "YYYY-MM"
      monthStart = selectedMonth + '-01';
      const [year, month] = selectedMonth.split('-').map(Number);
      monthEnd = new Date(year, month, 0).toISOString().split('T')[0];
    } else {
      const now = new Date();
      monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    }

    // Fetch budgets for the selected month
    let query = supabase
      .from('budgets')
      .select('*')
      .order('category', { ascending: true });

    if (selectedMonth) {
      query = query.eq('month', selectedMonth);
    }

    const { data: budgets, error: budgetsError } = await query;
    if (budgetsError) throw budgetsError;

    // Fetch transactions for the selected month
    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('*')
      .eq('type', 'expense')
      .gte('date', monthStart)
      .lte('date', monthEnd);

    if (transactionsError) throw transactionsError;

    // Calculate spent for each budget from actual transactions
    const budgetsWithSpent = (budgets || []).map(budget => {
      const categoryTransactions = transactions?.filter(t => t.category === budget.category) || [];
      const spent = categoryTransactions.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      
      return {
        ...budget,
        spent,
      };
    });

    return budgetsWithSpent;
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return [];
  }
}

// Update or create a budget
export async function upsertBudget(budget: Omit<Budget, 'id'>) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('budgets')
      .upsert([{ ...budget, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating budget:', error);
    return { data: null, error };
  }
}

// Delete a transaction
export async function deleteTransaction(id: string) {
  try {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return { error };
  }
}

// Delete a budget
export async function deleteBudget(id: string) {
  try {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting budget:', error);
    return { error };
  }
}

// Update budget spent amount
export async function updateBudgetSpent(id: string, spent: number) {
  try {
    const { data, error } = await supabase
      .from('budgets')
      .update({ spent })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating budget spent:', error);
    return { data: null, error };
  }
}
