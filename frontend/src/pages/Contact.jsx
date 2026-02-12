import React, { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Grid,
    Paper,
    TextField,
    Button,
    IconButton,
    Alert,
    Card,
    CardContent,
    InputAdornment,
    Divider,
    Chip,
    CircularProgress
} from '@mui/material';
import { 
    Mail, Phone, MapPin, Send, Facebook, Twitter, Linkedin, 
    MessageSquare, Headphones, Globe, Shield, Clock, CheckCircle,
    Sparkles, AlertCircle, Zap, Users, Award, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Contact = () => {
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [errors, setErrors] = useState({});

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
        if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
        if (!formData.message.trim()) newErrors.message = 'Message is required';
        return newErrors;
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setSubmitted(true);
            setLoading(false);
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 1500);
    };

    const contactMethods = [
        {
            icon: <Mail size={24} />,
            title: "Email Support",
            details: "help@pwanivote.ke",
            subtitle: "24/7 Technical Assistance",
            color: "#667eea",
            response: "Typically within 1 hour"
        },
        {
            icon: <Phone size={24} />,
            title: "Phone Support",
            details: "+254 (0) 700 123 456",
            subtitle: "Emergency Hotline",
            color: "#4CAF50",
            response: "Available 6AM - 10PM EAT"
        },
        {
            icon: <Headphones size={24} />,
            title: "Live Chat",
            details: "Start Chat",
            subtitle: "Instant Messaging",
            color: "#FF9800",
            response: "Real-time support"
        }
    ];

    const supportStats = [
        { label: "Avg. Response Time", value: "15min", icon: <Clock size={16} /> },
        { label: "Support Rating", value: "4.9/5", icon: <Award size={16} /> },
        { label: "Issues Resolved", value: "98.7%", icon: <CheckCircle size={16} /> }
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 6 }}>
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Box sx={{ textAlign: 'center', mb: 8 }}>
                    <Chip
                        label="24/7 Support Available"
                        icon={<Shield size={16} />}
                        color="primary"
                        sx={{ 
                            mb: 3, 
                            borderRadius: 3, 
                            px: 3,
                            bgcolor: '#667eea20',
                            color: '#667eea',
                            fontWeight: '600',
                            fontSize: '0.9rem'
                        }}
                    />
                    <Typography variant="h2" fontWeight="900" sx={{ color: '#1a237e', mb: 2 }}>
                        Contact Our <span style={{ color: '#667eea' }}>Support Team</span>
                    </Typography>
                    <Typography variant="h6" color="text.secondary" sx={{ maxWidth: '700px', mx: 'auto', lineHeight: 1.6 }}>
                        Need assistance with voting, technical issues, or have questions about our platform? 
                        Our dedicated support team is here to help you 24/7.
                    </Typography>
                </Box>
            </motion.div>

            {/* Support Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <Grid container spacing={3} sx={{ mb: 8 }}>
                    {supportStats.map((stat, index) => (
                        <Grid item xs={12} sm={4} key={index}>
                            <Card sx={{ 
                                borderRadius: 3, 
                                textAlign: 'center',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                border: '1px solid',
                                borderColor: '#e2e8f0'
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box sx={{ 
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 1,
                                        mb: 2,
                                        color: '#667eea'
                                    }}>
                                        {stat.icon}
                                        <Typography variant="body2" fontWeight="600">
                                            {stat.label}
                                        </Typography>
                                    </Box>
                                    <Typography variant="h3" fontWeight="900" sx={{ color: '#1a237e' }}>
                                        {stat.value}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </motion.div>

            {/* Main Content */}
            <Grid container spacing={6}>
                {/* Left Column - Contact Methods */}
                <Grid item xs={12} md={5}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Box sx={{ mb: 6 }}>
                            <Typography variant="h5" fontWeight="800" sx={{ mb: 4, color: '#1a237e', display: 'flex', alignItems: 'center', gap: 1 }}>
                                <MessageSquare size={24} />
                                Multiple Ways to Connect
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                {contactMethods.map((method, index) => (
                                    <motion.div
                                        key={index}
                                        whileHover={{ x: 5, transition: { duration: 0.2 } }}
                                    >
                                        <Card sx={{ 
                                            borderRadius: 4,
                                            border: '2px solid',
                                            borderColor: `${method.color}20`,
                                            background: `linear-gradient(135deg, ${method.color}05 0%, ${method.color}10 100%)`,
                                            overflow: 'hidden',
                                            position: 'relative'
                                        }}>
                                            <CardContent sx={{ p: 3 }}>
                                                <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                                                    <Box sx={{ 
                                                        p: 2, 
                                                        borderRadius: 3, 
                                                        background: `${method.color}20`,
                                                        color: method.color,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0
                                                    }}>
                                                        {method.icon}
                                                    </Box>
                                                    <Box sx={{ flex: 1 }}>
                                                        <Typography variant="h6" fontWeight="700" sx={{ color: method.color, mb: 0.5 }}>
                                                            {method.title}
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight="600" sx={{ color: '#1a237e', mb: 0.5 }}>
                                                            {method.details}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                            {method.subtitle}
                                                        </Typography>
                                                        <Chip
                                                            label={method.response}
                                                            size="small"
                                                            sx={{ 
                                                                bgcolor: `${method.color}20`,
                                                                color: method.color,
                                                                fontWeight: '500',
                                                                borderRadius: 3,
                                                                fontSize: '0.75rem'
                                                            }}
                                                        />
                                                    </Box>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </Box>
                        </Box>

                        {/* Office Location */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <Card sx={{ 
                                borderRadius: 4,
                                background: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
                                color: 'white',
                                overflow: 'hidden',
                                position: 'relative'
                            }}>
                                <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.1 }}>
                                    <MapPin size={120} />
                                </Box>
                                <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
                                        <Box sx={{ 
                                            p: 2, 
                                            borderRadius: 3, 
                                            background: 'rgba(255,255,255,0.2)',
                                            backdropFilter: 'blur(10px)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <Globe size={24} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h6" fontWeight="700">
                                                Headquarters
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                Pwani Towers, Mombasa, Kenya
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="body2" sx={{ opacity: 0.9, mb: 3 }}>
                                        Visit our main office for in-person assistance and consultations
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        endIcon={<ArrowRight size={18} />}
                                        sx={{ 
                                            borderColor: 'rgba(255,255,255,0.3)',
                                            color: 'white',
                                            '&:hover': {
                                                borderColor: 'rgba(255,255,255,0.5)',
                                                bgcolor: 'rgba(255,255,255,0.1)'
                                            }
                                        }}
                                    >
                                        Get Directions
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* Social Media */}
                        <Box sx={{ mt: 6 }}>
                            <Typography variant="h6" fontWeight="700" sx={{ mb: 3, color: '#1a237e' }}>
                                Connect With Us
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                {[
                                    { icon: <Facebook />, color: '#1877F2', label: 'Facebook' },
                                    { icon: <Twitter />, color: '#1DA1F2', label: 'Twitter' },
                                    { icon: <Linkedin />, color: '#0A66C2', label: 'LinkedIn' },
                                ].map((social, index) => (
                                    <motion.div
                                        key={index}
                                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                    >
                                        <IconButton
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                bgcolor: `${social.color}15`,
                                                color: social.color,
                                                borderRadius: 3,
                                                '&:hover': {
                                                    bgcolor: `${social.color}25`,
                                                    transform: 'scale(1.1)'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            {social.icon}
                                        </IconButton>
                                    </motion.div>
                                ))}
                            </Box>
                        </Box>
                    </motion.div>
                </Grid>

                {/* Right Column - Contact Form */}
                <Grid item xs={12} md={7}>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card sx={{ 
                            borderRadius: 4, 
                            boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
                            border: '1px solid',
                            borderColor: '#e2e8f0',
                            overflow: 'hidden'
                        }}>
                            <AnimatePresence mode="wait">
                                {submitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                    >
                                        <CardContent sx={{ p: 5, textAlign: 'center' }}>
                                            <Box sx={{ 
                                                width: 80, 
                                                height: 80, 
                                                borderRadius: '50%', 
                                                background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                mx: 'auto',
                                                mb: 4
                                            }}>
                                                <CheckCircle size={40} color="white" />
                                            </Box>
                                            <Typography variant="h4" fontWeight="900" sx={{ color: '#1a237e', mb: 2 }}>
                                                Message Received!
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: '500px', mx: 'auto', lineHeight: 1.6 }}>
                                                Thank you for reaching out. Our support team has received your message and will respond within the next hour.
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => setSubmitted(false)}
                                                    sx={{ 
                                                        borderRadius: 3,
                                                        px: 4,
                                                        borderColor: '#667eea',
                                                        color: '#667eea',
                                                        '&:hover': {
                                                            borderColor: '#764ba2',
                                                            bgcolor: '#667eea10'
                                                        }
                                                    }}
                                                >
                                                    Send Another Message
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    onClick={() => window.location.href = '/help'}
                                                    sx={{ 
                                                        borderRadius: 3,
                                                        px: 4,
                                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                                        '&:hover': {
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                                        },
                                                        transition: 'all 0.3s ease'
                                                    }}
                                                >
                                                    Visit Help Center
                                                </Button>
                                            </Box>
                                        </CardContent>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="form"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                    >
                                        <CardContent sx={{ p: 5 }}>
                                            <Typography variant="h4" fontWeight="900" sx={{ mb: 1, color: '#1a237e' }}>
                                                Send a Message
                                            </Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                                                Fill out the form below and we'll get back to you as soon as possible
                                            </Typography>

                                            <form onSubmit={handleSubmit}>
                                                <Grid container spacing={3}>
                                                    <Grid item xs={12} sm={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Your Name"
                                                            name="name"
                                                            value={formData.name}
                                                            onChange={handleChange}
                                                            required
                                                            error={!!errors.name}
                                                            helperText={errors.name}
                                                            InputProps={{
                                                                startAdornment: (
                                                                    <InputAdornment position="start">
                                                                        <Users size={20} color="#667eea" />
                                                                    </InputAdornment>
                                                                )
                                                            }}
                                                            sx={{ 
                                                                '& .MuiOutlinedInput-root': { 
                                                                    borderRadius: 3,
                                                                    bgcolor: '#f8fafc'
                                                                }
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={6}>
                                                        <TextField
                                                            fullWidth
                                                            label="Email Address"
                                                            name="email"
                                                            type="email"
                                                            value={formData.email}
                                                            onChange={handleChange}
                                                            required
                                                            error={!!errors.email}
                                                            helperText={errors.email}
                                                            InputProps={{
                                                                startAdornment: (
                                                                    <InputAdornment position="start">
                                                                        <Mail size={20} color="#667eea" />
                                                                    </InputAdornment>
                                                                )
                                                            }}
                                                            sx={{ 
                                                                '& .MuiOutlinedInput-root': { 
                                                                    borderRadius: 3,
                                                                    bgcolor: '#f8fafc'
                                                                }
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12}>
                                                        <TextField
                                                            fullWidth
                                                            label="Subject"
                                                            name="subject"
                                                            value={formData.subject}
                                                            onChange={handleChange}
                                                            required
                                                            error={!!errors.subject}
                                                            helperText={errors.subject}
                                                            InputProps={{
                                                                startAdornment: (
                                                                    <InputAdornment position="start">
                                                                        <MessageSquare size={20} color="#667eea" />
                                                                    </InputAdornment>
                                                                )
                                                            }}
                                                            sx={{ 
                                                                '& .MuiOutlinedInput-root': { 
                                                                    borderRadius: 3,
                                                                    bgcolor: '#f8fafc'
                                                                }
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12}>
                                                        <TextField
                                                            fullWidth
                                                            label="Your Message"
                                                            name="message"
                                                            multiline
                                                            rows={5}
                                                            value={formData.message}
                                                            onChange={handleChange}
                                                            required
                                                            error={!!errors.message}
                                                            helperText={errors.message}
                                                            sx={{ 
                                                                '& .MuiOutlinedInput-root': { 
                                                                    borderRadius: 3,
                                                                    bgcolor: '#f8fafc'
                                                                }
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12}>
                                                        <Button
                                                            fullWidth
                                                            type="submit"
                                                            variant="contained"
                                                            size="large"
                                                            disabled={loading}
                                                            endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Send size={20} />}
                                                            sx={{
                                                                borderRadius: 3,
                                                                py: 2.5,
                                                                fontWeight: 'bold',
                                                                fontSize: '1rem',
                                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                                                '&:hover': {
                                                                    transform: 'translateY(-2px)',
                                                                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)'
                                                                },
                                                                transition: 'all 0.3s ease'
                                                            }}
                                                        >
                                                            {loading ? 'Sending Message...' : 'Send Message'}
                                                        </Button>
                                                    </Grid>
                                                </Grid>
                                            </form>

                                            <Divider sx={{ my: 4 }} />

                                            <Alert 
                                                severity="info" 
                                                icon={<Sparkles size={24} />}
                                                sx={{ 
                                                    borderRadius: 3,
                                                    bgcolor: '#667eea10',
                                                    border: '1px solid',
                                                    borderColor: '#667eea30'
                                                }}
                                            >
                                                <Typography variant="body2" fontWeight="500">
                                                    <strong>Quick Tip:</strong> For urgent matters, use the phone support line for immediate assistance.
                                                </Typography>
                                            </Alert>
                                        </CardContent>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Card>
                    </motion.div>
                </Grid>
            </Grid>

            {/* FAQ CTA */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <Card sx={{ 
                    mt: 8, 
                    borderRadius: 4,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    border: '2px solid',
                    borderColor: '#e2e8f0'
                }}>
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h5" fontWeight="800" sx={{ mb: 2, color: '#1a237e' }}>
                            <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                                <Zap size={24} />
                                Quick Questions?
                            </Box>
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: '600px', mx: 'auto' }}>
                            Check our comprehensive FAQ section for instant answers to common questions.
                        </Typography>
                        <Button
                            variant="outlined"
                            endIcon={<ArrowRight size={18} />}
                            sx={{ 
                                borderRadius: 3,
                                px: 4,
                                borderColor: '#667eea',
                                color: '#667eea',
                                '&:hover': {
                                    borderColor: '#764ba2',
                                    bgcolor: '#667eea10'
                                }
                            }}
                        >
                            Browse Frequently Asked Questions
                        </Button>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
};

export default Contact;