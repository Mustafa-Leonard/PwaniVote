import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    Button,
    CircularProgress,
    Alert,
    Avatar,
    Divider,
    FormControlLabel,
    Checkbox
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ShieldCheck, ArrowLeft, Lock, Vote, CheckCircle } from 'lucide-react';
import { styled } from '@mui/material/styles';

// Styled components for better customization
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
        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    }
}));

const SelectionCard = styled(Box)(({ theme }) => ({
    padding: '32px 24px',
    border: '2px solid #e2e8f0',
    borderRadius: '20px',
    backgroundColor: '#ffffff',
    position: 'relative',
    transition: 'all 0.3s ease',
    '&:hover': {
        borderColor: '#667eea',
        boxShadow: '0 8px 32px rgba(102, 126, 234, 0.12)',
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
    },
    '&:disabled': {
        background: '#cbd5e1',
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

const StyledAvatar = styled(Avatar)(({ theme }) => ({
    width: 96,
    height: 96,
    margin: '0 auto',
    border: '5px solid white',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.05)',
    transition: 'transform 0.3s ease',
    '&:hover': {
        transform: 'scale(1.05)',
    }
}));

const VoteConfirm = () => {
    const { electionId, candidateId } = useParams();
    const [candidate, setCandidate] = useState(null);
    const [election, setElection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [electionId, candidateId]);

    const fetchData = async () => {
        try {
            const [candRes, electionRes] = await Promise.all([
                api.get(`candidates/${candidateId}/`),
                api.get(`elections/${electionId}/`)
            ]);
            setCandidate(candRes.data);
            setElection(electionRes.data);
        } catch (err) {
            setError('Could not load confirmation details.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitVote = async () => {
        if (!confirmed) return;

        setSubmitting(true);
        try {
            const res = await api.post('ballots/cast/', {
                election: electionId,
                candidate: candidateId
            });
            // Redirect to receipt with ballot id
            navigate(`/receipt/${electionId}`, { state: { ballot: res.data } });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to cast ballot. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '60vh',
            flexDirection: 'column',
            gap: 3 
        }}>
            <CircularProgress 
                size={60} 
                thickness={4}
                sx={{ 
                    color: '#667eea',
                    animationDuration: '1.2s'
                }} 
            />
            <Typography variant="body1" color="text.secondary">
                Loading confirmation details...
            </Typography>
        </Box>
    );

    return (
        <Container maxWidth="sm" sx={{ py: 8 }}>
            <StyledPaper elevation={0}>
                <Box sx={{ mb: 4 }}>
                    <Box sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        marginBottom: 3,
                        position: 'relative'
                    }}>
                        <ShieldCheck size={42} color="white" />
                        <Box sx={{
                            position: 'absolute',
                            top: -8,
                            right: -8,
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: '#10b981',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '3px solid white',
                            animation: 'pulse 2s infinite'
                        }}>
                            <Vote size={16} color="white" />
                        </Box>
                    </Box>
                    <Typography 
                        variant="h4" 
                        fontWeight="700" 
                        sx={{ 
                            mt: 2, 
                            mb: 1.5,
                            background: 'linear-gradient(90deg, #1e293b 30%, #475569 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            letterSpacing: '-0.5px'
                        }}
                    >
                        Confirm Your Vote
                    </Typography>
                    <Typography variant="body1" color="#64748b" sx={{ mb: 0.5 }}>
                        <Lock size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />
                        Your vote is secure, encrypted, and anonymous
                    </Typography>
                </Box>

                <Divider sx={{ 
                    my: 4, 
                    borderColor: '#e2e8f0',
                    '&::before, &::after': {
                        borderColor: '#e2e8f0',
                    }
                }} />

                <Box sx={{ mb: 4 }}>
                    <Typography 
                        variant="caption" 
                        fontWeight="600" 
                        color="#64748b"
                        sx={{ 
                            letterSpacing: '1px',
                            display: 'block',
                            mb: 1.5
                        }}
                    >
                        ELECTION
                    </Typography>
                    <Typography 
                        variant="h6" 
                        gutterBottom
                        sx={{ 
                            fontWeight: '600',
                            color: '#1e293b',
                            mb: 3
                        }}
                    >
                        {election?.title}
                    </Typography>

                    <SelectionCard>
                        <Typography 
                            variant="caption" 
                            fontWeight="600" 
                            color="#475569"
                            sx={{ 
                                letterSpacing: '1px',
                                display: 'block',
                                mb: 2.5
                            }}
                        >
                            YOUR SELECTION
                        </Typography>
                        <StyledAvatar
                            src={candidate?.photo}
                            alt={candidate?.name}
                        />
                        <Typography 
                            variant="h5" 
                            fontWeight="700" 
                            sx={{ 
                                mt: 3,
                                mb: 0.5,
                                color: '#1e293b'
                            }}
                        >
                            {candidate?.name}
                        </Typography>
                        <Typography 
                            variant="body2" 
                            sx={{ 
                                color: '#667eea',
                                fontWeight: '600',
                                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                display: 'inline-block',
                                px: 2,
                                py: 0.5,
                                borderRadius: '12px',
                                mb: 1
                            }}
                        >
                            {candidate?.party_name}
                        </Typography>
                    </SelectionCard>
                </Box>

                <Box sx={{ 
                    textAlign: 'left', 
                    mb: 4,
                    p: 3,
                    backgroundColor: '#f8fafc',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0'
                }}>
                    <FormControlLabel
                        control={
                            <Checkbox 
                                checked={confirmed}
                                onChange={(e) => setConfirmed(e.target.checked)}
                                icon={<Box sx={{ 
                                    width: 24, 
                                    height: 24, 
                                    border: '2px solid #cbd5e1',
                                    borderRadius: '6px',
                                    transition: 'all 0.2s'
                                }} />}
                                checkedIcon={
                                    <Box sx={{
                                        width: 24,
                                        height: 24,
                                        backgroundColor: '#667eea',
                                        borderRadius: '6px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        position: 'relative',
                                        '&::after': {
                                            content: '""',
                                            position: 'absolute',
                                            width: 12,
                                            height: 6,
                                            border: '2px solid white',
                                            borderTop: 'none',
                                            borderRight: 'none',
                                            transform: 'rotate(-45deg)',
                                            top: '6px'
                                        }
                                    }}
                                />
                                }
                                sx={{
                                    '&:hover .MuiSvgIcon-root': {
                                        borderColor: '#667eea',
                                    }
                                }}
                            />
                        }
                        label={
                            <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                                <strong>Final Confirmation:</strong> I confirm that I have reviewed my selection and understand that my vote cannot be changed once submitted.
                            </Typography>
                        }
                        sx={{ 
                            alignItems: 'flex-start',
                            '& .MuiFormControlLabel-label': {
                                marginTop: '2px'
                            }
                        }}
                    />
                </Box>

                {error && (
                    <Alert 
                        severity="error" 
                        sx={{ 
                            mb: 3,
                            borderRadius: '12px',
                            backgroundColor: '#fee',
                            color: '#991b1b',
                            border: '1px solid #fecaca',
                            '& .MuiAlert-icon': {
                                color: '#dc2626'
                            }
                        }}
                    >
                        {error}
                    </Alert>
                )}

                <Box sx={{ display: 'flex', gap: 2.5 }}>
                    <OutlineButton
                        fullWidth
                        variant="outlined"
                        size="large"
                        disabled={submitting}
                        onClick={() => navigate(-1)}
                        startIcon={<ArrowLeft size={20} />}
                        sx={{ 
                            borderRadius: '14px',
                            py: 1.75,
                            fontSize: '1rem'
                        }}
                    >
                        Change Selection
                    </OutlineButton>
                    <GradientButton
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={!confirmed || submitting}
                        onClick={handleSubmitVote}
                        startIcon={submitting ? 
                            <CircularProgress size={20} color="inherit" sx={{ opacity: 0.9 }} /> : 
                            <Lock size={20} />
                        }
                        sx={{
                            borderRadius: '14px',
                            py: 1.75,
                            fontSize: '1rem',
                            opacity: !confirmed ? 0.5 : 1
                        }}
                    >
                        {submitting ? (
                            <>Casting Vote...</>
                        ) : (
                            <>
                                Cast Secure Vote
                            </>
                        )}
                    </GradientButton>
                </Box>

                <Typography 
                    variant="caption" 
                    sx={{ 
                        display: 'block',
                        mt: 4,
                        color: '#94a3b8',
                        fontSize: '0.75rem'
                    }}
                >
                    <ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    End-to-end encrypted • Anonymous ballot • Timestamped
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
};

export default VoteConfirm;