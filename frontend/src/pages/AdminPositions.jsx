import React, { useEffect, useState } from 'react';
import { Container, Paper, Typography, List, ListItem, ListItemText, Button, Box } from '@mui/material';
import api from '../utils/api';

export default function AdminPositions() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      // Fetch elections and extract positions (positions exposed on ElectionSerializer)
      const res = await api.get('elections/');
      const data = res.data.results || res.data;
      const allPositions = [];
      (data || []).forEach(e => {
        (e.positions || []).forEach(p => allPositions.push({ ...p, election: { id: e.id, title: e.title } }));
      });
      setPositions(allPositions);
    } catch (err) {
      console.error('Failed to load positions', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Positions Management</Typography>
      <Paper sx={{ p: 3 }}>
        {loading ? <Typography>Loading...</Typography> : (
          <List>
            {positions.map(pos => (
              <ListItem key={`${pos.id}-${pos.election.id}`} secondaryAction={(
                <Box>
                  <Button size="small" sx={{ mr: 1 }}>Edit</Button>
                  <Button size="small" color="error">Delete</Button>
                </Box>
              )}>
                <ListItemText primary={`${pos.title} — ${pos.level || ''}`} secondary={pos.election?.title} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  );
}
