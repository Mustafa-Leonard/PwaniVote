import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon
} from '@mui/material';
import { Link } from 'react-router-dom';
import {
    Plus,
    Users,
    BarChart,
    Settings,
    History,
    ChevronRight,
    Vote,
    UserPlus,
    ShieldCheck,
    AlertCircle
} from 'lucide-react';
import api from '../utils/api';

const AdminTile = ({ title, desc, icon: Icon, to, color }) => (
    <Card
        component={Link}
        to={to}
        sx={{
            textDecoration: 'none',
            height: '100%',
            borderRadius: 4,
            transition: 'all 0.3s ease',
            '&:hover': {
                transform: 'scale(1.02)',
                boxShadow: '0 12px 40px rgba(0,0,0,0.1)'
            }
        }}
    >
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}15`, color: color, mb: 2 }}>
                    <Icon size={28} />
                </Box>
            </Box>
            <Typography variant="h6" fontWeight="800" gutterBottom color="text.primary">{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{desc}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', color: color, fontWeight: 'bold' }}>
                Open Module <ChevronRight size={16} />
            </Box>
        </CardContent>
    </Card>
);

const Admin = () => {
    const [stats, setStats] = useState({ voters: 0, elections: 0, candidates: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [vRes, eRes, cRes] = await Promise.all([
                api.get('accounts/admin/voters/'),
                api.get('elections/'),
                api.get('candidates/')
            ]);
            setStats({
                voters: vRes.data.count ?? (Array.isArray(vRes.data) ? vRes.data.length : 0),
                elections: eRes.data.count ?? (Array.isArray(eRes.data) ? eRes.data.length : 0),
                candidates: cRes.data.count ?? (Array.isArray(cRes.data) ? cRes.data.length : 0)
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box sx={{ mb: 5 }}>
                <Typography variant="h3" fontWeight="900" sx={{ color: '#1a237e' }}>Admin Console</Typography>
                <Typography variant="subtitle1" color="text.secondary">System Monitoring and Election Management Hub</Typography>
            </Box>

            {/* Overview Stats */}
            <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                    { label: 'Registered Voters', value: stats.voters, icon: Users, color: '#1a237e' },
                    { label: 'Total Elections', value: stats.elections, icon: Vote, color: '#2e7d32' },
                    { label: 'Active Candidates', value: stats.candidates, icon: UserPlus, color: '#0288d1' }
                ].map((stat, i) => (
                    <Grid item xs={12} md={4} key={i}>
                        <Paper sx={{ p: 4, borderRadius: 5, display: 'flex', alignItems: 'center', gap: 3, boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                            <Box sx={{ p: 2, borderRadius: 3, bgcolor: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={32} />
                            </Box>
                            <Box>
                                <Typography variant="h3" fontWeight="900">{stat.value}</Typography>
                                <Typography variant="body2" color="text.secondary" fontWeight="bold">{stat.label}</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            <Typography variant="h5" fontWeight="800" sx={{ mb: 3 }}>Management Modules</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="Elections Hub"
                        desc="Create, edit, and monitor voting phases and timelines."
                        icon={Vote}
                        to="/admin/create-election"
                        color="#1a237e"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="Voter Database"
                        desc="Verify voter identities and manage account statuses."
                        icon={Users}
                        to="/admin/voters"
                        color="#00695c"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="Candidate Registry"
                        desc="Approve candidates and assign them to specific positions."
                        icon={UserPlus}
                        to="/admin/candidates"
                        color="#ef6c00"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="Audit Trail"
                        desc="Review immutable logs of all system and user activities."
                        icon={History}
                        to="/admin/audit-log"
                        color="#5d4037"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="System Results"
                        desc="Generate analytics and official result reports."
                        icon={BarChart}
                        to="/results/1"
                        color="#c62828"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <AdminTile
                        title="General Settings"
                        desc="Configure system global parameters and security rules."
                        icon={Settings}
                        to="/admin/settings"
                        color="#455a64"
                    />
                </Grid>
            </Grid>

            <Box sx={{ mt: 6 }}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={7}>
                        <Paper sx={{ p: 4, borderRadius: 5 }}>
                            <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>System Health</Typography>
                            <List>
                                <ListItem sx={{ px: 0 }}>
                                    <ListItemIcon><ShieldCheck color="#4caf50" /></ListItemIcon>
                                    <ListItemText primary="Authentication Server" secondary="Operational - Latency: 45ms" />
                                </ListItem>
                                <ListItem sx={{ px: 0 }}>
                                    <ListItemIcon><ShieldCheck color="#4caf50" /></ListItemIcon>
                                    <ListItemText primary="Blockchain Ledger" secondary="Synchronized - Node #4421" />
                                </ListItem>
                                <ListItem sx={{ px: 0 }}>
                                    <ListItemIcon><AlertCircle color="#ff9800" /></ListItemIcon>
                                    <ListItemText primary="Email Gateway" secondary="High traffic warning" />
                                </ListItem>
                            </List>
                        </Paper>
                    </Grid>
                </Grid>
            </Box>
        </Container>
    );
};

export default Admin;