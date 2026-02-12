import React, { useEffect, useState, useRef } from 'react';
import {
    Container,
    Typography,
    Box,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Grid,
    Paper,
    Button,
    alpha,
    useTheme,
    Chip,
    IconButton
} from '@mui/material';
import { 
    ChevronDown, 
    MessageCircle, 
    FileText, 
    Smartphone, 
    LifeBuoy, 
    Shield, 
    Headphones, 
    Lock,
    BookOpen,
    Globe,
    Zap,
    HelpCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Snackbar,
    Alert
} from '@mui/material';

const Help = () => {
    const theme = useTheme();
    
    const [helpData, setHelpData] = useState(null);
    const [loadingHelp, setLoadingHelp] = useState(false);
    const [helpError, setHelpError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const faqRef = useRef(null);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const helpCategories = [
        { 
            key: 'voting_guide',
            icon: Smartphone, 
            title: "Voting Guide", 
            desc: "Step-by-step instructions on casting your vote securely",
            color: theme.palette.primary.main,
            bgColor: alpha(theme.palette.primary.main, 0.1)
        },
        { 
            key: 'security_info',
            icon: Shield, 
            title: "Security Info", 
            desc: "Learn about our military-grade encryption and protocols",
            color: theme.palette.success.main,
            bgColor: alpha(theme.palette.success.main, 0.1)
        },
        { 
            key: 'legal_docs',
            icon: FileText, 
            title: "Legal Documents", 
            desc: "Terms of service, privacy policies, and compliance",
            color: theme.palette.info.main,
            bgColor: alpha(theme.palette.info.main, 0.1)
        },
        { 
            key: 'user_manual',
            icon: BookOpen, 
            title: "User Manual", 
            desc: "Complete guide to all platform features",
            color: theme.palette.warning.main,
            bgColor: alpha(theme.palette.warning.main, 0.1)
        },
        { 
            key: 'accessibility',
            icon: Globe, 
            title: "Accessibility", 
            desc: "Features for voters with special needs",
            color: theme.palette.secondary.main,
            bgColor: alpha(theme.palette.secondary.main, 0.1)
        },
        { 
            key: 'quick_start',
            icon: Zap, 
            title: "Quick Start", 
            desc: "Get started in under 5 minutes",
            color: theme.palette.error.main,
            bgColor: alpha(theme.palette.error.main, 0.1)
        }
    ];

    // Support dialog state
    const [supportOpen, setSupportOpen] = useState(false);
    const [supportForm, setSupportForm] = useState({ name: '', email: '', subject: '', message: '' });
    const [supportLoading, setSupportLoading] = useState(false);
    const [supportSuccess, setSupportSuccess] = useState(false);
    const [supportError, setSupportError] = useState(null);

    useEffect(() => {
        let mounted = true;
        setLoadingHelp(true);
        api.get('accounts/help/')
            .then(res => {
                if (!mounted) return;
                setHelpData(res.data);
            })
            .catch(err => {
                if (!mounted) return;
                setHelpError(err.message || 'Failed to load help');
            })
            .finally(() => mounted && setLoadingHelp(false));
        return () => { mounted = false };
    }, []);

    const faqs = helpData?.faqs || [
        { q: 'How do I cast my ballot?', a: 'Navigate to the Elections dashboard, select an active election, review candidate profiles, make your selection, and confirm your vote.' },
        { q: 'Is my vote anonymous and secure?', a: 'Yes — votes are anonymized and our systems protect voter privacy.' },
    ];

    const votingGuide = helpData?.voting_guide || helpCategories[0].desc;
    const securityInfo = helpData?.security_info || helpCategories[1].desc;
    const legalDocs = helpData?.legal_docs || helpCategories[2].desc;
    const userManual = helpData?.user_manual || helpCategories[3].desc;
    const accessibility = helpData?.accessibility || helpCategories[4].desc;
    const quickStart = helpData?.quick_start || helpCategories[5].desc;

    const filteredFaqs = faqs.filter(f => {
        if (!searchQuery) return true;
        return (f.q + ' ' + f.a).toLowerCase().includes(searchQuery.toLowerCase());
    });

    const handleSearch = () => {
        // If there are results, scroll to FAQ section; otherwise open support dialog to ask
        if (filteredFaqs.length > 0) {
            if (faqRef.current) faqRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            setSupportForm({ ...supportForm, subject: `Question: ${searchQuery}`, message: searchQuery });
            setSupportOpen(true);
        }
    };

    const openSupport = () => setSupportOpen(true);
    const closeSupport = () => setSupportOpen(false);

    const submitSupport = () => {
        // basic client-side validation
        if (!supportForm.name || !supportForm.email || !supportForm.message) {
            setSupportError('Please provide your name, email and a message.');
            return;
        }
        setSupportLoading(true);
        api.post('accounts/contact-support/', supportForm)
            .then(() => {
                setSupportSuccess(true);
                setSupportForm({ name: '', email: '', subject: '', message: '' });
                closeSupport();
            })
            .catch(e => setSupportError(e.response?.data || e.response?.data?.detail || e.message || 'Failed to send'))
            .finally(() => setSupportLoading(false));
    };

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
            opacity: 1,
            transition: {
                duration: 0.5
            }
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 10 } }}>
            {/* Hero Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <Box sx={{ textAlign: 'center', mb: { xs: 6, md: 10 } }}>
                    <Chip
                        label="SUPPORT CENTER"
                        color="primary"
                        variant="filled"
                        size="small"
                        sx={{ 
                            mb: 3,
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            letterSpacing: '1px'
                        }}
                    />
                    <Typography 
                        variant="h1" 
                        fontWeight="900"
                        sx={{ 
                            fontSize: { xs: '2.5rem', md: '3.5rem' },
                            mb: 2,
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            lineHeight: 1.2
                        }}
                    >
                        How can we help you?
                    </Typography>
                    <Typography 
                        variant="h6" 
                        color="text.secondary"
                        sx={{ 
                            maxWidth: 600,
                            mx: 'auto',
                            mb: 3,
                            fontSize: { xs: '1rem', md: '1.25rem' }
                        }}
                    >
                        Find answers, guides, and support for all your PwaniVote needs
                    </Typography>
                    
                    {/* Search Bar */}
                    <Paper
                        component={motion.div}
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        sx={{
                            maxWidth: 600,
                            mx: 'auto',
                            p: 1,
                            borderRadius: 3,
                            boxShadow: theme.shadows[3],
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}
                    >
                        <HelpCircle 
                            size={20} 
                            color={theme.palette.text.secondary}
                            style={{ marginLeft: 16 }}
                        />
                        <input
                            placeholder="Search for answers..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                            style={{
                                flex: 1,
                                border: 'none',
                                outline: 'none',
                                fontSize: '1rem',
                                padding: '12px',
                                background: 'transparent',
                                fontFamily: theme.typography.fontFamily
                            }}
                        />
                        <Button
                            variant="contained"
                            sx={{
                                borderRadius: 2,
                                px: 4,
                                py: 1.2,
                                fontWeight: 'bold',
                                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
                            }}
                            onClick={handleSearch}
                        >
                            Search
                        </Button>
                        <Button
                            variant="outlined"
                            sx={{
                                borderRadius: 2,
                                px: 3,
                                py: 1.2,
                                fontWeight: '600',
                                ml: 1
                            }}
                            onClick={() => {
                                setSupportForm({ ...supportForm, subject: 'Quiz Request', message: searchQuery });
                                setSupportOpen(true);
                            }}
                        >
                            Ask Quiz
                        </Button>
                    </Paper>
                </Box>
            </motion.div>

            {/* Help Categories Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                sx={{ mb: { xs: 8, md: 12 } }}
            >
                <Typography 
                    variant="h3" 
                    fontWeight="800" 
                    sx={{ 
                        textAlign: 'center', 
                        mb: 6,
                        fontSize: { xs: '1.75rem', md: '2.5rem' }
                    }}
                >
                    Browse by Category
                </Typography>
                <Grid container spacing={3}>
                    {helpCategories.map((item, i) => (
                        <Grid item xs={12} sm={6} md={4} key={i}>
                            <motion.div variants={itemVariants}>
                                <Paper 
                                    onClick={() => { setSelectedCategory(item); setCategoryOpen(true); }}
                                    role="button"
                                    tabIndex={0}
                                    onKeyPress={(e) => { if (e.key === 'Enter' || e.key === ' ') { setSelectedCategory(item); setCategoryOpen(true); } }}
                                    sx={{ 
                                        p: 4, 
                                        borderRadius: 4, 
                                        height: '100%',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                        boxShadow: theme.shadows[1],
                                        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                                        '&:hover': { 
                                            transform: 'translateY(-8px)',
                                            boxShadow: theme.shadows[8],
                                            borderColor: alpha(item.color, 0.2),
                                            '& .category-icon': {
                                                transform: 'scale(1.1)',
                                                backgroundColor: alpha(item.color, 0.2)
                                            }
                                        }
                                    }}
                                >
                                    <Box 
                                        className="category-icon"
                                        sx={{ 
                                            mx: 'auto', 
                                            mb: 3, 
                                            p: 2, 
                                            width: 'fit-content', 
                                            borderRadius: 3,
                                            backgroundColor: item.bgColor,
                                            color: item.color,
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        <item.icon size={32} />
                                    </Box>
                                    <Typography 
                                        variant="h6" 
                                        fontWeight="700" 
                                        gutterBottom
                                        sx={{ textAlign: 'center' }}
                                    >
                                        {item.title}
                                    </Typography>
                                    <Typography 
                                        variant="body2" 
                                        color="text.secondary"
                                        sx={{ textAlign: 'center', lineHeight: 1.6 }}
                                    >
                                        {item.desc}
                                    </Typography>
                                </Paper>
                            </motion.div>
                        </Grid>
                    ))}
                </Grid>
            </motion.div>

            {/* FAQ Section */}
            <Box sx={{ mb: { xs: 8, md: 12 } }}>
                <Box sx={{ 
                    textAlign: 'center', 
                    mb: 6,
                    maxWidth: 800,
                    mx: 'auto'
                }}>
                    <Chip
                        label="FREQUENTLY ASKED"
                        color="primary"
                        variant="outlined"
                        size="small"
                        sx={{ 
                            mb: 2,
                            fontWeight: 'bold',
                            fontSize: '0.75rem'
                        }}
                    />
                    <Typography 
                        variant="h2" 
                        fontWeight="800" 
                        gutterBottom
                        sx={{ 
                            fontSize: { xs: '2rem', md: '3rem' }
                        }}
                    >
                        Frequently Asked Questions
                    </Typography>
                    <Typography 
                        variant="body1" 
                        color="text.secondary"
                        sx={{ mb: 4 }}
                    >
                        Quick answers to common questions about voting, security, and platform usage
                    </Typography>
                </Box>

                <Box sx={{ maxWidth: 900, mx: 'auto' }}>
                    {filteredFaqs.map((faq, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Accordion 
                                sx={{ 
                                    mb: 2, 
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                    boxShadow: theme.shadows[1],
                                    transition: 'all 0.3s ease',
                                    '&:before': { display: 'none' },
                                    '&:hover': {
                                        borderColor: alpha(theme.palette.primary.main, 0.3),
                                        boxShadow: theme.shadows[2]
                                    },
                                    '&.Mui-expanded': {
                                        margin: '16px 0',
                                        borderColor: theme.palette.primary.main,
                                        boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.1)}`
                                    }
                                }}
                            >
                                <AccordionSummary 
                                    expandIcon={
                                        <ChevronDown style={{ 
                                            transition: 'transform 0.3s ease' 
                                        }} />
                                    }
                                    sx={{
                                        minHeight: 72,
                                        '&.Mui-expanded': {
                                            minHeight: 72,
                                            backgroundColor: alpha(theme.palette.primary.main, 0.02)
                                        }
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                            color: theme.palette.primary.main
                                        }}>
                                            <Typography fontWeight="700">{i + 1}</Typography>
                                        </Box>
                                        <Typography 
                                            variant="h6" 
                                            fontWeight="600"
                                            sx={{ fontSize: '1rem' }}
                                        >
                                            {faq.q}
                                        </Typography>
                                    </Box>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Box sx={{ 
                                        pl: 7,
                                        pr: 2,
                                        py: 1
                                    }}>
                                        <Typography 
                                            color="text.secondary"
                                            sx={{ 
                                                lineHeight: 1.7,
                                                fontSize: '0.95rem'
                                            }}
                                        >
                                            {faq.a}
                                        </Typography>
                                        {i === 1 && (
                                            <Box sx={{ 
                                                mt: 2,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}>
                                                <Lock size={14} />
                                                <Typography variant="caption" color="success.main">
                                                    End-to-end encrypted • Blockchain verified • Zero-knowledge proof
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        </motion.div>
                            ))}
                </Box>
            </Box>

            {/* Contact Support */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
            >
                <Paper 
                    sx={{ 
                        p: { xs: 4, md: 8 }, 
                        borderRadius: 6, 
                        textAlign: 'center',
                        background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.secondary.main} 100%)`,
                        color: 'white',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: `0 20px 60px ${alpha(theme.palette.primary.main, 0.3)}`,
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
                            pointerEvents: 'none'
                        }
                    }}
                >
                    <Box sx={{
                        position: 'absolute',
                        top: -50,
                        right: -50,
                        width: 200,
                        height: 200,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                        pointerEvents: 'none'
                    }} />
                    
                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Box sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 100,
                            height: 100,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            mb: 4,
                            backdropFilter: 'blur(10px)'
                        }}>
                            <Headphones size={48} />
                        </Box>
                        
                        <Chip
                            label="24/7 SUPPORT"
                            sx={{ 
                                mb: 3,
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                color: 'white',
                                fontWeight: 'bold',
                                backdropFilter: 'blur(10px)'
                            }}
                        />
                        
                        <Typography 
                            variant="h2" 
                            fontWeight="800" 
                            gutterBottom
                            sx={{ 
                                fontSize: { xs: '2rem', md: '3rem' },
                                mb: 2
                            }}
                        >
                            Still need help?
                        </Typography>
                        
                        <Typography 
                            variant="body1" 
                            sx={{ 
                                mb: 5, 
                                opacity: 0.9,
                                maxWidth: 600,
                                mx: 'auto',
                                fontSize: { xs: '1rem', md: '1.125rem' }
                            }}
                        >
                            Our dedicated support team is available around the clock to assist with any issues or questions you may have.
                        </Typography>
                        
                        <Box sx={{ 
                            display: 'flex', 
                            gap: 3, 
                            justifyContent: 'center',
                            flexWrap: 'wrap'
                        }}>
                            <Button
                                variant="contained"
                                size="large"
                                startIcon={<MessageCircle size={20} />}
                                sx={{ 
                                    bgcolor: 'white', 
                                    color: theme.palette.primary.dark,
                                    fontWeight: 'bold',
                                    borderRadius: 3,
                                    px: 6,
                                    py: 1.5,
                                    fontSize: '1rem',
                                    '&:hover': { 
                                        bgcolor: '#f8f9fa',
                                        transform: 'translateY(-2px)',
                                        boxShadow: theme.shadows[4]
                                    }
                                }}
                                onClick={openSupport}
                            >
                                Live Chat Support
                            </Button>
                            
                            <Button
                                variant="outlined"
                                size="large"
                                startIcon={<LifeBuoy size={20} />}
                                sx={{ 
                                    borderColor: 'rgba(255,255,255,0.3)',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    borderRadius: 3,
                                    px: 6,
                                    py: 1.5,
                                    fontSize: '1rem',
                                    '&:hover': { 
                                        borderColor: 'white',
                                        backgroundColor: 'rgba(255,255,255,0.1)'
                                    }
                                }}
                                onClick={openSupport}
                            >
                                Email Support
                            </Button>
                        </Box>
                        
                        <Box sx={{ 
                            mt: 6,
                            pt: 4,
                            borderTop: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            justifyContent: 'center',
                            gap: 4,
                            flexWrap: 'wrap'
                        }}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" fontWeight="700">15min</Typography>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Average Response Time</Typography>
                            </Box>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" fontWeight="700">99%</Typography>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Satisfaction Rate</Typography>
                            </Box>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" fontWeight="700">24/7</Typography>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Support Availability</Typography>
                            </Box>
                        </Box>
                    </Box>
                </Paper>
            </motion.div>
            {supportOpen && (
                <SupportDialog
                    open={supportOpen}
                    onClose={closeSupport}
                    form={supportForm}
                    setForm={setSupportForm}
                    onSubmit={submitSupport}
                    loading={supportLoading}
                />
            )}

            <CategoryDialog
                open={categoryOpen}
                onClose={() => setCategoryOpen(false)}
                item={selectedCategory}
                content={selectedCategory ? (helpData?.[selectedCategory.key] || selectedCategory?.desc) : ''}
            />

            <Snackbar open={supportSuccess} autoHideDuration={4000} onClose={() => setSupportSuccess(false)}>
                <Alert onClose={() => setSupportSuccess(false)} severity="success">Support request sent.</Alert>
            </Snackbar>
            <Snackbar open={!!supportError} autoHideDuration={6000} onClose={() => setSupportError(null)}>
                <Alert onClose={() => setSupportError(null)} severity="error">{supportError}</Alert>
            </Snackbar>
            <Snackbar open={!!helpError} autoHideDuration={6000} onClose={() => setHelpError(null)}>
                <Alert onClose={() => setHelpError(null)} severity="warning">{helpError}</Alert>
            </Snackbar>
        </Container>
    );
};

// Support Dialog + Notifications
const SupportDialog = ({ open, onClose, form, setForm, onSubmit, loading }) => (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>Contact Support</DialogTitle>
        <DialogContent>
            <TextField
                label="Name"
                fullWidth
                margin="dense"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
                label="Email"
                fullWidth
                margin="dense"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <TextField
                label="Subject"
                fullWidth
                margin="dense"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <TextField
                label="Message"
                fullWidth
                margin="dense"
                multiline
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose} disabled={loading}>Cancel</Button>
            <Button onClick={onSubmit} variant="contained" disabled={loading}>
                {loading ? <CircularProgress size={18} /> : 'Send'}
            </Button>
        </DialogActions>
    </Dialog>
);

export { SupportDialog };

export default Help;

// Category dialog to show API content for selected help category
const CategoryDialog = ({ open, onClose, item, content }) => (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>{item?.title}</DialogTitle>
        <DialogContent dividers>
            <Typography variant="body1" paragraph>
                {content || item?.desc}
            </Typography>
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
);
