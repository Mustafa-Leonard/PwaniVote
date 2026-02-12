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
    CircularProgress,
    Chip,
    IconButton,
    TextField,
    InputAdornment,
    Button,
    Card,
    CardContent,
    Grid,
    Badge,
    Tooltip,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Alert,
    LinearProgress,
    Divider
} from '@mui/material';
import { 
    Search, History, Info, FileDown, Shield, Activity, 
    AlertTriangle, UserCheck, Lock, Globe, Database,
    Filter, Calendar, Download, Eye, ChevronRight,
    BarChart3, Cpu, Zap, Target, RefreshCw, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';

const AuditLog = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAction, setFilterAction] = useState('ALL');
    const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
    const [exporting, setExporting] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        today: 0,
        securityEvents: 0,
        uniqueUsers: 0
    });

    useEffect(() => {
        fetchLogs();
    }, []);

    useEffect(() => {
        calculateStats();
    }, [logs]);

    const fetchLogs = async () => {
        try {
            const res = await api.get('audit/');
            const data = res.data;
            const logData = Array.isArray(data) ? data : (data.results || []);
            setLogs(logData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = () => {
        const now = new Date();
        const last24h = new Date(now.getTime() - (24 * 60 * 60 * 1000));
        
        const todayLogs = logs.filter(log => new Date(log.timestamp) >= last24h);
        const securityLogs = logs.filter(log => 
            log.action.includes('SECURITY') || 
            log.action.includes('LOGIN') ||
            log.action.includes('ACCESS')
        );
        const uniqueUsers = new Set(logs.map(log => log.user_id)).size;

        setStats({
            total: logs.length,
            today: todayLogs.length,
            securityEvents: securityLogs.length,
            uniqueUsers
        });
    };

    const getActionColor = (action) => {
        const actionMap = {
            'CAST_VOTE': { color: '#4CAF50', bg: '#4CAF5020', label: 'Vote Cast' },
            'LOGIN': { color: '#2196F3', bg: '#2196F320', label: 'Login' },
            'LOGOUT': { color: '#FF9800', bg: '#FF980020', label: 'Logout' },
            'CREATE_ELECTION': { color: '#9C27B0', bg: '#9C27B020', label: 'Election Created' },
            'DELETE_CANDIDATE': { color: '#F44336', bg: '#F4433620', label: 'Candidate Deleted' },
            'USER_CREATED': { color: '#00BCD4', bg: '#00BCD420', label: 'User Created' },
            'SECURITY_ALERT': { color: '#FF5722', bg: '#FF572220', label: 'Security Alert' },
            'SYSTEM_UPDATE': { color: '#795548', bg: '#79554820', label: 'System Update' },
            'DATA_EXPORT': { color: '#607D8B', bg: '#607D8B20', label: 'Data Export' }
        };
        return actionMap[action] || { color: '#757575', bg: '#75757520', label: action };
    };

    const getActionIcon = (action) => {
        const iconMap = {
            'CAST_VOTE': <Target size={14} />,
            'LOGIN': <Lock size={14} />,
            'LOGOUT': <Lock size={14} />,
            'CREATE_ELECTION': <Globe size={14} />,
            'DELETE_CANDIDATE': <AlertTriangle size={14} />,
            'SECURITY_ALERT': <Shield size={14} />,
            'SYSTEM_UPDATE': <Cpu size={14} />,
            'DATA_EXPORT': <Database size={14} />
        };
        return iconMap[action] || <Activity size={14} />;
    };

    const getSeverityLevel = (action) => {
        const severityMap = {
            'SECURITY_ALERT': 'HIGH',
            'DELETE_CANDIDATE': 'HIGH',
            'LOGIN_FAILED': 'MEDIUM',
            'CAST_VOTE': 'LOW',
            'LOGOUT': 'LOW',
            'CREATE_ELECTION': 'MEDIUM'
        };
        return severityMap[action] || 'LOW';
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch = 
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.resource?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.ip_address?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesAction = filterAction === 'ALL' || log.action === filterAction;

        // Time range filtering
        const logTime = new Date(log.timestamp);
        const now = new Date();
        let timeLimit = new Date();
        
        switch (selectedTimeRange) {
            case '1h': timeLimit.setHours(now.getHours() - 1); break;
            case '24h': timeLimit.setDate(now.getDate() - 1); break;
            case '7d': timeLimit.setDate(now.getDate() - 7); break;
            case '30d': timeLimit.setDate(now.getDate() - 30); break;
            default: timeLimit = new Date(0); // All time
        }

        const matchesTime = logTime >= timeLimit;

        return matchesSearch && matchesAction && matchesTime;
    });

    const handleExportCSV = async () => {
        if (filteredLogs.length === 0) return;

        setExporting(true);
        try {
            const headers = ['Timestamp', 'Action', 'User', 'Resource', 'IP Address', 'Details', 'Severity'];
            const csvRows = [
                headers.join(','),
                ...filteredLogs.map(log => {
                    const actionInfo = getActionColor(log.action);
                    const severity = getSeverityLevel(log.action);
                    return [
                        new Date(log.timestamp).toISOString(),
                        actionInfo.label,
                        log.user_name || 'System',
                        log.resource || 'N/A',
                        log.ip_address || 'N/A',
                        log.details || '',
                        severity
                    ].map(val => `"${String(val || '').replace(/"/g, '""')}"`).join(',');
                })
            ];

            const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.setAttribute('href', url);
            link.setAttribute('download', `audit_logs_${new Date().toISOString().split('T')[0]}_${filteredLogs.length}_records.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Log the export action
            await api.post('audit/log-export/', {
                action: 'DATA_EXPORT',
                resource: 'Audit Logs',
                details: `Exported ${filteredLogs.length} records`
            });

        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    const handleRefresh = async () => {
        setLoading(true);
        await fetchLogs();
    };

    const uniqueActions = [...new Set(logs.map(log => log.action))].sort();

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
        </Box>
    );

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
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
                        <Database size={200} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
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
                                            bgcolor: 'rgba(255,255,255,0.1)',
                                            color: 'white',
                                            width: 64,
                                            height: 64,
                                            backdropFilter: 'blur(10px)'
                                        }}
                                    >
                                        <Shield size={32} />
                                    </Avatar>
                                </Badge>
                                <Box>
                                    <Typography variant="h3" fontWeight="900" gutterBottom>
                                        System Audit Logs
                                    </Typography>
                                    <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
                                        Monitor all system activities, security events, and user actions in real-time
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button
                                    variant="contained"
                                    startIcon={<RefreshCw size={18} />}
                                    onClick={handleRefresh}
                                    sx={{ 
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.3) 100%)',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.4) 100%)',
                                        }
                                    }}
                                >
                                    Refresh Logs
                                </Button>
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
                            icon={<Database size={24} />}
                            title="Total Events"
                            value={stats.total.toLocaleString()}
                            color="#667eea"
                            trend="+12% this week"
                            subtitle="All-time system events"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Clock size={24} />}
                            title="Today's Events"
                            value={stats.today.toLocaleString()}
                            color="#4CAF50"
                            trend="Active monitoring"
                            subtitle="Last 24 hours"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Shield size={24} />}
                            title="Security Events"
                            value={stats.securityEvents.toLocaleString()}
                            color="#FF9800"
                            trend="Protected"
                            subtitle="Security incidents"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<UserCheck size={24} />}
                            title="Active Users"
                            value={stats.uniqueUsers.toLocaleString()}
                            color="#9C27B0"
                            trend="Unique activity"
                            subtitle="Distinct users"
                        />
                    </Grid>
                </Grid>
            </motion.div>

            {/* Controls Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <Card sx={{ 
                    borderRadius: 4, 
                    mb: 4,
                    boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
                }}>
                    <CardContent sx={{ p: 3 }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} md={4}>
                                <TextField
                                    fullWidth
                                    placeholder="Search logs..."
                                    variant="outlined"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search size={20} color="#667eea" />
                                            </InputAdornment>
                                        ),
                                        sx: { 
                                            borderRadius: 3,
                                            bgcolor: '#f8fafc'
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <FormControl fullWidth>
                                    <InputLabel>Action Type</InputLabel>
                                    <Select
                                        value={filterAction}
                                        onChange={(e) => setFilterAction(e.target.value)}
                                        label="Action Type"
                                        sx={{ borderRadius: 3 }}
                                        startAdornment={
                                            <InputAdornment position="start">
                                                <Filter size={20} color="#667eea" />
                                            </InputAdornment>
                                        }
                                    >
                                        <MenuItem value="ALL">All Actions</MenuItem>
                                        {uniqueActions.map(action => {
                                            const actionInfo = getActionColor(action);
                                            return (
                                                <MenuItem key={action} value={action}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Box sx={{ 
                                                            width: 8, 
                                                            height: 8, 
                                                            borderRadius: '50%',
                                                            bgcolor: actionInfo.color
                                                        }} />
                                                        {actionInfo.label}
                                                    </Box>
                                                </MenuItem>
                                            );
                                        })}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <FormControl fullWidth>
                                    <InputLabel>Time Range</InputLabel>
                                    <Select
                                        value={selectedTimeRange}
                                        onChange={(e) => setSelectedTimeRange(e.target.value)}
                                        label="Time Range"
                                        sx={{ borderRadius: 3 }}
                                        startAdornment={
                                            <InputAdornment position="start">
                                                <Calendar size={20} color="#667eea" />
                                            </InputAdornment>
                                        }
                                    >
                                        <MenuItem value="1h">Last Hour</MenuItem>
                                        <MenuItem value="24h">Last 24 Hours</MenuItem>
                                        <MenuItem value="7d">Last 7 Days</MenuItem>
                                        <MenuItem value="30d">Last 30 Days</MenuItem>
                                        <MenuItem value="all">All Time</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={2} sx={{ textAlign: { md: 'right' } }}>
                                <Button
                                    variant="contained"
                                    startIcon={exporting ? <CircularProgress size={20} color="inherit" /> : <Download size={20} />}
                                    onClick={handleExportCSV}
                                    disabled={filteredLogs.length === 0 || exporting}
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
                                    {exporting ? 'Exporting...' : 'Export'}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Main Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                <Card sx={{ 
                    borderRadius: 4,
                    overflow: 'hidden',
                    boxShadow: '0 10px 50px rgba(0,0,0,0.08)'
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
                                        <TableCell sx={{ fontWeight: '800', py: 3, pl: 4, width: '180px' }}>TIMESTAMP</TableCell>
                                        <TableCell sx={{ fontWeight: '800', py: 3, width: '200px' }}>ACTION</TableCell>
                                        <TableCell sx={{ fontWeight: '800', py: 3 }}>USER</TableCell>
                                        <TableCell sx={{ fontWeight: '800', py: 3 }}>RESOURCE</TableCell>
                                        <TableCell sx={{ fontWeight: '800', py: 3 }}>IP ADDRESS</TableCell>
                                        <TableCell sx={{ fontWeight: '800', py: 3, pr: 4, textAlign: 'right' }}>SEVERITY</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <AnimatePresence>
                                        {filteredLogs.map((log, index) => {
                                            const actionInfo = getActionColor(log.action);
                                            const severity = getSeverityLevel(log.action);
                                            return (
                                                <motion.tr
                                                    key={log.id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                                    whileHover={{ backgroundColor: '#f8fafc' }}
                                                >
                                                    <TableCell sx={{ py: 3, pl: 4 }}>
                                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                            <Typography variant="body2" fontWeight="600" sx={{ color: '#1a237e' }}>
                                                                {new Date(log.timestamp).toLocaleDateString()}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {new Date(log.timestamp).toLocaleTimeString()}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 3 }}>
                                                        <Chip
                                                            label={actionInfo.label}
                                                            icon={getActionIcon(log.action)}
                                                            sx={{ 
                                                                bgcolor: actionInfo.bg,
                                                                color: actionInfo.color,
                                                                fontWeight: '700',
                                                                borderRadius: 3,
                                                                px: 1,
                                                                '& .MuiChip-icon': {
                                                                    color: actionInfo.color,
                                                                    ml: 0.5
                                                                }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ py: 3 }}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Avatar
                                                                sx={{ 
                                                                    width: 32, 
                                                                    height: 32, 
                                                                    fontSize: '0.875rem',
                                                                    bgcolor: '#667eea20',
                                                                    color: '#667eea'
                                                                }}
                                                            >
                                                                {log.user_name?.[0] || 'S'}
                                                            </Avatar>
                                                            <Typography variant="body2" fontWeight="600">
                                                                {log.user_name || 'System'}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 3 }}>
                                                        <Typography variant="body2" fontWeight="500" sx={{ color: '#1a237e' }}>
                                                            {log.resource || 'N/A'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 3 }}>
                                                        <Chip
                                                            label={log.ip_address || 'N/A'}
                                                            size="small"
                                                            sx={{ 
                                                                fontFamily: 'monospace',
                                                                bgcolor: '#f1f5f9',
                                                                borderRadius: 2
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ py: 3, pr: 4, textAlign: 'right' }}>
                                                        <SeverityBadge severity={severity} />
                                                        <Tooltip title="View Details">
                                                            <IconButton
                                                                size="small"
                                                                sx={{ 
                                                                    ml: 1,
                                                                    bgcolor: '#667eea10',
                                                                    borderRadius: 2,
                                                                    '&:hover': { bgcolor: '#667eea20' }
                                                                }}
                                                            >
                                                                <Eye size={16} color="#667eea" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                </motion.tr>
                                            );
                                        })}
                                    </AnimatePresence>
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {/* Empty State */}
                        {filteredLogs.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                            >
                                <Box sx={{ py: 10, textAlign: 'center' }}>
                                    <Box sx={{ 
                                        width: 80, 
                                        height: 80, 
                                        borderRadius: '50%',
                                        bgcolor: '#f8fafc',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mx: 'auto',
                                        mb: 3
                                    }}>
                                        <Activity size={40} color="#94a3b8" />
                                    </Box>
                                    <Typography variant="h6" fontWeight="600" color="text.secondary" gutterBottom>
                                        No audit logs found
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Try adjusting your search or filter criteria
                                    </Typography>
                                </Box>
                            </motion.div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Info Card */}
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
                                <Info size={20} color="#667eea" />
                            </Box>
                            <Box>
                                <Typography variant="subtitle1" fontWeight="700" sx={{ color: '#1a237e' }}>
                                    About Audit Logs
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    All system activities are logged for security, compliance, and troubleshooting purposes. 
                                    Logs are encrypted and retained for 365 days.
                                </Typography>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
};

// Stat Card Component
const StatCard = ({ icon, title, value, color, trend, subtitle }) => (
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
                        <Typography variant="h3" fontWeight="900" sx={{ color }}>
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

// Severity Badge Component
const SeverityBadge = ({ severity }) => {
    const getSeverityConfig = (sev) => {
        switch (sev) {
            case 'HIGH':
                return { color: '#F44336', bg: '#F4433620', label: 'High' };
            case 'MEDIUM':
                return { color: '#FF9800', bg: '#FF980020', label: 'Medium' };
            case 'LOW':
                return { color: '#4CAF50', bg: '#4CAF5020', label: 'Low' };
            default:
                return { color: '#757575', bg: '#75757520', label: 'Info' };
        }
    };

    const config = getSeverityConfig(severity);
    return (
        <Chip
            label={config.label}
            size="small"
            sx={{ 
                bgcolor: config.bg,
                color: config.color,
                fontWeight: '700',
                borderRadius: 3,
                px: 1,
                fontSize: '0.75rem'
            }}
        />
    );
};

// Avatar Component (for the header)
const Avatar = ({ children, sx = {} }) => (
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

export default AuditLog;