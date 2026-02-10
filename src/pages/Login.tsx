import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Location } from 'react-router-dom';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
} from '@mui/material';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: Location;
}

export default function Login() {
  const { signInWithGoogle, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      const state = location.state as LocationState | null;
      const redirectTo = state?.from?.pathname ?? '/';
      navigate(redirectTo, { replace: true });
    }
  }, [loading, user, navigate, location.state]);

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao iniciar login.';
      setError(message);
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            p: { xs: 4, sm: 6 },
            textAlign: 'center',
            borderRadius: 3,
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Finance Pro
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Entre com sua conta Google para continuar.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={handleGoogleLogin}
            disabled={loading || submitting}
            sx={{
              px: 4,
              py: 1.4,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {submitting ? (
              <CircularProgress size={22} sx={{ color: 'white' }} />
            ) : (
              'Continuar com Google'
            )}
          </Button>
          {error && (
            <Typography color="error" sx={{ mt: 3 }}>
              {error}
            </Typography>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
