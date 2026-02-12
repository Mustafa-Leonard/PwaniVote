import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    IconButton,
    Tooltip,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Chip,
    Avatar,
    Card,
    CardContent,
    Grid,
    Alert,
    InputAdornment,
    Badge,
    Divider
} from '@mui/material';
import {
    Plus, Edit, Trash2, UserPlus, Image as ImageIcon,
    Users, User, Award, Target, Briefcase, Globe, Star,
    Filter, Search, CheckCircle, XCircle, Eye,
    TrendingUp, Shield, Vote, Crown, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';

// Note: avoid using motion(TableRow) (deprecated) — use plain TableRow and animate inner elements if needed

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, info: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, info) {
        console.error('ErrorBoundary caught:', error, info);
        this.setState({ info });
    }
    render() {
        if (this.state.hasError) {
            return (
                <Box sx={{ p: 4 }}>
                    <Alert severity="error">An unexpected error occurred. Check the console for details.</Alert>
                    <pre style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>{String(this.state.error)}</pre>
                </Box>
            );
        }
        return this.props.children;
    }
}

const ManageCandidates = () => {
    const [candidates, setCandidates] = useState([]);
    const [elections, setElections] = useState([]);
    const [positions, setPositions] = useState([]);
    const [allPositions, setAllPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [viewCandidate, setViewCandidate] = useState(null);
    const [editId, setEditId] = useState(null);

    const handleViewProfile = (candidate) => {
        setViewCandidate(candidate);
    };

    const handleCloseViewProfile = () => {
        setViewCandidate(null);
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedElection, setSelectedElection] = useState('all');
    const [successMessage, setSuccessMessage] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        election: '',
        position: '',
        party_name: '',
        biography: '',
        photo: null
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [candRes, electionRes] = await Promise.all([
                api.get('candidates/'),
                api.get('elections/')
            ]);
            const candData = candRes.data;
            const electionData = electionRes.data;
            setCandidates(Array.isArray(candData) ? candData : (candData.results || []));
            setElections(Array.isArray(electionData) ? electionData : (electionData.results || []));
            const aggregated = (Array.isArray(electionData) ? electionData : (electionData.results || [])).reduce((acc, el) => {
                const poss = el.positions || [];
                poss.forEach(p => acc.push({ ...p, election_id: el.id, election_title: el.title }));
                return acc;
            }, []);
            setAllPositions(aggregated);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPositions = async (electionId) => {
        if (!electionId) return setPositions([]);
        try {
            const res = await api.get(`elections/${electionId}/`);
            const pos = res.data.positions || [];
            setPositions(pos);
        } catch (err) {
            console.error('Failed to load positions', err);
            setPositions([]);
        }
    };

    const handleCreate = async () => {
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key]) data.append(key, formData[key]);
        });

        try {
            if (editId) {
                await api.patch(`candidates/${editId}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
                setSuccessMessage('Candidate updated successfully!');
            } else {
                await api.post('candidates/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
                setSuccessMessage('Candidate registered successfully!');
            }
            setOpen(false);
            setEditId(null);
            fetchData();

            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this candidate?')) {
            try {
                await api.delete(`candidates/${id}/`);
                setSuccessMessage('Candidate deleted successfully!');
                fetchData();
                setTimeout(() => setSuccessMessage(''), 3000);
            } catch (err) {
                console.error(err);
            }
        }
    };

    const filteredCandidates = candidates.filter(candidate => {
        const matchesSearch = candidate.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            candidate.party_name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesElection = selectedElection === 'all' ||
            candidate.election_id?.toString() === selectedElection ||
            candidate.election?.toString() === selectedElection;
        return matchesSearch && matchesElection;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return 'success';
            case 'Pending': return 'warning';
            case 'Rejected': return 'error';
            default: return 'success';
        }
    };

    const getPartyColor = (party) => {
        const partyColors = {
            'Democrat': '#1a237e',
            'Republican': '#d32f2f',
            'Independent': '#388e3c',
            'Libertarian': '#ff9800'
        };
        return partyColors[party] || '#757575';
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    return (
        <ErrorBoundary>
            <Container maxWidth="xl" sx={{ py: 4 }}>
                {/* Success Alert */}
                <AnimatePresence>
                    {successMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Alert
                                severity="success"
                                onClose={() => setSuccessMessage('')}
                                sx={{
                                    mb: 3,
                                    borderRadius: 3,
                                    background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                    color: 'white',
                                    '& .MuiAlert-icon': { color: 'white' }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CheckCircle size={20} />
                                    <Typography variant="body1" fontWeight="500">{successMessage}</Typography>
                                </Box>
                            </Alert>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Header Section */}
                <Box sx={{ mb: 4 }}>
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card sx={{
                            borderRadius: 4,
                            mb: 3,
                            background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
                            color: 'white',
                            overflow: 'hidden',
                            position: 'relative'
                        }}>
                            <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                                <Users size={200} />
                            </Box>
                            <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Box>
                                        <Typography variant="h3" fontWeight="800">
                                            Candidate Management
                                        </Typography>
                                        <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
                                            Manage political candidates, track campaign progress, and oversee election participation
                                            with our comprehensive candidate management system
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                        <Card sx={{ bgcolor: 'rgba(255,255,255,0.1)', p: 2, borderRadius: 3 }}>
                                            <Typography variant="h3" fontWeight="800" align="center">
                                                {candidates.length}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                                Total Candidates
                                            </Typography>
                                        </Card>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Control Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Grid container spacing={2} alignItems="center">
                                    <Grid item xs={12} md={4}>
                                        <TextField
                                            fullWidth
                                            placeholder="Search candidates..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Search size={20} color="#667eea" />
                                                    </InputAdornment>
                                                ),
                                                sx: { borderRadius: 2 }
                                            }}
                                            variant="outlined"
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField
                                            fullWidth
                                            select
                                            label="Filter by Election"
                                            value={selectedElection}
                                            onChange={(e) => setSelectedElection(e.target.value)}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Filter size={20} color="#667eea" />
                                                    </InputAdornment>
                                                )
                                            }}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            <MenuItem value="all">All Elections</MenuItem>
                                            {elections.map(e => (
                                                <MenuItem key={e.id} value={e.id}>
                                                    {e.title}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                                        <Button
                                            variant="contained"
                                            startIcon={<UserPlus size={20} />}
                                            onClick={() => {
                                                setFormData({ name: '', election: '', position: '', party_name: '', biography: '', photo: null });
                                                setPositions([]);
                                                setEditId(null);
                                                setOpen(true);
                                            }}
                                            sx={{
                                                borderRadius: 3,
                                                px: 4,
                                                py: 1.5,
                                                background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                                                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                                '&:hover': {
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            Register New Candidate
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Box>

                {/* Stats Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        {[
                            {
                                icon: <Target size={24} />,
                                title: 'Active Campaigns',
                                value: '24',
                                color: '#667eea',
                                bg: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(102, 126, 234, 0.2) 100%)'
                            },
                            {
                                icon: <TrendingUp size={24} />,
                                title: 'Total Votes',
                                value: '1.2M',
                                color: '#4CAF50',
                                bg: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.2) 100%)'
                            },
                            {
                                icon: <Briefcase size={24} />,
                                title: 'Political Parties',
                                value: '12',
                                color: '#FF9800',
                                bg: 'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(255, 152, 0, 0.2) 100%)'
                            },
                            {
                                icon: <Shield size={24} />,
                                title: 'Verified Profiles',
                                value: '98%',
                                color: '#9C27B0',
                                bg: 'linear-gradient(135deg, rgba(156, 39, 176, 0.1) 0%, rgba(156, 39, 176, 0.2) 100%)'
                            }
                        ].map((stat, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Card sx={{
                                    borderRadius: 3,
                                    height: '100%',
                                    background: stat.bg,
                                    border: 'none',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                            <Box sx={{
                                                width: 48,
                                                height: 48,
                                                borderRadius: 3,
                                                background: `${stat.color}20`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                {stat.icon}
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h5" fontWeight="800" sx={{ color: stat.color }}>
                                                    {stat.value}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" fontWeight="500">
                                                    {stat.title}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </motion.div>


                {/* Candidates Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <Card sx={{
                        borderRadius: 4,
                        boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                        overflow: 'hidden'
                    }}>
                        <CardContent sx={{ p: 0 }}>
                            <TableContainer>
                                <Table>
                                    <TableHead sx={{
                                        bgcolor: 'background.default',
                                        borderBottom: '2px solid',
                                        borderColor: 'divider'
                                    }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: '800', py: 3, pl: 4 }}>CANDIDATE PROFILE</TableCell>
                                            <TableCell sx={{ fontWeight: '800', py: 3 }}>ELECTION</TableCell>
                                            <TableCell sx={{ fontWeight: '800', py: 3 }}>PARTY</TableCell>
                                            <TableCell sx={{ fontWeight: '800', py: 3 }}>STATUS</TableCell>
                                            <TableCell sx={{ fontWeight: '800', py: 3, pr: 4, textAlign: 'right' }}>ACTIONS</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredCandidates.map((candidate, index) => (
                                            <TableRow key={candidate.id}>
                                                <TableCell sx={{ py: 3, pl: 4 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                                        <Badge
                                                            overlap="circular"
                                                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                                            badgeContent={
                                                                <Box sx={{
                                                                    width: 12,
                                                                    height: 12,
                                                                    borderRadius: '50%',
                                                                    bgcolor: 'success.main',
                                                                    border: '2px solid white'
                                                                }} />
                                                            }
                                                        >
                                                            <Avatar
                                                                src={candidate.photo_url || candidate.photo}
                                                                sx={{
                                                                    width: 56,
                                                                    height: 56,
                                                                    border: '3px solid',
                                                                    borderColor: getPartyColor(candidate.party_name),
                                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                                                }}
                                                            >
                                                                <User size={32} />
                                                            </Avatar>
                                                        </Badge>
                                                        <Box>
                                                            <Typography variant="subtitle1" fontWeight="700">
                                                                {candidate.name}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <Briefcase size={14} />
                                                                {allPositions.find(p => p.id === candidate.position)?.title || 'Position'}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ py: 3 }}>
                                                    <Chip
                                                        label={candidate.election_title || 'Election'}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: '#667eea20',
                                                            color: '#667eea',
                                                            fontWeight: '600',
                                                            borderRadius: 2
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ py: 3 }}>
                                                    <Chip
                                                        label={candidate.party_name || 'Independent'}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: `${getPartyColor(candidate.party_name)}20`,
                                                            color: getPartyColor(candidate.party_name),
                                                            fontWeight: '600',
                                                            borderRadius: 2
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ py: 3 }}>
                                                    <Chip
                                                        label="Approved"
                                                        size="small"
                                                        icon={<CheckCircle size={14} />}
                                                        color="success"
                                                        sx={{
                                                            fontWeight: '600',
                                                            borderRadius: 2,
                                                            '& .MuiChip-icon': { color: 'inherit' }
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ py: 3, pr: 4, textAlign: 'right' }}>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                                        <Tooltip title="View Profile">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleViewProfile(candidate)}
                                                                sx={{
                                                                    bgcolor: '#667eea10',
                                                                    borderRadius: 2,
                                                                    '&:hover': { bgcolor: '#667eea20' }
                                                                }}
                                                            >
                                                                <Eye size={18} color="#667eea" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Edit Candidate">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => {
                                                                    setEditId(candidate.id);
                                                                    setFormData({
                                                                        name: candidate.name || '',
                                                                        election: candidate.election || candidate.election_id || '',
                                                                        position: candidate.position || candidate.position_id || '',
                                                                        party_name: candidate.party_name || '',
                                                                        biography: candidate.biography || '',
                                                                        photo: null
                                                                    });
                                                                    fetchPositions(candidate.election || candidate.election_id || '');
                                                                    setOpen(true);
                                                                }}
                                                                sx={{
                                                                    bgcolor: '#4CAF5010',
                                                                    borderRadius: 2,
                                                                    '&:hover': { bgcolor: '#4CAF5020' }
                                                                }}
                                                            >
                                                                <Edit size={18} color="#4CAF50" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Delete Candidate">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleDelete(candidate.id)}
                                                                sx={{
                                                                    bgcolor: '#f4433610',
                                                                    borderRadius: 2,
                                                                    '&:hover': { bgcolor: '#f4433620' }
                                                                }}
                                                            >
                                                                <Trash2 size={18} color="#f44336" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* View Candidate Dialog */}
                <Dialog
                    open={Boolean(viewCandidate)}
                    onClose={handleCloseViewProfile}
                    fullWidth
                    maxWidth="sm"
                    PaperProps={{
                        sx: { borderRadius: 4, overflow: 'hidden' }
                    }}
                >
                    {viewCandidate && (
                        <>
                            <Box sx={{
                                position: 'relative',
                                height: 120,
                                background: `linear-gradient(135deg, ${getPartyColor(viewCandidate.party_name)} 0%, #000 100%)`,
                            }}>
                                <IconButton
                                    onClick={handleCloseViewProfile}
                                    sx={{ position: 'absolute', top: 8, right: 8, color: 'white' }}
                                >
                                    <XCircle />
                                </IconButton>
                            </Box>
                            <Box sx={{ px: 4, pb: 4, mt: -6 }}>
                                <Avatar
                                    src={viewCandidate.photo_url || viewCandidate.photo}
                                    sx={{
                                        width: 100,
                                        height: 100,
                                        border: '4px solid white',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        mb: 2
                                    }}
                                >
                                    <User size={60} />
                                </Avatar>
                                <Typography variant="h4" fontWeight="800" gutterBottom>
                                    {viewCandidate.name}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                                    <Chip
                                        label={viewCandidate.party_name}
                                        sx={{ bgcolor: `${getPartyColor(viewCandidate.party_name)}20`, color: getPartyColor(viewCandidate.party_name), fontWeight: 'bold' }}
                                    />
                                    <Chip
                                        label={viewCandidate.election_title || 'Election'}
                                        sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 'bold' }}
                                    />
                                </Box>

                                <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Biography</Typography>
                                <Typography variant="body1" color="text.secondary" paragraph>
                                    {viewCandidate.biography || 'No biography provided.'}
                                </Typography>

                                <Divider sx={{ my: 2 }} />

                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">Position</Typography>
                                        <Typography variant="body1" fontWeight="600">
                                            {allPositions.find(p => p.id === viewCandidate.position)?.title || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">Status</Typography>
                                        <Typography variant="body1" fontWeight="600" color="success.main">
                                            Approved
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        </>
                    )}
                </Dialog>

                {/* Register/Edit Dialog */}
                <Dialog
                    open={open}

                    onClose={() => { setOpen(false); setEditId(null); }}
                    fullWidth
                    maxWidth="sm"
                    PaperProps={{
                        sx: {
                            borderRadius: 4,
                            overflow: 'hidden'
                        }
                    }}
                >
                    <DialogTitle sx={{
                        fontWeight: '800',
                        p: 4,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                    }}>
                        {editId ? (
                            <>
                                <Edit size={24} />
                                Edit Candidate Profile
                            </>
                        ) : (
                            <>
                                <UserPlus size={24} />
                                Register New Candidate
                            </>
                        )}
                    </DialogTitle>
                    <DialogContent dividers sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <TextField
                                fullWidth
                                label="Full Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                variant="outlined"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <User size={20} color="#667eea" />
                                        </InputAdornment>
                                    )
                                }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <TextField
                                fullWidth
                                select
                                label="Select Election"
                                value={formData.election}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData({ ...formData, election: val, position: '' });
                                    fetchPositions(val);
                                }}
                                variant="outlined"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Vote size={20} color="#667eea" />
                                        </InputAdornment>
                                    )
                                }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            >
                                {elections.map(e => (
                                    <MenuItem key={e.id} value={e.id}>{e.title}</MenuItem>
                                ))}
                            </TextField>
                            <TextField
                                fullWidth
                                select
                                label="Select Position"
                                value={formData.position || ''}
                                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                disabled={!formData.election}
                                variant="outlined"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Award size={20} color="#667eea" />
                                        </InputAdornment>
                                    )
                                }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            >
                                {positions.map(p => (
                                    <MenuItem key={p.id} value={p.id}>{p.title}</MenuItem>
                                ))}
                            </TextField>
                            <TextField
                                fullWidth
                                label="Political Party"
                                value={formData.party_name}
                                onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                                variant="outlined"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Users size={20} color="#667eea" />
                                        </InputAdornment>
                                    )
                                }}
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                label="Biography"
                                value={formData.biography}
                                onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
                                variant="outlined"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mb: 1 }}>
                                {(formData.photo || (editId && candidates.find(c => c.id === editId)?.photo_url)) && (
                                    <Avatar
                                        src={formData.photo ? URL.createObjectURL(formData.photo) : candidates.find(c => c.id === editId)?.photo_url}
                                        sx={{ width: 120, height: 120, borderRadius: 3, border: '2px solid #667eea' }}
                                    >
                                        <ImageIcon size={40} />
                                    </Avatar>
                                )}
                                <Button
                                    variant="outlined"
                                    component="label"
                                    startIcon={<ImageIcon size={20} />}
                                    sx={{
                                        py: 1.5,
                                        width: '100%',
                                        borderRadius: 2,
                                        borderStyle: 'dashed',
                                        borderColor: '#667eea',
                                        color: '#667eea',
                                        '&:hover': {
                                            borderColor: '#764ba2',
                                            bgcolor: '#667eea10'
                                        }
                                    }}
                                >
                                    {editId ? 'Change Candidate Photo' : 'Upload Candidate Photo'}
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*"
                                        onChange={(e) => setFormData({ ...formData, photo: e.target.files[0] })}
                                    />
                                </Button>
                            </Box>
                            {formData.photo && (
                                <Alert severity="info" sx={{ borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CheckCircle size={18} />
                                        <Typography variant="body2">
                                            New photo selected: <strong>{formData.photo.name}</strong>
                                        </Typography>
                                    </Box>
                                </Alert>
                            )}
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ p: 3, bgcolor: 'background.default' }}>
                        <Button
                            onClick={() => { setOpen(false); setEditId(null); }}
                            sx={{
                                borderRadius: 2,
                                px: 4,
                                py: 1
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleCreate}
                            sx={{
                                borderRadius: 2,
                                px: 4,
                                py: 1,
                                background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                },
                                transition: 'all 0.3s ease'
                            }}
                        >
                            {editId ? 'Update Candidate' : 'Save Candidate'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Footer Stats */}
                {filteredCandidates.length === 0 && !loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card sx={{
                            mt: 4,
                            textAlign: 'center',
                            py: 8,
                            borderRadius: 4,
                            bgcolor: 'background.default'
                        }}>
                            <Users size={64} style={{ margin: '0 auto 20px', opacity: 0.3 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No candidates found
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Try adjusting your search or filter criteria
                            </Typography>
                        </Card>
                    </motion.div>
                )}

                {/* AnimatePresence is used for entry/exit animations */}
            </Container>
        </ErrorBoundary>
    );
};

// Note: AnimatePresence is imported from framer-motion above

export default ManageCandidates;