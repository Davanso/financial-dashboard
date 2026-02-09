import { Box, Typography, Paper } from '@mui/material';
import Grid from '@mui/material/Grid'

export default function Analytics() {
  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Análises
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Insights detalhados e análises dos seus dados financeiros.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              height: 300,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Gastos por Categoria
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gráfico de pizza mostrando a distribuição de despesas por categorias.
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              height: 300,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Tendências Mensais
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gráfico de linha mostrando receitas vs despesas ao longo do tempo.
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              height: 300,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Análise de Fluxo de Caixa
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gráfico de barras mostrando padrões de fluxo de caixa mensais.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
