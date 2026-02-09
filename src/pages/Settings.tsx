import { useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  Divider,
  Button,
  useTheme,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Palette as PaletteIcon,
} from '@mui/icons-material';
import { ColorModeContext } from '../contexts/ColorModeContext';

export default function Settings() {
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const isDarkMode = theme.palette.mode === 'dark';

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Configurações
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gerencie as configurações da sua conta e preferências.
        </Typography>
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          mb: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <List>
          <ListItem>
            <ListItemIcon>
              <NotificationsIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Notificações (dev)"
              secondary="Receba alertas sobre transações e atualizações"
            />
            <Switch defaultChecked />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemIcon>
              <SecurityIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Autenticação de Dois Fatores (dev)"
              secondary="Adicione uma camada extra de segurança"
            />
            <Switch />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemIcon>
              <PaletteIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Modo Escuro"
              secondary="Alternar para tema escuro"
            />
            <Switch checked={isDarkMode} onChange={colorMode.toggleColorMode} />
          </ListItem>
        </List>
      </Paper>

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
          Informações da Conta (dev)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Gerencie suas informações pessoais e preferências.
        </Typography>
        <Button variant="outlined" sx={{ mr: 2 }}>
          Editar Perfil
        </Button>
        <Button variant="outlined" color="error">
          Excluir Conta
        </Button>
      </Paper>
    </Box>
  );
}
