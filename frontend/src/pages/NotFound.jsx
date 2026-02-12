import React from 'react';
import { 
    Container, 
    Typography, 
    Button, 
    Box, 
    Paper,
    Fade,
    Grow,
    useTheme,
    useMediaQuery
} from '@mui/material';
import { Link } from 'react-router-dom';
import { 
    Home as HomeIcon,
    SearchOff as SearchOffIcon,
    Navigation as NavigationIcon,
    ErrorOutline as ErrorOutlineIcon,
    ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import { styled } from '@mui/material/styles';

// Floating animation for the ghost/icon
const floatAnimation = keyframes`
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
`;

const ghostGlow = keyframes`
    0%, 100% { opacity: 0.7; filter: drop-shadow(0 0 10px rgba(102, 126, 234, 0.5)); }
    50% { opacity: 1; filter: drop-shadow(0 0 25px rgba(102, 126, 234, 0.8)); }
`;

const pulse = keyframes`
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.05); opacity: 0.8; }
    100% { transform: scale(1); opacity: 1; }
`;

// Styled components
const StyledContainer = styled(Container)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
            radial-gradient(circle at 10% 20%, rgba(102, 126, 234, 0.05) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(118, 75, 162, 0.05) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.03) 0%, transparent 50%)
        `,
        pointerEvents: 'none'
    }
}));

const FloatingIcon = styled(Box)(({ theme }) => ({
    position: 'relative',
    width: 200,
    height: 200,
    margin: '0 auto 40px',
    animation: `${floatAnimation} 3s ease-in-out infinite`,
    
    '& .main-icon': {
        fontSize: 140,
        color: theme.palette.primary.main,
        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.1))',
        animation: `${ghostGlow} 2s ease-in-out infinite`,
    },
    
    '& .orbit': {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 240,
        height: 240,
        border: '2px dashed rgba(102, 126, 234, 0.3)',
        borderRadius: '50%',
        animation: `${pulse} 4s ease-in-out infinite`,
    },
    
    '& .dot': {
        position: 'absolute',
        width: 12,
        height: 12,
        backgroundColor: theme.palette.primary.light,
        borderRadius: '50%',
        
        '&:nth-of-type(1)': { top: 20, left: '50%', transform: 'translateX(-50%)' },
        '&:nth-of-type(2)': { top: '50%', right: 20, transform: 'translateY(-50%)' },
        '&:nth-of-type(3)': { bottom: 20, left: '50%', transform: 'translateX(-50%)' },
        '&:nth-of-type(4)': { top: '50%', left: 20, transform: 'translateY(-50%)' },
    }
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(6),
    borderRadius: theme.spacing(4),
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    maxWidth: 600,
    position: 'relative',
    zIndex: 1,
    
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '6px',
        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        borderTopLeftRadius: theme.spacing(4),
        borderTopRightRadius: theme.spacing(4)
    }
}));

const GradientText = styled(Typography)(({ theme }) => ({
    background: 'linear-gradient(90deg, #1e293b 30%, #475569 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
}));

const SearchButton = styled(Button)(({ theme }) => ({
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontWeight: 600,
    letterSpacing: '0.5px',
    transition: 'all 0.3s ease',
    '&:hover': {
        background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4299 100%)',
        transform: 'translateY(-2px)',
        boxShadow: '0 10px 25px rgba(102, 126, 234, 0.3)',
    }
}));

const NotFound = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const errorSuggestions = [
        "Double-check the URL for typos",
        "Use the navigation menu to find what you need",
        "Try refreshing the page",
        "Check if the page has moved"
    ];

    return (
        <StyledContainer maxWidth={false}>
            {/* Decorative elements */}
            <Box sx={{
                position: 'absolute',
                top: '10%',
                left: '5%',
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%)',
                animation: `${pulse} 6s ease-in-out infinite`
            }} />
            
            <Box sx={{
                position: 'absolute',
                bottom: '15%',
                right: '10%',
                width: 150,
                height: 150,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(118, 75, 162, 0.1) 0%, transparent 70%)',
                animation: `${pulse} 8s ease-in-out infinite`,
                animationDelay: '1s'
            }} />

            <Fade in timeout={1000}>
                <StyledPaper elevation={0}>
                    {/* Animated Icon */}
                    <FloatingIcon>
                        <div className="orbit" />
                        <div className="dot" />
                        <div className="dot" />
                        <div className="dot" />
                        <div className="dot" />
                        <SearchOffIcon className="main-icon" />
                    </FloatingIcon>

                    {/* Error Code */}
                    <Grow in timeout={1500}>
                        <Box sx={{ mb: 3 }}>
                            <Typography 
                                variant="h1" 
                                fontWeight="900" 
                                sx={{ 
                                    fontSize: isMobile ? '6rem' : '8rem',
                                    lineHeight: 1,
                                    letterSpacing: '-0.02em',
                                    mb: 1
                                }}
                            >
                                404
                            </Typography>
                            <Box sx={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: 1,
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                px: 3,
                                py: 1,
                                borderRadius: '20px',
                                mb: 3
                            }}>
                                <ErrorOutlineIcon fontSize="small" sx={{ color: '#ef4444' }} />
                                <Typography variant="caption" fontWeight="600" color="#b91c1c">
                                    PAGE NOT FOUND
                                </Typography>
                            </Box>
                        </Box>
                    </Grow>

                    {/* Main Message */}
                    <Fade in timeout={2000}>
                        <Box sx={{ mb: 4 }}>
                            <Typography 
                                variant="h4" 
                                fontWeight="700" 
                                gutterBottom
                                sx={{ 
                                    color: '#1e293b',
                                    mb: 2
                                }}
                            >
                                Oops! Lost in the Digital Void
                            </Typography>
                            <Typography 
                                variant="body1" 
                                sx={{ 
                                    color: '#64748b',
                                    mb: 3,
                                    maxWidth: 500,
                                    mx: 'auto',
                                    lineHeight: 1.7
                                }}
                            >
                                The page you're looking for seems to have wandered off into the digital ether. 
                                It might have been moved, deleted, or never existed in the first place.
                            </Typography>
                        </Box>
                    </Fade>

                    {/* Suggestions */}
                    <Grow in timeout={2500}>
                        <Box sx={{ 
                            mb: 4, 
                            p: 3, 
                            backgroundColor: 'rgba(102, 126, 234, 0.05)',
                            borderRadius: theme.spacing(2),
                            border: '1px solid rgba(102, 126, 234, 0.1)'
                        }}>
                            <Typography 
                                variant="subtitle1" 
                                fontWeight="600" 
                                gutterBottom
                                sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    gap: 1,
                                    color: '#475569',
                                    mb: 2
                                }}
                            >
                                <NavigationIcon fontSize="small" />
                                Here's what you can try:
                            </Typography>
                            <Box sx={{ 
                                display: 'flex', 
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 1,
                                mb: 2
                            }}>
                                {errorSuggestions.map((suggestion, index) => (
                                    <Box 
                                        key={index}
                                        sx={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.5,
                                            p: 1.5,
                                            width: '100%',
                                            maxWidth: 400,
                                            borderRadius: theme.spacing(1),
                                            backgroundColor: 'white',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                transform: 'translateX(4px)',
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                            }
                                        }}
                                    >
                                        <Box sx={{ 
                                            width: 24, 
                                            height: 24, 
                                            borderRadius: '50%',
                                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#667eea',
                                            fontSize: 12,
                                            fontWeight: 'bold'
                                        }}>
                                            {index + 1}
                                        </Box>
                                        <Typography variant="body2" color="#475569">
                                            {suggestion}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </Grow>

                    {/* Action Buttons */}
                    <Fade in timeout={3000}>
                        <Box sx={{ 
                            display: 'flex', 
                            gap: 2, 
                            justifyContent: 'center',
                            flexWrap: 'wrap'
                        }}>
                            <Button
                                component={Link}
                                to="/"
                                variant="outlined"
                                startIcon={<ArrowBackIcon />}
                                sx={{
                                    borderRadius: '14px',
                                    px: 4,
                                    py: 1.5,
                                    borderColor: '#cbd5e1',
                                    color: '#475569',
                                    fontWeight: '500',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        borderColor: '#667eea',
                                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                        transform: 'translateY(-2px)',
                                    }
                                }}
                            >
                                Go Back
                            </Button>
                            <SearchButton
                                component={Link}
                                to="/"
                                variant="contained"
                                startIcon={<HomeIcon />}
                                sx={{
                                    borderRadius: '14px',
                                    px: 4,
                                    py: 1.5,
                                    fontSize: '1rem'
                                }}
                            >
                                Back to Dashboard
                            </SearchButton>
                        </Box>
                    </Fade>

                    {/* Footer Note */}
                    <Fade in timeout={3500}>
                        <Typography 
                            variant="caption" 
                            sx={{ 
                                display: 'block',
                                mt: 4,
                                color: '#94a3b8',
                                fontSize: '0.75rem',
                                lineHeight: 1.6
                            }}
                        >
                            If you believe this is an error, please contact support@pwanivote.ke
                        </Typography>
                    </Fade>
                </StyledPaper>
            </Fade>

            {/* Decorative Particles */}
            <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 0,
                '& > div': {
                    position: 'absolute',
                    width: 4,
                    height: 4,
                    backgroundColor: 'rgba(102, 126, 234, 0.3)',
                    borderRadius: '50%',
                }
            }}>
                {[...Array(20)].map((_, i) => (
                    <Box
                        key={i}
                        sx={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: `${floatAnimation} ${3 + Math.random() * 4}s ease-in-out infinite`,
                            animationDelay: `${Math.random() * 2}s`,
                        }}
                    />
                ))}
            </Box>
        </StyledContainer>
    );
};

export default NotFound;