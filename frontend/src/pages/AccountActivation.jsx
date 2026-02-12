import React, { useState } from 'react';
import { Container, Paper, Typography, Button, TextField, Box } from '@mui/material';
import api from '../utils/api';

export default function AccountActivation() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState(null);

  const handleActivate = async () => {
    try {
      // Fallback: use verify-otp endpoint for demo activation
      const res = await api.post('accounts/verify-otp/', { otp: code, username: '' });
      setMessage(res.data.success ? 'Account activated.' : 'Activation response received.');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Activation failed.');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h5" gutterBottom>Account Activation / First Login</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Enter the one-time activation code you received to complete your account setup.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <TextField fullWidth label="Activation code" value={code} onChange={(e) => setCode(e.target.value)} />
          <Button variant="contained" onClick={handleActivate}>Activate</Button>
        </Box>
        {message && <Typography sx={{ mt: 2 }}>{message}</Typography>}
      </Paper>
    </Container>
  );
}
