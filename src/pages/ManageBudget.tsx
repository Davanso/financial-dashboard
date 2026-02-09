import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Snackbar,
  Alert,
  Card,
  CardContent,
  LinearProgress,
  IconButton,
  Divider,
  CircularProgress,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import Grid from '@mui/material/Grid';
import { useBudgets } from '../hooks/useFinanceData';
import { upsertBudget, deleteBudget } from '../services/financeApi';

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

const categoryColors: { [key: string]: string } = {
  'Alimentação': '#ff9800',
  'Transporte': '#2196f3',
  'Compras': '#e91e63',
  'Entretenimento': '#9c27b0',
  'Contas e Utilidades': '#f44336',
  'Saúde': '#4caf50',
  'Educação': '#00bcd4',
  'Viagens': '#ff5722',
  'Cuidados Pessoais': '#795548',
  'Mercado': '#8bc34a',
  'Outros': '#607d8b',
};

export default function ManageBudget() {
  // Month selector state
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  
  const { budgets: dbBudgets, loading, error, refetch } = useBudgets(selectedMonth);

  const [newBudget, setNewBudget] = useState({
    category: '',
    limit: '',
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  
  // Edit dialog state
  const [editDialog, setEditDialog] = useState<{
    open: boolean;
    budget: { id: string; category: string; amount: number; spent: number } | null;
  }>({
    open: false,
    budget: null,
  });
  
  const [editForm, setEditForm] = useState({
    amount: '',
    spent: '',
  });
  
  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    budgetId: string | null;
    budgetCategory: string | null;
  }>({
    open: false,
    budgetId: null,
    budgetCategory: null,
  });
  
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

  // Format budgets directly from dbBudgets
  const budgets = dbBudgets?.map(b => ({
    id: b.id,
    category: b.category,
    limit: b.amount,
    spent: b.spent,
    color: categoryColors[b.category] || '#607d8b',
  })) || [];

  const handleAddBudget = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!newBudget.category || !newBudget.limit) return;

    setSaving(true);

    const { error } = await upsertBudget({
      category: newBudget.category,
      amount: parseFloat(newBudget.limit),
      spent: 0,
      month: selectedMonth,
    });

    if (error) {
      setSuccessMessage('Erro ao adicionar orçamento');
      setShowSuccess(true);
      setSaving(false);
      return;
    }
    
    setSuccessMessage('Orçamento adicionado com sucesso!');
    setNewBudget({ category: '', limit: '' });
    refetch();
    
    setShowSuccess(true);
    setSaving(false);
  };

  const handleOpenDelete = (id: string, category: string) => {
    setDeleteDialog({
      open: true,
      budgetId: id,
      budgetCategory: category,
    });
  };

  const handleCloseDelete = () => {
    setDeleteDialog({
      open: false,
      budgetId: null,
      budgetCategory: null,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.budgetId) return;
    
    setDeleting(deleteDialog.budgetId);
    const { error } = await deleteBudget(deleteDialog.budgetId);
    
    if (error) {
      setSuccessMessage('Erro ao excluir orçamento');
      setShowSuccess(true);
      setDeleting(null);
      handleCloseDelete();
      return;
    }
    
    setSuccessMessage('Orçamento removido com sucesso!');
    refetch();
    
    setShowSuccess(true);
    setDeleting(null);
    handleCloseDelete();
  };

  const handleOpenEdit = (budget: typeof budgets[0]) => {
    const dbBudget = dbBudgets?.find(b => b.id === budget.id);
    if (dbBudget) {
      setEditDialog({
        open: true,
        budget: dbBudget,
      });
      setEditForm({
        amount: dbBudget.amount.toString(),
        spent: dbBudget.spent.toString(),
      });
    }
  };

  const handleCloseEdit = () => {
    setEditDialog({ open: false, budget: null });
    setEditForm({ amount: '', spent: '' });
  };

  const handleSaveEdit = async () => {
    if (!editDialog.budget) return;

    setSaving(true);
    
    const { error } = await upsertBudget({
      category: editDialog.budget.category,
      amount: parseFloat(editForm.amount),
      spent: parseFloat(editForm.spent),
      month: selectedMonth,
    });

    if (error) {
      setSuccessMessage('Erro ao atualizar orçamento');
      setShowSuccess(true);
      setSaving(false);
      return;
    }
    
    setSuccessMessage('Orçamento atualizado com sucesso!');
    handleCloseEdit();
    refetch();
    
    setShowSuccess(true);
    setSaving(false);
  };

  const handleCloseSnackbar = () => {
    setShowSuccess(false);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 70) return 'success';
    if (percentage < 90) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
            Gerenciar Orçamento
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Defina limites de gastos para diferentes categorias e acompanhe seu progresso.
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
        {/* Add New Budget Form */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              position: 'sticky', 
              top: 80,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Adicionar Orçamento
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {getMonthOptions().find(m => m.value === selectedMonth)?.label}
            </Typography>
            <form onSubmit={handleAddBudget}>
              <TextField
                fullWidth
                select
                label="Categoria"
                value={newBudget.category}
                onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                sx={{ mb: 2 }}
              >
                <MenuItem value="">
                  <em>Selecione uma categoria</em>
                </MenuItem>
                {categories
                  .filter(cat => !budgets.find(b => b.category === cat))
                  .map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
              </TextField>

              <TextField
                fullWidth
                label="Limite Mensal"
                type="number"
                value={newBudget.limit}
                onChange={(e) => setNewBudget({ ...newBudget, limit: e.target.value })}
                sx={{ mb: 2 }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                disabled={!newBudget.category || !newBudget.limit || saving}
              >
                {saving ? 'Salvando...' : 'Adicionar Orçamento'}
              </Button>
            </form>
          </Paper>
        </Grid>

        {/* Budget List */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box>
            {budgets.length === 0 ? (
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
                <Typography variant="body1" color="text.secondary">
                  Nenhum orçamento criado ainda. Adicione seu primeiro orçamento para começar!
                </Typography>
              </Paper>
            ) : (
              budgets.map((budget) => {
                const percentage = (budget.spent / budget.limit) * 100;
                const remaining = budget.limit - budget.spent;

                return (
                  <Card 
                    key={budget.id} 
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
                        <Box>
                          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                            {budget.category}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            R$ {budget.spent.toFixed(2)} de R$ {budget.limit.toFixed(2)}
                          </Typography>
                        </Box>
                        <Box>
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => handleOpenEdit(budget)}
                            disabled={deleting === budget.id}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDelete(budget.id, budget.category)}
                            disabled={deleting === budget.id}
                          >
                            {deleting === budget.id ? <CircularProgress size={20} /> : <DeleteIcon />}
                          </IconButton>
                        </Box>
                      </Box>

                      <LinearProgress
                        variant="determinate"
                        value={Math.min(percentage, 100)}
                        color={getProgressColor(percentage)}
                        sx={{ height: 8, borderRadius: 4, mb: 1 }}
                      />

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          {percentage.toFixed(1)}% utilizado
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: remaining >= 0 ? 'success.main' : 'error.main',
                            fontWeight: 600,
                          }}
                        >
                          R$ {Math.abs(remaining).toFixed(2)} {remaining >= 0 ? 'restante' : 'acima do limite'}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </Box>

          {budgets.length > 0 && (
            <>
              <Divider sx={{ my: 3 }} />
              <Paper 
                elevation={0}
                sx={{ 
                  p: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Resumo do Orçamento
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Orçamento Total
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      R$ {budgets.reduce((sum, b) => sum + b.limit, 0).toFixed(2)}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Gasto
                    </Typography>
                    <Typography variant="h5" color="error.main" sx={{ fontWeight: 700 }}>
                      R$ {budgets.reduce((sum, b) => sum + b.spent, 0).toFixed(2)}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Restante
                    </Typography>
                    <Typography variant="h5" color="success.main" sx={{ fontWeight: 700 }}>
                      R$ {budgets.reduce((sum, b) => sum + (b.limit - b.spent), 0).toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </>
          )}
        </Grid>
      </Grid>

      <Dialog 
        open={editDialog.open} 
        onClose={handleCloseEdit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Editar Orçamento</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Categoria"
              value={editDialog.budget?.category || ''}
              disabled
              fullWidth
            />
            <TextField
              label="Limite (R$)"
              type="number"
              value={editForm.amount}
              onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
              fullWidth
            />
            <TextField
              label="Gasto (R$)"
              type="number"
              value={editForm.spent}
              onChange={(e) => setEditForm({ ...editForm, spent: e.target.value })}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEdit} disabled={saving} color='secondary'>
            Cancelar
          </Button>
          <Button 
            onClick={handleSaveEdit} 
            variant="contained" 
            disabled={saving || !editForm.amount || !editForm.spent}
            color='primary'
          >
            {saving ? <CircularProgress size={24} /> : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={deleteDialog.open} 
        onClose={handleCloseDelete}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: 'error.main', fontWeight: 600 }}>
          Excluir Orçamento
        </DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir o orçamento da categoria <strong>{deleteDialog.budgetCategory}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Esta ação não pode ser desfeita.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDelete} disabled={deleting !== null} color='inherit'>
            Cancelar
          </Button>
          <Button 
            onClick={handleConfirmDelete} 
            variant="contained" 
            color="error"
            disabled={deleting !== null}
          >
            {deleting !== null ? <CircularProgress size={24} /> : 'Excluir'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
