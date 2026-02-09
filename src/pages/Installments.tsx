import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Snackbar,
  Alert,
  Card,
  CardContent,
  Chip,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CreditCard as CreditCardIcon,
} from '@mui/icons-material';
import Grid from '@mui/material/Grid';
import { supabase } from '../lib/supabase';

const categories = [
  'Alimentação',
  'Transporte',
  'Compras',
  'Entretenimento',
  'Contas e Utilidades',
  'Saúde',
  'Educação',
  'Viagens',
  'Cuidados Pessoais',
  'Mercado',
  'Outros',
];

interface InstallmentFormData {
  description: string;
  totalAmount: string;
  installments: string;
  category: string;
  startDate: string;
}

interface Installment {
  id: string;
  description: string;
  total_amount: number;
  installment_count: number;
  installment_value: number;
  current_installment: number;
  category: string;
  start_date: string;
  created_at: string;
}

// Helper functions for date and currency
const convertISOToBRDate = (isoDate: string): string => {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return '';
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const convertBRDateToISO = (brDate: string): string => {
  const parts = brDate.split('/');
  if (parts.length !== 3) return '';
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatCurrencyInput = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  if (!numbers) return '';
  const amount = parseInt(numbers) / 100;
  return amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatDateBR = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  if (!numbers) return '';
  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 4) return numbers.slice(0, 2) + '/' + numbers.slice(2);
  return numbers.slice(0, 2) + '/' + numbers.slice(2, 4) + '/' + numbers.slice(4, 8);
};

export default function Installments() {
  const [formData, setFormData] = useState<InstallmentFormData>({
    description: '',
    totalAmount: '',
    installments: '',
    category: '',
    startDate: convertISOToBRDate(new Date().toISOString().split('T')[0]),
  });

  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchInstallments();
  }, []);

  const fetchInstallments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('installments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInstallments(data || []);
    } catch (error) {
      console.error('Error fetching installments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrencyInput(event.target.value);
    setFormData({ ...formData, totalAmount: formatted });
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDateBR(event.target.value);
    setFormData({ ...formData, startDate: formatted });
  };

  const handleChange = (field: keyof InstallmentFormData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const totalAmount = parseFloat(formData.totalAmount.replace(/\./g, '').replace(',', '.'));
      const installmentCount = parseInt(formData.installments);
      const installmentValue = totalAmount / installmentCount;
      const startDate = convertBRDateToISO(formData.startDate);

      // Calculate current installment based on today's date
      const today = new Date();
      const start = new Date(startDate);
      const monthsDiff = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
      const currentInstallment = Math.min(Math.max(monthsDiff + 1, 1), installmentCount);

      // Create installment record
      const { data: installmentData, error: installmentError } = await supabase
        .from('installments')
        .insert([{
          description: formData.description,
          total_amount: totalAmount,
          installment_count: installmentCount,
          installment_value: installmentValue,
          current_installment: currentInstallment,
          category: formData.category,
          start_date: startDate,
        }])
        .select()
        .single();

      if (installmentError) throw installmentError;

      // Create transactions for each installment
      const transactions = [];
      for (let i = 0; i < installmentCount; i++) {
        const installmentDate = new Date(startDate);
        installmentDate.setMonth(installmentDate.getMonth() + i);
        
        transactions.push({
          type: 'expense',
          amount: installmentValue,
          category: formData.category,
          description: `${formData.description} (${i + 1}/${installmentCount})`,
          date: installmentDate.toISOString().split('T')[0],
          payment_method: 'Cartão de Crédito',
          installment_id: installmentData.id,
        });
      }

      const { error: transactionsError } = await supabase
        .from('transactions')
        .insert(transactions);

      if (transactionsError) throw transactionsError;

      setSuccessMessage('Parcelamento criado com sucesso!');
      setShowSuccess(true);
      
      // Reset form
      setFormData({
        description: '',
        totalAmount: '',
        installments: '',
        category: '',
        startDate: convertISOToBRDate(new Date().toISOString().split('T')[0]),
      });

      fetchInstallments();
    } catch (error) {
      console.error('Error creating installment:', error);
      setSuccessMessage('Erro ao criar parcelamento');
      setShowSuccess(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      // Delete associated transactions
      const { error: txError } = await supabase
        .from('transactions')
        .delete()
        .eq('installment_id', id);

      if (txError) throw txError;

      // Delete installment
      const { error } = await supabase
        .from('installments')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setSuccessMessage('Parcelamento excluído com sucesso!');
      setShowSuccess(true);
      fetchInstallments();
    } catch (error) {
      console.error('Error deleting installment:', error);
      setSuccessMessage('Erro ao excluir parcelamento');
      setShowSuccess(true);
    }
  };

  const calculateInstallmentValue = () => {
    if (!formData.totalAmount || !formData.installments) return '';
    const total = parseFloat(formData.totalAmount.replace(/\./g, '').replace(',', '.'));
    const count = parseInt(formData.installments);
    if (isNaN(total) || isNaN(count) || count === 0) return '';
    return formatCurrency(total / count);
  };

  const getCurrentInstallment = (startDate: string, totalInstallments: number) => {
    const today = new Date();
    const start = new Date(startDate);
    const monthsDiff = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
    return Math.min(Math.max(monthsDiff + 1, 1), totalInstallments);
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Parcelamentos
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gerencie compras parceladas no cartão de crédito
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Add Installment Form */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              position: 'sticky',
              top: 20,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Novo Parcelamento
            </Typography>
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                required
                label="Descrição"
                value={formData.description}
                onChange={handleChange('description')}
                sx={{ mb: 2 }}
                placeholder="Ex: Notebook Dell"
              />

              <TextField
                fullWidth
                required
                label="Valor Total"
                value={formData.totalAmount}
                onChange={handleAmountChange}
                placeholder="0,00"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1, color: 'text.secondary' }}>R$</Typography>,
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                required
                label="Número de Parcelas"
                type="number"
                value={formData.installments}
                onChange={handleChange('installments')}
                inputProps={{ min: 2, max: 48 }}
                sx={{ mb: 2 }}
              />

              {calculateInstallmentValue() && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>{formData.installments}x</strong> de <strong>{calculateInstallmentValue()}</strong>
                  </Typography>
                </Alert>
              )}

              <TextField
                fullWidth
                required
                select
                label="Categoria"
                value={formData.category}
                onChange={handleChange('category')}
                sx={{ mb: 2 }}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                required
                label="Data da 1ª Parcela"
                value={formData.startDate}
                onChange={handleDateChange}
                placeholder="DD/MM/AAAA"
                inputProps={{ maxLength: 10 }}
                sx={{ mb: 2 }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                startIcon={saving ? <CircularProgress size={20} /> : <AddIcon />}
                disabled={saving}
              >
                {saving ? 'Criando...' : 'Criar Parcelamento'}
              </Button>
            </form>
          </Paper>
        </Grid>

        {/* Installments List */}
        <Grid size={{ xs: 12, md: 8 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : installments.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: 'center',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
              }}
            >
              <CreditCardIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Nenhum parcelamento cadastrado
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Adicione um parcelamento para começar
              </Typography>
            </Paper>
          ) : (
            <Box>
              {installments.map((installment) => (
                <Card
                  key={installment.id}
                  elevation={0}
                  sx={{
                    mb: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <CreditCardIcon color="primary" />
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {installment.description}
                          </Typography>
                        </Box>
                        <Chip
                          label={installment.category}
                          size="small"
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          Início: {convertISOToBRDate(installment.start_date)}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(installment.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>

                    <Box
                      sx={{
                        p: 2,
                        bgcolor: 'background.default',
                        borderRadius: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Valor Total
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {formatCurrency(installment.total_amount)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Parcelas
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {installment.installment_count}x de {formatCurrency(installment.installment_value)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Parcela Atual
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          {getCurrentInstallment(installment.start_date, installment.installment_count)}/{installment.installment_count}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Grid>
      </Grid>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setShowSuccess(false)} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
