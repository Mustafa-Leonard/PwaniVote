import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    Button,
    Avatar,
    Card,
    CardContent,
    CircularProgress,
    Chip,
    LinearProgress,
    Badge,
    IconButton,
    Divider
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { 
    Vote, History, User, Bell, ShieldCheck, ChevronRight, Info, BarChart3,
    Users, Target, TrendingUp, Clock, Award, Globe, Sparkles, CheckCircle,
    AlertTriangle, Settings, Activity, Shield, Eye, Download
} from 'lucide-react';
import api from '../utils/api';
import { downloadVoterGuide } from '../utils/voterGuide';
import { motion } from 'framer-motion';

const ActionCard = ({ title, desc, icon: Icon, to, color, badge }) => (
    <motion.div
        whileHover={{ y: -8, transition: { duration: 0.2 } }}
        whileTap={{ scale: 0.98 }}
    >
        <Card
            component={Link}
            to={to}
            sx={{
                textDecoration: 'none',
                height: '100%',
                borderRadius: 4,
                transition: '0.3s',
                border: '1px solid',
                borderColor: 'divider',
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': { 
                    transform: 'translateY(-5px)', 
                    boxShadow: `0 15px 35px ${color}20`,
                    borderColor: color
                }
            }}
        >
            {badge && (
                <Chip
                    label={badge}
                    size="small"
                    sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: `${color}20`,
                        color: color,
                        fontWeight: '600',
                        borderRadius: 3,
                        fontSize: '0.65rem'
                    }}
                />
            )}
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ 
                    p: 2, 
                    borderRadius: 3, 
                    background: `linear-gradient(135deg, ${color}15 0%, ${color}25 100%)`, 
                    color: color, 
                    width: 'fit-content', 
                    mb: 2,
                    boxShadow: `0 4px 12px ${color}15`
                }}>
                    <Icon size={24} />
                </Box>
                <Typography variant="h6" fontWeight="700" color="text.primary" gutterBottom>{title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>{desc}</Typography>
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    color: color, 
                    fontWeight: '600', 
                    fontSize: '0.9rem',
                    opacity: 0.8,
                    '&:hover': { opacity: 1 }
                }}>
                    Get Started
                    <ChevronRight size={18} style={{ marginLeft: 4 }} />
                </Box>
            </CardContent>
        </Card>
    </motion.div>
);

const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
    <motion.div whileHover={{ y: -5, transition: { duration: 0.2 } }}>
        <Card sx={{ 
            borderRadius: 4, 
            height: '100%',
            background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
            border: '1px solid',
            borderColor: `${color}20`,
            position: 'relative',
            overflow: 'hidden'
        }}>
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Box sx={{ 
                        width: 48, 
                        height: 48, 
                        borderRadius: 3, 
                        background: `${color}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Icon size={24} color={color} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h4" fontWeight="800" sx={{ color }}>
                            {value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            {title}
                        </Typography>
                    </Box>
                </Box>
                {trend && (
                    <Chip
                        label={trend}
                        size="small"
                        sx={{ 
                            bgcolor: `${color}20`,
                            color: color,
                            fontWeight: '600',
                            borderRadius: 3,
                            fontSize: '0.75rem'
                        }}
                    />
                )}
                {subtitle && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        {subtitle}
                    </Typography>
                )}
            </CardContent>
        </Card>
    </motion.div>
);

const Dashboard = ({ user }) => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ 
        activeElections: 0, 
        votedCount: 0,
        totalVoters: 0,
        verificationProgress: 85
    });
    const [loading, setLoading] = useState(true);
    const [recentActivity, setRecentActivity] = useState([]);

    useEffect(() => {
        fetchStats();
        fetchRecentActivity();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('elections/');
            const electionsData = res.data;
            const elections = Array.isArray(electionsData)
                ? electionsData
                : (electionsData.results || []);

            setStats({
                activeElections: elections.filter(e => e.is_active).length,
                votedCount: elections.filter(e => e.has_voted).length,
                totalVoters: 150000,
                verificationProgress: user.is_verified_iebc ? 100 : 85
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecentActivity = async () => {
        // Mock recent activity data
        setRecentActivity([
            { id: 1, action: 'Vote Cast', election: '2025 Presidential', time: '2 hours ago', icon: <CheckCircle size={16} /> },
            { id: 2, action: 'Profile Updated', election: null, time: '1 day ago', icon: <User size={16} /> },
            { id: 3, action: 'Security Alert', election: 'New login detected', time: '3 days ago', icon: <Shield size={16} /> },
        ]);
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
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
                    <Box sx={{ 
                        position: 'absolute', 
                        top: 0, 
                        right: 0, 
                        opacity: 0.1,
                        transform: 'rotate(15deg)'
                    }}>
                        <Vote size={200} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Badge
                                    overlap="circular"
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    badgeContent={
                                        <Box sx={{ 
                                            width: 16, 
                                            height: 16, 
                                            borderRadius: '50%',
                                            bgcolor: user.is_verified_iebc ? '#4CAF50' : '#FF9800',
                                            border: '3px solid white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {user.is_verified_iebc && <CheckCircle size={10} color="white" />}
                                        </Box>
                                    }
                                >
                                    <Avatar
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            border: '4px solid rgba(255,255,255,0.2)',
                                            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                                            fontSize: '2rem',
                                            bgcolor: 'rgba(255,255,255,0.1)',
                                            color: 'white',
                                            backdropFilter: 'blur(10px)'
                                        }}
                                    >
                                        {user.first_name?.[0]}{user.last_name?.[0]}
                                    </Avatar>
                                </Badge>
                                <Box>
                                    <Typography variant="h3" fontWeight="800" gutterBottom>
                                        Welcome back, {user.first_name}!
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                        <Chip
                                            label={user.is_verified_iebc ? "Verified Voter" : "Verification in Progress"}
                                            color={user.is_verified_iebc ? "success" : "warning"}
                                            icon={user.is_verified_iebc ? <ShieldCheck size={16} /> : <Clock size={16} />}
                                            sx={{ 
                                                borderRadius: 3, 
                                                px: 2,
                                                bgcolor: user.is_verified_iebc ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 152, 0, 0.2)',
                                                color: 'white',
                                                border: 'none'
                                            }}
                                        />
                                        {user.is_staff && (
                                            <Chip
                                                label="Administrator"
                                                color="primary"
                                                icon={<Shield size={16} />}
                                                sx={{ 
                                                    borderRadius: 3, 
                                                    px: 2,
                                                    bgcolor: 'rgba(102, 126, 234, 0.2)',
                                                    color: 'white',
                                                    border: 'none'
                                                }}
                                            />
                                        )}
                                    </Box>
                                </Box>
                            </Box>
                            <Button
                                variant="contained"
                                startIcon={<Bell size={18} />}
                                sx={{ 
                                    borderRadius: 3,
                                    px: 3,
                                    background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.3) 100%)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.4) 100%)',
                                    }
                                }}
                            >
                                Notifications (3)
                            </Button>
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
                <Grid container spacing={3} sx={{ mb: 6 }}>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            title="Active Elections"
                            value={stats.activeElections}
                            icon={Globe}
                            color="#667eea"
                            trend="+2 this week"
                            subtitle="Ready for voting"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            title="Ballots Cast"
                            value={stats.votedCount}
                            icon={Vote}
                            color="#4CAF50"
                            trend="100% participation"
                            subtitle="Your voting history"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            title="Total Voters"
                            value="150K+"
                            icon={Users}
                            color="#FF9800"
                            trend="Active community"
                            subtitle="Registered on platform"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            title="System Status"
                            value="100%"
                            icon={Activity}
                            color="#9C27B0"
                            trend="All systems go"
                            subtitle="Platform uptime"
                        />
                    </Grid>
                </Grid>
            </motion.div>

            {/* Quick Launch Section */}
            <Box sx={{ mb: 6 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e' }}>
                        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Sparkles size={24} />
                            Quick Actions
                        </Box>
                    </Typography>
                    <Button
                        variant="text"
                        endIcon={<ChevronRight size={18} />}
                        sx={{ color: '#667eea', fontWeight: '600' }}
                        onClick={() => navigate('/elections')}
                    >
                        View All
                    </Button>
                </Box>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6} md={3}>
                            <ActionCard
                                title="Cast Your Vote"
                                desc="Participate in ongoing democratic processes and make your voice heard."
                                icon={Vote}
                                to="/elections"
                                color="#667eea"
                                badge="Active"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <ActionCard
                                title="Profile Settings"
                                desc="Update your personal information, security settings, and preferences."
                                icon={User}
                                to="/profile"
                                color="#4CAF50"
                                badge="Update"
                            />
                        </Grid>
                        {user.is_staff && (
                            <Grid item xs={12} sm={6} md={3}>
                                <ActionCard
                                    title="Live Analytics"
                                    desc="Monitor real‑time election results, statistics, and voter turnout."
                                    icon={BarChart3}
                                    to="/results"
                                    color="#FF9800"
                                    badge="Admin"
                                />
                            </Grid>
                        )}
                        <Grid item xs={12} sm={6} md={3}>
                            <ActionCard
                                title="Help Center"
                                desc="Access tutorials, FAQs, and contact support for assistance."
                                icon={Info}
                                to="/help"
                                color="#9C27B0"
                                badge="24/7"
                            />
                        </Grid>
                    </Grid>
                </motion.div>
            </Box>

            {/* Verification Banner */}
            {!user.is_verified_iebc && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <Card sx={{ 
                        borderRadius: 4, 
                        mb: 6,
                        background: 'linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%)',
                        border: '2px solid',
                        borderColor: '#FFD54F',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                            <ShieldCheck size={150} />
                        </Box>
                        <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                            <Grid container spacing={3} alignItems="center">
                                <Grid item xs={12} md={8}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
                                        <Box sx={{ 
                                            width: 56, 
                                            height: 56, 
                                            borderRadius: 3, 
                                            bgcolor: '#FF980020',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <AlertTriangle size={32} color="#FF9800" />
                                        </Box>
                                        <Box>
                                            <Typography variant="h5" fontWeight="800" sx={{ color: '#E65100' }}>
                                                Verification Required
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                Complete IEBC verification to unlock full voting privileges and enhanced security features.
                                            </Typography>
                                        </Box>
                                    </Box>
                                    
                                    <Box sx={{ mt: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                Verification Progress
                                            </Typography>
                                            <Typography variant="body2" fontWeight="600" sx={{ color: '#FF9800' }}>
                                                {stats.verificationProgress}%
                                            </Typography>
                                        </Box>
                                        <LinearProgress 
                                            variant="determinate" 
                                            value={stats.verificationProgress}
                                            sx={{ 
                                                height: 8, 
                                                borderRadius: 4,
                                                bgcolor: '#FFECB3',
                                                '& .MuiLinearProgress-bar': {
                                                    background: 'linear-gradient(90deg, #FF9800, #FF5722)',
                                                    borderRadius: 4
                                                }
                                            }}
                                        />
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                                    <Button
                                        variant="contained"
                                        startIcon={<ShieldCheck size={20} />}
                                        sx={{ 
                                            borderRadius: 3,
                                            px: 4,
                                            py: 1.5,
                                            background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)',
                                            boxShadow: '0 4px 15px rgba(255, 152, 0, 0.4)',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 25px rgba(255, 152, 0, 0.5)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        Complete Verification
                                    </Button>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Recent Activity & System Status */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ borderRadius: 4, height: '100%' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <History size={20} />
                                    Recent Activity
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    {recentActivity.map((activity, index) => (
                                        <motion.div
                                            key={activity.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.3, delay: index * 0.1 }}
                                        >
                                            <Box sx={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 2, 
                                                p: 2, 
                                                borderRadius: 3,
                                                bgcolor: index === 0 ? '#667eea10' : 'transparent',
                                                border: '1px solid',
                                                borderColor: 'divider'
                                            }}>
                                                <Box sx={{ 
                                                    p: 1, 
                                                    borderRadius: 2, 
                                                    bgcolor: '#f5f7fb',
                                                    color: '#667eea'
                                                }}>
                                                    {activity.icon}
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography variant="body2" fontWeight="600">
                                                        {activity.action}
                                                    </Typography>
                                                    {activity.election && (
                                                        <Typography variant="caption" color="text.secondary">
                                                            {activity.election}
                                                        </Typography>
                                                    )}
                                                </Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    {activity.time}
                                                </Typography>
                                            </Box>
                                        </motion.div>
                                    ))}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ borderRadius: 4, height: '100%' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Shield size={20} />
                                    Security Overview
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                    {[
                                        { label: 'Account Security', status: 'High', color: '#4CAF50', icon: <ShieldCheck size={16} /> },
                                        { label: 'Two-Factor Auth', status: 'Enabled', color: '#4CAF50', icon: <CheckCircle size={16} /> },
                                        { label: 'Last Login', status: '2 hours ago', color: '#FF9800', icon: <Clock size={16} /> },
                                        { label: 'Data Encryption', status: 'AES-256', color: '#667eea', icon: <Settings size={16} /> },
                                    ].map((item, index) => (
                                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 3, bgcolor: '#f8fafc' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box sx={{ color: item.color }}>
                                                    {item.icon}
                                                </Box>
                                                <Typography variant="body2" fontWeight="600">
                                                    {item.label}
                                                </Typography>
                                            </Box>
                                            <Chip
                                                label={item.status}
                                                size="small"
                                                sx={{ 
                                                    bgcolor: `${item.color}20`,
                                                    color: item.color,
                                                    fontWeight: '600',
                                                    borderRadius: 3,
                                                    fontSize: '0.75rem'
                                                }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </motion.div>

            {/* Quick Tips */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
            >
                <Card sx={{ 
                    mt: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    border: '1px solid',
                    borderColor: '#e2e8f0'
                }}>
                    <CardContent sx={{ p: 3 }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} md={8}>
                                <Typography variant="subtitle1" fontWeight="700" sx={{ color: '#1a237e', mb: 1 }}>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Target size={20} />
                                        Voting Tip of the Day
                                    </Box>
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Remember to verify your voting choices before submission. Once cast, votes cannot be changed.
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                                <Button
                                    variant="outlined"
                                    startIcon={<Download size={16} />}
                                    onClick={downloadVoterGuide}
                                    sx={{ 
                                        borderRadius: 3,
                                        borderColor: '#667eea',
                                        color: '#667eea',
                                        '&:hover': {
                                            borderColor: '#764ba2',
                                            bgcolor: '#667eea10'
                                        }
                                    }}
                                >
                                    Download Voter Guide
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
};

export default Dashboard;