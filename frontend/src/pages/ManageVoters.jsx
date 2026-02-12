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
    Button,
    Chip,
    TextField,
    InputAdornment,
    IconButton,
    Tooltip,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid
} from '@mui/material';
import { Search, UserCheck, UserX, Shield, FileDown, Edit, Save, X } from 'lucide-react';
import api from '../utils/api';

const ManageVoters = () => {
    const [voters, setVoters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Edit Dialog State
    const [openEdit, setOpenEdit] = useState(false);
    const [currentVoter, setCurrentVoter] = useState(null);
    const [editFormData, setEditFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        national_id: '',
        county: ''
    });

    const handleEditClick = (voter) => {
        setCurrentVoter(voter);
        setEditFormData({
            first_name: voter.first_name || '',
            last_name: voter.last_name || '',
            email: voter.email || '',
            phone_number: voter.phone_number || '',
            national_id: voter.national_id || '',
            county: voter.county || ''
        });
        setOpenEdit(true);
    };

    const handleEditClose = () => {
        setOpenEdit(false);
        setCurrentVoter(null);
    };

    const handleEditSave = async () => {
        try {
            await api.patch(`accounts/admin/voters/${currentVoter.id}/`, editFormData);
            setOpenEdit(false);
            fetchVoters();
        } catch (err) {
            console.error("Failed to update voter:", err);
            alert("Failed to update voter. Please check inputs.");
        }
    };


    useEffect(() => {
        fetchVoters();
    }, []);

    const fetchVoters = async () => {
        try {
            const res = await api.get('accounts/admin/voters/');
            const data = res.data;
            setVoters(Array.isArray(data) ? data : (data.results || []));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (id, action) => {
        try {
            await api.post(`accounts/admin/voters/${id}/toggle/`, { action });
            fetchVoters();
        } catch (err) {
            console.error(err);
        }
    };

    const filteredVoters = voters.filter(voter =>
        voter.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        voter.national_id?.includes(searchTerm) ||
        voter.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        voter.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        voter.county?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        voter.phone_number?.includes(searchTerm)
    );

    const handleExportCSV = () => {
        if (filteredVoters.length === 0) return;

        const headers = ['First Name', 'Last Name', 'Username', 'National ID', 'IEBC Linked', 'Status'];
        const csvRows = [
            headers.join(','),
            ...filteredVoters.map(v => [
                v.first_name,
                v.last_name,
                v.username,
                v.national_id,
                v.is_verified_iebc ? 'Yes' : 'No',
                v.is_active ? 'Active' : 'Suspended'
            ].map(val => `"${String(val || '').replace(/"/g, '""')}"`).join(','))
        ];

        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `voters_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="800" sx={{ color: '#1a237e' }}>
                    Voter Management
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<FileDown size={20} />}
                    sx={{ borderRadius: 2 }}
                    onClick={handleExportCSV}
                >
                    Export CSV
                </Button>
            </Box>

            <Paper sx={{ p: 0, borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <Box sx={{ p: 3, bgcolor: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                    <TextField
                        fullWidth
                        placeholder="Search by name, National ID, County or phone..."
                        variant="outlined"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={20} color="#666" />
                                </InputAdornment>
                            ),
                            sx: { borderRadius: 3, bgcolor: 'white' }
                        }}
                    />
                </Box>

                <TableContainer>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Voter Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>National ID</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>County</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>IEBC Link</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }} align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredVoters.map((voter) => (
                                <TableRow key={voter.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#e8eaf6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a237e', fontWeight: 'bold' }}>
                                                {voter.username[0].toUpperCase()}
                                            </Box>
                                            <Box>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{voter.first_name} {voter.last_name}</Typography>
                                                <Typography variant="caption" color="text.secondary">@{voter.username}</Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{voter.national_id}</TableCell>
                                    <TableCell>{voter.county}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={voter.is_verified_iebc ? "Linked" : "Disconnected"}
                                            color={voter.is_verified_iebc ? "success" : "warning"}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={voter.is_active ? "Active" : "Suspended"}
                                            color={voter.is_active ? "primary" : "error"}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                            <Tooltip title="Edit Voter">
                                                <IconButton
                                                    size="small"
                                                    sx={{ color: '#ff9800', bgcolor: '#fff3e0' }}
                                                    onClick={() => handleEditClick(voter)}
                                                >
                                                    <Edit size={18} />
                                                </IconButton>
                                            </Tooltip>
                                            {!voter.is_verified_iebc && (
                                                <Tooltip title="Verify with IEBC">
                                                    <IconButton size="small" color="success" onClick={() => handleToggleStatus(voter.id, 'toggle_verify')}>
                                                        <Shield size={18} />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            <Tooltip title={voter.is_active ? "Suspend Account" : "Activate Account"}>
                                                <IconButton
                                                    size="small"
                                                    color={voter.is_active ? "error" : "primary"}
                                                    onClick={() => handleToggleStatus(voter.id, 'toggle_active')}
                                                >
                                                    {voter.is_active ? <UserX size={18} /> : <UserCheck size={18} />}
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {filteredVoters.length === 0 && (
                    <Box sx={{ p: 10, textAlign: 'center' }}>
                        <Typography color="text.secondary">No voters found matching your search.</Typography>
                    </Box>
                )}
            </Paper>

            {/* Edit Voter Dialog */}
            <Dialog open={openEdit} onClose={handleEditClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 'bold', borderBottom: '1px solid #eee' }}>
                    Edit Voter Details
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label="First Name"
                                    value={editFormData.first_name}
                                    onChange={(e) => setEditFormData({ ...editFormData, first_name: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label="Last Name"
                                    value={editFormData.last_name}
                                    onChange={(e) => setEditFormData({ ...editFormData, last_name: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="National ID"
                                    value={editFormData.national_id}
                                    onChange={(e) => setEditFormData({ ...editFormData, national_id: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    value={editFormData.phone_number}
                                    onChange={(e) => setEditFormData({ ...editFormData, phone_number: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    value={editFormData.email}
                                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="County"
                                    value={editFormData.county}
                                    onChange={(e) => setEditFormData({ ...editFormData, county: e.target.value })}
                                    helperText="Enter county name exactly as it appears in records"
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: '1px solid #eee' }}>
                    <Button onClick={handleEditClose} color="inherit">Cancel</Button>
                    <Button onClick={handleEditSave} variant="contained" color="primary" startIcon={<Save size={18} />}>
                        Save Changes
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ManageVoters;
