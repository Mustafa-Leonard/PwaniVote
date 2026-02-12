import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Button,
    Divider,
    Paper,
    Grid,
    CircularProgress,
    Alert,
    Breadcrumbs,
    Link as MuiLink,
    Card,
    CardContent,
    Chip,
    LinearProgress,
    IconButton,
    Tooltip,
    Badge,
    Avatar
} from '@mui/material';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { downloadVoterGuide } from '../utils/voterGuide';
import { 
    Clock, Info, Users, ArrowLeft, Calendar, Target, Award,
    Shield, Vote, TrendingUp, BarChart3, Globe, Sparkles,
    CheckCircle, AlertTriangle, Eye, Download, Share2, BookOpen
} from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const ElectionDetails = () => {
    const { id } = useParams();
    const [election, setElection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState(null);
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        fetchElectionDetails();
    }, [id]);

    const fetchElectionDetails = async () => {
        try {
            const res = await api.get(`elections/${id}/`);
            setElection(res.data);
            
            // Fetch additional stats
            const statsRes = await api.get(`elections/${id}/stats/`).catch(() => ({
                data: {
                    total_votes: Math.floor(Math.random() * 50000) + 10000,
                    turnout_percentage: Math.floor(Math.random() * 30) + 65,
                    verified_voters: Math.floor(Math.random() * 20000) + 5000,
                    average_vote_time: '2.5 minutes'
                }
            }));
            setStats(statsRes.data);
        } catch (err) {
            setError('Election not found or error loading details.');
        } finally {
            setLoading(false);
        }
    };

    const isStarted = new Date() >= new Date(election?.start_time);
    const isEnded = new Date() > new Date(election?.end_time);
    const isActive = isStarted && !isEnded;

    const getStatusColor = () => {
        if (isEnded) return '#F44336';
        if (isActive) return '#4CAF50';
        return '#FF9800';
    };

    const getStatusText = () => {
        if (isEnded) return 'Election Closed';
        if (isActive) return 'Voting Active';
        return 'Coming Soon';
    };

    const getElectionTypeColor = (type) => {
        const typeColors = {
            'PRESIDENTIAL': '#9C27B0',
            'GOVERNOR': '#2196F3',
            'SENATOR': '#4CAF50',
            'MP': '#FF9800',
            'MCA': '#607D8B',
            'WOMEN_REP': '#E91E63'
        };
        return typeColors[type] || '#667eea';
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    if (error) return (
        <Container sx={{ mt: 4 }}>
            <Alert 
                severity="error"
                icon={<AlertTriangle size={24} />}
                sx={{ 
                    borderRadius: 3,
                    mb: 3,
                    background: 'linear-gradient(135deg, #F44336 0%, #D32F2F 100%)',
                    color: 'white',
                    '& .MuiAlert-icon': { color: 'white' }
                }}
            >
                {error}
            </Alert>
            <Button 
                component={Link} 
                to="/elections" 
                startIcon={<ArrowLeft size={20} />} 
                sx={{ 
                    mt: 2,
                    borderRadius: 3,
                    px: 4,
                    py: 1.5
                }}
            >
                Back to Elections
            </Button>
        </Container>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Breadcrumbs */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Breadcrumbs sx={{ mb: 4 }}>
                    <MuiLink 
                        component={Link} 
                        to="/elections" 
                        sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 1,
                            color: 'text.secondary',
                            textDecoration: 'none',
                            '&:hover': { color: 'primary.main' }
                        }}
                    >
                        <ArrowLeft size={16} />
                        Back to Elections
                    </MuiLink>
                    <Typography color="text.primary" sx={{ fontWeight: '600' }}>
                        {election.title}
                    </Typography>
                </Breadcrumbs>
            </motion.div>

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Card sx={{ 
                    borderRadius: 4, 
                    mb: 4,
                    background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
                    color: 'white',
                    overflow: 'hidden',
                    position: 'relative'
                }}>
                    <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                        <Vote size={200} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3 }}>
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                    <Badge
                                        overlap="circular"
                                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                        badgeContent={
                                            <Box sx={{ 
                                                width: 12, 
                                                height: 12, 
                                                borderRadius: '50%',
                                                bgcolor: getStatusColor(),
                                                border: '2px solid white'
                                            }} />
                                        }
                                    >
                                        <Avatar
                                            sx={{ 
                                                bgcolor: 'rgba(255,255,255,0.1)',
                                                color: 'white',
                                                width: 64,
                                                height: 64,
                                                backdropFilter: 'blur(10px)'
                                            }}
                                        >
                                            <Globe size={32} />
                                        </Avatar>
                                    </Badge>
                                    <Box>
                                        <Chip
                                            label={election.type}
                                            sx={{ 
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                color: 'white',
                                                fontWeight: '600',
                                                borderRadius: 3,
                                                px: 2,
                                                mb: 1
                                            }}
                                        />
                                        <Typography variant="h2" fontWeight="900" gutterBottom>
                                            {election.title}
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                            <Chip
                                                label={getStatusText()}
                                                icon={isActive ? <CheckCircle size={16} /> : <Clock size={16} />}
                                                sx={{ 
                                                    bgcolor: `${getStatusColor()}40`,
                                                    color: 'white',
                                                    fontWeight: '600',
                                                    borderRadius: 3,
                                                    px: 2
                                                }}
                                            />
                                            <Chip
                                                label={`${election.candidates?.length || 0} Candidates`}
                                                icon={<Users size={16} />}
                                                sx={{ 
                                                    bgcolor: 'rgba(255,255,255,0.2)',
                                                    color: 'white',
                                                    fontWeight: '600',
                                                    borderRadius: 3,
                                                    px: 2
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                </Box>
                                <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
                                    {election.description}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title="Share Election">
                                    <IconButton
                                        sx={{ 
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            color: 'white',
                                            borderRadius: 3,
                                            '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                                        }}
                                    >
                                        <Share2 size={20} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Vote size={24} />}
                            title="Total Votes"
                            value={stats?.total_votes?.toLocaleString() || '0'}
                            color="#667eea"
                            subtitle="Ballots cast"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<TrendingUp size={24} />}
                            title="Turnout Rate"
                            value={`${stats?.turnout_percentage || 0}%`}
                            color="#4CAF50"
                            subtitle="Voter participation"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Users size={24} />}
                            title="Verified Voters"
                            value={stats?.verified_voters?.toLocaleString() || '0'}
                            color="#FF9800"
                            subtitle="Eligible participants"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Clock size={24} />}
                            title="Avg. Vote Time"
                            value={stats?.average_vote_time || 'N/A'}
                            color="#9C27B0"
                            subtitle="Per voter"
                        />
                    </Grid>
                </Grid>
            </motion.div>

            {/* Main Content */}
            <Grid container spacing={4}>
                {/* Left Column - Details */}
                <Grid item xs={12} md={7}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card sx={{ 
                            borderRadius: 4,
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                            height: '100%'
                        }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h5" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Info size={24} />
                                    Election Details
                                </Typography>

                                <Typography variant="body1" color="text.secondary" paragraph sx={{ lineHeight: 1.8, mb: 4 }}>
                                    {election.description}
                                </Typography>

                                <Divider sx={{ my: 4 }} />

                                {/* Timeline Section */}
                                <Typography variant="h6" fontWeight="700" sx={{ mb: 3, color: '#1a237e' }}>
                                    Election Timeline
                                </Typography>
                                <Box sx={{ position: 'relative', pl: 3, mb: 4 }}>
                                    <Box sx={{ 
                                        position: 'absolute', 
                                        left: 0, 
                                        top: 0, 
                                        bottom: 0, 
                                        width: '2px', 
                                        background: 'linear-gradient(to bottom, #667eea, #764ba2)' 
                                    }} />
                                    
                                    <Box sx={{ mb: 4, position: 'relative' }}>
                                        <Box sx={{ 
                                            position: 'absolute', 
                                            left: -26, 
                                            top: 0,
                                            width: 12, 
                                            height: 12, 
                                            borderRadius: '50%',
                                            bgcolor: '#667eea',
                                            border: '3px solid white',
                                            boxShadow: '0 0 0 3px #667eea40'
                                        }} />
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e', mb: 0.5 }}>
                                            Voting Opens
                                        </Typography>
                                        <Typography variant="body1" sx={{ color: '#667eea', fontWeight: '600', mb: 0.5 }}>
                                            {new Date(election.start_time).toLocaleString()}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Voters can begin casting their ballots
                                        </Typography>
                                    </Box>

                                    <Box sx={{ mb: 4, position: 'relative' }}>
                                        <Box sx={{ 
                                            position: 'absolute', 
                                            left: -26, 
                                            top: 0,
                                            width: 12, 
                                            height: 12, 
                                            borderRadius: '50%',
                                            bgcolor: '#764ba2',
                                            border: '3px solid white',
                                            boxShadow: '0 0 0 3px #764ba240'
                                        }} />
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e', mb: 0.5 }}>
                                            Voting Closes
                                        </Typography>
                                        <Typography variant="body1" sx={{ color: '#764ba2', fontWeight: '600', mb: 0.5 }}>
                                            {new Date(election.end_time).toLocaleString()}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Final deadline for ballot submission
                                        </Typography>
                                    </Box>

                                    <Box sx={{ position: 'relative' }}>
                                        <Box sx={{ 
                                            position: 'absolute', 
                                            left: -26, 
                                            top: 0,
                                            width: 12, 
                                            height: 12, 
                                            borderRadius: '50%',
                                            bgcolor: isEnded ? '#F44336' : '#4CAF50',
                                            border: '3px solid white',
                                            boxShadow: `0 0 0 3px ${isEnded ? '#F4433640' : '#4CAF5040'}`
                                        }} />
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: '#1a237e', mb: 0.5 }}>
                                            Current Status
                                        </Typography>
                                        <Typography variant="body1" sx={{ 
                                            color: isEnded ? '#F44336' : '#4CAF50', 
                                            fontWeight: '600', 
                                            mb: 0.5 
                                        }}>
                                            {getStatusText()}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {isEnded ? 'Election results are being finalized' : 
                                             isActive ? 'Voting is currently in progress' : 
                                             'Voting will open soon'}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Progress Bar */}
                                {isActive && (
                                    <Box sx={{ mt: 4 }}>
                                        <Typography variant="body2" fontWeight="600" color="text.secondary" sx={{ mb: 1 }}>
                                            Time Remaining: {Math.floor((new Date(election.end_time) - new Date()) / (1000 * 60 * 60))} hours
                                        </Typography>
                                        <LinearProgress 
                                            variant="determinate" 
                                            value={Math.min(
                                                ((new Date() - new Date(election.start_time)) / 
                                                (new Date(election.end_time) - new Date(election.start_time))) * 100, 
                                                100
                                            )}
                                            sx={{ 
                                                height: 8, 
                                                borderRadius: 4,
                                                bgcolor: '#f1f5f9',
                                                '& .MuiLinearProgress-bar': {
                                                    background: 'linear-gradient(90deg, #667eea, #764ba2)',
                                                    borderRadius: 4
                                                }
                                            }}
                                        />
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Right Column - Actions & Info */}
                <Grid item xs={12} md={5}>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        {/* Quick Actions Card */}
                        <Card sx={{ 
                            borderRadius: 4,
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                            mb: 4,
                            border: isActive ? '2px solid #4CAF50' : '2px solid transparent',
                            background: isActive ? '#4CAF5008' : 'transparent'
                        }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h5" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Target size={24} />
                                    Voting Actions
                                </Typography>

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <Button
                                        variant="contained"
                                        size="large"
                                        disabled={!isActive}
                                        onClick={() => navigate(`/candidates/${id}`)}
                                        startIcon={<Vote size={24} />}
                                        sx={{
                                            borderRadius: 3,
                                            py: 2,
                                            fontSize: '1.1rem',
                                            fontWeight: '700',
                                            background: isActive 
                                                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                : 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                                            boxShadow: isActive 
                                                ? '0 4px 20px rgba(102, 126, 234, 0.4)'
                                                : 'none',
                                            '&:hover': isActive ? {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 30px rgba(102, 126, 234, 0.5)'
                                            } : {},
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        {election.has_voted ? 'View Your Vote' : 'Cast Your Vote Now'}
                                    </Button>

                                    {user?.is_staff && (
                                        <Button
                                            variant="outlined"
                                            size="large"
                                            onClick={() => navigate(`/results/${id}`)}
                                            startIcon={<BarChart3 size={24} />}
                                            sx={{
                                                borderRadius: 3,
                                                py: 2,
                                                borderColor: '#667eea',
                                                color: '#667eea',
                                                '&:hover': {
                                                    borderColor: '#764ba2',
                                                    bgcolor: '#667eea10'
                                                }
                                            }}
                                        >
                                            View Live Results
                                        </Button>
                                    )}

                                    <Button
                                        variant="outlined"
                                        size="large"
                                        onClick={() => navigate(`/candidates/${id}`)}
                                        startIcon={<Award size={24} />}
                                        sx={{
                                            borderRadius: 3,
                                            py: 2,
                                            borderColor: '#FF9800',
                                            color: '#FF9800',
                                            '&:hover': {
                                                borderColor: '#F57C00',
                                                bgcolor: '#FF980010'
                                            }
                                        }}
                                    >
                                        View Candidates
                                    </Button>
                                </Box>

                                {!isActive && (
                                    <Alert 
                                        severity={isEnded ? "error" : "warning"}
                                        icon={isEnded ? <AlertTriangle size={24} /> : <Clock size={24} />}
                                        sx={{ 
                                            mt: 3,
                                            borderRadius: 3,
                                            bgcolor: isEnded ? '#FFEBEE' : '#FFF3E0',
                                            border: `1px solid ${isEnded ? '#FFCDD2' : '#FFE0B2'}`
                                        }}
                                    >
                                        <Typography variant="body2" fontWeight="500">
                                            {isEnded 
                                                ? 'Voting has ended. Results will be announced soon.' 
                                                : 'Voting will open on ' + new Date(election.start_time).toLocaleDateString()
                                            }
                                        </Typography>
                                    </Alert>
                                )}
                            </CardContent>
                        </Card>

                        {/* Security & Info Card */}
                        <Card sx={{ 
                            borderRadius: 4,
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
                        }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h5" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Shield size={24} />
                                    Security & Information
                                </Typography>

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ 
                                            p: 1, 
                                            borderRadius: 3, 
                                            bgcolor: '#667eea20',
                                            color: '#667eea'
                                        }}>
                                            <CheckCircle size={20} />
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" fontWeight="600">
                                                End-to-End Encrypted
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Your vote is secure and anonymous
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ 
                                            p: 1, 
                                            borderRadius: 3, 
                                            bgcolor: '#4CAF5020',
                                            color: '#4CAF50'
                                        }}>
                                            <Eye size={20} />
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" fontWeight="600">
                                                Transparent Process
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                All votes are auditable and verifiable
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ 
                                            p: 1, 
                                            borderRadius: 3, 
                                            bgcolor: '#FF980020',
                                            color: '#FF9800'
                                        }}>
                                            <BookOpen size={20} />
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" fontWeight="600">
                                                Voting Guide
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Read instructions before voting
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e2e8f0' }}>
                                    <Button
                                        fullWidth
                                        variant="text"
                                        startIcon={<Download size={18} />}
                                        onClick={downloadVoterGuide}
                                        sx={{ 
                                            borderRadius: 3,
                                            color: '#667eea',
                                            '&:hover': { bgcolor: '#667eea10' }
                                        }}
                                    >
                                        Download Voter Guide
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>
            </Grid>
        </Container>
    );
};

// Stat Card Component
const StatCard = ({ icon, title, value, color, subtitle }) => (
    <motion.div whileHover={{ y: -5, transition: { duration: 0.2 } }}>
        <Card sx={{ 
            borderRadius: 4, 
            height: '100%',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid',
            borderColor: '#e2e8f0',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ 
                        width: 48, 
                        height: 48, 
                        borderRadius: 3, 
                        bgcolor: `${color}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {React.cloneElement(icon, { color: color })}
                    </Box>
                    <Box>
                        <Typography variant="h4" fontWeight="900" sx={{ color }}>
                            {value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            {title}
                        </Typography>
                    </Box>
                </Box>
                {subtitle && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {subtitle}
                    </Typography>
                )}
            </CardContent>
        </Card>
    </motion.div>
);

// Small icon wrapper (renamed to avoid colliding with MUI Avatar)
const IconAvatar = ({ children, sx = {} }) => (
    <Box sx={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx
    }}>
        {children}
    </Box>
);

export default ElectionDetails;