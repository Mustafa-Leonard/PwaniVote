import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    IconButton,
    Chip,
    CircularProgress
} from '@mui/material';
import { Bell, Info, AlertTriangle, CheckCircle2, MoreVertical, Check } from 'lucide-react';
import api from '../utils/api';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('notifications/');
            const data = res.data;
            setNotifications(Array.isArray(data) ? data : (data.results || []));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.post(`notifications/${id}/read/`);
            fetchNotifications();
        } catch (err) {
            console.error(err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'SYSTEM': return <Info color="#1a237e" />;
            case 'SUCCESS': return <CheckCircle2 color="#4caf50" />;
            case 'WARNING': return <AlertTriangle color="#ff9800" />;
            default: return <Bell />;
        }
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
            <CircularProgress />
        </Box>
    );

    return (
        <Container maxWidth="md" sx={{ py: 6 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="800" sx={{ color: '#1a237e' }}>
                    Notifications
                </Typography>
                <Chip
                    label={`${notifications.filter(n => !n.is_read).length} Unread`}
                    color="primary"
                />
            </Box>

            <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <List disablePadding>
                    {notifications.length === 0 ? (
                        <Box sx={{ p: 5, textAlign: 'center' }}>
                            <Typography color="text.secondary">No notifications yet.</Typography>
                        </Box>
                    ) : (
                        notifications.map((notif, index) => (
                            <React.Fragment key={notif.id}>
                                <ListItem
                                    sx={{
                                        p: 3,
                                        bgcolor: notif.is_read ? 'transparent' : '#e3f2fd22',
                                        borderLeft: notif.is_read ? 'none' : '4px solid #1a237e'
                                    }}
                                    secondaryAction={
                                        <Box>
                                            {!notif.is_read && (
                                                <IconButton size="small" onClick={() => markAsRead(notif.id)}>
                                                    <Check size={18} />
                                                </IconButton>
                                            )}
                                            <IconButton size="small"><MoreVertical size={18} /></IconButton>
                                        </Box>
                                    }
                                >
                                    <ListItemIcon>
                                        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f5f7fb' }}>
                                            {getIcon(notif.notification_type || notif.type)}
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                                <Typography variant="subtitle1" fontWeight="700">{notif.title}</Typography>
                                                {!notif.is_read && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#1a237e' }} />}
                                            </Box>
                                        }
                                        secondary={
                                            <Box>
                                                <Typography variant="body2" color="text.secondary" sx={{ my: 0.5 }}>{notif.message}</Typography>
                                                <Typography variant="caption" color="text.disabled">{new Date(notif.created_at).toLocaleString()}</Typography>
                                            </Box>
                                        }
                                    />
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        ))
                    )}
                </List>
            </Paper>
        </Container>
    );
};

export default Notifications;
