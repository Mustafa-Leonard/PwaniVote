import React from 'react';
import { 
    Container, 
    Typography, 
    Box, 
    Paper, 
    Divider, 
    Button,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import { 
    Shield, 
    FileText, 
    CheckCircle, 
    AlertCircle, 
    Scale, 
    UserCheck,
    ShieldCheck,
    Mail,
    Download,
    ArrowLeft
} from 'lucide-react';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: '64px 56px',
    borderRadius: '28px',
    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.08), 0 3px 10px rgba(0, 0, 0, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.7)',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '6px',
        background: 'linear-gradient(90deg, #1e40af 0%, #1d4ed8 50%, #3b82f6 100%)',
    }
}));

const SectionCard = styled(Box)(({ theme }) => ({
    marginBottom: '40px',
    padding: '32px',
    borderRadius: '20px',
    border: '2px solid #e2e8f0',
    backgroundColor: '#ffffff',
    position: 'relative',
    transition: 'all 0.3s ease',
    '&:hover': {
        borderColor: '#3b82f6',
        boxShadow: '0 20px 50px rgba(59, 130, 246, 0.12)',
        transform: 'translateY(-4px)',
    },
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '6px',
        height: '100%',
        background: 'linear-gradient(to bottom, #1e40af 0%, #3b82f6 100%)',
        borderTopLeftRadius: '20px',
        borderBottomLeftRadius: '20px',
    }
}));

const InfoBanner = styled(Box)(({ theme }) => ({
    marginTop: '60px',
    padding: '32px',
    borderRadius: '24px',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
    color: 'white',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        width: '150px',
        height: '150px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
    }
}));

const StyledListItem = styled(ListItem)(({ theme }) => ({
    paddingLeft: '52px',
    paddingRight: '0',
    alignItems: 'flex-start',
    marginBottom: '12px',
    '& .MuiListItemIcon-root': {
        minWidth: '40px',
        marginTop: '2px',
    }
}));

const Terms = () => {
    const navigate = useNavigate();
    const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const handleDownloadPDF = () => {
        // Simulate PDF download
        const pdfContent = document.querySelector('.terms-content').innerText;
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'PwaniVote-Terms-of-Service.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Button
                    startIcon={<ArrowLeft size={20} />}
                    onClick={() => navigate(-1)}
                    sx={{ 
                        color: '#64748b',
                        '&:hover': { 
                            color: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)'
                        }
                    }}
                >
                    Back
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Download size={20} />}
                    onClick={handleDownloadPDF}
                    sx={{ 
                        borderRadius: '14px',
                        borderColor: '#cbd5e1',
                        color: '#475569',
                        '&:hover': {
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.04)'
                        }
                    }}
                >
                    Download PDF
                </Button>
            </Box>

            <StyledPaper elevation={0}>
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    mb: 4,
                    flexWrap: 'wrap',
                    gap: 3
                }}>
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Box sx={{
                                width: 56,
                                height: 56,
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <Scale size={28} color="white" />
                            </Box>
                            <Typography 
                                variant="h3" 
                                fontWeight="900" 
                                sx={{ 
                                    background: 'linear-gradient(90deg, #1e293b 30%, #334155 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Terms of Service
                            </Typography>
                        </Box>
                        <Typography variant="body1" sx={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FileText size={16} />
                            Last Updated: {currentDate}
                        </Typography>
                    </Box>
                    <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 1,
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        px: 3,
                        py: 1,
                        borderRadius: '20px',
                    }}>
                        <ShieldCheck size={18} color="#1e40af" />
                        <Typography variant="caption" fontWeight="600" color="#1e40af">
                            LEGALLY BINDING DOCUMENT
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ 
                    my: 6, 
                    borderColor: '#e2e8f0',
                    borderWidth: '2px',
                    '&::before, &::after': {
                        borderColor: '#e2e8f0',
                    }
                }} />

                <Box className="terms-content">
                    <SectionCard>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <CheckCircle size={24} color="#1e40af" />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h5" fontWeight="800" gutterBottom sx={{ color: '#1e293b' }}>
                                    1. Acceptance of Terms
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.8, mb: 2 }}>
                                    By accessing and using the PwaniVote platform, you agree to be bound by these Terms of Service and all applicable laws and regulations in the Republic of Kenya.
                                </Typography>
                                <List sx={{ mt: 2 }}>
                                    <StyledListItem>
                                        <ListItemIcon>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#3b82f6' }} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Agreement to electronic terms"
                                            primaryTypographyProps={{ 
                                                variant: 'body2', 
                                                color: '#475569',
                                                fontWeight: '500'
                                            }}
                                        />
                                    </StyledListItem>
                                    <StyledListItem>
                                        <ListItemIcon>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#3b82f6' }} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Compliance with Kenyan electoral laws"
                                            primaryTypographyProps={{ 
                                                variant: 'body2', 
                                                color: '#475569',
                                                fontWeight: '500'
                                            }}
                                        />
                                    </StyledListItem>
                                </List>
                            </Box>
                        </Box>
                    </SectionCard>

                    <SectionCard>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <UserCheck size={24} color="#10b981" />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h5" fontWeight="800" gutterBottom sx={{ color: '#1e293b' }}>
                                    2. Voter Eligibility
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.8, mb: 2 }}>
                                    To use this service, you must be a registered voter with the Independent Electoral and Boundaries Commission (IEBC) and have a valid National Identity Card or Passport.
                                </Typography>
                                <Box sx={{ 
                                    display: 'inline-flex', 
                                    alignItems: 'center', 
                                    gap: 1,
                                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                    px: 2,
                                    py: 1,
                                    borderRadius: '12px',
                                    mt: 1
                                }}>
                                    <Shield size={14} color="#10b981" />
                                    <Typography variant="caption" fontWeight="600" color="#047857">
                                        Age 18+ • Kenyan Citizen • Registered Voter
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </SectionCard>

                    <SectionCard>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <AlertCircle size={24} color="#ef4444" />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h5" fontWeight="800" gutterBottom sx={{ color: '#1e293b' }}>
                                    3. Conduct and Prohibitions
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.8, mb: 3 }}>
                                    Users are strictly prohibited from attempting to manipulate the system, cast multiple votes, or disrupt the voting process. Any such attempt will result in immediate suspension and criminal prosecution under Kenyan law.
                                </Typography>
                                <Box sx={{ 
                                    p: 3, 
                                    backgroundColor: '#fef2f2', 
                                    borderRadius: '16px',
                                    border: '1px solid #fee2e2'
                                }}>
                                    <Typography variant="body2" sx={{ color: '#b91c1c', fontWeight: '600', mb: 1 }}>
                                        Prohibited Activities:
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                        {['Multiple Voting', 'System Manipulation', 'Identity Fraud', 'Unauthorized Access', 'Data Tampering'].map((item, index) => (
                                            <Box 
                                                key={index}
                                                sx={{ 
                                                    backgroundColor: 'white',
                                                    px: 2,
                                                    py: 1,
                                                    borderRadius: '8px',
                                                    border: '1px solid #fecaca',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1
                                                }}
                                            >
                                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ef4444' }} />
                                                <Typography variant="caption" fontWeight="600" color="#7f1d1d">
                                                    {item}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </SectionCard>

                    <SectionCard>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                            <Box sx={{
                                width: 48,
                                height: 48,
                                borderRadius: '12px',
                                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                <Shield size={24} color="#8b5cf6" />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h5" fontWeight="800" gutterBottom sx={{ color: '#1e293b' }}>
                                    4. Limitation of Liability
                                </Typography>
                                <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.8, mb: 2 }}>
                                    PwaniVote shall not be liable for any indirect, incidental, or consequential damages arising out of your use of the platform. We implement industry-standard security measures but cannot guarantee absolute security.
                                </Typography>
                                <Box sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 2,
                                    mt: 3,
                                    p: 2,
                                    backgroundColor: '#f5f3ff',
                                    borderRadius: '12px',
                                    border: '1px solid #ddd6fe'
                                }}>
                                    <ShieldCheck size={20} color="#7c3aed" />
                                    <Typography variant="caption" sx={{ color: '#5b21b6', fontWeight: '500' }}>
                                        Industry-standard encryption • Regular security audits • 24/7 monitoring
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </SectionCard>
                </Box>

                <InfoBanner>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, position: 'relative', zIndex: 2 }}>
                        <Box sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '16px',
                            background: 'rgba(255, 255, 255, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)',
                            flexShrink: 0
                        }}>
                            <Mail size={28} color="white" />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight="700" gutterBottom>
                                Questions About These Terms?
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9, mb: 3, lineHeight: 1.7 }}>
                                If you have any questions or concerns about our Terms of Service, our legal team is here to help.
                            </Typography>
                            <Box sx={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: 2,
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                px: 3,
                                py: 2,
                                borderRadius: '16px',
                                backdropFilter: 'blur(10px)'
                            }}>
                                <Typography variant="body2" fontWeight="600">
                                    📧 legal@pwanivote.ke
                                </Typography>
                                <Divider orientation="vertical" sx={{ height: 20, borderColor: 'rgba(255,255,255,0.3)' }} />
                                <Typography variant="body2" fontWeight="600">
                                    📞 +254 20 123 4567
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </InfoBanner>

                <Typography 
                    variant="caption" 
                    sx={{ 
                        display: 'block',
                        mt: 6,
                        textAlign: 'center',
                        color: '#94a3b8',
                        lineHeight: 1.6
                    }}
                >
                    <Shield size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    This document is legally binding under Kenyan law • Version 2.4 • © {new Date().getFullYear()} PwaniVote
                </Typography>
            </StyledPaper>
        </Container>
    );
};

export default Terms;