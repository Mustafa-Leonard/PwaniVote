import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Paper, List, ListItem, ListItemText, Chip, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const AdminMessages = () => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ department: '', jurisdiction: '', assigned: false });
    const navigate = useNavigate();

    useEffect(() => { 
        fetchConversations(); 
    }, []);

    const fetchConversations = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {};
            if (filters.department) params.department = filters.department;
            if (filters.jurisdiction) params.jurisdiction = filters.jurisdiction;
            if (filters.assigned) params.assigned = true;
            const res = await api.get('messaging/', { params });
            
            // Handle both array responses and paginated responses
            let data = [];
            if (Array.isArray(res.data)) {
                data = res.data;
            } else if (res.data && Array.isArray(res.data.results)) {
                data = res.data.results;
            } else if (res.data) {
                // If it's an object with a different structure, try to extract the array
                console.warn('Unexpected API response structure:', res.data);
                data = [];
            }
            
            setConversations(data);
        } catch (e) {
            console.error('Error fetching conversations:', e);
            setError(e.response?.data?.detail || 'Failed to load conversations');
            setConversations([]);
        } finally { setLoading(false); }
    };

    // Socket listener for new conversations and message updates
    useEffect(() => {
        let ws;
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
            const host = window.location.host;
            ws = new WebSocket(`${protocol}://${host}/ws/conversations/admin/`);
            
            ws.onopen = () => {
                console.log('Connected to admin conversations socket');
            };

            ws.onmessage = (event) => {
                try {
                    const payload = JSON.parse(event.data);
                    if (payload.type === 'conversation.created') {
                        // New conversation received - refresh the list
                        fetchConversations();
                    } else if (payload.type === 'message.created') {
                        // Message created in existing conversation - refresh list to update last_message
                        fetchConversations();
                    }
                } catch (err) {
                    console.error('Failed to parse websocket message:', err);
                }
            };

            ws.onerror = (err) => {
                console.warn('WebSocket error:', err);
            };

            ws.onclose = () => {
                console.log('Disconnected from admin conversations socket');
            };
        } catch (err) {
            console.warn('WebSocket connection failed:', err);
        }

        return () => {
            if (ws) {
                try { ws.close(); } catch (e) {}
            }
        };
    }, []);

    // Re-fetch conversations when filters change
    useEffect(() => {
        fetchConversations();
    }, [filters]);

    return (
        <Container maxWidth="lg" sx={{ py: 6 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" fontWeight="800">Messages / Inbox</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField placeholder="Department" size="small" value={filters.department} onChange={e => setFilters({...filters, department: e.target.value})} />
                    <TextField placeholder="Jurisdiction" size="small" value={filters.jurisdiction} onChange={e => setFilters({...filters, jurisdiction: e.target.value})} />
                    <Button variant="contained" onClick={fetchConversations}>Apply</Button>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ p: 2 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <List>
                        {Array.isArray(conversations) && conversations.length > 0 ? (
                            conversations.map(conv => (
                                <ListItem key={conv.id} button onClick={() => navigate(`/admin/messages/${conv.id}`)}>
                                    <ListItemText primary={conv.title || `#${conv.id}`} secondary={conv.last_message?.content || ''} />
                                    <Chip label={`${conv.unread_count || 0} unread`} color={conv.unread_count > 0 ? 'error' : 'default'} />
                                </ListItem>
                            ))
                        ) : (
                            <Box sx={{ p: 4, textAlign: 'center' }}>
                                <Typography color="textSecondary">No conversations found.</Typography>
                            </Box>
                        )}
                    </List>
                )}
            </Paper>
        </Container>
    );
};

export default AdminMessages;
