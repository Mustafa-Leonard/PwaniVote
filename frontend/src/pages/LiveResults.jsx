import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    LinearProgress,
    Avatar,
    Divider,
    Chip,
    CircularProgress,
    Button,
    IconButton,
    Tooltip
} from '@mui/material';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { 
    Activity, 
    Users, 
    FileDown, 
    RefreshCw, 
    Trophy, 
    Award, 
    TrendingUp,
    BarChart3,
    Shield,
    Clock,
    AlertCircle,
    Download
} from 'lucide-react';
import { styled } from '@mui/material/styles';

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: '32px 28px',
    borderRadius: '24px',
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

const TurnoutCard = styled(Paper)(({ theme }) => ({
    padding: '28px 24px',
    borderRadius: '20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        width: '120px',
        height: '120px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
    }
}));

const ResultsPaper = styled(Paper)(({ theme }) => ({
    padding: '32px 28px',
    borderRadius: '24px',
    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.7)',
}));

const CandidateCard = styled(Box)(({ theme, rank }) => ({
    marginBottom: '28px',
    padding: '20px',
    borderRadius: '20px',
    border: '2px solid #e2e8f0',
    backgroundColor: '#ffffff',
    position: 'relative',
    transition: 'all 0.3s ease',
    '&:hover': {
        borderColor: rank === 1 ? '#f59e0b' : '#667eea',
        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.1)',
        transform: 'translateY(-4px)',
    },
    '&::before': rank === 1 ? {
        content: '"👑"',
        position: 'absolute',
        top: -12,
        right: -12,
        fontSize: '32px',
        zIndex: 2,
        animation: 'float 3s ease-in-out infinite',
    } : {}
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

const LivePulse = styled('div')(({ theme }) => ({
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#ef4444',
    marginRight: '8px',
    position: 'relative',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: '-4px',
        left: '-4px',
        right: '-4px',
        bottom: '-4px',
        borderRadius: '50%',
        backgroundColor: '#ef4444',
        opacity: 0.4,
        animation: 'pulse 2s infinite',
    }
}));

const LiveResults = () => {
    const { electionId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [isStaff, setIsStaff] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    useEffect(() => {
        // Fetch user profile to determine if staff (admin)
        const load = async () => {
            try {
                const profile = await api.get('accounts/profile/');
                setIsStaff(Boolean(profile.data.is_staff));
            } catch (e) {
                setIsStaff(false);
            }
            await fetchResults();
        };
        load();
        const interval = setInterval(fetchResults, 30000); // Polling every 30s
        return () => clearInterval(interval);
    }, [electionId]);

    useEffect(() => {
        if (!electionId) return;
        const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
        const wsUrl = `${protocol}://${window.location.host}/ws/results/${electionId}/`;
        let ws;
        try {
            ws = new WebSocket(wsUrl);
        } catch (err) {
            console.warn('WebSocket failed to initialize', err);
            return;
        }

        ws.onopen = () => {
            // connected
        };

        ws.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === 'results.updated' || payload.type === 'results.initial') {
                    setData(payload.results);
                    setLastUpdated(new Date());
                }
            } catch (e) {
                console.error('Invalid websocket message', e);
            }
        };

        ws.onerror = (err) => {
            console.warn('WebSocket error', err);
        };

        return () => {
            try { ws.close(); } catch (e) {}
        };
    }, [electionId]);

    const fetchResults = async (force = false) => {
        if (force) setRefreshing(true);
        try {
            const res = await api.get(`results/${electionId}/`);
            setData(res.data);
            setForbidden(false);
            setNotFound(false);
            setLastUpdated(new Date());
        } catch (err) {
            if (err.response?.status === 403) {
                setForbidden(true);
            } else if (err.response?.status === 404) {
                setNotFound(true);
            } else {
                console.error(err);
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleExportCSV = () => {
        if (!data || data.results.length === 0) return;

        const headers = ['Rank', 'Candidate', 'Party', 'Votes', 'Percentage'];
        const csvRows = [
            headers.join(','),
            ...data.results.map((r, index) => [
                index + 1,
                r.name,
                r.party,
                r.votes,
                `${r.percentage.toFixed(2)}%`
            ].map(val => `"${String(val || '').replace(/"/g, '""')}"`).join(','))
        ];

        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `election_results_${data.election.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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
                Loading live results...
            </Typography>
        </Box>
    );

    if (notFound) return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <StyledPaper elevation={0}>
                <Box sx={{ textAlign: 'center', py: 6 }}>
                    <AlertCircle size={80} color="#94a3b8" style={{ marginBottom: 24, opacity: 0.7 }} />
                    <Typography variant="h4" fontWeight="700" sx={{ mb: 2, color: '#1e293b' }}>
                        Results Not Available
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#64748b', maxWidth: '80%', mx: 'auto', lineHeight: 1.7 }}>
                        Results for this election are not published or the election does not exist.
                    </Typography>
                </Box>
            </StyledPaper>
        </Container>
    );

    if (forbidden) return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <StyledPaper elevation={0}>
                <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Shield size={80} color="#94a3b8" style={{ marginBottom: 24, opacity: 0.7 }} />
                    <Typography variant="h4" fontWeight="700" sx={{ mb: 2, color: '#1e293b' }}>
                        Results Are Private
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#64748b', maxWidth: '80%', mx: 'auto', lineHeight: 1.7 }}>
                        Live results are available to election officials only while voting is in progress. 
                        Public results will be published once the election closes.
                    </Typography>
                </Box>
            </StyledPaper>
        </Container>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 6 }}>
            <Box sx={{ 
                mb: 6, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 3 
            }}>
                <Box sx={{ flexGrow: 1, textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
                        <LivePulse />
                        <Typography 
                            variant="h3" 
                            fontWeight="900" 
                            sx={{ 
                                color: '#1e293b',
                                background: 'linear-gradient(90deg, #1e293b 30%, #475569 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Live Election Results
                        </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                        <Chip 
                            label="LIVE" 
                            color="error" 
                            icon={<Activity size={16} />}
                            sx={{ 
                                fontWeight: '800',
                                backgroundColor: '#fee2e2',
                                color: '#dc2626',
                                '& .MuiChip-icon': { color: '#dc2626' }
                            }} 
                        />
                        <Typography variant="subtitle1" sx={{ color: '#64748b', fontWeight: '500' }}>
                            {data?.election}
                        </Typography>
                        <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 1,
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            px: 2,
                            py: 0.5,
                            borderRadius: '20px',
                        }}>
                            <Clock size={14} color="#667eea" />
                            <Typography variant="caption" fontWeight="600" color="#475569">
                                Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Tooltip title="Force refresh">
                        <IconButton
                            onClick={() => fetchResults(true)}
                            disabled={refreshing}
                            sx={{ 
                                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.2)' }
                            }}
                        >
                            <RefreshCw size={20} color="#667eea" className={refreshing ? 'spinning' : ''} />
                        </IconButton>
                    </Tooltip>
                    <GradientButton
                        variant="contained"
                        startIcon={<Download size={20} />}
                        onClick={handleExportCSV}
                        sx={{ borderRadius: '14px', px: 3 }}
                    >
                        Export CSV
                    </GradientButton>
                </Box>
            </Box>

            <Grid container spacing={4}>
                <Grid item xs={12} md={8}>
                    <ResultsPaper elevation={0}>
                        <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            mb: 4 
                        }}>
                            <Typography variant="h5" fontWeight="800" sx={{ color: '#1e293b' }}>
                                Current Standings
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <BarChart3 size={20} color="#667eea" />
                                <Typography variant="caption" fontWeight="600" color="#64748b">
                                    {data?.results?.length || 0} candidates
                                </Typography>
                            </Box>
                        </Box>

                        {data?.results.map((result, index) => (
                            <CandidateCard key={result.id} rank={index + 1}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center', 
                                    mb: 2 
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flex: 1 }}>
                                        <Box sx={{ 
                                            width: 40, 
                                            height: 40, 
                                            borderRadius: '12px',
                                            backgroundColor: index === 0 ? '#fef3c7' : 
                                                           index === 1 ? '#e0e7ff' : 
                                                           index === 2 ? '#fce7f3' : '#f1f5f9',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: '800',
                                            color: index === 0 ? '#d97706' : 
                                                   index === 1 ? '#3730a3' : 
                                                   index === 2 ? '#be185d' : '#64748b',
                                            fontSize: '1.1rem'
                                        }}>
                                            {index + 1}
                                        </Box>
                                        <Avatar 
                                            src={result.photo} 
                                            sx={{ 
                                                width: 60, 
                                                height: 60,
                                                border: '3px solid white',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                                            }} 
                                        />
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="subtitle1" fontWeight="800">{result.name}</Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                                <Box sx={{ 
                                                    width: 12, 
                                                    height: 12, 
                                                    borderRadius: '50%',
                                                    backgroundColor: index === 0 ? '#f59e0b' : '#667eea'
                                                }} />
                                                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: '600' }}>
                                                    {result.party}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box sx={{ textAlign: 'right', minWidth: '120px' }}>
                                        <Typography variant="h5" fontWeight="900" sx={{ color: '#1e293b' }}>
                                            {result.percentage.toFixed(1)}%
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: '500' }}>
                                            {result.votes.toLocaleString()} votes
                                        </Typography>
                                    </Box>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={result.percentage}
                                    sx={{
                                        height: 10,
                                        borderRadius: 5,
                                        bgcolor: '#f1f5f9',
                                        '& .MuiLinearProgress-bar': {
                                            background: index === 0 ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)' :
                                                       index === 1 ? 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)' :
                                                       index === 2 ? 'linear-gradient(90deg, #ec4899 0%, #d946ef 100%)' :
                                                       'linear-gradient(90deg, #94a3b8 0%, #cbd5e1 100%)',
                                            borderRadius: 5,
                                            transition: 'width 1s ease-in-out',
                                        }
                                    }}
                                />
                            </CandidateCard>
                        ))}
                    </ResultsPaper>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <TurnoutCard elevation={0}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                                <Box sx={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: '16px',
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backdropFilter: 'blur(10px)'
                                }}>
                                    <Users size={28} color="white" />
                                </Box>
                                <Box>
                                    <Typography variant="h6" fontWeight="600" sx={{ opacity: 0.9 }}>
                                        Voter Turnout
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                        Live participation rate
                                    </Typography>
                                </Box>
                            </Box>
                            <Typography variant="h2" fontWeight="900" sx={{ mb: 1, letterSpacing: '-1px' }}>
                                {((data?.total_votes / (data?.total_registered || 1000000)) * 100).toFixed(2)}%
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
                                {data?.total_votes.toLocaleString()} votes cast
                            </Typography>
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                px: 2,
                                py: 1,
                                borderRadius: '20px',
                                alignSelf: 'flex-start',
                                backdropFilter: 'blur(10px)'
                            }}>
                                <TrendingUp size={16} />
                                <Typography variant="caption" fontWeight="600">
                                    {(data?.total_registered || 1000000).toLocaleString()} registered voters
                                </Typography>
                            </Box>
                        </TurnoutCard>

                        <StyledPaper elevation={0}>
                            <Typography variant="subtitle1" fontWeight="800" gutterBottom sx={{ color: '#1e293b', mb: 3 }}>
                                Election Status
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <Box sx={{ 
                                    width: 12, 
                                    height: 12, 
                                    borderRadius: '50%', 
                                    backgroundColor: data?.status === 'active' ? '#10b981' : '#ef4444',
                                    position: 'relative',
                                    '&::after': data?.status === 'active' ? {
                                        content: '""',
                                        position: 'absolute',
                                        top: '-4px',
                                        left: '-4px',
                                        right: '-4px',
                                        bottom: '-4px',
                                        borderRadius: '50%',
                                        backgroundColor: '#10b981',
                                        opacity: 0.4,
                                        animation: 'pulse 2s infinite',
                                    } : {}
                                }} />
                                <Typography variant="body1" fontWeight="700">
                                    {data?.status === 'active' ? 'Voting Active' : 'Election Completed'}
                                </Typography>
                            </Box>
                            <Divider sx={{ my: 3, borderColor: '#e2e8f0' }} />
                            <Typography variant="subtitle2" fontWeight="800" gutterBottom sx={{ color: '#1e293b', mb: 2 }}>
                                Official Announcement
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748b', lineHeight: 1.7 }}>
                                Final results will be certified by the IEBC chairman after the count is completed at all polling stations.
                            </Typography>
                        </StyledPaper>

                        {isStaff && (
                            <StyledPaper elevation={0}>
                                <Typography variant="subtitle1" fontWeight="800" gutterBottom sx={{ color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Shield size={20} color="#667eea" />
                                    Admin Tools
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                                    <Button 
                                        size="small" 
                                        variant="contained" 
                                        onClick={() => fetchResults(true)}
                                        startIcon={<RefreshCw size={16} className={refreshing ? 'spinning' : ''} />}
                                        sx={{ 
                                            borderRadius: '10px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                        }}
                                    >
                                        Refresh
                                    </Button>
                                    <Button 
                                        size="small" 
                                        variant="outlined" 
                                        onClick={handleExportCSV}
                                        startIcon={<FileDown size={16} />}
                                        sx={{ borderRadius: '10px' }}
                                    >
                                        Export
                                    </Button>
                                </Box>
                                <Typography variant="caption" sx={{ color: '#94a3b8', lineHeight: 1.6 }}>
                                    You are viewing live tallies. Use caution when publishing results.
                                </Typography>
                            </StyledPaper>
                        )}
                    </Box>
                </Grid>
            </Grid>

            <style jsx global>{`
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 0.4; }
                    50% { transform: scale(1.2); opacity: 0.2; }
                    100% { transform: scale(1); opacity: 0.4; }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                .spinning {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </Container>
    );
};

export default LiveResults;