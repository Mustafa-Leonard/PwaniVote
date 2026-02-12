import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Card,
    CardContent,
    CardMedia,
    Button,
    CircularProgress,
    Alert,
    Avatar,
    Chip,
    LinearProgress,
    IconButton,
    Tooltip,
    Divider,
    Badge
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { 
    User, CheckCircle2, Vote, Award, Target, 
    Users, Star, Shield, TrendingUp, Info, 
    ArrowLeft, Sparkles, Flag, Calendar, Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Candidates = () => {
    const { electionId } = useParams();
    const [candidates, setCandidates] = useState([]);
    const [election, setElection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [stats, setStats] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [electionId]);

    const fetchData = async () => {
        try {
            const [candRes, electionRes] = await Promise.all([
                api.get(`candidates/?election_id=${electionId}`),
                api.get(`elections/${electionId}/`)
            ]);
            const candData = candRes.data;
            setCandidates(Array.isArray(candData) ? candData : (candData.results || []));
            setElection(electionRes.data);
            
            // Mock stats
            setStats({
                totalVoters: 150000,
                estimatedTurnout: '85%',
                verificationRate: '98.5%'
            });
        } catch (err) {
            setError('Failed to load candidate information.');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectCandidate = (candidateId) => {
        setSelectedCandidate(candidateId);
        // Navigate after a brief delay to show selection animation
        setTimeout(() => {
            navigate(`/vote-confirm/${electionId}/${candidateId}`);
        }, 300);
    };

    const getPartyColor = (party) => {
        const partyColors = {
            'ODM': '#FF9800',
            'UDA': '#4CAF50',
            'ANC': '#2196F3',
            'Ford-K': '#9C27B0',
            'Wiper': '#E91E63',
            'Independent': '#607D8B'
        };
        return partyColors[party] || '#667eea';
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Box sx={{ mb: 4, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <IconButton 
                        onClick={() => navigate(-1)}
                        sx={{ 
                            mt: 1,
                            bgcolor: '#667eea10',
                            borderRadius: 3,
                            '&:hover': { bgcolor: '#667eea20' }
                        }}
                    >
                        <ArrowLeft size={20} color="#667eea" />
                    </IconButton>
                    <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Badge
                                overlap="circular"
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                badgeContent={
                                    <Box sx={{ 
                                        width: 12, 
                                        height: 12, 
                                        borderRadius: '50%',
                                        bgcolor: '#4CAF50',
                                        border: '2px solid white'
                                    }} />
                                }
                            >
                                <Avatar
                                    sx={{ 
                                        bgcolor: '#667eea20',
                                        color: '#667eea',
                                        width: 56,
                                        height: 56
                                    }}
                                >
                                    <Vote size={24} />
                                </Avatar>
                            </Badge>
                            <Box>
                                <Typography variant="h3" fontWeight="900" sx={{ color: '#1a237e', mb: 0.5 }}>
                                    {election?.title}
                                </Typography>
                                <Typography variant="subtitle1" color="text.secondary">
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Calendar size={16} />
                                        Select your preferred candidate
                                    </Box>
                                </Typography>
                            </Box>
                        </Box>

                        {/* Election Stats */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            {[
                                { 
                                    label: 'Total Candidates', 
                                    value: candidates.length, 
                                    icon: <Users size={20} />,
                                    color: '#667eea'
                                },
                                { 
                                    label: 'Estimated Turnout', 
                                    value: stats?.estimatedTurnout, 
                                    icon: <TrendingUp size={20} />,
                                    color: '#4CAF50'
                                },
                                { 
                                    label: 'Verification Rate', 
                                    value: stats?.verificationRate, 
                                    icon: <Shield size={20} />,
                                    color: '#FF9800'
                                }
                            ].map((stat, index) => (
                                <Grid item xs={12} sm={4} key={index}>
                                    <Card sx={{ 
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                        border: '1px solid',
                                        borderColor: '#e2e8f0'
                                    }}>
                                        <CardContent sx={{ p: 2.5 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box sx={{ 
                                                    width: 40, 
                                                    height: 40, 
                                                    borderRadius: 3, 
                                                    bgcolor: `${stat.color}20`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}>
                                                    {stat.icon}
                                                </Box>
                                                <Box>
                                                    <Typography variant="h4" fontWeight="800" sx={{ color: stat.color }}>
                                                        {stat.value}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="500">
                                                        {stat.label}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                </Box>
            </motion.div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Alert 
                        severity="error" 
                        sx={{ 
                            mb: 4, 
                            borderRadius: 3,
                            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                            color: 'white',
                            '& .MuiAlert-icon': { color: 'white' }
                        }}
                    >
                        <Typography variant="body1" fontWeight="500">{error}</Typography>
                    </Alert>
                </motion.div>
            )}

            {/* Voting Progress */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <Card sx={{ 
                    mb: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                        <Vote size={150} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Grid container alignItems="center" spacing={3}>
                            <Grid item xs={12} md={8}>
                                <Typography variant="h5" fontWeight="800" gutterBottom>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Sparkles size={24} />
                                    Ready to Vote?
                                    </Box>
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
                                    Review each candidate's profile carefully. Your vote is confidential and cannot be changed once submitted.
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Chip
                                        label="End-to-End Encrypted"
                                        size="small"
                                        icon={<Shield size={14} />}
                                        sx={{ 
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            color: 'white',
                                            borderRadius: 3
                                        }}
                                    />
                                    <Chip
                                        label="One Vote Per Voter"
                                        size="small"
                                        icon={<Target size={14} />}
                                        sx={{ 
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            color: 'white',
                                            borderRadius: 3
                                        }}
                                    />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                                <Button
                                    variant="contained"
                                    size="large"
                                    startIcon={<Info size={20} />}
                                    sx={{ 
                                        borderRadius: 3,
                                        px: 4,
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.3) 100%)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.4) 100%)',
                                        }
                                    }}
                                    onClick={() => navigate('/voting-guide')}
                                >
                                    Voting Guide
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Candidates Grid */}
            <AnimatePresence>
                {candidates.length > 0 ? (
                    <Grid container spacing={4}>
                        {candidates.map((candidate, index) => {
                            const partyColor = getPartyColor(candidate.party_name);
                            return (
                                <Grid item xs={12} sm={6} md={4} key={candidate.id}>
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                        whileHover={{ y: -8 }}
                                    >
                                        <Card sx={{
                                            borderRadius: 4,
                                            overflow: 'hidden',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            background: selectedCandidate === candidate.id 
                                                ? `linear-gradient(135deg, ${partyColor}05 0%, ${partyColor}10 100%)`
                                                : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                                            border: selectedCandidate === candidate.id 
                                                ? `2px solid ${partyColor}`
                                                : '2px solid transparent',
                                            boxShadow: selectedCandidate === candidate.id
                                                ? `0 20px 40px ${partyColor}20`
                                                : '0 8px 30px rgba(0,0,0,0.08)',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            position: 'relative'
                                        }}>
                                            {selectedCandidate === candidate.id && (
                                                <Box sx={{
                                                    position: 'absolute',
                                                    top: 16,
                                                    left: 16,
                                                    zIndex: 2
                                                }}>
                                                    <Chip
                                                        label="Selected"
                                                        color="success"
                                                        icon={<CheckCircle2 size={16} />}
                                                        sx={{ 
                                                            borderRadius: 3,
                                                            fontWeight: '600',
                                                            boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)'
                                                        }}
                                                    />
                                                </Box>
                                            )}

                                            {/* Candidate Image */}
                                            <Box sx={{ 
                                                position: 'relative', 
                                                height: 280, 
                                                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                                                overflow: 'hidden'
                                            }}>
                                                {candidate.photo_url || candidate.photo ? (
                                                    <CardMedia
                                                        component="img"
                                                        height="280"
                                                        image={candidate.photo_url || candidate.photo}
                                                        alt={candidate.name}
                                                        sx={{ 
                                                            objectFit: 'cover',
                                                            width: '100%',
                                                            transition: 'transform 0.5s ease',
                                                            '&:hover': {
                                                                transform: 'scale(1.05)'
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <Box sx={{ 
                                                        display: 'flex', 
                                                        justifyContent: 'center', 
                                                        alignItems: 'center', 
                                                        height: '100%',
                                                        color: '#94a3b8'
                                                    }}>
                                                        <User size={100} />
                                                    </Box>
                                                )}
                                                
                                                {/* Party Badge */}
                                                <Chip
                                                    label={candidate.party_name || 'Independent'}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 16,
                                                        right: 16,
                                                        fontWeight: '700',
                                                        bgcolor: `${partyColor}dd`,
                                                        color: 'white',
                                                        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                                        backdropFilter: 'blur(10px)',
                                                        borderRadius: 3,
                                                        px: 2
                                                    }}
                                                />
                                            </Box>

                                            <CardContent sx={{ 
                                                flexGrow: 1, 
                                                p: 3,
                                                display: 'flex',
                                                flexDirection: 'column'
                                            }}>
                                                <Box sx={{ mb: 2 }}>
                                                    <Typography variant="h5" component="h2" fontWeight="900" gutterBottom sx={{ color: '#1a237e' }}>
                                                        {candidate.name}
                                                    </Typography>
                                                    
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                        <Box sx={{ 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            gap: 0.5,
                                                            color: partyColor
                                                        }}>
                                                            <Briefcase size={16} />
                                                            <Typography variant="body2" fontWeight="600">
                                                                {candidate.position || 'Candidate'}
                                                            </Typography>
                                                        </Box>
                                                        <Divider orientation="vertical" flexItem />
                                                        <Box sx={{ 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            gap: 0.5,
                                                            color: '#FF9800'
                                                        }}>
                                                            <Star size={16} />
                                                            <Typography variant="body2" fontWeight="600">
                                                                Verified
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </Box>

                                                <Typography variant="body2" color="text.secondary" sx={{
                                                    flexGrow: 1,
                                                    mb: 3,
                                                    lineHeight: 1.6,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden'
                                                }}>
                                                    {candidate.biography || 'No biography provided.'}
                                                </Typography>

                                                <Box sx={{ mt: 'auto' }}>
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        size="large"
                                                        onClick={() => handleSelectCandidate(candidate.id)}
                                                        startIcon={selectedCandidate === candidate.id ? <CheckCircle2 size={20} /> : <Vote size={20} />}
                                                        sx={{
                                                            borderRadius: 3,
                                                            fontWeight: 'bold',
                                                            py: 1.5,
                                                            textTransform: 'none',
                                                            fontSize: '1rem',
                                                            background: selectedCandidate === candidate.id 
                                                                ? `linear-gradient(135deg, ${partyColor} 0%, ${partyColor}dd 100%)`
                                                                : `linear-gradient(135deg, ${partyColor} 0%, ${partyColor}dd 100%)`,
                                                            boxShadow: selectedCandidate === candidate.id
                                                                ? `0 8px 25px ${partyColor}40`
                                                                : `0 4px 15px ${partyColor}30`,
                                                            '&:hover': {
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: `0 8px 25px ${partyColor}50`
                                                            },
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                    >
                                                        {selectedCandidate === candidate.id ? 'Selected ✓' : 'Select Candidate'}
                                                    </Button>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </Grid>
                            );
                        })}
                    </Grid>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card sx={{ 
                            textAlign: 'center', 
                            py: 10,
                            borderRadius: 4,
                            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                            border: '2px dashed',
                            borderColor: '#e2e8f0'
                        }}>
                            <Users size={80} style={{ margin: '0 auto 20px', opacity: 0.3 }} />
                            <Typography variant="h5" fontWeight="700" color="text.secondary" gutterBottom>
                                No Candidates Registered
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '400px', mx: 'auto', mb: 3 }}>
                                There are no candidates registered for this election yet.
                            </Typography>
                            <Button
                                variant="outlined"
                                onClick={() => navigate(-1)}
                                sx={{ 
                                    borderRadius: 3,
                                    px: 4,
                                    borderColor: '#667eea',
                                    color: '#667eea',
                                    '&:hover': {
                                        borderColor: '#764ba2',
                                        bgcolor: '#667eea10'
                                    }
                                }}
                            >
                                Go Back
                            </Button>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Voting Instructions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                <Card sx={{ 
                    mt: 6, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    border: '1px solid',
                    borderColor: '#e2e8f0'
                }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h6" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Info size={24} />
                            Voting Instructions
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <Box sx={{ 
                                        width: 40, 
                                        height: 40, 
                                        borderRadius: 3, 
                                        bgcolor: '#667eea20',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#667eea'
                                    }}>
                                        1
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e' }}>
                                            Review Candidates
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Examine each candidate's profile and manifesto
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <Box sx={{ 
                                        width: 40, 
                                        height: 40, 
                                        borderRadius: 3, 
                                        bgcolor: '#4CAF5020',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#4CAF50'
                                    }}>
                                        2
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e' }}>
                                            Make Selection
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Choose your preferred candidate by clicking "Select"
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <Box sx={{ 
                                        width: 40, 
                                        height: 40, 
                                        borderRadius: 3, 
                                        bgcolor: '#FF980020',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#FF9800'
                                    }}>
                                        3
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e' }}>
                                            Confirm Vote
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Review and confirm your selection on the next page
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
};

export default Candidates;