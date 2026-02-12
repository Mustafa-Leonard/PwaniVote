import React from 'react';
import { Container, Typography, Button, Box, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home, LogIn } from 'lucide-react';

const AccessDenied = () => {
    return (
        <Container maxWidth="md">
            <Box sx={{
                height: '80vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
            }}>
                <Paper elevation={0} sx={{ p: 6, borderRadius: 8, bgcolor: '#fff5f5' }}>
                    <ShieldAlert size={100} color="#d32f2f" style={{ marginBottom: 24 }} />
                    <Typography variant="h3" fontWeight="900" sx={{ color: '#d32f2f', mb: 2 }}>
                        Access Denied
                    </Typography>
                    <Typography variant="h6" gutterBottom color="text.primary">
                        Restricted Area
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
                        You do not have the necessary permissions to access this page. Please contact a system administrator if you believe this is an error.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        <Button
                            component={Link}
                            to="/"
                            variant="outlined"
                            startIcon={<Home size={20} />}
                            sx={{ borderRadius: 3, px: 3 }}
                        >
                            Back to Dashboard
                        </Button>
                        <Button
                            component={Link}
                            to="/login"
                            variant="contained"
                            color="error"
                            startIcon={<LogIn size={20} />}
                            sx={{ borderRadius: 3, px: 3 }}
                        >
                            Sign In Again
                        </Button>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
};

export default AccessDenied;
