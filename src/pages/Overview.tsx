import { Paper, Typography, Box, Card, CardContent, CircularProgress, Alert, MenuItem, TextField, Chip, Table, TableBody, TableCell, TableRow, LinearProgress } from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  CreditCard as CreditCardIcon,
  ShowChart as ShowChartIcon,
} from '@mui/icons-material';

import Grid from '@mui/material/Grid';
import { useFinancialStats, useTransactions, useBudgets } from '../hooks/useFinanceData';
import { useState } from 'react';

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, change, icon, color }: StatCardProps) {
  const isPositive = change >= 0;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        transition: 'all 0.3s',
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-4px)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography color="text.secondary" variant="body2" gutterBottom sx={{ fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 1 }}>
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              borderRadius: 2,
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isPositive ? (
            <TrendingUpIcon sx={{ color: 'success.main', mr: 0.5, fontSize: '1.2rem' }} />
          ) : (
            <TrendingDownIcon sx={{ color: 'error.main', mr: 0.5, fontSize: '1.2rem' }} />
          )}
          <Typography
            variant="body2"
            sx={{
              color: isPositive ? 'success.main' : 'error.main',
              fontWeight: 600,
            }}
          >
            {isPositive ? '+' : ''}{change}%
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            vs mês anterior
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Overview() {
  // Month selector state
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  
  // Fetch data with selected month
  const { stats, loading, error } = useFinancialStats(selectedMonth);
  const { transactions } = useTransactions(5, selectedMonth); // Get last 5 transactions
  const { budgets } = useBudgets(selectedMonth);
  
  // Generate last 12 months for selector
  const getMonthOptions = () => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = date.toISOString().slice(0, 7);
      const label = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      months.push({ value, label: label.charAt(0).toUpperCase() + label.slice(1) });
    }
    return months;
  };

  const formatDate = (dateString: string) => {
    // Parse date as local date to avoid timezone issues
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'short' 
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Show error state
  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  // Build stats array from API data
  const statsData = stats ? [
    {
      title: 'Saldo Total',
      value: formatCurrency(stats.totalBalance),
      change: stats.balanceChange,
      icon: <AccountBalanceIcon sx={{ color: 'white' }} />,
      color: '#1976d2',
    },
    {
      title: 'Receitas',
      value: formatCurrency(stats.totalIncome),
      change: stats.incomeChange,
      icon: <TrendingUpIcon sx={{ color: 'white' }} />,
      color: '#2e7d32',
    },
    {
      title: 'Despesas',
      value: formatCurrency(stats.totalExpenses),
      change: stats.expensesChange,
      icon: <TrendingDownIcon sx={{ color: 'white' }} />,
      color: '#d32f2f',
    },
    {
      title: 'Investimentos',
      value: formatCurrency(stats.totalInvestments),
      change: stats.investmentsChange,
      icon: <ShowChartIcon sx={{ color: 'white' }} />,
      color: '#9c27b0',
    },
    {
      title: 'Cartões de Crédito',
      value: formatCurrency(stats.creditCards),
      change: stats.creditCardsChange,
      icon: <CreditCardIcon sx={{ color: 'white' }} />,
      color: '#ed6c02',
    },
  ] : [];

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
            Visão Geral
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Bem-vindo de volta! Aqui está o resumo das suas finanças.
          </Typography>
        </Box>
        
        <TextField
          select
          size="small"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          sx={{ 
            minWidth: 200,
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
            }
          }}
        >
          {getMonthOptions().map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <Grid container spacing={3}>
        {statsData.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 2.4 }}>
            <StatCard {...stat} />
          </Grid>
        ))}

        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              height: 400,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'auto',
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Transações Recentes
            </Typography>
            
            {transactions && transactions.length > 0 ? (
              <Table size="small">
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id} sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {transaction.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(transaction.date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={transaction.category} 
                          size="small" 
                          sx={{ fontSize: '0.7rem' }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 600,
                            color: transaction.type === 'income' 
                              ? 'success.main' 
                              : transaction.type === 'investment' 
                              ? 'info.main' 
                              : 'error.main'
                          }}
                        >
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 8 }}>
                Nenhuma transação recente encontrada.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              height: 400,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'auto',
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Resumo do Orçamento
            </Typography>
            
            {budgets && budgets.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {budgets.slice(0, 4).map((budget) => {
                  const percentage = (budget.spent / budget.amount) * 100;
                  const getColor = () => {
                    if (percentage >= 90) return 'error';
                    if (percentage >= 70) return 'warning';
                    return 'success';
                  };
                  
                  return (
                    <Box key={budget.id}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {budget.category}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.min(percentage, 100)} 
                        color={getColor()}
                        sx={{ height: 6, borderRadius: 1 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {percentage.toFixed(0)}% utilizado
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 8 }}>
                Nenhum orçamento configurado ainda.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
