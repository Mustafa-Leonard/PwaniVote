import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Box,
    Chip,
    CircularProgress,
    Alert,
    alpha,
    useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Vote, Calendar, ChevronRight, Clock, Users, Shield, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Elections = () => {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();
    const theme = useTheme();

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        if (!loading) setRefreshing(true);
        try {
            const res = await api.get('elections/');
            const data = res.data;
            setElections(Array.isArray(data) ? data : (data.results || []));
            setError(null);
        } catch (err) {
            setError('Failed to load elections. Please try again later.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const getTimeRemaining = (endTime) => {
        const now = new Date();
        const end = new Date(endTime);
        const diff = end - now;
        
        if (diff <= 0) return 'Ended';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) return `${days}d ${hours}h left`;
        if (hours > 0) return `${hours}h left`;
        return 'Less than 1h left';
    };

    const getStatusColor = (election) => {
        if (!election.is_active) return 'default';
        const now = new Date();
        const start = new Date(election.start_time);
        const end = new Date(election.end_time);
        
        if (now < start) return 'warning'; // Upcoming
        if (now > end) return 'default'; // Ended
        return 'success'; // Active
    };

    const getStatusText = (election) => {
        if (!election.is_active) return 'Ended';
        const now = new Date();
        const start = new Date(election.start_time);
        const end = new Date(election.end_time);
        
        if (now < start) return 'Upcoming';
        if (now > end) return 'Ended';
        return 'Live Now';
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1
        }
    };

    if (loading) return (
        <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            minHeight: '80vh',
            flexDirection: 'column',
            gap: 2
        }}>
            <CircularProgress 
                size={60} 
                thickness={4}
                sx={{ 
                    color: 'primary.main',
                    animationDuration: '1s'
                }} 
            />
            <Typography variant="h6" color="text.secondary">
                Loading Elections...
            </Typography>
        </Box>
    );

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
            {/* Header Section */}
            <Box sx={{ 
                mb: { xs: 4, md: 6 },
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: 3
            }}>
                <Box>
                    <Chip
                        label="ELECTIONS PORTAL"
                        color="primary"
                        variant="filled"
                        size="small"
                        sx={{ 
                            mb: 2,
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            letterSpacing: '0.5px'
                        }}
                    />
                    <Typography 
                        variant="h2" 
                        component="h1" 
                        fontWeight="900"
                        sx={{ 
                            fontSize: { xs: '2rem', md: '3rem' },
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            mb: 1
                        }}
                    >
                        Available Elections
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 600 }}>
                        Participate in democratic processes and make your voice heard
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={<Vote size={16} />}
                        label={`${elections.length} ${elections.length === 1 ? 'Election' : 'Elections'}`}
                        color="primary"
                        variant="outlined"
                        sx={{ 
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            py: 1
                        }}
                    />
                    <Button
                        variant="outlined"
                        onClick={fetchElections}
                        disabled={refreshing}
                        sx={{
                            minWidth: 'auto',
                            px: 2,
                            borderRadius: 2
                        }}
                    >
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </Button>
                </Box>
            </Box>

            {/* Error Alert */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Alert 
                        severity="error" 
                        sx={{ 
                            mb: 4,
                            borderRadius: 2,
                            boxShadow: theme.shadows[1]
                        }}
                        action={
                            <Button 
                                color="inherit" 
                                size="small" 
                                onClick={fetchElections}
                            >
                                Retry
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                </motion.div>
            )}

            {/* Elections Grid */}
            {elections.length > 0 ? (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <Grid container spacing={3}>
                        {elections.map((election, index) => (
                            <Grid item xs={12} md={6} lg={4} key={election.id}>
                                <motion.div variants={itemVariants}>
                                    <Card sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 3,
                                        overflow: 'hidden',
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                        boxShadow: theme.shadows[1],
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                                        position: 'relative',
                                        '&:hover': { 
                                            transform: 'translateY(-8px)',
                                            boxShadow: theme.shadows[8],
                                            borderColor: alpha(theme.palette.primary.main, 0.2),
                                            '& .election-card-actions': {
                                                opacity: 1,
                                                transform: 'translateY(0)'
                                            }
                                        },
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            height: 4,
                                            background: getStatusColor(election) === 'success' 
                                                ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)'
                                                : getStatusColor(election) === 'warning'
                                                ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
                                                : 'linear-gradient(90deg, #6b7280 0%, #9ca3af 100%)'
                                        }
                                    }}>
                                        {/* Election Header */}
                                        <CardContent sx={{ 
                                            flexGrow: 1, 
                                            p: 3,
                                            pb: 2 
                                        }}>
                                            <Box sx={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'flex-start',
                                                mb: 2
                                            }}>
                                                <Box>
                                                    <Typography 
                                                        variant="h5" 
                                                        component="h2" 
                                                        fontWeight="800"
                                                        sx={{ 
                                                            fontSize: '1.25rem',
                                                            lineHeight: 1.3,
                                                            mb: 0.5,
                                                            background: `linear-gradient(135deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.8)} 100%)`,
                                                            WebkitBackgroundClip: 'text',
                                                            WebkitTextFillColor: 'transparent'
                                                        }}
                                                    >
                                                        {election.title}
                                                    </Typography>
                                                    <Chip
                                                        label={getStatusText(election)}
                                                        color={getStatusColor(election)}
                                                        size="small"
                                                        sx={{ 
                                                            fontWeight: 'bold',
                                                            fontSize: '0.7rem',
                                                            height: 22,
                                                            '& .MuiChip-label': { px: 1 }
                                                        }}
                                                    />
                                                </Box>
                                                <Box sx={{ 
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5
                                                }}>
                                                    <Shield size={16} color={theme.palette.primary.main} />
                                                    <Typography variant="caption" color="text.secondary">
                                                        Secured
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            {/* Election Description */}
                                            <Typography 
                                                variant="body2" 
                                                color="text.secondary" 
                                                sx={{ 
                                                    mb: 3,
                                                    lineHeight: 1.6,
                                                    fontSize: '0.875rem',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                {election.description}
                                            </Typography>

                                            {/* Election Stats */}
                                            <Box sx={{ 
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                                mb: 2,
                                                flexWrap: 'wrap'
                                            }}>
                                                {election.total_voters && (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <Users size={14} color={theme.palette.text.secondary} />
                                                        <Typography variant="caption" color="text.secondary">
                                                            {election.total_voters.toLocaleString()} voters
                                                        </Typography>
                                                    </Box>
                                                )}
                                                {election.candidates_count && (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <TrendingUp size={14} color={theme.palette.text.secondary} />
                                                        <Typography variant="caption" color="text.secondary">
                                                            {election.candidates_count} candidates
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Box>

                                            {/* Timeline */}
                                            <Box sx={{ 
                                                backgroundColor: alpha(theme.palette.primary.main, 0.03),
                                                borderRadius: 2,
                                                p: 2,
                                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                                            }}>
                                                <Box sx={{ 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: 1, 
                                                    mb: 1,
                                                    color: 'text.secondary'
                                                }}>
                                                    <Calendar size={16} />
                                                    <Typography variant="caption" fontWeight="500">
                                                        Election Period
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ 
                                                    display: 'flex', 
                                                    flexDirection: 'column', 
                                                    gap: 0.5,
                                                    pl: 2
                                                }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Starts: {new Date(election.start_time).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric'
                                                        })}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Ends: {new Date(election.end_time).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric'
                                                        })}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>

                                        {/* Action Button */}
                                        <Box sx={{ 
                                            p: 3, 
                                            pt: 0,
                                            opacity: 0,
                                            transform: 'translateY(10px)',
                                            transition: 'all 0.3s ease',
                                            '&.election-card-actions': {
                                                opacity: 1,
                                                transform: 'translateY(0)'
                                            }
                                        }} className="election-card-actions">
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                onClick={() => navigate(`/election/${election.id}`)}
                                                endIcon={<ChevronRight size={20} />}
                                                sx={{
                                                    borderRadius: 2,
                                                    py: 1.5,
                                                    fontWeight: 'bold',
                                                    fontSize: '0.875rem',
                                                    letterSpacing: '0.5px',
                                                    background: getStatusColor(election) === 'success' 
                                                        ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)'
                                                        : getStatusColor(election) === 'warning'
                                                        ? 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
                                                        : 'linear-gradient(135deg, #4b5563 0%, #6b7280 100%)',
                                                    boxShadow: `0 4px 14px 0 ${alpha(
                                                        getStatusColor(election) === 'success' ? theme.palette.success.main :
                                                        getStatusColor(election) === 'warning' ? theme.palette.warning.main :
                                                        theme.palette.grey[500], 0.3
                                                    )}`,
                                                    '&:hover': {
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: `0 8px 25px 0 ${alpha(
                                                            getStatusColor(election) === 'success' ? theme.palette.success.main :
                                                            getStatusColor(election) === 'warning' ? theme.palette.warning.main :
                                                            theme.palette.grey[500], 0.4
                                                        )}`
                                                    }
                                                }}
                                                disabled={getStatusColor(election) === 'default'}
                                            >
                                                {getStatusColor(election) === 'success' ? 'Vote Now' : 
                                                 getStatusColor(election) === 'warning' ? 'View Details' : 'View Results'}
                                            </Button>
                                        </Box>
                                    </Card>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <Box sx={{ 
                        textAlign: 'center', 
                        py: 10,
                        px: 2,
                        backgroundColor: alpha(theme.palette.primary.main, 0.02),
                        borderRadius: 4,
                        border: `2px dashed ${alpha(theme.palette.divider, 0.2)}`
                    }}>
                        <Box sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 100,
                            height: 100,
                            borderRadius: '50%',
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            mb: 3
                        }}>
                            <Vote size={48} color={alpha(theme.palette.primary.main, 0.5)} />
                        </Box>
                        <Typography variant="h5" fontWeight="600" color="text.primary" gutterBottom>
                            No Active Elections
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto', mb: 3 }}>
                            There are no elections available at the moment. Please check back later or contact your election administrator.
                        </Typography>
                        <Button
                            variant="outlined"
                            onClick={fetchElections}
                            startIcon={<Clock size={18} />}
                            sx={{ borderRadius: 2 }}
                        >
                            Check for Updates
                        </Button>
                    </Box>
                </motion.div>
            )}

            {/* Info Footer */}
            {elections.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <Box sx={{ 
                        mt: 6,
                        pt: 4,
                        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1
                    }}>
                        <Typography variant="caption" color="text.secondary">
                            <Shield size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                            All elections are secured with blockchain technology
                        </Typography>
                    </Box>
                </motion.div>
            )}
        </Container>
    );
};

export default Elections;