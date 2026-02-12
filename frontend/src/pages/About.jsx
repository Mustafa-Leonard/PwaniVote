import React from 'react';
import { Container, Typography, Box, Grid, Card, CardContent, Avatar } from '@mui/material';
import { Shield, Users, Zap, Globe } from 'lucide-react';

const About = () => {
    const values = [
        { icon: Shield, title: "Pure Security", desc: "Every vote is end-to-end encrypted and cryptographically signed to ensure total integrity." },
        { icon: Users, title: "Inclusive Access", desc: "Designed to be accessible to all citizens, regardless of location or technical expertise." },
        { icon: Zap, title: "Real-time Auditing", desc: "Live monitoring and immutable logs allow for complete transparency in the counting process." },
        { icon: Globe, title: "Decentralized Trust", desc: "Modern infrastructure that eliminates single points of failure in our democratic process." }
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 8 }}>
            <Box sx={{ textAlign: 'center', mb: 10 }}>
                <Typography variant="overline" color="primary" fontWeight="bold" sx={{ letterSpacing: 2 }}>
                    OUR MISSION
                </Typography>
                <Typography variant="h2" fontWeight="900" sx={{ color: '#1a237e', mb: 3 }}>
                    Securing the Future of Democracy
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto', fontWeight: 'normal' }}>
                    PwaniVote is a next-generation electronic voting system built to provide transparency, security, and accessibility for the people of Pwani.
                </Typography>
            </Box>

            <Box sx={{ mb: 12 }}>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
                        <Box
                            component="img"
                            src="https://images.unsplash.com/photo-1540910419892-f0c749013d83?auto=format&fit=crop&w=800&q=80"
                            sx={{ width: '100%', borderRadius: 8, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                        />
                    </Grid>
                    <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="h4" fontWeight="800" sx={{ mb: 3 }}>The PwaniVote Story</Typography>
                        <Typography variant="body1" color="text.secondary" paragraph>
                            Founded in 2024, PwaniVote was created to address the challenges of traditional voting systems. We believe that technology can be a force for good in governance by reducing friction and increasing trust.
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph>
                            Our team consists of security experts, software engineers, and policy specialists dedicated to building the most reliable voting platform in Africa. Every line of code is written with the sanctity of the vote in mind.
                        </Typography>
                    </Grid>
                </Grid>
            </Box>

            <Box sx={{ mb: 12 }}>
                <Typography variant="h4" fontWeight="800" sx={{ textAlign: 'center', mb: 6 }}>Our Core Values</Typography>
                <Grid container spacing={3}>
                    {values.map((v, i) => (
                        <Grid item xs={12} sm={6} md={3} key={i}>
                            <Card sx={{ height: '100%', borderRadius: 4, textAlign: 'center', p: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                <CardContent>
                                    <Box sx={{ mx: 'auto', mb: 3, p: 2, width: 'fit-content', borderRadius: 3, bgcolor: '#f5f7fb', color: '#1a237e' }}>
                                        <v.icon size={32} />
                                    </Box>
                                    <Typography variant="h6" fontWeight="700" gutterBottom>{v.title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{v.desc}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>
        </Container>
    );
};

export default About;
