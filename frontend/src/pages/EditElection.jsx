import React, { useState, useEffect } from 'react';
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
    alpha,
    useTheme,
    Chip,
    Stepper,
    Step,
    StepLabel,
    Fade,
    Divider
} from '@mui/material';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
    Save, 
    ArrowLeft, 
    Calendar, 
    FileEdit, 
    Shield,
    AlertCircle,
    CheckCircle,
    Clock,
    Users
} from 'lucide-react';
import { motion } from 'framer-motion';

const EditElection = () => {
    const { id } = useParams();
    const [formData, setFormData] = useState({
        title: '',
        type: '',
        description: '',
        start_time: '',
        end_time: '',
        location: '',
        total_voters: '',
        status: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [activeStep, setActiveStep] = useState(0);
    const navigate = useNavigate();
    const theme = useTheme();

    useEffect(() => {
        fetchElection();
    }, [id]);

    const fetchElection = async () => {
        try {
            const res = await api.get(`elections/${id}/`);
            const data = res.data;
            // Format dates for datetime-local input
            setFormData({
                ...data,
                title: data.title || '',
                type: data.type || '',
                description: data.description || '',
                start_time: data.start_time ? data.start_time.substring(0, 16) : '',
                end_time: data.end_time ? data.end_time.substring(0, 16) : '',
                location: data.location || '',
                total_voters: data.total_voters || '',
                status: data.status || ''
            });
        } catch (err) {
            setError('Failed to load election details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear validation error for this field
        if (validationErrors[name]) {
            setValidationErrors({ ...validationErrors, [name]: null });
        }
    };

    const validateForm = () => {
        const errors = {};
        const now = new Date();
        const startDate = new Date(formData.start_time);
        const endDate = new Date(formData.end_time);

        if (!formData.title.trim()) errors.title = 'Title is required';
        if (!formData.type) errors.type = 'Election type is required';
        if (!formData.description.trim()) errors.description = 'Description is required';
        if (!formData.start_time) errors.start_time = 'Start time is required';
        if (!formData.end_time) errors.end_time = 'End time is required';
        if (formData.start_time && formData.end_time && endDate <= startDate) {
            errors.end_time = 'End time must be after start time';
        }
        if (formData.start_time && startDate <= now && formData.status !== 'ACTIVE') {
            errors.start_time = 'Start time must be in the future for upcoming elections';
        }

        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = validateForm();
        
        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            return;
        }

        setSaving(true);
        setError(null);
        try {
            await api.put(`elections/${id}/`, formData);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                navigate('/admin');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update election. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const electionTypes = [
        { value: 'PRESIDENTIAL', label: 'Presidential', color: 'error' },
        { value: 'GOVERNOR', label: 'Governor', color: 'primary' },
        { value: 'SENATOR', label: 'Senator', color: 'success' },
        { value: 'MP', label: 'Member of Parliament', color: 'info' },
        { value: 'MCA', label: 'Member of County Assembly', color: 'warning' },
        { value: 'REFERENDUM', label: 'Referendum', color: 'secondary' }
    ];

    const steps = ['Basic Information', 'Schedule', 'Review & Update'];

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

    if (loading) {
        return (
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
                    Loading Election Details...
                </Typography>
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
            {/* Breadcrumbs */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Breadcrumbs sx={{ mb: 4 }}>
                    <MuiLink 
                        component={Link} 
                        to="/admin" 
                        color="inherit"
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            textDecoration: 'none',
                            '&:hover': { 
                                color: 'primary.main',
                                textDecoration: 'underline' 
                            }
                        }}
                    >
                        <ArrowLeft size={16} />
                        Admin Dashboard
                    </MuiLink>
                    <Typography 
                        color="text.primary" 
                        sx={{ 
                            fontWeight: 600,
                            color: 'text.secondary'
                        }}
                    >
                        Edit Election
                    </Typography>
                </Breadcrumbs>
            </motion.div>

            {/* Main Content */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <Paper sx={{ 
                    p: { xs: 3, md: 6 }, 
                    borderRadius: 4, 
                    overflow: 'hidden',
                    boxShadow: theme.shadows[3],
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)'
                }}>
                    {/* Header */}
                    <Box sx={{ mb: 6 }}>
                        <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 2, 
                            mb: 2 
                        }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 56,
                                height: 56,
                                borderRadius: 3,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main
                            }}>
                                <FileEdit size={28} />
                            </Box>
                            <Box>
                                <Chip
                                    label="ELECTION EDITOR"
                                    color="primary"
                                    variant="filled"
                                    size="small"
                                    sx={{ 
                                        mb: 1,
                                        fontWeight: 'bold',
                                        fontSize: '0.75rem',
                                        letterSpacing: '0.5px'
                                    }}
                                />
                                <Typography 
                                    variant="h3" 
                                    fontWeight="900"
                                    sx={{ 
                                        fontSize: { xs: '1.75rem', md: '2.5rem' },
                                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        lineHeight: 1.2
                                    }}
                                >
                                    Modify Election Details
                                </Typography>
                            </Box>
                        </Box>
                        
                        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
                            Update the election information below. All changes will be recorded in the audit log.
                        </Typography>
                    </Box>

                    {/* Alerts */}
                    <Box sx={{ mb: 4 }}>
                        <Fade in={success}>
                            <Alert 
                                severity="success" 
                                icon={<CheckCircle />}
                                sx={{ 
                                    mb: 2,
                                    borderRadius: 2,
                                    boxShadow: theme.shadows[1]
                                }}
                            >
                                Election updated successfully! Redirecting to admin dashboard...
                            </Alert>
                        </Fade>
                        
                        {error && (
                            <Alert 
                                severity="error" 
                                icon={<AlertCircle />}
                                sx={{ 
                                    mb: 2,
                                    borderRadius: 2,
                                    boxShadow: theme.shadows[1]
                                }}
                            >
                                {error}
                            </Alert>
                        )}
                    </Box>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={4}>
                            {/* Basic Information */}
                            <Grid item xs={12}>
                                <motion.div variants={itemVariants}>
                                    <Paper sx={{ 
                                        p: 4, 
                                        borderRadius: 3,
                                        backgroundColor: alpha(theme.palette.primary.main, 0.02),
                                        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                                    }}>
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            mb: 3 
                                        }}>
                                            <FileEdit size={20} color={theme.palette.primary.main} />
                                            <Typography variant="h5" fontWeight="700">
                                                Basic Information
                                            </Typography>
                                        </Box>
                                        
                                        <Grid container spacing={3}>
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    label="Election Title"
                                                    name="title"
                                                    value={formData.title}
                                                    onChange={handleChange}
                                                    required
                                                    error={!!validationErrors.title}
                                                    helperText={validationErrors.title}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    select
                                                    label="Election Type"
                                                    name="type"
                                                    value={formData.type}
                                                    onChange={handleChange}
                                                    required
                                                    error={!!validationErrors.type}
                                                    helperText={validationErrors.type}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                >
                                                    {electionTypes.map((type) => (
                                                        <MenuItem key={type.value} value={type.value}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <Chip 
                                                                    label={type.label} 
                                                                    size="small" 
                                                                    color={type.color}
                                                                    variant="outlined"
                                                                />
                                                            </Box>
                                                        </MenuItem>
                                                    ))}
                                                </TextField>
                                            </Grid>
                                            
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    label="Location"
                                                    name="location"
                                                    value={formData.location}
                                                    onChange={handleChange}
                                                    placeholder="e.g., Mombasa County, Kenya"
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    rows={4}
                                                    label="Description"
                                                    name="description"
                                                    value={formData.description}
                                                    onChange={handleChange}
                                                    required
                                                    error={!!validationErrors.description}
                                                    helperText={validationErrors.description}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </motion.div>
                            </Grid>

                            {/* Schedule */}
                            <Grid item xs={12}>
                                <motion.div variants={itemVariants}>
                                    <Paper sx={{ 
                                        p: 4, 
                                        borderRadius: 3,
                                        backgroundColor: alpha(theme.palette.info.main, 0.02),
                                        border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`
                                    }}>
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            mb: 3 
                                        }}>
                                            <Clock size={20} color={theme.palette.info.main} />
                                            <Typography variant="h5" fontWeight="700">
                                                Schedule & Timing
                                            </Typography>
                                        </Box>
                                        
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    type="datetime-local"
                                                    label="Start Date & Time"
                                                    name="start_time"
                                                    value={formData.start_time}
                                                    onChange={handleChange}
                                                    required
                                                    error={!!validationErrors.start_time}
                                                    helperText={validationErrors.start_time}
                                                    InputLabelProps={{ shrink: true }}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <Calendar 
                                                                size={20} 
                                                                style={{ 
                                                                    marginRight: 8,
                                                                    color: theme.palette.text.secondary
                                                                }} 
                                                            />
                                                        )
                                                    }}
                                                />
                                            </Grid>
                                            
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    type="datetime-local"
                                                    label="End Date & Time"
                                                    name="end_time"
                                                    value={formData.end_time}
                                                    onChange={handleChange}
                                                    required
                                                    error={!!validationErrors.end_time}
                                                    helperText={validationErrors.end_time}
                                                    InputLabelProps={{ shrink: true }}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <Calendar 
                                                                size={20} 
                                                                style={{ 
                                                                    marginRight: 8,
                                                                    color: theme.palette.text.secondary
                                                                }} 
                                                            />
                                                        )
                                                    }}
                                                />
                                            </Grid>
                                            
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    type="number"
                                                    label="Estimated Total Voters"
                                                    name="total_voters"
                                                    value={formData.total_voters}
                                                    onChange={handleChange}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <Users 
                                                                size={20} 
                                                                style={{ 
                                                                    marginRight: 8,
                                                                    color: theme.palette.text.secondary
                                                                }} 
                                                            />
                                                        )
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </motion.div>
                            </Grid>

                            {/* Status */}
                            <Grid item xs={12}>
                                <motion.div variants={itemVariants}>
                                    <Paper sx={{ 
                                        p: 4, 
                                        borderRadius: 3,
                                        backgroundColor: alpha(theme.palette.warning.main, 0.02),
                                        border: `1px solid ${alpha(theme.palette.warning.main, 0.1)}`
                                    }}>
                                        <Box sx={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 2,
                                            mb: 3 
                                        }}>
                                            <Shield size={20} color={theme.palette.warning.main} />
                                            <Typography variant="h5" fontWeight="700">
                                                Election Status
                                            </Typography>
                                        </Box>
                                        
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    select
                                                    label="Current Status"
                                                    name="status"
                                                    value={formData.status}
                                                    onChange={handleChange}
                                                    variant="outlined"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 2,
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                >
                                                    <MenuItem value="DRAFT">
                                                        <Chip label="Draft" color="default" size="small" />
                                                    </MenuItem>
                                                    <MenuItem value="UPCOMING">
                                                        <Chip label="Upcoming" color="warning" size="small" />
                                                    </MenuItem>
                                                    <MenuItem value="ACTIVE">
                                                        <Chip label="Active" color="success" size="small" />
                                                    </MenuItem>
                                                    <MenuItem value="COMPLETED">
                                                        <Chip label="Completed" color="info" size="small" />
                                                    </MenuItem>
                                                    <MenuItem value="CANCELLED">
                                                        <Chip label="Cancelled" color="error" size="small" />
                                                    </MenuItem>
                                                </TextField>
                                            </Grid>
                                            
                                            <Grid item xs={12} sm={6}>
                                                <Paper sx={{ 
                                                    p: 3, 
                                                    borderRadius: 2,
                                                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                                                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                                                }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                                        Election ID
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight="600">
                                                        {id}
                                                    </Typography>
                                                </Paper>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </motion.div>
                            </Grid>
                        </Grid>

                        {/* Action Buttons */}
                        <Box sx={{ 
                            mt: 8, 
                            pt: 4,
                            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            gap: 2,
                            flexWrap: 'wrap'
                        }}>
                            <Button
                                variant="outlined"
                                onClick={() => navigate(-1)}
                                size="large"
                                sx={{ 
                                    borderRadius: 2,
                                    px: 6,
                                    py: 1.5,
                                    fontWeight: 'bold'
                                }}
                            >
                                Cancel
                            </Button>
                            
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <Button
                                    type="button"
                                    variant="outlined"
                                    color="secondary"
                                    onClick={() => setFormData({
                                        title: '',
                                        type: '',
                                        description: '',
                                        start_time: '',
                                        end_time: '',
                                        location: '',
                                        total_voters: '',
                                        status: ''
                                    })}
                                    size="large"
                                    sx={{ 
                                        borderRadius: 2,
                                        px: 4,
                                        py: 1.5,
                                        fontWeight: 'bold'
                                    }}
                                >
                                    Reset Form
                                </Button>
                                
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={saving}
                                    startIcon={saving ? <CircularProgress size={20} /> : <Save size={20} />}
                                    sx={{ 
                                        borderRadius: 2,
                                        px: 8,
                                        py: 1.5,
                                        fontWeight: 'bold',
                                        fontSize: '1rem',
                                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                        boxShadow: `0 4px 14px 0 ${alpha(theme.palette.primary.main, 0.3)}`,
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            boxShadow: `0 8px 25px 0 ${alpha(theme.palette.primary.main, 0.4)}`
                                        },
                                        '&:disabled': {
                                            background: alpha(theme.palette.primary.main, 0.5)
                                        }
                                    }}
                                >
                                    {saving ? 'Saving Changes...' : 'Update Election'}
                                </Button>
                            </Box>
                        </Box>
                    </form>

                    {/* Footer Note */}
                    <Box sx={{ 
                        mt: 4,
                        pt: 3,
                        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <Shield size={16} color={theme.palette.text.secondary} />
                        <Typography variant="caption" color="text.secondary">
                            All changes are logged and require administrator approval.
                        </Typography>
                    </Box>
                </Paper>
            </motion.div>
        </Container>
    );
};

export default EditElection;