import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    Grid,
    Avatar,
    Divider,
    Button,
    Chip,
    CircularProgress,
    Alert,
    TextField,
    IconButton,
    Snackbar,
    Card,
    CardContent,
    LinearProgress,
    Tooltip,
    Badge
} from '@mui/material';
import api from '../utils/api';
import {
    User, Mail, Smartphone, MapPin, Map,
    Fingerprint, Verified, Edit2, Save,
    X, CheckCircle2, Shield, Calendar,
    Lock, Globe, Award, Star, Trophy,
    Target, BarChart3, Activity, Sparkles,
    Camera, Upload, Download, Eye, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const InfoItem = ({ icon: Icon, label, value, name, editable, editMode, formData, setFormData }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Box sx={{ 
                p: 1.5, 
                borderRadius: 2, 
                background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)',
                color: '#667eea',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Icon size={20} />
            </Box>
        </motion.div>
        <Box sx={{ flexGrow: 1 }}>
            <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem' }}>
                {label}
            </Typography>
            {editMode && editable ? (
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    name={name}
                    value={formData[name] || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, [name]: e.target.value }))}
                    sx={{ mt: 0.5 }}
                    InputProps={{
                        sx: { 
                            borderRadius: 2,
                            '&:hover': {
                                borderColor: '#667eea'
                            }
                        }
                    }}
                />
            ) : (
                <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: '600', mt: 0.5 }}>
                    {value || 'Not provided'}
                </Typography>
            )}
        </Box>
    </Box>
);

const StatCard = ({ icon: Icon, label, value, color, bgColor }) => (
    <motion.div whileHover={{ y: -5, transition: { duration: 0.2 } }}>
        <Card sx={{ 
            borderRadius: 3, 
            height: '100%',
            background: bgColor,
            border: 'none',
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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
                    <Box>
                        <Typography variant="h4" fontWeight="800" sx={{ color }}>
                            {value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500" sx={{ fontSize: '0.85rem' }}>
                            {label}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    </motion.div>
);

const Profile = ({ setUser }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('accounts/profile/');
            setProfile(res.data);
            setFormData({
                first_name: res.data.first_name || '',
                last_name: res.data.last_name || '',
                email: res.data.email || '',
                phone_number: res.data.phone_number || ''
            });
        } catch (err) {
            setError('Failed to load profile details.');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            const res = await api.patch('accounts/profile/', formData);
            setProfile(res.data);
            if (setUser) setUser(res.data);
            setEditMode(false);
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async () => {
        if (passwordForm.new_password !== passwordForm.confirm_password) {
            setError('New passwords do not match.');
            return;
        }

        setSaving(true);
        try {
            await api.post('accounts/change-password/', passwordForm);
            setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
            setSuccess(true);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to change password.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <Alert 
                            severity="error" 
                            onClose={() => setError(null)}
                            sx={{ 
                                mb: 3, 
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

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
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
                    <Box sx={{ 
                        position: 'absolute', 
                        top: 0, 
                        right: 0, 
                        opacity: 0.1,
                        transform: 'rotate(15deg)'
                    }}>
                        <Shield size={200} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Badge
                                    overlap="circular"
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    badgeContent={
                                        <Box sx={{ 
                                            width: 16, 
                                            height: 16, 
                                            borderRadius: '50%',
                                            bgcolor: profile?.voter_profile?.is_verified ? '#4CAF50' : '#FF9800',
                                            border: '3px solid white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {profile?.voter_profile?.is_verified && 
                                                <CheckCircle2 size={10} color="white" />
                                            }
                                        </Box>
                                    }
                                >
                                    <Avatar
                                        sx={{
                                            width: 120,
                                            height: 120,
                                            border: '6px solid rgba(255,255,255,0.2)',
                                            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                                            fontSize: '3rem',
                                            bgcolor: 'rgba(255,255,255,0.1)',
                                            color: 'white',
                                            backdropFilter: 'blur(10px)'
                                        }}
                                    >
                                        {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                                    </Avatar>
                                </Badge>
                                <Box>
                                    <Typography variant="h3" fontWeight="800" gutterBottom>
                                        {profile?.first_name} {profile?.last_name}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                        <Chip
                                            label={profile?.voter_profile?.is_verified ? "Verified Voter" : "Verification Pending"}
                                            color={profile?.voter_profile?.is_verified ? "success" : "warning"}
                                            icon={profile?.voter_profile?.is_verified ? <Verified size={16} /> : null}
                                            sx={{ 
                                                borderRadius: 3, 
                                                px: 2,
                                                bgcolor: profile?.voter_profile?.is_verified ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 152, 0, 0.2)',
                                                color: 'white',
                                                border: 'none'
                                            }}
                                        />
                                        <Chip
                                            label={profile?.is_staff ? "Administrator" : "Voter"}
                                            color="primary"
                                            icon={profile?.is_staff ? <Shield size={16} /> : <User size={16} />}
                                            sx={{ 
                                                borderRadius: 3, 
                                                px: 2,
                                                bgcolor: 'rgba(102, 126, 234, 0.2)',
                                                color: 'white',
                                                border: 'none'
                                            }}
                                        />
                                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                            Member since {new Date(profile?.date_joined || Date.now()).toLocaleDateString('en-US', { 
                                                year: 'numeric', 
                                                month: 'long', 
                                                day: 'numeric' 
                                            })}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1 }}>
                                {!editMode ? (
                                    profile?.is_staff ? (
                                        <Button
                                            variant="contained"
                                            startIcon={<Edit2 size={18} />}
                                            onClick={() => setEditMode(true)}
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
                                            Edit Profile
                                        </Button>
                                    ) : null
                                ) : (
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            startIcon={<X size={18} />}
                                            onClick={() => setEditMode(false)}
                                            sx={{ 
                                                borderRadius: 3,
                                                borderColor: 'rgba(255,255,255,0.3)',
                                                color: 'white',
                                                '&:hover': {
                                                    borderColor: 'rgba(255,255,255,0.5)',
                                                    bgcolor: 'rgba(255,255,255,0.1)'
                                                }
                                            }}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="contained"
                                            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                                            onClick={handleSave}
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
                                            disabled={saving}
                                        >
                                            {saving ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                    </Box>
                                )}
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
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            icon={Target}
                            label="Elections Voted"
                            value="5"
                            color="#667eea"
                            bgColor="linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(102, 126, 234, 0.1) 100%)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            icon={Calendar}
                            label="Active Since"
                            value={new Date(profile?.date_joined).getFullYear() || '2024'}
                            color="#4CAF50"
                            bgColor="linear-gradient(135deg, rgba(76, 175, 80, 0.05) 0%, rgba(76, 175, 80, 0.1) 100%)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            icon={Verified}
                            label="Verification Level"
                            value={profile?.voter_profile?.is_verified ? "100%" : "75%"}
                            color="#FF9800"
                            bgColor="linear-gradient(135deg, rgba(255, 152, 0, 0.05) 0%, rgba(255, 152, 0, 0.1) 100%)"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            icon={Trophy}
                            label="Voting Streak"
                            value="3"
                            color="#9C27B0"
                            bgColor="linear-gradient(135deg, rgba(156, 39, 176, 0.05) 0%, rgba(156, 39, 176, 0.1) 100%)"
                        />
                    </Grid>
                </Grid>
            </motion.div>

            {/* Main Content */}
            <Grid container spacing={4}>
                {/* Left Column - Personal Information */}
                <Grid item xs={12} md={7}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card sx={{ borderRadius: 4, height: '100%', boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                    <User size={24} color="#667eea" />
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e' }}>
                                        Personal Information
                                    </Typography>
                                </Box>

                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={6}>
                                        <InfoItem
                                            icon={User}
                                            label="First Name"
                                            value={profile?.first_name}
                                            name="first_name"
                                            editable={true}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Fingerprint}
                                            label="National ID"
                                            value={profile?.national_id}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Mail}
                                            label="Email Address"
                                            value={profile?.email}
                                            name="email"
                                            editable={true}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <InfoItem
                                            icon={User}
                                            label="Last Name"
                                            value={profile?.last_name}
                                            name="last_name"
                                            editable={true}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Smartphone}
                                            label="Phone Number"
                                            value={profile?.phone_number}
                                            name="phone_number"
                                            editable={true}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Calendar}
                                            label="Date Joined"
                                            value={new Date(profile?.date_joined || Date.now()).toLocaleDateString()}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Right Column - Voter Information */}
                <Grid item xs={12} md={5}>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Card sx={{ borderRadius: 4, height: '100%', boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                    <Map size={24} color="#667eea" />
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e' }}>
                                        Voter Details
                                    </Typography>
                                </Box>

                                <Box sx={{ mb: 4 }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem' }}>
                                        Voting Location Hierarchy
                                    </Typography>
                                    <Box sx={{ mt: 2, pl: 2, position: 'relative' }}>
                                        <Box sx={{ 
                                            position: 'absolute', 
                                            left: 0, 
                                            top: 0, 
                                            bottom: 0, 
                                            width: '2px', 
                                            background: 'linear-gradient(to bottom, #667eea, #764ba2)' 
                                        }} />
                                        <InfoItem
                                            icon={Globe}
                                            label="County"
                                            value={profile?.voter_profile?.county_name}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Map}
                                            label="Constituency"
                                            value={profile?.voter_profile?.constituency_name}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={MapPin}
                                            label="Ward"
                                            value={profile?.voter_profile?.ward_name}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                        <InfoItem
                                            icon={Target}
                                            label="Polling Station"
                                            value={profile?.voter_profile?.polling_station_name}
                                            editable={false}
                                            editMode={editMode}
                                            formData={formData}
                                            setFormData={setFormData}
                                        />
                                    </Box>
                                </Box>

                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight="600" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem', mb: 2, display: 'block' }}>
                                        Account Status
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <LinearProgress 
                                                variant="determinate" 
                                                value={profile?.voter_profile?.is_verified ? 100 : 75}
                                                sx={{ 
                                                    height: 8, 
                                                    borderRadius: 4,
                                                    bgcolor: '#f5f7fb',
                                                    '& .MuiLinearProgress-bar': {
                                                        background: 'linear-gradient(90deg, #667eea, #764ba2)',
                                                        borderRadius: 4
                                                    }
                                                }}
                                            />
                                        </Box>
                                        <Chip
                                            label={profile?.voter_profile?.is_verified ? "Verified" : "Pending"}
                                            color={profile?.voter_profile?.is_verified ? "success" : "warning"}
                                            sx={{ borderRadius: 3, px: 2 }}
                                        />
                                    </Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        {profile?.voter_profile?.is_verified 
                                            ? "Your account is fully verified and ready for voting"
                                            : "Account verification in progress. Some features may be limited."}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Security Section */}
                <Grid item xs={12}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                    >
                        <Card sx={{ borderRadius: 4, boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                    <Shield size={24} color="#667eea" />
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e' }}>
                                        Security Settings
                                    </Typography>
                                </Box>

                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 3, color: '#1a237e' }}>
                                            Two-Factor Authentication
                                        </Typography>
                                        <Chip
                                            label="SMS & Email 2FA Enabled"
                                            color="success"
                                            icon={<Verified size={16} />}
                                            sx={{ borderRadius: 3, px: 2 }}
                                        />
                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                            Your account is protected with multi-factor authentication for enhanced security.
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 3, color: '#1a237e' }}>
                                            Change Password
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <TextField
                                                fullWidth
                                                type={showPassword ? "text" : "password"}
                                                label="Current Password"
                                                size="small"
                                                value={passwordForm.current_password}
                                                onChange={(e) => setPasswordForm(prev => ({ ...prev, current_password: e.target.value }))}
                                                InputProps={{
                                                    endAdornment: (
                                                        <IconButton onClick={() => setShowPassword(!showPassword)} size="small">
                                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                        </IconButton>
                                                    ),
                                                    sx: { borderRadius: 2 }
                                                }}
                                            />
                                            <TextField
                                                fullWidth
                                                type={showPassword ? "text" : "password"}
                                                label="New Password"
                                                size="small"
                                                value={passwordForm.new_password}
                                                onChange={(e) => setPasswordForm(prev => ({ ...prev, new_password: e.target.value }))}
                                                sx={{ borderRadius: 2 }}
                                            />
                                            <TextField
                                                fullWidth
                                                type={showPassword ? "text" : "password"}
                                                label="Confirm New Password"
                                                size="small"
                                                value={passwordForm.confirm_password}
                                                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm_password: e.target.value }))}
                                                sx={{ borderRadius: 2 }}
                                            />
                                            <Button
                                                variant="contained"
                                                onClick={handlePasswordChange}
                                                disabled={saving}
                                                sx={{ 
                                                    borderRadius: 3,
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                                    '&:hover': {
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                                    },
                                                    transition: 'all 0.3s ease',
                                                    alignSelf: 'flex-start'
                                                }}
                                            >
                                                Update Password
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>
            </Grid>

            {/* Success Snackbar */}
            <Snackbar
                open={success}
                autoHideDuration={6000}
                onClose={() => setSuccess(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                >
                    <Alert 
                        onClose={() => setSuccess(false)} 
                        severity="success" 
                        sx={{ 
                            width: '100%', 
                            borderRadius: 3,
                            background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                            color: 'white',
                            '& .MuiAlert-icon': { color: 'white' }
                        }}
                        icon={<CheckCircle2 size={24} />}
                    >
                        <Typography variant="body1" fontWeight="500">
                            Profile updated successfully!
                        </Typography>
                    </Alert>
                </motion.div>
            </Snackbar>
        </Container>
    );
};

export default Profile;