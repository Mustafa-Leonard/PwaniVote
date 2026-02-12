import React, { useEffect, useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    TextField,
    Button,
    List,
    ListItem,
    ListItemText,
    Dialog,
    CircularProgress,
    Alert,
} from '@mui/material';
import { MessageCircle, Send, Loader } from 'lucide-react';
import api from '../utils/api';

const VoterSupport = () => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        election_id: '',
        case_id: '',
        jurisdiction: '',
        department: '',
    });

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('messaging/');
            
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
            console.error('Failed to fetch conversations:', e);
            setError(e.response?.data?.detail || 'Failed to load conversations');
            setConversations([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!formData.content.trim()) {
            setError('Message cannot be empty');
            return;
        }

        setSending(true);
        setError(null);

        try {
            const payload = {
                content: formData.content,
                title: formData.title || 'Support Request',
            };
            if (formData.election_id) payload.election_id = parseInt(formData.election_id);
            if (formData.case_id) payload.case_id = formData.case_id;
            if (formData.jurisdiction) payload.jurisdiction = formData.jurisdiction;
            if (formData.department) payload.department = formData.department;

            await api.post('messaging/send/', payload);

            // Reset form and refresh conversations
            setFormData({
                title: '',
                content: '',
                election_id: '',
                case_id: '',
                jurisdiction: '',
                department: '',
            });
            setOpenDialog(false);
            await fetchConversations();
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 6 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <MessageCircle size={32} color="#667eea" />
                    <Typography variant="h4" fontWeight="800">Support & Messaging</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Send size={20} />}
                    onClick={() => setOpenDialog(true)}
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        borderRadius: '10px',
                    }}
                >
                    Send Message
                </Button>
            </Box>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>Your Conversations</Typography>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : Array.isArray(conversations) && conversations.length > 0 ? (
                    <List>
                        {conversations.map(conv => (
                            <ListItem
                                key={conv.id}
                                button
                                sx={{
                                    borderBottom: '1px solid #e2e8f0',
                                    '&:hover': { backgroundColor: '#f8fafc' },
                                }}
                            >
                                <ListItemText
                                    primary={conv.title || `Support Request #${conv.id}`}
                                    secondary={
                                        <>
                                            {conv.last_message?.content || 'No messages yet'}
                                            <br />
                                            <small style={{ color: '#94a3b8' }}>
                                                {new Date(conv.created_at).toLocaleDateString()}
                                            </small>
                                        </>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                ) : (
                    <Box sx={{ textAlign: 'center', py: 6, color: '#64748b' }}>
                        <MessageCircle size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                        <Typography>No conversations yet. Send a message to get started!</Typography>
                    </Box>
                )}
            </Paper>

            {/* Send Message Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <Box sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>Send a Message</Typography>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <TextField
                        label="Subject"
                        fullWidth
                        size="small"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        sx={{ mb: 2 }}
                        placeholder="e.g., Issue with voting, General inquiry"
                    />

                    <TextField
                        label="Message"
                        fullWidth
                        multiline
                        minRows={4}
                        value={formData.content}
                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                        sx={{ mb: 2 }}
                        placeholder="Describe your issue or question..."
                    />

                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#475569' }}>
                        Additional Information (Optional)
                    </Typography>

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                        <TextField
                            label="Election ID"
                            size="small"
                            type="number"
                            value={formData.election_id}
                            onChange={e => setFormData({ ...formData, election_id: e.target.value })}
                        />
                        <TextField
                            label="Case ID"
                            size="small"
                            value={formData.case_id}
                            onChange={e => setFormData({ ...formData, case_id: e.target.value })}
                        />
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                        <TextField
                            label="Jurisdiction"
                            size="small"
                            value={formData.jurisdiction}
                            onChange={e => setFormData({ ...formData, jurisdiction: e.target.value })}
                        />
                        <TextField
                            label="Department"
                            size="small"
                            value={formData.department}
                            onChange={e => setFormData({ ...formData, department: e.target.value })}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button
                            variant="text"
                            onClick={() => setOpenDialog(false)}
                            fullWidth
                            disabled={sending}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSendMessage}
                            fullWidth
                            disabled={sending}
                            startIcon={sending ? <Loader size={18} /> : <Send size={18} />}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            }}
                        >
                            {sending ? 'Sending...' : 'Send Message'}
                        </Button>
                    </Box>
                </Box>
            </Dialog>
        </Container>
    );
};

export default VoterSupport;
