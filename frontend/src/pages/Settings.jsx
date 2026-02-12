import React, { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    Switch,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    Button,
    Alert,
    TextField,
    Grid,
    Card,
    CardContent,
    Chip,
    IconButton,
    Tooltip,
    LinearProgress,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogContentText
} from '@mui/material';
import { 
    Settings as SettingsIcon, Bell, Shield, Database, HardDrive, Smartphone,
    Lock, Eye, EyeOff, Globe, Users, Zap, Cpu, Activity, AlertTriangle,
    Save, RefreshCw, Download, Upload, Key, Server, Sparkles, CheckCircle,
    ArrowRight, Info, Trash2, ShieldAlert, Clock, BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
    const [success, setSuccess] = useState(false);
    const [dangerDialog, setDangerDialog] = useState(false);
    const [selectedDangerAction, setSelectedDangerAction] = useState('');
    const [backupDialog, setBackupDialog] = useState(false);
    const [systemStatus, setSystemStatus] = useState({
        uptime: '99.8%',
        activeUsers: 1245,
        storageUsed: '68%',
        securityScore: 92
    });
    const [settings, setSettings] = useState({
        mfa_required: true,
        email_notifications: true,
        live_results_public: false,
        maintenance_mode: false,
        voter_biometric_required: true,
        auto_backup_enabled: true,
        audit_log_retention: '365',
        api_rate_limiting: true,
        session_timeout: '30',
        data_encryption_level: 'high'
    });

    const handleToggle = (key) => {
        setSettings({ ...settings, [key]: !settings[key] });
    };

    const handleSave = () => {
        // Simulate save action
        setTimeout(() => {
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        }, 500);
    };

    const handleDangerAction = (action) => {
        setSelectedDangerAction(action);
        setDangerDialog(true);
    };

    const confirmDangerAction = () => {
        // Simulate dangerous action
        console.log(`Performing: ${selectedDangerAction}`);
        setDangerDialog(false);
        setSelectedDangerAction('');
    };

    const SettingItem = ({ icon: Icon, title, desc, actionKey, color, badge }) => (
        <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
            <ListItem sx={{ 
                py: 3, 
                px: 3,
                bgcolor: settings[actionKey] ? `${color}08` : 'transparent',
                borderLeft: settings[actionKey] ? `4px solid ${color}` : '4px solid transparent',
                transition: 'all 0.3s ease'
            }}>
                <ListItemIcon sx={{ minWidth: 56 }}>
                    <Box sx={{ 
                        p: 1.5, 
                        borderRadius: 3, 
                        bgcolor: `${color}20`,
                        color: color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Icon size={24} />
                    </Box>
                </ListItemIcon>
                <ListItemText
                    primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h6" fontWeight="700" sx={{ color: '#1a237e' }}>
                                {title}
                            </Typography>
                            {badge && (
                                <Chip
                                    label={badge}
                                    size="small"
                                    sx={{ 
                                        bgcolor: `${color}20`,
                                        color: color,
                                        fontWeight: '600',
                                        borderRadius: 3,
                                        fontSize: '0.7rem'
                                    }}
                                />
                            )}
                        </Box>
                    }
                    secondary={
                        <Typography component="div" variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {desc}
                        </Typography>
                    }
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {settings[actionKey] && (
                        <Chip
                            label="Enabled"
                            size="small"
                            icon={<CheckCircle size={14} />}
                            sx={{ 
                                bgcolor: `${color}20`,
                                color: color,
                                fontWeight: '600',
                                borderRadius: 3
                            }}
                        />
                    )}
                    <Switch
                        checked={Boolean(settings[actionKey])}
                        onChange={() => handleToggle(actionKey)}
                        color="primary"
                        sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': {
                                color: color,
                            },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                backgroundColor: color,
                            },
                        }}
                    />
                </Box>
            </ListItem>
        </motion.div>
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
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
                    <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                        <SettingsIcon size={200} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Box sx={{ 
                                    p: 2, 
                                    borderRadius: 3, 
                                    background: 'rgba(255,255,255,0.2)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255,255,255,0.3)'
                                }}>
                                    <SettingsIcon size={32} />
                                </Box>
                                <Box>
                                    <Typography variant="h3" fontWeight="900" gutterBottom>
                                        System Configuration
                                    </Typography>
                                    <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
                                        Manage security settings, system preferences, and administrative controls
                                    </Typography>
                                </Box>
                            </Box>
                            <Chip
                                label="Administrator Access"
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

            {/* System Status */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Activity size={24} />}
                            title="System Uptime"
                            value={systemStatus.uptime}
                            color="#4CAF50"
                            subtitle="30-day average"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Users size={24} />}
                            title="Active Users"
                            value={systemStatus.activeUsers.toLocaleString()}
                            color="#667eea"
                            subtitle="Currently online"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<HardDrive size={24} />}
                            title="Storage Used"
                            value={systemStatus.storageUsed}
                            color="#FF9800"
                            subtitle="68GB of 100GB"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Shield size={24} />}
                            title="Security Score"
                            value={`${systemStatus.securityScore}/100`}
                            color="#9C27B0"
                            subtitle="System health"
                        />
                    </Grid>
                </Grid>
            </motion.div>

            {/* Success Alert */}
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
                            action={
                                <IconButton color="inherit" size="small" onClick={() => setSuccess(false)}>
                                    <CheckCircle size={20} />
                                </IconButton>
                            }
                        >
                            <Typography variant="body1" fontWeight="500">
                                System configuration updated successfully!
                            </Typography>
                        </Alert>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Settings */}
            <Grid container spacing={4}>
                {/* Left Column - Security Settings */}
                <Grid item xs={12} md={7}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card sx={{ 
                            borderRadius: 4,
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                            overflow: 'hidden'
                        }}>
                            <CardContent sx={{ p: 0 }}>
                                <Box sx={{ 
                                    p: 3, 
                                    bgcolor: 'background.default',
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Shield size={24} />
                                        Security & Access Controls
                                    </Typography>
                                </Box>
                                
                                <List disablePadding>
                                    <SettingItem
                                        icon={Lock}
                                        title="Multi-Factor Authentication"
                                        desc="Require OTP verification for all administrative staff logins."
                                        actionKey="mfa_required"
                                        color="#667eea"
                                        badge="Recommended"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Smartphone}
                                        title="Biometric Verification"
                                        desc="Mandate biometric capture before voters can cast ballots."
                                        actionKey="voter_biometric_required"
                                        color="#4CAF50"
                                        badge="IEBC Compliant"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Key}
                                        title="API Rate Limiting"
                                        desc="Prevent abuse by limiting API request frequency."
                                        actionKey="api_rate_limiting"
                                        color="#FF9800"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Database}
                                        title="Data Encryption Level"
                                        desc={
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    {settings.data_encryption_level === 'high' 
                                                        ? 'AES-256 with post-quantum cryptography'
                                                        : 'Standard AES-256 encryption'
                                                    }
                                                </Typography>
                                                <Box sx={{ mt: 1 }}>
                                                    <Chip
                                                        label={settings.data_encryption_level === 'high' ? 'High Security' : 'Standard'}
                                                        size="small"
                                                        color={settings.data_encryption_level === 'high' ? 'success' : 'default'}
                                                        sx={{ borderRadius: 3 }}
                                                    />
                                                </Box>
                                            </Box>
                                        }
                                        actionKey="data_encryption_level"
                                        color="#9C27B0"
                                        badge="Military Grade"
                                    />
                                </List>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>

                {/* Right Column - System Settings */}
                <Grid item xs={12} md={5}>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Card sx={{ 
                            borderRadius: 4,
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                            overflow: 'hidden',
                            height: '100%'
                        }}>
                            <CardContent sx={{ p: 0 }}>
                                <Box sx={{ 
                                    p: 3, 
                                    bgcolor: 'background.default',
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <Typography variant="h5" fontWeight="800" sx={{ color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Cpu size={24} />
                                        System Preferences
                                    </Typography>
                                </Box>
                                
                                <List disablePadding>
                                    <SettingItem
                                        icon={Bell}
                                        title="Email Notifications"
                                        desc="Send alerts for election milestones and system events."
                                        actionKey="email_notifications"
                                        color="#2196F3"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Globe}
                                        title="Public Results Display"
                                        desc="Allow non-voters to view live election results."
                                        actionKey="live_results_public"
                                        color="#00BCD4"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Server}
                                        title="Maintenance Mode"
                                        desc="Temporarily disable public access for system maintenance."
                                        actionKey="maintenance_mode"
                                        color="#F44336"
                                        badge="Warning"
                                    />
                                    <Divider />
                                    <SettingItem
                                        icon={Database}
                                        title="Auto Backup"
                                        desc="Automatically backup system data every 24 hours."
                                        actionKey="auto_backup_enabled"
                                        color="#FF9800"
                                        badge="Active"
                                    />
                                </List>
                            </CardContent>
                        </Card>
                    </motion.div>
                </Grid>
            </Grid>

            {/* Advanced Settings */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <Card sx={{ 
                    mt: 4, 
                    borderRadius: 4,
                    boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
                }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h5" fontWeight="800" sx={{ mb: 3, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Zap size={24} />
                            Advanced Configuration
                        </Typography>
                        
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 3 }}>
                                    <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 1, color: '#1a237e' }}>
                                        Audit Log Retention
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        value={settings.audit_log_retention}
                                        onChange={(e) => setSettings({...settings, audit_log_retention: e.target.value})}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <Typography variant="body2" color="text.secondary">days</Typography>
                                                </InputAdornment>
                                            ),
                                            sx: { borderRadius: 3 }
                                        }}
                                        helperText="Number of days to keep audit logs"
                                    />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 3 }}>
                                    <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 1, color: '#1a237e' }}>
                                        Session Timeout
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        value={settings.session_timeout}
                                        onChange={(e) => setSettings({...settings, session_timeout: e.target.value})}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <Typography variant="body2" color="text.secondary">minutes</Typography>
                                                </InputAdornment>
                                            ),
                                            sx: { borderRadius: 3 }
                                        }}
                                        helperText="User session timeout duration"
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Danger Zone */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
            >
                <Card sx={{ 
                    mt: 4, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)',
                    border: '2px solid',
                    borderColor: '#FFB74D',
                    overflow: 'hidden'
                }}>
                    <CardContent sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <Box sx={{ 
                                width: 48, 
                                height: 48, 
                                borderRadius: 3, 
                                bgcolor: '#FF980020',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <AlertTriangle size={28} color="#F57C00" />
                            </Box>
                            <Box>
                                <Typography variant="h5" fontWeight="800" sx={{ color: '#E65100' }}>
                                    Danger Zone
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Irreversible actions that affect system data and security
                                </Typography>
                            </Box>
                        </Box>

                        <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    color="error"
                                    startIcon={<Trash2 size={20} />}
                                    onClick={() => handleDangerAction('Clear Audit Trail')}
                                    sx={{ 
                                        borderRadius: 3,
                                        py: 1.5,
                                        background: 'linear-gradient(135deg, #F44336 0%, #D32F2F 100%)',
                                        boxShadow: '0 4px 15px rgba(244, 67, 54, 0.4)',
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 8px 25px rgba(244, 67, 54, 0.5)'
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Clear Audit Trail
                                </Button>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    color="error"
                                    startIcon={<Database size={20} />}
                                    onClick={() => handleDangerAction('Reset Election Data')}
                                    sx={{ 
                                        borderRadius: 3,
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
                                    Reset Election Data
                                </Button>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    color="primary"
                                    startIcon={<Download size={20} />}
                                    onClick={() => setBackupDialog(true)}
                                    sx={{ 
                                        borderRadius: 3,
                                        py: 1.5,
                                        background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                                        boxShadow: '0 4px 15px rgba(33, 150, 243, 0.4)',
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 8px 25px rgba(33, 150, 243, 0.5)'
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Backup Database
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Save Button */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
            >
                <Box sx={{ 
                    mt: 5, 
                    pt: 4, 
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                            label="Changes pending"
                            color="warning"
                            icon={<Clock size={16} />}
                            sx={{ borderRadius: 3 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                            4 settings modified
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        size="large"
                        onClick={handleSave}
                        startIcon={<Save size={20} />}
                        sx={{
                            borderRadius: 3,
                            px: 6,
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
                        Save All Changes
                    </Button>
                </Box>
            </motion.div>

            {/* Danger Action Dialog */}
            <Dialog
                open={dangerDialog}
                onClose={() => setDangerDialog(false)}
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
                    background: 'linear-gradient(135deg, #F44336 0%, #D32F2F 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2
                }}>
                    <AlertTriangle size={24} />
                    Confirm Dangerous Action
                </DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    <DialogContentText sx={{ mb: 3 }}>
                        You are about to perform: <strong>{selectedDangerAction}</strong>
                    </DialogContentText>
                    <Alert 
                        severity="error" 
                        icon={<ShieldAlert size={24} />}
                        sx={{ 
                            borderRadius: 3,
                            bgcolor: '#FFEBEE',
                            border: '1px solid #FFCDD2'
                        }}
                    >
                        <Typography variant="body2" fontWeight="500">
                            This action is irreversible. All associated data will be permanently deleted.
                        </Typography>
                    </Alert>
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="body2" color="text.secondary">
                            Type <strong>CONFIRM</strong> to proceed:
                        </Typography>
                        <TextField
                            fullWidth
                            placeholder="CONFIRM"
                            sx={{ mt: 1, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, bgcolor: 'background.default' }}>
                    <Button 
                        onClick={() => setDangerDialog(false)}
                        sx={{ 
                            borderRadius: 2,
                            px: 4
                        }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        variant="contained" 
                        color="error"
                        onClick={confirmDangerAction}
                        sx={{ 
                            borderRadius: 2,
                            px: 4,
                            background: 'linear-gradient(135deg, #F44336 0%, #D32F2F 100%)'
                        }}
                    >
                        Execute Action
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Backup Dialog */}
            <Dialog
                open={backupDialog}
                onClose={() => setBackupDialog(false)}
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        overflow: 'hidden',
                        maxWidth: '500px'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    fontWeight: '800', 
                    p: 4,
                    background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2
                }}>
                    <Database size={24} />
                    Database Backup
                </DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                        <Box sx={{ 
                            width: 80, 
                            height: 80, 
                            borderRadius: '50%', 
                            bgcolor: '#2196F320',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mx: 'auto',
                            mb: 2
                        }}>
                            <Download size={40} color="#2196F3" />
                        </Box>
                        <Typography variant="h6" fontWeight="700" sx={{ color: '#1a237e' }}>
                            Create System Backup
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Download a complete backup of all system data
                        </Typography>
                    </Box>

                    <Alert 
                        severity="info" 
                        sx={{ 
                            mb: 3, 
                            borderRadius: 3,
                            bgcolor: '#E3F2FD'
                        }}
                    >
                        <Typography variant="body2">
                            Backup includes: User data, Election records, Audit logs, System configurations
                        </Typography>
                    </Alert>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                            variant="contained"
                            startIcon={<Download size={20} />}
                            sx={{ 
                                borderRadius: 3,
                                py: 1.5,
                                background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)'
                            }}
                        >
                            Download Backup (.zip)
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<Upload size={20} />}
                            sx={{ 
                                borderRadius: 3,
                                py: 1.5,
                                borderColor: '#2196F3',
                                color: '#2196F3'
                            }}
                        >
                            Upload Previous Backup
                        </Button>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, bgcolor: 'background.default' }}>
                    <Button 
                        onClick={() => setBackupDialog(false)}
                        sx={{ 
                            borderRadius: 2,
                            px: 4
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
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

export default Settings;