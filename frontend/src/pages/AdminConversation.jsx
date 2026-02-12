import React, { useEffect, useState, useRef } from 'react';
import { Container, Typography, Box, Paper, List, ListItem, ListItemText, TextField, Button } from '@mui/material';
import { useParams } from 'react-router-dom';
import api from '../utils/api';

const AdminConversation = () => {
    const { id } = useParams();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [content, setContent] = useState('');
    const listRef = useRef(null);

    useEffect(() => { fetchMessages(); }, [id]);

    useEffect(() => {
        // Setup WebSocket to receive real-time messages for this conversation
        let ws;
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
            const host = window.location.host;
            ws = new WebSocket(`${protocol}://${host}/ws/messaging/${id}/`);
            ws.onmessage = (e) => {
                try {
                    const payload = JSON.parse(e.data);
                    if (payload.type === 'message.created' && payload.message) {
                        setMessages(prev => [...prev, payload.message]);
                        setTimeout(() => {
                            if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
                        }, 50);
                    }
                } catch (err) { console.error('WS parse', err); }
            };
        } catch (err) {
            console.warn('WebSocket not available', err);
        }

        return () => { if (ws) ws.close(); };
    }, [id]);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await api.get(`messaging/${id}/messages/`);
            setMessages(res.data || []);
            // mark read
            await api.post(`messaging/${id}/mark-read/`).catch(()=>{});
            setTimeout(() => scrollBottom(), 50);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const scrollBottom = () => {
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    };

    const sendMessage = async () => {
        if (!content.trim()) return;
        try {
            await api.post(`messaging/${id}/messages/`, { content });
            setContent('');
            fetchMessages();
        } catch (e) { console.error(e); }
    };

    return (
        <Container maxWidth="md" sx={{ py: 6 }}>
            <Typography variant="h5" fontWeight="800" sx={{ mb: 2 }}>Conversation #{id}</Typography>
            <Paper sx={{ height: '60vh', overflow: 'auto', p: 2 }} ref={listRef}>
                <List>
                    {messages.map(msg => (
                        <ListItem key={msg.id}>
                            <ListItemText primary={msg.sender} secondary={<>{msg.content}<br/><small>{new Date(msg.created_at).toLocaleString()}</small></>} />
                        </ListItem>
                    ))}
                </List>
            </Paper>

            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <TextField fullWidth multiline minRows={2} value={content} onChange={e => setContent(e.target.value)} placeholder="Type a message..." />
                <Button variant="contained" onClick={sendMessage}>Send</Button>
            </Box>
        </Container>
    );
};

export default AdminConversation;
