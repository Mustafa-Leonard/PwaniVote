import React, { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    TextField,
    Button,
    Grid,
    MenuItem,
    Alert,
    CircularProgress,
    IconButton,
    Breadcrumbs,
    Link as MuiLink,
    Card,
    CardContent,
    Stepper,
    Step,
    StepLabel,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    Chip
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
    Save, ArrowLeft, Calendar, FileText, Globe,
    Award, Users, Shield, Clock, Target, Sparkles,
    CheckCircle, AlertCircle, Settings, Vote
} from 'lucide-react';
import { motion } from 'framer-motion';

const CreateElection = () => {
    const [formData, setFormData] = useState({
        title: '',
        type: 'GOVERNOR',
        description: '',
        start_time: '',
        end_time: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [activeStep, setActiveStep] = useState(0);
    const navigate = useNavigate();

    const steps = ['Basic Information', 'Configuration', 'Review & Launch'];

    const electionTypes = [
        { value: 'PRESIDENTIAL', label: 'Presidential', icon: <Globe size={16} /> },
        { value: 'GOVERNOR', label: 'Governor', icon: <Award size={16} /> },
        { value: 'SENATOR', label: 'Senator', icon: <Shield size={16} /> },
        { value: 'WOMEN_REP', label: 'Women Representative', icon: <Users size={16} /> },
        { value: 'MP', label: 'Member of Parliament', icon: <Target size={16} /> },
        { value: 'MCA', label: 'Member of County Assembly', icon: <Settings size={16} /> }
    ];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNext = () => {
        setActiveStep((prevStep) => prevStep + 1);
    };

    const handleBack = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await api.post('elections/', formData);
            setSuccess(true);
            setTimeout(() => navigate('/admin'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create election. Ensure all fields are valid.');
        } finally {
            setLoading(false);
        }
    };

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
                        to="/admin" 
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
                        Back to Admin Panel
                    </MuiLink>
                    <Typography color="text.primary" sx={{ fontWeight: '600' }}>Create Election</Typography>
                </Breadcrumbs>
            </motion.div>

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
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
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                                <Typography variant="h3" fontWeight="800" gutterBottom>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Vote size={32} />
                                    Initialize New Election
                                    </Box>
                                </Typography>
                                <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
                                    Create and configure a new electoral process with secure, transparent voting mechanisms
                                </Typography>
                            </Box>
                            <Chip
                                label="Admin Privileges"
                                icon={<Shield size={16} />}
                                sx={{ 
                                    bgcolor: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    fontWeight: '600',
                                    borderRadius: 3,
                                    px: 2
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Stepper */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <Paper sx={{ p: 3, borderRadius: 4, mb: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                    <Stepper activeStep={activeStep} alternativeLabel>
                        {steps.map((label, index) => (
                            <Step key={label}>
                                <StepLabel 
                                    StepIconProps={{
                                        sx: {
                                            color: '#e0e0e0',
                                            '&.Mui-completed': { color: '#4CAF50' },
                                            '&.Mui-active': { color: '#667eea' }
                                        }
                                    }}
                                >
                                    <Typography variant="body2" fontWeight="600">{label}</Typography>
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                </Paper>
            </motion.div>

            {/* Main Form */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                <Paper sx={{ 
                    p: { xs: 3, md: 5 }, 
                    borderRadius: 4, 
                    boxShadow: '0 10px 40px rgba(0,0,0,0.06)',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
                }}>
                    {/* Success/Error Messages */}
                    <AnimatePresence>
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <Alert 
                                    severity="success" 
                                    icon={<CheckCircle size={24} />}
                                    sx={{ 
                                        mb: 4, 
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                        color: 'white',
                                        '& .MuiAlert-icon': { color: 'white' }
                                    }}
                                >
                                    <Typography variant="body1" fontWeight="500">
                                        Election created successfully! Redirecting to admin panel...
                                    </Typography>
                                </Alert>
                            </motion.div>
                        )}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <Alert 
                                    severity="error" 
                                    icon={<AlertCircle size={24} />}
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
                    </AnimatePresence>

                    <form onSubmit={handleSubmit}>
                        {activeStep === 0 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Typography variant="h5" fontWeight="700" sx={{ mb: 4, color: '#1a237e' }}>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <FileText size={24} />
                                        Basic Election Information
                                    </Box>
                                </Typography>

                                <Grid container spacing={4}>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label="Election Title"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            required
                                            variant="outlined"
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Vote size={20} color="#667eea" />
                                                    </InputAdornment>
                                                )
                                            }}
                                            sx={{ 
                                                '& .MuiOutlinedInput-root': { 
                                                    borderRadius: 3,
                                                    bgcolor: 'white'
                                                }
                                            }}
                                            helperText="Enter a descriptive title for the election (e.g., '2025 Presidential Election')"
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControl fullWidth required>
                                            <InputLabel>Election Category</InputLabel>
                                            <Select
                                                name="type"
                                                value={formData.type}
                                                onChange={handleChange}
                                                label="Election Category"
                                                sx={{ 
                                                    borderRadius: 3,
                                                    bgcolor: 'white'
                                                }}
                                                MenuProps={{
                                                    PaperProps: {
                                                        sx: {
                                                            borderRadius: 3,
                                                            mt: 1
                                                        }
                                                    }
                                                }}
                                            >
                                                {electionTypes.map((type) => (
                                                    <MenuItem 
                                                        key={type.value} 
                                                        value={type.value}
                                                        sx={{ 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            gap: 2,
                                                            py: 1.5,
                                                            '&:hover': {
                                                                bgcolor: '#667eea10'
                                                            }
                                                        }}
                                                    >
                                                        {type.icon}
                                                        <Box>
                                                            <Typography variant="body1" fontWeight="500">
                                                                {type.label}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {type.value === 'PRESIDENTIAL' && 'National level election'}
                                                                {type.value === 'GOVERNOR' && 'County level election'}
                                                                {type.value === 'SENATOR' && 'Regional representation'}
                                                                {type.value === 'WOMEN_REP' && 'Gender-based representation'}
                                                                {type.value === 'MP' && 'Constituency representation'}
                                                                {type.value === 'MCA' && 'Ward level representation'}
                                                            </Typography>
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            label="Detailed Description"
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            required
                                            variant="outlined"
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                                                        <FileText size={20} color="#667eea" />
                                                    </InputAdornment>
                                                )
                                            }}
                                            sx={{ 
                                                '& .MuiOutlinedInput-root': { 
                                                    borderRadius: 3,
                                                    bgcolor: 'white'
                                                }
                                            }}
                                            helperText="Provide comprehensive details about the election purpose, rules, and procedures"
                                        />
                                    </Grid>
                                </Grid>
                            </motion.div>
                        )}

                        {activeStep === 1 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Typography variant="h5" fontWeight="700" sx={{ mb: 4, color: '#1a237e' }}>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Calendar size={24} />
                                        Schedule & Timeline
                                    </Box>
                                </Typography>

                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={6}>
                                        <Card sx={{ 
                                            height: '100%',
                                            borderRadius: 3,
                                            border: '2px solid',
                                            borderColor: '#667eea20',
                                            bgcolor: '#667eea05'
                                        }}>
                                            <CardContent sx={{ p: 3 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                    <Box sx={{ 
                                                        width: 48, 
                                                        height: 48, 
                                                        borderRadius: 3, 
                                                        bgcolor: '#667eea20',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <Calendar size={24} color="#667eea" />
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="h6" fontWeight="700" sx={{ color: '#1a237e' }}>
                                                            Voting Start
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            When voters can begin casting ballots
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <TextField
                                                    fullWidth
                                                    type="datetime-local"
                                                    name="start_time"
                                                    value={formData.start_time}
                                                    onChange={handleChange}
                                                    InputLabelProps={{ shrink: true }}
                                                    required
                                                    sx={{ 
                                                        '& .MuiOutlinedInput-root': { 
                                                            borderRadius: 2,
                                                            bgcolor: 'white'
                                                        }
                                                    }}
                                                />
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Card sx={{ 
                                            height: '100%',
                                            borderRadius: 3,
                                            border: '2px solid',
                                            borderColor: '#667eea20',
                                            bgcolor: '#667eea05'
                                        }}>
                                            <CardContent sx={{ p: 3 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                    <Box sx={{ 
                                                        width: 48, 
                                                        height: 48, 
                                                        borderRadius: 3, 
                                                        bgcolor: '#667eea20',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <Clock size={24} color="#667eea" />
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="h6" fontWeight="700" sx={{ color: '#1a237e' }}>
                                                            Voting End
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            When voting period officially closes
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <TextField
                                                    fullWidth
                                                    type="datetime-local"
                                                    name="end_time"
                                                    value={formData.end_time}
                                                    onChange={handleChange}
                                                    InputLabelProps={{ shrink: true }}
                                                    required
                                                    sx={{ 
                                                        '& .MuiOutlinedInput-root': { 
                                                            borderRadius: 2,
                                                            bgcolor: 'white'
                                                        }
                                                    }}
                                                />
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </motion.div>
                        )}

                        {activeStep === 2 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Typography variant="h5" fontWeight="700" sx={{ mb: 4, color: '#1a237e' }}>
                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <CheckCircle size={24} />
                                        Review & Confirmation
                                    </Box>
                                </Typography>

                                <Card sx={{ 
                                    borderRadius: 4, 
                                    mb: 4,
                                    border: '2px solid',
                                    borderColor: '#4CAF5020',
                                    bgcolor: '#4CAF505'
                                }}>
                                    <CardContent sx={{ p: 4 }}>
                                        <Typography variant="h6" fontWeight="700" sx={{ mb: 3, color: '#1a237e' }}>
                                            Election Summary
                                        </Typography>
                                        
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                                                        Election Title
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5, color: '#1a237e' }}>
                                                        {formData.title || 'Not specified'}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                                                        Category
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5, color: '#1a237e' }}>
                                                        {electionTypes.find(t => t.value === formData.type)?.label || 'Not specified'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                                                        Start Time
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5, color: '#1a237e' }}>
                                                        {formData.start_time ? new Date(formData.start_time).toLocaleString() : 'Not specified'}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                                                        End Time
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5, color: '#1a237e' }}>
                                                        {formData.end_time ? new Date(formData.end_time).toLocaleString() : 'Not specified'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                                                        Description
                                                    </Typography>
                                                    <Typography variant="body1" sx={{ mt: 0.5, color: '#1a237e', lineHeight: 1.6 }}>
                                                        {formData.description || 'No description provided'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>

                                <Alert 
                                    severity="info" 
                                    icon={<Shield size={24} />}
                                    sx={{ 
                                        borderRadius: 3,
                                        bgcolor: '#667eea10',
                                        border: '1px solid',
                                        borderColor: '#667eea30'
                                    }}
                                >
                                    <Typography variant="body2" fontWeight="500">
                                        <strong>Security Note:</strong> Once launched, the election will be immutable. 
                                        All configuration changes must be made before finalizing.
                                    </Typography>
                                </Alert>
                            </motion.div>
                        )}

                        {/* Action Buttons */}
                        <Box sx={{ 
                            mt: 6, 
                            pt: 4, 
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            gap: 2 
                        }}>
                            <Button
                                variant="outlined"
                                onClick={activeStep === 0 ? () => navigate(-1) : handleBack}
                                disabled={loading}
                                sx={{ 
                                    borderRadius: 3,
                                    px: 4,
                                    py: 1.5,
                                    borderColor: '#667eea',
                                    color: '#667eea',
                                    '&:hover': {
                                        borderColor: '#764ba2',
                                        bgcolor: '#667eea10'
                                    }
                                }}
                            >
                                <ArrowLeft size={18} style={{ marginRight: 8 }} />
                                {activeStep === 0 ? 'Cancel' : 'Back'}
                            </Button>

                            <Box sx={{ display: 'flex', gap: 2 }}>
                                {activeStep < steps.length - 1 ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleNext}
                                        disabled={!formData.title || !formData.description}
                                        sx={{ 
                                            borderRadius: 3,
                                            px: 4,
                                            py: 1.5,
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        Continue to {steps[activeStep + 1]}
                                    </Button>
                                ) : (
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        size="large"
                                        disabled={loading || !formData.start_time || !formData.end_time}
                                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                                        sx={{ 
                                            borderRadius: 3,
                                            px: 5,
                                            py: 1.5,
                                            background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                            boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 25px rgba(76, 175, 80, 0.5)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        {loading ? 'Initializing...' : 'Launch Election'}
                                    </Button>
                                )}
                            </Box>
                        </Box>
                    </form>
                </Paper>
            </motion.div>

            {/* Help Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <Card sx={{ 
                    mt: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    border: '1px solid',
                    borderColor: '#e2e8f0'
                }}>
                    <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={{ 
                                width: 40, 
                                height: 40, 
                                borderRadius: 3, 
                                bgcolor: '#667eea20',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Sparkles size={20} color="#667eea" />
                            </Box>
                            <Box>
                                <Typography variant="subtitle1" fontWeight="700" sx={{ color: '#1a237e' }}>
                                    Best Practices
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    • Set realistic voting periods • Provide clear descriptions • Verify all details before launching
                                </Typography>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
};

// Placeholder for AnimatePresence
const AnimatePresence = ({ children }) => children;

export default CreateElection;