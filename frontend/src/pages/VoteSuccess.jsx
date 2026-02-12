import React from 'react';
import { Container, Paper, Typography, Button, Box, IconButton } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  CheckCircle, 
  Home, 
  Receipt, 
  ShieldCheck, 
  Copy,
  Download,
  PartyPopper
} from 'lucide-react';
import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

// Animation for confetti effect
const confettiAnimation = keyframes`
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
`;

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: '48px 40px',
  borderRadius: '24px',
  textAlign: 'center',
  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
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
    background: 'linear-gradient(90deg, #10b981 0%, #34d399 50%, #a7f3d0 100%)',
  }
}));

const SuccessIconWrapper = styled(Box)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 100,
  height: 100,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
  marginBottom: 24,
  position: 'relative',
  animation: 'pulse 2s infinite',
  boxShadow: '0 15px 35px rgba(16, 185, 129, 0.3)',
  '& svg': {
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
  }
}));

const ReceiptCard = styled(Box)(({ theme }) => ({
  padding: '28px 24px',
  border: '2px solid #e2e8f0',
  borderRadius: '20px',
  backgroundColor: '#ffffff',
  marginTop: 32,
  marginBottom: 32,
  position: 'relative',
  transition: 'all 0.3s ease',
  '&:hover': {
    borderColor: '#10b981',
    boxShadow: '0 12px 40px rgba(16, 185, 129, 0.12)',
    transform: 'translateY(-4px)',
  }
}));

const ReceiptItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 0',
  borderBottom: '1px solid #f1f5f9',
  '&:last-child': {
    borderBottom: 'none',
  }
}));

const GradientButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  fontWeight: '600',
  letterSpacing: '0.5px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4299 100%)',
    transform: 'translateY(-2px)',
    boxShadow: '0 10px 25px rgba(102, 126, 234, 0.3)',
  }
}));

const OutlineButton = styled(Button)(({ theme }) => ({
  borderColor: '#cbd5e1',
  color: '#475569',
  fontWeight: '500',
  transition: 'all 0.3s ease',
  '&:hover': {
    borderColor: '#667eea',
    backgroundColor: 'rgba(102, 126, 234, 0.04)',
    transform: 'translateY(-2px)',
  }
}));

const Confetti = styled('div')(({ theme }) => ({
  position: 'absolute',
  width: '10px',
  height: '10px',
  background: 'linear-gradient(45deg, #667eea, #764ba2, #10b981, #f59e0b)',
  borderRadius: '50%',
  animation: `${confettiAnimation} 1.5s ease-out forwards`,
  zIndex: 1,
}));

export default function VoteSuccess() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [confetti, setConfetti] = React.useState([]);

  const receipt = state?.receipt || state?.ballot || null;

  React.useEffect(() => {
    // Create confetti effect on mount
    const confettiCount = 50;
    const newConfetti = [];
    for (let i = 0; i < confettiCount; i++) {
      newConfetti.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.5,
        size: Math.random() * 8 + 4,
      });
    }
    setConfetti(newConfetti);

    // Clear confetti after animation
    const timer = setTimeout(() => {
      setConfetti([]);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleCopyReceipt = () => {
    const receiptText = `
Election: ${receipt?.electionTitle || receipt?.election?.title || 'N/A'}
Position: ${receipt?.position || receipt?.positionName || 'N/A'}
Ballot ID: ${receipt?.ballot_id || receipt?.ballotId || 'N/A'}
Timestamp: ${new Date().toLocaleString()}
    `.trim();
    
    navigator.clipboard.writeText(receiptText);
    // You could add a toast notification here
  };

  const handleDownloadReceipt = () => {
    const receiptData = {
      election: receipt?.electionTitle || receipt?.election?.title,
      position: receipt?.position || receipt?.positionName,
      ballotId: receipt?.ballot_id || receipt?.ballotId,
      timestamp: new Date().toISOString(),
      verification: "Vote successfully cast and recorded on the blockchain"
    };
    
    const blob = new Blob([JSON.stringify(receiptData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vote-receipt-${receipt?.ballot_id || receipt?.ballotId || 'unknown'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      {/* Confetti effect */}
      {confetti.map((item) => (
        <Confetti
          key={item.id}
          sx={{
            left: `${item.left}%`,
            width: item.size,
            height: item.size,
            animationDelay: `${item.delay}s`,
          }}
        />
      ))}

      <StyledPaper elevation={0}>
        <SuccessIconWrapper>
          <CheckCircle size={56} color="white" />
          <PartyPopper 
            size={32} 
            color="white" 
            style={{
              position: 'absolute',
              top: -8,
              right: -8,
              transform: 'rotate(15deg)',
            }}
          />
        </SuccessIconWrapper>

        <Typography 
          variant="h3" 
          fontWeight="800" 
          gutterBottom
          sx={{ 
            background: 'linear-gradient(90deg, #10b981 30%, #059669 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px',
            mb: 2
          }}
        >
          Vote Cast Successfully!
        </Typography>

        <Typography 
          variant="body1" 
          sx={{ 
            color: '#64748b',
            fontSize: '1.125rem',
            lineHeight: 1.7,
            mb: 3,
            maxWidth: '90%',
            mx: 'auto'
          }}
        >
          <ShieldCheck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Thank you — your vote has been securely recorded on the blockchain.
          Below is your voting receipt for verification.
        </Typography>

        {receipt ? (
          <ReceiptCard>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mb: 3 
            }}>
              <Typography 
                variant="h6" 
                fontWeight="700" 
                sx={{ 
                  color: '#1e293b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <Receipt size={22} />
                Voting Receipt
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton 
                  onClick={handleCopyReceipt}
                  sx={{ 
                    color: '#64748b',
                    '&:hover': { 
                      color: '#667eea',
                      backgroundColor: 'rgba(102, 126, 234, 0.1)' 
                    }
                  }}
                >
                  <Copy size={18} />
                </IconButton>
                <IconButton 
                  onClick={handleDownloadReceipt}
                  sx={{ 
                    color: '#64748b',
                    '&:hover': { 
                      color: '#10b981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)' 
                    }
                  }}
                >
                  <Download size={18} />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ mt: 2 }}>
              <ReceiptItem>
                <Typography variant="body2" color="#64748b" fontWeight="500">
                  Election
                </Typography>
                <Typography variant="body1" fontWeight="600" color="#1e293b">
                  {receipt.electionTitle || receipt.election?.title}
                </Typography>
              </ReceiptItem>

              <ReceiptItem>
                <Typography variant="body2" color="#64748b" fontWeight="500">
                  Position
                </Typography>
                <Typography variant="body1" fontWeight="600" color="#1e293b">
                  {receipt.position || (receipt.positionName || 'N/A')}
                </Typography>
              </ReceiptItem>

              <ReceiptItem>
                <Typography variant="body2" color="#64748b" fontWeight="500">
                  Ballot ID
                </Typography>
                <Typography 
                  variant="body1" 
                  fontWeight="600" 
                  sx={{ 
                    color: '#667eea',
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                    backgroundColor: 'rgba(102, 126, 234, 0.08)',
                    px: 2,
                    py: 0.5,
                    borderRadius: '8px',
                  }}
                >
                  {receipt.ballot_id || receipt.ballotId}
                </Typography>
              </ReceiptItem>

              <ReceiptItem>
                <Typography variant="body2" color="#64748b" fontWeight="500">
                  Status
                </Typography>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  px: 2,
                  py: 0.5,
                  borderRadius: '20px',
                }}>
                  <Box sx={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: '#10b981',
                    animation: 'pulse 2s infinite'
                  }} />
                  <Typography variant="body2" fontWeight="600" color="#10b981">
                    CONFIRMED
                  </Typography>
                </Box>
              </ReceiptItem>
            </Box>
          </ReceiptCard>
        ) : (
          <ReceiptCard sx={{ opacity: 0.7 }}>
            <Typography variant="body1" color="#64748b" sx={{ mb: 2 }}>
              <ShieldCheck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              Receipt details unavailable in this session
            </Typography>
            <Typography variant="body2" color="#94a3b8">
              Visit the Receipt page to view and download your voting history
            </Typography>
          </ReceiptCard>
        )}

        <Box sx={{ 
          mt: 4, 
          display: 'flex', 
          gap: 3, 
          justifyContent: 'center',
          flexWrap: 'wrap' 
        }}>
          <OutlineButton
            variant="outlined"
            onClick={() => navigate('/')}
            startIcon={<Home size={20} />}
            sx={{ 
              borderRadius: '14px',
              py: 1.5,
              px: 4,
              fontSize: '1rem',
              minWidth: '200px'
            }}
          >
            Go to Dashboard
          </OutlineButton>
          <GradientButton
            variant="contained"
            onClick={() => navigate('/receipt')}
            startIcon={<Receipt size={20} />}
            sx={{
              borderRadius: '14px',
              py: 1.5,
              px: 4,
              fontSize: '1rem',
              minWidth: '200px'
            }}
          >
            View Full Receipt
          </GradientButton>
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
          <ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Your vote is secured with end-to-end encryption • Anonymous verification • Timestamp: {new Date().toLocaleString()}
        </Typography>
      </StyledPaper>

      <style jsx global>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
          }
          70% {
            transform: scale(1.05);
            box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
          }
        }
      `}</style>
    </Container>
  );
}