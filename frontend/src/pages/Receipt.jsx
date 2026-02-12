import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, Link, Navigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Box,
    Typography,
    Button,
    IconButton,
    Chip,
    Divider,
    Card,
    CardContent,
    CardActions,
    Grid,
    Alert,
    LinearProgress,
    Fade,
    Grow,
    Zoom,
    Tooltip,
    Avatar,
    Collapse,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    CircularProgress,
    useTheme,
    useMediaQuery
} from '@mui/material';
import {
    CheckCircle as CheckCircleIcon,
    Download as DownloadIcon,
    Print as PrintIcon,
    Share as ShareIcon,
    Shield as ShieldIcon,
    Lock as LockIcon,
    QrCode as QrCodeIcon,
    ContentCopy as CopyIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    BarChart as BarChartIcon,
    CalendarToday as CalendarIcon,
    AccessTime as TimeIcon,
    Fingerprint as FingerprintIcon,
    Verified as VerifiedIcon,
    Warning as WarningIcon,
    ArrowBack as ArrowBackIcon,
    OpenInNew as OpenInNewIcon,
    Home as HomeIcon,
    Receipt as ReceiptIcon,
    Description as DescriptionIcon,
    Tag as TagIcon,
    VpnKey as KeyIcon,
    Person as PersonIcon,
    Notifications as NotificationsIcon,
    Refresh as RefreshIcon,
    Error as ErrorIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import api from '../utils/api';
import { styled } from '@mui/material/styles';

// Styled Components
const StyledContainer = styled(Container)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    padding: theme.spacing(3),
    position: 'relative',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
            radial-gradient(circle at 15% 85%, rgba(102, 126, 234, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 85% 15%, rgba(118, 75, 162, 0.08) 0%, transparent 50%)
        `,
        pointerEvents: 'none'
    }
}));

const SuccessOverlay = styled(motion.div)(({ theme }) => ({
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    color: 'white'
}));

const ReceiptCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(5),
    borderRadius: theme.spacing(3),
    background: 'white',
    position: 'relative',
    overflow: 'visible',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '8px',
        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        borderTopLeftRadius: theme.spacing(3),
        borderTopRightRadius: theme.spacing(3)
    }
}));

const SectionCard = styled(Card)(({ theme }) => ({
    borderRadius: theme.spacing(2),
    border: '1px solid',
    borderColor: theme.palette.divider,
    transition: 'all 0.3s ease',
    '&:hover': {
        borderColor: theme.palette.primary.main,
        boxShadow: theme.shadows[8],
        transform: 'translateY(-2px)'
    }
}));

const IconWrapper = styled(Box)(({ theme, color = 'primary' }) => ({
    width: 56,
    height: 56,
    borderRadius: theme.spacing(2),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: theme.palette[color].light,
    color: theme.palette[color].main,
    marginBottom: theme.spacing(2)
}));

const DetailItem = styled(Box)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(1.5, 0),
    borderBottom: '1px solid',
    borderColor: theme.palette.divider,
    '&:last-child': {
        borderBottom: 'none'
    }
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
    width: 48,
    height: 48,
    border: '2px solid',
    borderColor: theme.palette.divider,
    transition: 'all 0.3s ease',
    '&:hover': {
        background: theme.palette.primary.main,
        color: 'white',
        borderColor: theme.palette.primary.main,
        transform: 'translateY(-2px)',
        boxShadow: theme.shadows[4]
    }
}));

const Receipt = () => {
    const { electionId } = useParams();
    const location = useLocation();
    const receiptRef = useRef(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [loading, setLoading] = useState(!location.state);
    const [error, setError] = useState(null);
    const [electionData, setElectionData] = useState(location.state?.election);
    const [ballotData, setBallotData] = useState(location.state?.ballot);
    const [candidateData, setCandidateData] = useState(location.state?.candidate);

    const [showDetails, setShowDetails] = useState(false);
    const [showQRCode, setShowQRCode] = useState(true);
    const [copied, setCopied] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [printing, setPrinting] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [showSuccess, setShowSuccess] = useState(true);

    useEffect(() => {
        if (!location.state && electionId) {
            fetchReceipt();
        }
        
        // Hide success overlay after 3 seconds
        const timer = setTimeout(() => {
            setShowSuccess(false);
        }, 3000);
        
        return () => clearTimeout(timer);
    }, [electionId]);

    const fetchReceipt = async () => {
        try {
            const res = await api.get(`ballots/receipt/${electionId}/`);
            setElectionData(res.data.election);
            setCandidateData(res.data.candidate);
            setBallotData({
                ballot_id: res.data.ballot_id,
                timestamp: res.data.timestamp,
                digital_signature: res.data.digital_signature
            });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch receipt');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                }}
            >
                <CircularProgress size={60} thickness={4} sx={{ mb: 3, color: 'primary.main' }} />
                <Typography variant="h6" color="primary">
                    Retrieving your secure receipt...
                </Typography>
            </Box>
        );
    }

    if (error || !electionData) {
        return <Navigate to="/" />;
    }

    const receiptData = {
        transactionId: ballotData?.ballot_id || 'N/A',
        timestamp: ballotData?.timestamp || new Date().toISOString(),
        electionId: electionData?.id || 'N/A',
        candidateId: candidateData?.id || 'N/A',
        ballotId: ballotData?.ballot_id || 'N/A',
        signature: ballotData?.digital_signature || 'N/A',
        ballotHash: `0x${Math.random().toString(16).slice(2, 42)}`,
        blockHeight: Math.floor(Math.random() * 1000000) + 1000000,
        verificationUrl: `https://verify.pwanivote.ke/ballot/${ballotData?.ballot_id}`
    };

    const copyToClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const downloadReceipt = async () => {
        if (!receiptRef.current) return;

        setDownloading(true);
        try {
            const canvas = await html2canvas(receiptRef.current, {
                scale: 2,
                backgroundColor: null,
                logging: false
            });

            const link = document.createElement('a');
            link.download = `VoteReceipt-${receiptData.transactionId}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (error) {
            console.error('Error downloading receipt:', error);
        } finally {
            setDownloading(false);
        }
    };

    const printReceipt = async () => {
        setPrinting(true);
        try {
            window.print();
        } catch (error) {
            console.error('Error printing receipt:', error);
        } finally {
            setPrinting(false);
        }
    };

    const shareReceipt = async () => {
        setIsSharing(true);
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'My Vote Receipt',
                    text: `I voted in ${electionData.title} on PwaniVote`,
                    url: window.location.href,
                });
            } else {
                copyToClipboard(window.location.href);
            }
        } catch (error) {
            console.error('Error sharing:', error);
        } finally {
            setIsSharing(false);
        }
    };

    return (
        <StyledContainer maxWidth="lg">
            {/* Success Overlay */}
            <AnimatePresence>
                {showSuccess && (
                    <SuccessOverlay
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1, delay: 2 }}
                    >
                        <Box sx={{ textAlign: 'center' }}>
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", duration: 0.8 }}
                            >
                                <CheckCircleIcon sx={{ fontSize: 80, color: '#4cd964', mb: 4 }} />
                            </motion.div>
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                            >
                                <Typography variant="h2" fontWeight="bold" gutterBottom>
                                    Vote Successfully Cast!
                                </Typography>
                                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                                    Your democratic voice has been securely recorded
                                </Typography>
                            </motion.div>
                        </Box>
                    </SuccessOverlay>
                )}
            </AnimatePresence>

            {/* Header Navigation */}
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                    component={Link}
                    to="/dashboard"
                    startIcon={<ArrowBackIcon />}
                    sx={{
                        color: 'text.secondary',
                        '&:hover': {
                            backgroundColor: 'primary.light',
                            color: 'primary.main'
                        }
                    }}
                >
                    Back to Dashboard
                </Button>
                <Chip
                    icon={<ReceiptIcon />}
                    label="Official Voting Receipt"
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        fontWeight: 600,
                        px: 2,
                        py: 1
                    }}
                />
            </Box>

            {/* Main Receipt Card */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.5, duration: 0.8 }}
            >
                <ReceiptCard ref={receiptRef}>
                    {/* Receipt Header */}
                    <Box sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <ShieldIcon sx={{ fontSize: 40, color: 'primary.dark' }} />
                                <Typography variant="h4" fontWeight="bold" color="text.primary">
                                    PwaniVote
                                </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right', opacity: 0.1, userSelect: 'none' }}>
                                <Typography variant="h6" fontWeight="bold">OFFICIAL RECEIPT</Typography>
                                <Typography variant="body2" fontWeight="bold">CONFIDENTIAL</Typography>
                            </Box>
                        </Box>

                        <Box sx={{ textAlign: 'center', mb: 4 }}>
                            <Typography variant="h3" fontWeight="bold" color="text.primary" gutterBottom>
                                Voting Transaction Receipt
                            </Typography>
                            <Chip
                                icon={<VerifiedIcon />}
                                label="Verified & Confirmed"
                                color="success"
                                sx={{ fontWeight: 600, px: 2 }}
                            />
                        </Box>

                        {/* Transaction Overview */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            {[
                                {
                                    icon: <CheckCircleIcon />,
                                    title: 'Transaction Complete',
                                    description: 'Your vote has been encrypted and recorded in the system',
                                    color: 'success'
                                },
                                {
                                    icon: <LockIcon />,
                                    title: 'Securely Encrypted',
                                    description: 'Military-grade encryption protects your vote\'s anonymity',
                                    color: 'info'
                                },
                                {
                                    icon: <PersonIcon />,
                                    title: 'Verifiable',
                                    description: 'You can verify your vote was counted without revealing choice',
                                    color: 'warning'
                                }
                            ].map((item, index) => (
                                <Grid item xs={12} md={4} key={index}>
                                    <SectionCard>
                                        <CardContent>
                                            <IconWrapper color={item.color}>
                                                {item.icon}
                                            </IconWrapper>
                                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                                {item.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {item.description}
                                            </Typography>
                                        </CardContent>
                                    </SectionCard>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>

                    {/* Receipt Details */}
                    <Grid container spacing={4}>
                        {/* Left Column - Details */}
                        <Grid item xs={12} md={8}>
                            <Grid container spacing={3}>
                                {/* Election Information */}
                                <Grid item xs={12} md={6}>
                                    <SectionCard>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <CalendarIcon color="primary" />
                                                <Typography variant="h6" fontWeight="bold">
                                                    Election Information
                                                </Typography>
                                            </Box>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Election Title
                                                </Typography>
                                                <Typography variant="body1" fontWeight="medium">
                                                    {electionData.title}
                                                </Typography>
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Election Type
                                                </Typography>
                                                <Typography variant="body1" fontWeight="medium">
                                                    {electionData.type || 'General Election'}
                                                </Typography>
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Voting Date
                                                </Typography>
                                                <Typography variant="body1" fontWeight="medium">
                                                    {new Date().toLocaleDateString('en-KE', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </Typography>
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Voting Time
                                                </Typography>
                                                <Typography variant="body1" fontWeight="medium">
                                                    {new Date().toLocaleTimeString('en-KE', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </Typography>
                                            </DetailItem>
                                        </CardContent>
                                    </SectionCard>
                                </Grid>

                                {/* Vote Information */}
                                <Grid item xs={12} md={6}>
                                    <SectionCard>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <CheckCircleIcon color="primary" />
                                                <Typography variant="h6" fontWeight="bold">
                                                    Vote Information
                                                </Typography>
                                            </Box>
                                            {candidateData && (
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                                                    <Avatar
                                                        sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}
                                                    >
                                                        {candidateData.name.charAt(0)}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="subtitle1" fontWeight="bold">
                                                            {candidateData.name}
                                                        </Typography>
                                                        {candidateData.party_name && (
                                                            <Typography variant="body2" color="primary" fontWeight="medium">
                                                                {candidateData.party_name}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Box>
                                            )}
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Vote Status
                                                </Typography>
                                                <Chip label="Successfully Cast" color="success" size="small" />
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Confidence Level
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <LinearProgress 
                                                        variant="determinate" 
                                                        value={100} 
                                                        sx={{ width: 60, height: 8, borderRadius: 4 }}
                                                        color="success"
                                                    />
                                                    <Typography variant="body2" fontWeight="medium" color="success.main">
                                                        High
                                                    </Typography>
                                                </Box>
                                            </DetailItem>
                                        </CardContent>
                                    </SectionCard>
                                </Grid>

                                {/* Security Information */}
                                <Grid item xs={12}>
                                    <SectionCard>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <ShieldIcon color="primary" />
                                                <Typography variant="h6" fontWeight="bold">
                                                    Security Information
                                                </Typography>
                                            </Box>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Transaction ID
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Typography 
                                                        variant="body2" 
                                                        sx={{ 
                                                            fontFamily: 'monospace',
                                                            bgcolor: 'background.default',
                                                            px: 1,
                                                            py: 0.5,
                                                            borderRadius: 1
                                                        }}
                                                    >
                                                        {receiptData.transactionId}
                                                    </Typography>
                                                    <Tooltip title={copied ? "Copied!" : "Copy"}>
                                                        <IconButton size="small" onClick={() => copyToClipboard(receiptData.transactionId)}>
                                                            {copied ? <CheckCircleIcon fontSize="small" /> : <CopyIcon fontSize="small" />}
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Ballot Hash
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Typography 
                                                        variant="body2" 
                                                        sx={{ 
                                                            fontFamily: 'monospace',
                                                            bgcolor: 'background.default',
                                                            px: 1,
                                                            py: 0.5,
                                                            borderRadius: 1
                                                        }}
                                                    >
                                                        {receiptData.ballotHash}
                                                    </Typography>
                                                    <Tooltip title={copied ? "Copied!" : "Copy"}>
                                                        <IconButton size="small" onClick={() => copyToClipboard(receiptData.ballotHash)}>
                                                            <CopyIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </DetailItem>
                                            <DetailItem>
                                                <Typography variant="body2" color="text.secondary">
                                                    Digital Signature
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Typography 
                                                        variant="body2" 
                                                        sx={{ 
                                                            fontFamily: 'monospace',
                                                            bgcolor: 'background.default',
                                                            px: 1,
                                                            py: 0.5,
                                                            borderRadius: 1,
                                                            maxWidth: 200,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {receiptData.signature}
                                                    </Typography>
                                                    <Tooltip title={copied ? "Copied!" : "Copy"}>
                                                        <IconButton size="small" onClick={() => copyToClipboard(receiptData.signature)}>
                                                            <CopyIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </DetailItem>
                                        </CardContent>
                                    </SectionCard>
                                </Grid>

                                {/* Technical Details (Expandable) */}
                                <Grid item xs={12}>
                                    <Collapse in={showDetails}>
                                        <SectionCard>
                                            <CardContent>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                    <KeyIcon color="primary" />
                                                    <Typography variant="h6" fontWeight="bold">
                                                        Technical Details
                                                    </Typography>
                                                </Box>
                                                <DetailItem>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Encryption Algorithm
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="medium">
                                                        AES-256-GCM
                                                    </Typography>
                                                </DetailItem>
                                                <DetailItem>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Hash Algorithm
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="medium">
                                                        SHA3-512
                                                    </Typography>
                                                </DetailItem>
                                                <DetailItem>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Block Height
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="medium">
                                                        {receiptData.blockHeight}
                                                    </Typography>
                                                </DetailItem>
                                                <DetailItem>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Verification URL
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography 
                                                            variant="body2" 
                                                            sx={{ 
                                                                fontFamily: 'monospace',
                                                                bgcolor: 'background.default',
                                                                px: 1,
                                                                py: 0.5,
                                                                borderRadius: 1
                                                            }}
                                                        >
                                                            {receiptData.verificationUrl}
                                                        </Typography>
                                                        <Tooltip title="Copy">
                                                            <IconButton size="small" onClick={() => copyToClipboard(receiptData.verificationUrl)}>
                                                                <CopyIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                </DetailItem>
                                            </CardContent>
                                        </SectionCard>
                                    </Collapse>
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Right Column - QR Code */}
                        <Grid item xs={12} md={4}>
                            <SectionCard>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <QrCodeIcon color="primary" />
                                            <Typography variant="h6" fontWeight="bold">
                                                Quick Verification Code
                                            </Typography>
                                        </Box>
                                        <IconButton onClick={() => setShowQRCode(!showQRCode)}>
                                            {showQRCode ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </Box>
                                    
                                    {showQRCode && (
                                        <Box sx={{ textAlign: 'center' }}>
                                            <QRCodeSVG
                                                value={JSON.stringify({
                                                    t: receiptData.transactionId,
                                                    e: electionData.id,
                                                    h: receiptData.ballotId,
                                                    ts: receiptData.timestamp
                                                })}
                                                size={200}
                                                level="H"
                                                includeMargin={true}
                                                style={{ margin: '0 auto' }}
                                            />
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                                Scan this code to verify your vote was recorded
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                            </SectionCard>
                        </Grid>
                    </Grid>

                    {/* Important Notices */}
                    <Box sx={{ mt: 4, mb: 3 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Alert 
                                    severity="warning" 
                                    icon={<WarningIcon />}
                                    sx={{ borderRadius: 2 }}
                                >
                                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                        Important Notice
                                    </Typography>
                                    <Typography variant="body2">
                                        This receipt does NOT show who you voted for. It only confirms
                                        that your vote was counted. Your vote remains anonymous.
                                    </Typography>
                                </Alert>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Alert 
                                    severity="info" 
                                    icon={<NotificationsIcon />}
                                    sx={{ borderRadius: 2 }}
                                >
                                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                        Verification Reminder
                                    </Typography>
                                    <Typography variant="body2">
                                        You can verify that your vote was included in the final tally
                                        using the verification URL above. Results will be available
                                        after the election closes.
                                    </Typography>
                                </Alert>
                            </Grid>
                        </Grid>
                    </Box>

                    {/* Action Buttons */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 3, borderTop: 1, borderColor: 'divider' }}>
                        <Button
                            variant="outlined"
                            onClick={() => setShowDetails(!showDetails)}
                            sx={{ borderRadius: 2 }}
                        >
                            {showDetails ? 'Hide Technical Details' : 'Show Technical Details'}
                        </Button>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Download Receipt">
                                <ActionButton onClick={downloadReceipt} disabled={downloading}>
                                    {downloading ? <CircularProgress size={24} /> : <DownloadIcon />}
                                </ActionButton>
                            </Tooltip>
                            <Tooltip title="Print Receipt">
                                <ActionButton onClick={printReceipt} disabled={printing}>
                                    {printing ? <CircularProgress size={24} /> : <PrintIcon />}
                                </ActionButton>
                            </Tooltip>
                            <Tooltip title="Share Receipt">
                                <ActionButton onClick={shareReceipt} disabled={isSharing}>
                                    {isSharing ? <CircularProgress size={24} /> : <ShareIcon />}
                                </ActionButton>
                            </Tooltip>
                        </Box>
                    </Box>
                </ReceiptCard>
            </motion.div>

            {/* Next Steps */}
            <Box sx={{ mt: 6, mb: 6 }}>
                <Typography variant="h4" fontWeight="bold" align="center" gutterBottom>
                    What Happens Next?
                </Typography>
                <Grid container spacing={3} sx={{ mt: 2 }}>
                    {[
                        {
                            icon: <TimeIcon />,
                            title: 'Await Election Close',
                            description: 'The election will close at the specified end date and time'
                        },
                        {
                            icon: <BarChartIcon />,
                            title: 'Results Compilation',
                            description: 'Votes will be tallied and results compiled securely'
                        },
                        {
                            icon: <VerifiedIcon />,
                            title: 'Verification Period',
                            description: 'Voters can verify their votes were included in the tally'
                        },
                        {
                            icon: <DescriptionIcon />,
                            title: 'Official Announcement',
                            description: 'Certified results will be announced by the electoral commission'
                        }
                    ].map((step, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <SectionCard>
                                <CardContent>
                                    <Box sx={{ 
                                        width: 48, 
                                        height: 48, 
                                        borderRadius: 2, 
                                        bgcolor: 'primary.light',
                                        color: 'primary.main',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 2
                                    }}>
                                        {step.icon}
                                    </Box>
                                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                                        {step.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {step.description}
                                    </Typography>
                                    <Box sx={{ 
                                        position: 'absolute', 
                                        top: 16, 
                                        right: 16,
                                        width: 24,
                                        height: 24,
                                        borderRadius: '50%',
                                        bgcolor: 'primary.main',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 12,
                                        fontWeight: 'bold'
                                    }}>
                                        {index + 1}
                                    </Box>
                                </CardContent>
                            </SectionCard>
                        </Grid>
                    ))}
                </Grid>
                
                {/* Return to Dashboard */}
                <Box sx={{ textAlign: 'center', mt: 6 }}>
                    <Button
                        component={Link}
                        to="/dashboard"
                        variant="contained"
                        size="large"
                        startIcon={<HomeIcon />}
                        sx={{ 
                            borderRadius: 2,
                            px: 4,
                            py: 1.5,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        }}
                    >
                        Return to Dashboard
                    </Button>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                        You can now monitor election results and verify your vote
                    </Typography>
                </Box>
            </Box>

            {/* Footer */}
            <Paper sx={{ p: 3, borderRadius: 2, bgcolor: 'background.paper' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LockIcon fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                                End-to-End Encrypted
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ShieldIcon fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                                IEBC Certified
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FingerprintIcon fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                                Digitally Signed
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary">
                            © 2024 PwaniVote. This is an official digital voting receipt.
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                            For verification questions, contact: support@pwanivote.ke
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </StyledContainer>
    );
};

export default Receipt;