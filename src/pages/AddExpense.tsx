import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Snackbar,
  Alert,
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import Grid from '@mui/material/Grid';
import { addExpense, addInvestment } from '../services/financeApi';

const categories = [
  'Alimentação',
  'Assinaturas',
  'Compras',
  'Contas e Utilidades',
  'Cuidados Pessoais',
  'Educação',
  'Entretenimento',
  'Investimentos',
  'Mercado',
  'Outros',
  'Saúde',
  'Transporte',
  'Viagens',
];

const paymentMethods = [
  'Cartão de Crédito',
  'Cartão de Débito',
  'Carteira Digital',
  'Dinheiro',
  'Transferência Bancária',
];

interface ExpenseFormData {
  amount: string;
  category: string;
  date: string;
  description: string;
  paymentMethod: string;
}

// Helper functions for date conversion
const convertISOToBRDate = (isoDate: string): string => {
  // Convert YYYY-MM-DD to DD/MM/YYYY
  const parts = isoDate.split('-');
  if (parts.length !== 3) return '';
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const convertBRDateToISO = (brDate: string): string => {
  // Convert DD/MM/YYYY to YYYY-MM-DD
  const parts = brDate.split('/');
  if (parts.length !== 3) return '';
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

export default function AddExpense() {
  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: '',
    category: '',
    date: convertISOToBRDate(new Date().toISOString().split('T')[0]),
    description: '',
    paymentMethod: '',
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatCurrency = (value: string) => {
    // Remove non-digits
    const numbers = value.replace(/\D/g, '');
    if (!numbers) return '';
    
    // Convert to cents and format
    const amount = parseInt(numbers) / 100;
    return amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatDateBR = (value: string) => {
    // Remove non-digits
    const numbers = value.replace(/\D/g, '');
    if (!numbers) return '';
    
    // Format as DD/MM/YYYY
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 4) return numbers.slice(0, 2) + '/' + numbers.slice(2);
    return numbers.slice(0, 2) + '/' + numbers.slice(2, 4) + '/' + numbers.slice(4, 8);
  };

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(event.target.value);
    setFormData({
      ...formData,
      amount: formatted,
    });
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDateBR(event.target.value);
    setFormData({
      ...formData,
      date: formatted,
    });
  };

  const handleChange = (field: keyof ExpenseFormData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Parse Brazilian format to number
      const amountNumber = parseFloat(formData.amount.replace(/\./g, '').replace(',', '.'));
      // Convert BR date to ISO format
      const isoDate = convertBRDateToISO(formData.date);
      
      const transactionData = {
        amount: amountNumber,
        category: formData.category,
        description: formData.description || '',
        date: isoDate,
        payment_method: formData.paymentMethod || '',
      };

      // Check if it's an investment based on category
      const isInvestment = formData.category === 'Investimentos';
      
      const { error: apiError } = isInvestment 
        ? await addInvestment(transactionData)
        : await addExpense(transactionData);
      
      if (apiError) {
        throw new Error(isInvestment ? 'Falha ao adicionar investimento' : 'Falha ao adicionar despesa');
      }
      
      setShowSuccess(true);
      
      // Reset form
      setFormData({
        amount: '',
        category: '',
        date: convertISOToBRDate(new Date().toISOString().split('T')[0]),
        description: '',
        paymentMethod: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar despesa');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      amount: '',
      category: '',
      date: convertISOToBRDate(new Date().toISOString().split('T')[0]),
      description: '',
      paymentMethod: '',
    });
  };

  const handleCloseSnackbar = () => {
    setShowSuccess(false);
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 100px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'primary' }}>
            Adicionar Despesa
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Registre uma nova transação de despesa
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            transition: 'box-shadow 0.3s ease-in-out',
            '&:hover': {
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            },
          }}
        >
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Valor"
                  value={formData.amount}
                  onChange={handleAmountChange}
                  placeholder="0,00"
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1, color: 'text.secondary' }}>R$</Typography>,
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  select
                  label="Categoria"
                  value={formData.category}
                  onChange={handleChange('category')}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                >
                  {categories.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Data"
                  value={formData.date}
                  onChange={handleDateChange}
                  placeholder="DD/MM/AAAA"
                  inputProps={{ maxLength: 10 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  select
                  label="Método de Pagamento"
                  value={formData.paymentMethod}
                  onChange={handleChange('paymentMethod')}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                >
                  {paymentMethods.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Descrição"
                  multiline
                  rows={4}
                  value={formData.description}
                  onChange={handleChange('description')}
                  placeholder="Adicione observações sobre esta despesa..."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              {error && (
                <Grid size={{ xs: 12 }}>
                  <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {error}
                  </Alert>
                </Grid>
              )}

              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                    pt: 2,
                  }}
                >
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={handleReset}
                    disabled={loading}
                    color="error"
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      py: 1,
                      minWidth: 120,
                      textTransform: 'none',
                      fontSize: '1rem',
                    }}
                  >
                    Limpar
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    disabled={loading}
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      py: 1,
                      minWidth: 120,
                      textTransform: 'none',
                      fontSize: '1rem',
                      boxShadow: 2,
                      '&:hover': {
                        boxShadow: 4,
                      },
                    }}
                  >
                    {loading ? 'Salvando...' : 'Salvar Despesa'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          sx={{ width: '100%', borderRadius: 2 }}
        >
          Despesa adicionada com sucesso!
        </Alert>
      </Snackbar>
    </Box>
  );
}
