import React from 'react';
import { 
    Container, 
    Typography, 
    Box, 
    Paper, 
    Divider,
    alpha,
    useTheme,
    Chip,
    IconButton,
    Breadcrumbs,
    Link as MuiLink,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Button
} from '@mui/material';
import { 
    Shield, 
    Lock, 
    Eye, 
    Trash2, 
    Download,
    ChevronRight,
    FileText,
    AlertCircle,
    CheckCircle,
    Clock,
    Mail,
    Phone,
    Globe
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Privacy = () => {
    const theme = useTheme();

    const privacyPrinciples = [
        {
            icon: <Shield size={20} />,
            title: "Transparency",
            description: "We clearly explain what data we collect and why"
        },
        {
            icon: <Lock size={20} />,
            title: "Security",
            description: "Military-grade encryption protects your information"
        },
        {
            icon: <Eye size={20} />,
            title: "Anonymity",
            description: "Your voting choices remain completely private"
        },
        {
            icon: <Trash2 size={20} />,
            title: "Data Minimization",
            description: "We collect only what's necessary for voting"
        }
    ];

    const dataCollectionItems = [
        "Full legal name and identification details",
        "National ID number for verification",
        "Biometric data (fingerprint/facial recognition)",
        "Contact information (phone/email)",
        "Device information for security purposes",
        "Voting metadata (timestamp, location hash)"
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
            {/* Breadcrumbs */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Breadcrumbs 
                    separator={<ChevronRight size={16} />}
                    sx={{ mb: 4 }}
                >
                    <MuiLink 
                        component={Link} 
                        to="/" 
                        color="inherit"
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            textDecoration: 'none',
                            '&:hover': { 
                                color: 'primary.main',
                                textDecoration: 'underline' 
                            }
                        }}
                    >
                        Home
                    </MuiLink>
                    <Typography 
                        color="text.primary" 
                        sx={{ 
                            fontWeight: 600,
                            color: 'text.secondary'
                        }}
                    >
                        Privacy Policy
                    </Typography>
                </Breadcrumbs>
            </motion.div>

            {/* Main Content */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <Paper sx={{ 
                    p: { xs: 3, md: 8 }, 
                    borderRadius: 6, 
                    overflow: 'hidden',
                    boxShadow: theme.shadows[3],
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                    position: 'relative'
                }}>
                    {/* Header */}
                    <Box sx={{ mb: 6 }}>
                        <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 3,
                            mb: 4
                        }}>
                            <Box>
                                <Chip
                                    label="PRIVACY & SECURITY"
                                    color="primary"
                                    variant="filled"
                                    size="small"
                                    sx={{ 
                                        mb: 2,
                                        fontWeight: 'bold',
                                        fontSize: '0.75rem',
                                        letterSpacing: '0.5px'
                                    }}
                                />
                                <Typography 
                                    variant="h1" 
                                    fontWeight="900"
                                    sx={{ 
                                        fontSize: { xs: '2.5rem', md: '3.5rem' },
                                        mb: 2,
                                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        lineHeight: 1.2
                                    }}
                                >
                                    Privacy Policy
                                </Typography>
                            </Box>
                            
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                flexWrap: 'wrap'
                            }}>
                                <Chip
                                    icon={<Clock size={14} />}
                                    label="Last Updated: February 8, 2024"
                                    variant="outlined"
                                    size="small"
                                    sx={{ fontWeight: 500 }}
                                />
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<Download size={16} />}
                                    sx={{ borderRadius: 2 }}
                                >
                                    Download PDF
                                </Button>
                            </Box>
                        </Box>

                        <Typography 
                            variant="h6" 
                            color="text.secondary"
                            sx={{ 
                                maxWidth: 800,
                                lineHeight: 1.7,
                                fontSize: { xs: '1rem', md: '1.125rem' }
                            }}
                        >
                            At PwaniVote, we are committed to protecting your privacy and ensuring the security of your personal information. This policy outlines how we collect, use, and safeguard your data in accordance with the Kenya Data Protection Act, 2019.
                        </Typography>
                    </Box>

                    {/* Privacy Principles */}
                    <motion.div variants={itemVariants}>
                        <Paper sx={{ 
                            p: 4, 
                            borderRadius: 4,
                            mb: 6,
                            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.dark, 0.05)} 100%)`,
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
                        }}>
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 2,
                                mb: 4 
                            }}>
                                <Shield size={24} color={theme.palette.primary.main} />
                                <Typography variant="h5" fontWeight="700">
                                    Our Privacy Principles
                                </Typography>
                            </Box>
                            
                            <Grid container spacing={3}>
                                {privacyPrinciples.map((principle, index) => (
                                    <Grid item xs={12} sm={6} md={3} key={index}>
                                        <Box sx={{ 
                                            p: 3, 
                                            borderRadius: 3,
                                            height: '100%',
                                            backgroundColor: 'white',
                                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: theme.shadows[2],
                                                borderColor: alpha(theme.palette.primary.main, 0.2)
                                            }
                                        }}>
                                            <Box sx={{ 
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: 48,
                                                height: 48,
                                                borderRadius: 2,
                                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                                color: theme.palette.primary.main,
                                                mb: 2
                                            }}>
                                                {principle.icon}
                                            </Box>
                                            <Typography variant="h6" fontWeight="600" gutterBottom>
                                                {principle.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {principle.description}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </motion.div>

                    {/* Main Content Sections */}
                    <Box sx={{ mb: 6 }}>
                        {/* Section 1 */}
                        <motion.div variants={itemVariants}>
                            <Box sx={{ mb: 6 }}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mb: 3 
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 40,
                                        height: 40,
                                        borderRadius: '50%',
                                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                        color: theme.palette.primary.main
                                    }}>
                                        <Typography fontWeight="700">1</Typography>
                                    </Box>
                                    <Typography variant="h4" fontWeight="800">
                                        Data Collection
                                    </Typography>
                                </Box>
                                
                                <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 3, lineHeight: 1.8 }}>
                                    We collect personal information necessary for secure voter verification and election integrity. All data collection follows the principle of data minimization and is conducted in strict compliance with the Data Protection Act.
                                </Typography>
                                
                                <Paper sx={{ 
                                    p: 4, 
                                    borderRadius: 3,
                                    backgroundColor: alpha(theme.palette.background.paper, 0.5),
                                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                                }}>
                                    <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mb: 3 }}>
                                        Information We Collect
                                    </Typography>
                                    <List dense>
                                        {dataCollectionItems.map((item, index) => (
                                            <ListItem key={index} sx={{ px: 0, py: 1 }}>
                                                <ListItemIcon sx={{ minWidth: 36 }}>
                                                    <CheckCircle size={16} color={theme.palette.success.main} />
                                                </ListItemIcon>
                                                <ListItemText 
                                                    primary={item}
                                                    primaryTypographyProps={{
                                                        variant: 'body2',
                                                        color: 'text.secondary'
                                                    }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            </Box>
                        </motion.div>

                        <Divider sx={{ my: 6 }} />

                        {/* Section 2 */}
                        <motion.div variants={itemVariants}>
                            <Box sx={{ mb: 6 }}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mb: 3 
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 40,
                                        height: 40,
                                        borderRadius: '50%',
                                        backgroundColor: alpha(theme.palette.info.main, 0.1),
                                        color: theme.palette.info.main
                                    }}>
                                        <Typography fontWeight="700">2</Typography>
                                    </Box>
                                    <Typography variant="h4" fontWeight="800">
                                        Use of Information
                                    </Typography>
                                </Box>
                                
                                <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 3, lineHeight: 1.8 }}>
                                    Your information is used exclusively for election-related purposes. We implement strict access controls and audit trails to ensure data is only used as intended.
                                </Typography>
                                
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={6}>
                                        <Paper sx={{ 
                                            p: 3, 
                                            borderRadius: 3,
                                            height: '100%',
                                            backgroundColor: alpha(theme.palette.success.main, 0.05),
                                            border: `1px solid ${alpha(theme.palette.success.main, 0.1)}`
                                        }}>
                                            <Box sx={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 2,
                                                mb: 2 
                                            }}>
                                                <CheckCircle size={20} color={theme.palette.success.main} />
                                                <Typography variant="h6" fontWeight="600">
                                                    Permitted Uses
                                                </Typography>
                                            </Box>
                                            <List dense>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Voter identity verification and authentication
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Prevention of double-voting and fraud detection
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Election audit and integrity maintenance
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • System security and threat prevention
                                                </ListItem>
                                            </List>
                                        </Paper>
                                    </Grid>
                                    
                                    <Grid item xs={12} md={6}>
                                        <Paper sx={{ 
                                            p: 3, 
                                            borderRadius: 3,
                                            height: '100%',
                                            backgroundColor: alpha(theme.palette.error.main, 0.05),
                                            border: `1px solid ${alpha(theme.palette.error.main, 0.1)}`
                                        }}>
                                            <Box sx={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: 2,
                                                mb: 2 
                                            }}>
                                                <AlertCircle size={20} color={theme.palette.error.main} />
                                                <Typography variant="h6" fontWeight="600">
                                                    Prohibited Uses
                                                </Typography>
                                            </Box>
                                            <List dense>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Commercial marketing or advertising
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Sale or transfer to third parties
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Political profiling or targeting
                                                </ListItem>
                                                <ListItem sx={{ px: 0, py: 0.5 }}>
                                                    • Any non-election related purposes
                                                </ListItem>
                                            </List>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </Box>
                        </motion.div>

                        <Divider sx={{ my: 6 }} />

                        {/* Section 3 */}
                        <motion.div variants={itemVariants}>
                            <Box sx={{ mb: 6 }}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mb: 3 
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 40,
                                        height: 40,
                                        borderRadius: '50%',
                                        backgroundColor: alpha(theme.palette.warning.main, 0.1),
                                        color: theme.palette.warning.main
                                    }}>
                                        <Typography fontWeight="700">3</Typography>
                                    </Box>
                                    <Typography variant="h4" fontWeight="800">
                                        Data Security
                                    </Typography>
                                </Box>
                                
                                <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 3, lineHeight: 1.8 }}>
                                    We implement enterprise-grade security measures to protect your data throughout its lifecycle, from collection to disposal.
                                </Typography>
                                
                                <Paper sx={{ 
                                    p: 4, 
                                    borderRadius: 3,
                                    backgroundColor: alpha(theme.palette.background.paper, 0.5),
                                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                                }}>
                                    <Grid container spacing={4}>
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Box sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: '50%',
                                                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                                    color: theme.palette.primary.main,
                                                    mb: 2
                                                }}>
                                                    <Lock size={32} />
                                                </Box>
                                                <Typography variant="h6" fontWeight="600" gutterBottom>
                                                    Encryption
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    AES-256 encryption for data at rest and in transit
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Box sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: '50%',
                                                    backgroundColor: alpha(theme.palette.success.main, 0.1),
                                                    color: theme.palette.success.main,
                                                    mb: 2
                                                }}>
                                                    <Shield size={32} />
                                                </Box>
                                                <Typography variant="h6" fontWeight="600" gutterBottom>
                                                    Blockchain
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Immutable ledger recording for audit trails
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Box sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: '50%',
                                                    backgroundColor: alpha(theme.palette.info.main, 0.1),
                                                    color: theme.palette.info.main,
                                                    mb: 2
                                                }}>
                                                    <Eye size={32} />
                                                </Box>
                                                <Typography variant="h6" fontWeight="600" gutterBottom>
                                                    Access Control
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Multi-factor authentication and role-based access
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Box>
                        </motion.div>

                        <Divider sx={{ my: 6 }} />

                        {/* Section 4 */}
                        <motion.div variants={itemVariants}>
                            <Box sx={{ mb: 6 }}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mb: 3 
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 40,
                                        height: 40,
                                        borderRadius: '50%',
                                        backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                                        color: theme.palette.secondary.main
                                    }}>
                                        <Typography fontWeight="700">4</Typography>
                                    </Box>
                                    <Typography variant="h4" fontWeight="800">
                                        Your Rights
                                    </Typography>
                                </Box>
                                
                                <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4, lineHeight: 1.8 }}>
                                    Under the Kenya Data Protection Act, 2019, you have specific rights regarding your personal data. We are committed to facilitating these rights in accordance with the law.
                                </Typography>
                                
                                <Grid container spacing={3}>
                                    {[
                                        {
                                            title: "Right to Access",
                                            description: "Request a copy of your personal data we hold"
                                        },
                                        {
                                            title: "Right to Rectification",
                                            description: "Correct inaccurate or incomplete information"
                                        },
                                        {
                                            title: "Right to Erasure",
                                            description: "Request deletion of your data after audit period"
                                        },
                                        {
                                            title: "Right to Object",
                                            description: "Object to certain types of data processing"
                                        }
                                    ].map((right, index) => (
                                        <Grid item xs={12} sm={6} key={index}>
                                            <Paper sx={{ 
                                                p: 3, 
                                                borderRadius: 3,
                                                height: '100%',
                                                backgroundColor: alpha(theme.palette.background.paper, 0.5),
                                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: theme.shadows[2]
                                                }
                                            }}>
                                                <Typography variant="h6" fontWeight="600" gutterBottom>
                                                    {right.title}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {right.description}
                                                </Typography>
                                            </Paper>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        </motion.div>
                    </Box>

                    {/* Contact Section */}
                    <motion.div variants={itemVariants}>
                        <Paper sx={{ 
                            p: 6, 
                            borderRadius: 4,
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                            color: 'white',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <Box sx={{ position: 'relative', zIndex: 1 }}>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mb: 3 
                                }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 56,
                                        height: 56,
                                        borderRadius: 3,
                                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                        backdropFilter: 'blur(10px)'
                                    }}>
                                        <Mail size={28} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h4" fontWeight="800" gutterBottom>
                                            Data Protection Inquiries
                                        </Typography>
                                        <Typography variant="body1" sx={{ opacity: 0.9 }}>
                                            Contact our Data Protection Officer for privacy concerns
                                        </Typography>
                                    </Box>
                                </Box>
                                
                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ 
                                            p: 3, 
                                            borderRadius: 3,
                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                            backdropFilter: 'blur(10px)',
                                            border: '1px solid rgba(255, 255, 255, 0.2)'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                <Mail size={20} />
                                                <Typography variant="h6" fontWeight="600">
                                                    Email
                                                </Typography>
                                            </Box>
                                            <Typography variant="body1">
                                                dpo@pwanivote.ke
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ 
                                            p: 3, 
                                            borderRadius: 3,
                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                            backdropFilter: 'blur(10px)',
                                            border: '1px solid rgba(255, 255, 255, 0.2)'
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                <Phone size={20} />
                                                <Typography variant="h6" fontWeight="600">
                                                    Phone
                                                </Typography>
                                            </Box>
                                            <Typography variant="body1">
                                                +254 700 000 000
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                                
                                <Box sx={{ 
                                    mt: 4, 
                                    pt: 4, 
                                    borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: 2
                                }}>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                        Response time: Within 48 hours during business days
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        startIcon={<FileText size={18} />}
                                        sx={{ 
                                            borderRadius: 2,
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        Submit Data Request
                                    </Button>
                                </Box>
                            </Box>
                        </Paper>
                    </motion.div>

                    {/* Footer */}
                    <Box sx={{ 
                        mt: 6,
                        pt: 4,
                        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Globe size={16} color={theme.palette.text.secondary} />
                            <Typography variant="caption" color="text.secondary">
                                This policy complies with Kenya Data Protection Act, 2019
                            </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                            Policy Version: 2.1.0 • Effective Date: February 8, 2024
                        </Typography>
                    </Box>
                </Paper>
            </motion.div>
        </Container>
    );
};

export default Privacy;