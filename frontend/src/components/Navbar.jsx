import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Avatar,
    Tooltip,
    Divider,
    Container,
    Badge
} from '@mui/material';
import {
    LayoutDashboard,
    LogOut,
    Vote,
    BarChart3,
    Shield,
    User,
    Bell,
    HelpCircle,
    Menu as MenuIcon,
    Settings,
    History,
    Users,
    MessageCircle
} from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [anchorEl, setAnchorEl] = useState(null);

    const handleMenu = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    const handleLogoutAction = () => {
        handleClose();
        navigate('/logout');
    };

    const isActive = (path) => location.pathname === path;

    const NavButton = ({ to, icon: Icon, label }) => (
        <Button
            component={Link}
            to={to}
            color="inherit"
            startIcon={<Icon size={18} />}
            sx={{
                mx: 1,
                textTransform: 'none',
                fontWeight: isActive(to) ? 'bold' : 'normal',
                borderBottom: isActive(to) ? '2px solid white' : 'none',
                borderRadius: 0,
                height: '64px',
                opacity: isActive(to) ? 1 : 0.8,
                '&:hover': { opacity: 1 }
            }}
        >
            {label}
        </Button>
    );

    return (
        <AppBar position="fixed" sx={{ background: 'linear-gradient(90deg, #1a237e 0%, #283593 100%)', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <Container maxWidth="xl">
                <Toolbar disableGutters>
                    <Typography
                        variant="h5"
                        noWrap
                        component={Link}
                        to="/"
                        sx={{
                            mr: 4,
                            display: 'flex',
                            fontWeight: 900,
                            letterSpacing: '.1rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        <Box component="span" sx={{ color: '#4fc3f7' }}>PWANI</Box>VOTE
                    </Typography>

                    <Box sx={{ flexGrow: 1, display: 'flex' }}>
                        {!user.is_staff ? (
                            <>
                                <NavButton to="/" icon={LayoutDashboard} label="Dashboard" />
                                <NavButton to="/elections" icon={Vote} label="Vote" />
                                <NavButton to="/support" icon={MessageCircle} label="Support" />
                                <NavButton to="/help" icon={HelpCircle} label="Help" />
                            </>
                        ) : (
                            <>
                                <NavButton to="/admin" icon={Shield} label="Admin Console" />
                                <NavButton to="/admin/voters" icon={Users} label="Voters" />
                                <NavButton to="/admin/messages" icon={BarChart3} label="Messages" />
                                <NavButton to="/admin/audit-log" icon={History} label="Audit" />
                            </>
                        )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title="Notifications">
                            <IconButton color="inherit" component={Link} to="/notifications">
                                <Badge badgeContent={2} color="error">
                                    <Bell size={22} />
                                </Badge>
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Open Settings">
                            <IconButton onClick={handleMenu} sx={{ p: 0, ml: 1 }}>
                                <Avatar
                                    sx={{
                                        bgcolor: '#4fc3f7',
                                        color: '#1a237e',
                                        fontWeight: 'bold',
                                        width: 36,
                                        height: 36,
                                        border: '2px solid rgba(255,255,255,0.2)'
                                    }}
                                >
                                    {user.first_name[0]}
                                </Avatar>
                            </IconButton>
                        </Tooltip>
                        <Menu
                            sx={{ mt: '45px' }}
                            id="menu-appbar"
                            anchorEl={anchorEl}
                            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                            keepMounted
                            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                        >
                            <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
                                <Typography variant="subtitle1" fontWeight="bold">{user.first_name} {user.last_name}</Typography>
                                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                            </Box>
                            <Divider />
                            <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
                                <ListItemIcon><User size={18} /></ListItemIcon>
                                Profile Settings
                            </MenuItem>
                            {user.is_staff && (
                                <MenuItem onClick={() => { handleClose(); navigate('/admin/settings'); }}>
                                    <ListItemIcon><Settings size={18} /></ListItemIcon>
                                    System Settings
                                </MenuItem>
                            )}
                            <MenuItem onClick={handleLogoutAction} sx={{ color: 'error.main' }}>
                                <ListItemIcon><LogOut size={18} color="#d32f2f" /></ListItemIcon>
                                Sign Out
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

import { ListItemIcon } from '@mui/material';
export default Navbar;
