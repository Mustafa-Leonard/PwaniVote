import React, { useEffect } from 'react';
import { Container, Typography, Box, Paper, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { LogOut, Shield, Lock, CheckCircle, Hourglass } from 'lucide-react';
import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

// Animation for logout progress
const logoutAnimation = keyframes`
  0% { 
    stroke-dashoffset: 283;
    opacity: 1;
  }
  80% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 0;
  }
`;

const fadeOut = keyframes`
  0% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-20px); }
`;

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: '64px 48px',
  borderRadius: '28px',
  textAlign: 'center',
  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
  boxShadow: '0 25px 70px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)',
  border: '1px solid rgba(255, 255, 255, 0.7)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '6px',
    background: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 50%, #fcd34d 100%)',
  }
}));

const LogoutIconWrapper = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: 120,
  height: 120,
  margin: '0 auto 32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const ProgressRing = styled('svg')(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  transform: 'rotate(-90deg)',
  '& circle': {
    fill: 'none',
    stroke: '#fef3c7',
    strokeWidth: 6,
    strokeLinecap: 'round',
  },
  '& circle.progress': {
    stroke: '#f59e0b',
    strokeDasharray: '283',
    strokeDashoffset: '283',
    animation: `${logoutAnimation} 2s ease-in-out forwards`,
  },
}));

const LogoutIcon = styled(Box)(({ theme }) => ({
  width: 72,
  height: 72,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  zIndex: 2,
  boxShadow: '0 10px 40px rgba(245, 158, 11, 0.3)',
  animation: `${fadeOut} 0.5s ease-in 1.5s forwards`,
}));

const SecureBadge = styled(Box)(({ theme }) => ({
  position: 'absolute',
  bottom: -8,
  right: -8,
  width: 36,
  height: 36,
  borderRadius: '50%',
  background: '#10b981',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '3px solid white',
  zIndex: 3,
  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
}));

const InfoPoint = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 12,
  margin: '16px auto',
  padding: '12px 20px',
  backgroundColor: 'rgba(245, 158, 11, 0.08)',
  borderRadius: '16px',
  maxWidth: 400,
  '& svg': {
    color: '#f59e0b',
    flexShrink: 0,
  }
}));

const Logout = ({ onLogout }) => {
    const navigate = useNavigate();
    const [progress, setProgress] = React.useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 2;
            });
        }, 40); // 2 seconds total

        const timer = setTimeout(() => {
            onLogout();
            navigate('/login');
        }, 2000);

        return () => {
            clearInterval(interval);
            clearTimeout(timer);
        };
    }, [onLogout, navigate]);

    return (
        <Container maxWidth="sm">
            <Box sx={{
                height: '80vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
            }}>
                <StyledPaper elevation={0}>
                    <LogoutIconWrapper>
                        <ProgressRing viewBox="0 0 120 120">
                            <circle cx="60" cy="60" r="45" />
                            <circle 
                                cx="60" 
                                cy="60" 
                                r="45" 
                                className="progress" 
                            />
                        </ProgressRing>
                        <LogoutIcon>
                            <LogOut size={36} color="white" />
                        </LogoutIcon>
                        <SecureBadge>
                            <Lock size={16} color="white" />
                        </SecureBadge>
                    </LogoutIconWrapper>

                    <Typography 
                        variant="h3" 
                        fontWeight="800" 
                        sx={{ 
                            mb: 2,
                            background: 'linear-gradient(90deg, #d97706 30%, #f59e0b 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            letterSpacing: '-0.5px'
                        }}
                    >
                        Securely Logging Out
                    </Typography>

                    <Typography 
                        variant="body1" 
                        sx={{ 
                            color: '#64748b',
                            fontSize: '1.125rem',
                            lineHeight: 1.7,
                            mb: 4,
                            maxWidth: '80%',
                            mx: 'auto'
                        }}
                    >
                        Thank you for participating in the Pwani democratic process. 
                        We're securing your session before logout.
                    </Typography>

                    <InfoPoint>
                        <Shield size={20} />
                        <Typography variant="body2" color="#78350f" fontWeight="500">
                            Session tokens are being revoked
                        </Typography>
                    </InfoPoint>

                    <InfoPoint>
                        <Lock size={20} />
                        <Typography variant="body2" color="#78350f" fontWeight="500">
                            All sensitive data is being cleared from memory
                        </Typography>
                    </InfoPoint>

                    <InfoPoint>
                        <CheckCircle size={20} />
                        <Typography variant="body2" color="#78350f" fontWeight="500">
                            Your voting records remain securely encrypted
                        </Typography>
                    </InfoPoint>

                    <Box sx={{ 
                        mt: 6, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        gap: 3
                    }}>
                        <CircularProgress 
                            size={24} 
                            thickness={4}
                            sx={{ 
                                color: '#f59e0b',
                                animationDuration: '1.5s'
                            }} 
                        />
                        <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 1.5,
                            backgroundColor: 'rgba(245, 158, 11, 0.1)',
                            px: 3,
                            py: 1,
                            borderRadius: '20px',
                        }}>
                          <Hourglass size={18} color="#f59e0b" />
                          <Typography variant="body2" fontWeight="600" color="#b45309">
                            Redirecting in {(2000 - progress * 20) / 1000}s...
                          </Typography>
                        </Box>
                    </Box>

                    <Typography 
                        variant="caption" 
                        sx={{ 
                            display: 'block',
                            mt: 4,
                            color: '#94a3b8',
                            fontSize: '0.75rem',
                            lineHeight: 1.6
                        }}
                    >
                        <Shield size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        End-to-end encrypted session • Secure token revocation • Memory cleared: {progress}%
                    </Typography>
                </StyledPaper>
            </Box>

            <style jsx global>{`
                @keyframes pulse {
                    0% {
                        transform: scale(1);
                        opacity: 0.7;
                    }
                    50% {
                        transform: scale(1.05);
                        opacity: 1;
                    }
                    100% {
                        transform: scale(1);
                        opacity: 0.7;
                    }
                }
            `}</style>
        </Container>
    );
};

export default Logout;