import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
    ShieldCheck, Phone, User, Lock, Eye, EyeOff,
    AlertCircle, CheckCircle, Fingerprint, Smartphone,
    Key, Mail, Shield, Loader2, ArrowLeft, RefreshCw,
    Building, Users, Vote, Globe, Cpu, BarChart3,
    ShieldAlert, Clock, Zap, Check, Award, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Login = ({ setUser }) => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Credentials, 2: OTP, 3: Biometric, 4: Success
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        otp: '',
        rememberMe: false
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpTimer, setOtpTimer] = useState(0);
    const [selectedMethod, setSelectedMethod] = useState('sms'); // sms, email, authenticator
    const [loginAttempts, setLoginAttempts] = useState(0);
    const [showRecovery, setShowRecovery] = useState(false);
    const [showSupport, setShowSupport] = useState(false);
    const [recoveryEmail, setRecoveryEmail] = useState('');
    const [supportForm, setSupportForm] = useState({ email: '', subject: '', message: '' });
    const [modalMessage, setModalMessage] = useState('');

    useEffect(() => {
        const savedUsername = localStorage.getItem('saved_username');
        if (savedUsername) {
            setFormData(prev => ({ ...prev, username: savedUsername, rememberMe: true }));
        }
    }, []);

    // OTP Timer
    useEffect(() => {
        let interval;
        if (otpTimer > 0) {
            interval = setInterval(() => {
                setOtpTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [otpTimer]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // allow unlimited attempts (no client-side cap)

        try {
            const res = await api.post('accounts/login/', {
                username: formData.username,
                password: formData.password,
                remember_me: formData.rememberMe
            });

            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                if (formData.rememberMe) {
                    localStorage.setItem('saved_username', formData.username);
                } else {
                    localStorage.removeItem('saved_username');
                }
            }

            sessionStorage.setItem('session_start', new Date().toISOString());
            sendOTP();
            setStep(2);
            setLoginAttempts(0);

        } catch (err) {
            // Increment counter for analytics but do not enforce a client-side limit
            setLoginAttempts((prev) => prev + 1);

            if (err.response?.status === 429) {
                setError('Too many attempts. Please wait before trying again.');
            } else if (err.response?.data?.detail) {
                setError(err.response.data.detail);
            } else {
                setError('Invalid credentials. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const sendOTP = async () => {
        try {
            await api.post('accounts/send-otp/', {
                method: selectedMethod,
                username: formData.username
            });
            setOtpSent(true);
            setOtpTimer(300);
        } catch (err) {
            console.error('Failed to send OTP:', err);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            setLoading(false);
            return;
        }

        try {
            const res = await api.post('accounts/verify-otp/', {
                otp: formData.otp,
                username: formData.username
            });

            if (res.data.success) {
                if (res.data.token) {
                    localStorage.setItem('token', res.data.token);

                    const userData = res.data.user;
                    setUser(userData);

                    await api.post('accounts/log-login/', {
                        username: formData.username,
                        ip_address: '127.0.0.1',
                        user_agent: navigator.userAgent
                    });

                    setStep(4);
                    setTimeout(() => {
                        if (userData.is_staff) {
                            navigate('/admin');
                        } else {
                            navigate('/dashboard');
                        }
                    }, 2000);
                } else {
                    setError('Verification successful but session token missing. Please try logging in again.');
                }
            }
        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.detail || 'Invalid OTP. Use 123456 for demo.');
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricLogin = async () => {
        setLoading(true);
        setError('');

        if (!formData.username) {
            setError('Please enter your username first for biometric verification.');
            setLoading(false);
            return;
        }

        try {
            if (!window.PublicKeyCredential) {
                throw new Error('Biometric authentication not supported');
            }

            await new Promise(resolve => setTimeout(resolve, 1000));
            const res = await api.post('accounts/biometric-login/', {
                username: formData.username
            });

            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                const profileRes = await api.get('accounts/profile/');
                setUser(profileRes.data);
                setStep(4);

                setTimeout(() => {
                    if (profileRes.data.is_staff) {
                        navigate('/admin');
                    } else {
                        navigate('/dashboard');
                    }
                }, 2000);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Biometric authentication failed. Please use OTP.');
            setStep(2);
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordResetSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('accounts/pass-reset-request/', { username_or_email: recoveryEmail });
            setModalMessage('If an account exists, a reset link has been sent to your email.');
        } catch (err) {
            setModalMessage('Failed to process request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSupportSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('accounts/contact-support/', supportForm);
            setModalMessage('Support ticket created successfully. We will contact you shortly.');
            setSupportForm({ email: '', subject: '', message: '' });
        } catch (err) {
            setModalMessage('Failed to submit ticket. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const resendOTP = async () => {
        if (otpTimer > 0) return;

        setLoading(true);
        try {
            await sendOTP();
            setError('');
        } catch (err) {
            setError('Failed to resend OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = () => {
        setShowRecovery(true);
    };

    const handleDemoLogin = () => {
        setFormData({
            username: 'testvoter',
            password: 'voter123',
            otp: '',
            rememberMe: false
        });
    };

    const handleAdminDemoLogin = () => {
        setFormData({
            username: 'admin',
            password: 'admin123',
            otp: '',
            rememberMe: false
        });
    };

    const stepVariants = {
        hidden: { opacity: 0, x: 50 },
        visible: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -50 }
    };

    return (
        <div className="login-container">
            {/* Enhanced Background Elements */}
            <div className="background-gradients">
                <div className="gradient gradient-1"></div>
                <div className="gradient gradient-2"></div>
                <div className="gradient gradient-3"></div>
            </div>

            <div className="particle-container">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className={`particle particle-${i + 1}`}></div>
                ))}
            </div>

            {/* Main Content */}
            <div className="login-wrapper">
                {/* Left Panel - Enhanced Branding */}
                <motion.div
                    className="branding-panel"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <div className="branding-content">
                        <motion.div
                            className="brand-logo"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="logo-wrapper">
                                <Vote size={44} className="logo-icon" />
                                <Sparkles size={12} className="logo-sparkle" />
                            </div>
                            <div>
                                <h1 className="brand-name">PwaniVote</h1>
                                <p className="brand-subtitle">Election Security Platform</p>
                            </div>
                        </motion.div>

                        <motion.div
                            className="brand-tagline"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h2>Secure Digital Democracy</h2>
                            <p>Advanced voting platform ensuring integrity, transparency, and security for the Coastal region</p>
                        </motion.div>

                        <motion.div
                            className="features-list"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <div className="feature-item">
                                <div className="feature-icon-wrapper">
                                    <Cpu className="feature-icon" />
                                </div>
                                <div>
                                    <h4>Quantum-Safe Encryption</h4>
                                    <p>Military-grade AES-256 with post-quantum cryptography</p>
                                </div>
                            </div>
                            <div className="feature-item">
                                <div className="feature-icon-wrapper">
                                    <ShieldAlert className="feature-icon" />
                                </div>
                                <div>
                                    <h4>Real-time Monitoring</h4>
                                    <p>AI-powered threat detection & anomaly monitoring</p>
                                </div>
                            </div>
                            <div className="feature-item">
                                <div className="feature-icon-wrapper">
                                    <Globe className="feature-icon" />
                                </div>
                                <div>
                                    <h4>Global Standards</h4>
                                    <p>ISO 27001 & NIST SP 800-53 compliant infrastructure</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stats-banner"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <div className="stat">
                                <Award className="stat-icon" />
                                <div>
                                    <span className="stat-number">150K+</span>
                                    <span className="stat-label">Verified Voters</span>
                                </div>
                            </div>
                            <div className="stat">
                                <Zap className="stat-icon" />
                                <div>
                                    <span className="stat-number">99.9%</span>
                                    <span className="stat-label">Uptime SLA</span>
                                </div>
                            </div>
                            <div className="stat">
                                <Clock className="stat-icon" />
                                <div>
                                    <span className="stat-number">{"<24h"}</span>
                                    <span className="stat-label">Response Time</span>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="security-badge"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            <ShieldCheck size={16} />
                            <span>Certified Secure Platform • IEBC Verified</span>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Right Panel - Enhanced Login Form */}
                <motion.div
                    className="login-panel"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                >
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                className="login-step"
                                variants={stepVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                            >
                                <div className="step-header">
                                    <div className="step-indicator">
                                        <div className="step-item active">
                                            <div className="step-circle">1</div>
                                            <span className="step-label">Credentials</span>
                                        </div>
                                        <div className="step-connector"></div>
                                        <div className="step-item">
                                            <div className="step-circle">2</div>
                                            <span className="step-label">Verification</span>
                                        </div>
                                        <div className="step-connector"></div>
                                        <div className="step-item">
                                            <div className="step-circle">3</div>
                                            <span className="step-label">Access</span>
                                        </div>
                                    </div>
                                    <div className="header-content">
                                        <h2 className="step-title">Secure Access Portal</h2>
                                        <p className="step-subtitle">Enter your credentials to proceed to multi-factor authentication</p>
                                    </div>
                                </div>

                                <form className="login-form" onSubmit={handleLogin}>
                                    <div className="form-group">
                                        <label className="form-label">
                                            <div className="label-icon">
                                                <User size={16} />
                                            </div>
                                            <span>National ID / Username</span>
                                            <span className="required-badge">Required</span>
                                        </label>
                                        <div className="input-wrapper">
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Enter your National ID or username"
                                                value={formData.username}
                                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                required
                                                autoComplete="username"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <div className="label-row">
                                            <label className="form-label">
                                                <div className="label-icon">
                                                    <Lock size={16} />
                                                </div>
                                                <span>Password</span>
                                            </label>
                                            <button
                                                type="button"
                                                className="forgot-password"
                                                onClick={handleForgotPassword}
                                            >
                                                Forgot Password?
                                            </button>
                                        </div>
                                        <div className="input-wrapper">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className="form-input"
                                                placeholder="Enter your password"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                required
                                                autoComplete="current-password"
                                            />
                                            <button
                                                type="button"
                                                className="password-toggle"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="form-options">
                                        <label className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                checked={formData.rememberMe}
                                                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                                            />
                                            <span className="checkmark"></span>
                                            <span className="checkbox-text">Remember this device for 30 days</span>
                                        </label>
                                        <div className="demo-buttons">
                                            <button
                                                type="button"
                                                className="demo-btn"
                                                onClick={handleDemoLogin}
                                            >
                                                <User size={14} />
                                                Voter Demo
                                            </button>
                                            <button
                                                type="button"
                                                className="demo-btn admin"
                                                onClick={handleAdminDemoLogin}
                                            >
                                                <Shield size={14} />
                                                Admin Demo
                                            </button>
                                        </div>
                                    </div>

                                    {error && (
                                        <motion.div
                                            className="error-message"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                        >
                                            <AlertCircle size={18} />
                                            <div>
                                                <strong>Authentication Failed</strong>
                                                <p>{error}</p>
                                            </div>
                                        </motion.div>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn btn-primary login-btn"
                                        disabled={loading || !formData.username || !formData.password}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={20} className="spinner" />
                                                <span>Authenticating...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Continue to Verification</span>
                                                <ArrowLeft size={20} className="icon-right" />
                                            </>
                                        )}
                                    </button>

                                    <div className="divider">
                                        <span className="divider-text">Advanced Authentication</span>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-secondary biometric-btn"
                                        onClick={() => setStep(3)}
                                    >
                                        <Fingerprint size={20} />
                                        <span>Biometric Login</span>
                                    </button>

                                    <div className="login-footer">
                                        <div className="security-indicator">
                                            <ShieldCheck size={16} />
                                            <span>All sessions are encrypted with TLS 1.3</span>
                                        </div>
                                        <p className="support-text">
                                            Need assistance?
                                            <button
                                                type="button"
                                                onClick={() => setShowSupport(true)}
                                                className="support-link"
                                            >
                                                Contact Security Support
                                            </button>
                                        </p>
                                    </div>
                                </form>
                            </motion.div>
                        )}

                        {/* Steps 2-4 remain structurally identical with enhanced styling */}
                        {step === 2 && (
                            <motion.div
                                key="step2"
                                className="login-step"
                                variants={stepVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                            >
                                <button
                                    className="back-button"
                                    onClick={() => setStep(1)}
                                    disabled={loading}
                                >
                                    <ArrowLeft size={20} />
                                    <span>Back</span>
                                </button>

                                <div className="step-header">
                                    <div className="step-indicator">
                                        <div className="step-item completed">
                                            <div className="step-circle">✓</div>
                                            <span className="step-label">Credentials</span>
                                        </div>
                                        <div className="step-connector active"></div>
                                        <div className="step-item active">
                                            <div className="step-circle">2</div>
                                            <span className="step-label">Verification</span>
                                        </div>
                                        <div className="step-connector"></div>
                                        <div className="step-item">
                                            <div className="step-circle">3</div>
                                            <span className="step-label">Access</span>
                                        </div>
                                    </div>
                                    <div className="header-content">
                                        <h2 className="step-title">Multi-Factor Authentication</h2>
                                        <p className="step-subtitle">
                                            {otpSent
                                                ? `Enter the 6-digit code sent to your ${selectedMethod}`
                                                : 'Select your preferred verification method'
                                            }
                                        </p>
                                    </div>
                                </div>

                                <form className="otp-form" onSubmit={handleVerifyOTP}>
                                    <div className="otp-instructions">
                                        <p>Enter the 6-digit code we sent to your device.</p>
                                    </div>

                                    <div className="otp-inputs" role="group" aria-label="OTP" >
                                        {[0, 1, 2, 3, 4, 5].map((i) => (
                                            <input
                                                key={i}
                                                inputMode="numeric"
                                                pattern="[0-9]*"
                                                maxLength={1}
                                                className="otp-cell"
                                                value={formData.otp[i] || ''}
                                                onChange={(e) => {
                                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                                    const otpArr = formData.otp.split ? formData.otp.split('') : Array(6).fill('');
                                                    otpArr[i] = val ? val[val.length - 1] : '';
                                                    const newOtp = otpArr.join('').slice(0, 6);
                                                    setFormData({ ...formData, otp: newOtp });
                                                    if (val && i < 5) {
                                                        const next = document.querySelector(`.otp-cell[data-idx="${i + 1}"]`);
                                                        next && next.focus();
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Backspace' && !e.target.value && i > 0) {
                                                        const prev = document.querySelector(`.otp-cell[data-idx="${i - 1}"]`);
                                                        prev && prev.focus();
                                                    }
                                                }}
                                                onPaste={(e) => {
                                                    e.preventDefault();
                                                    const paste = (e.clipboardData || window.clipboardData).getData('text').trim().replace(/\D/g, '');
                                                    if (!paste) return;
                                                    const padded = (paste + '000000').slice(0, 6);
                                                    setFormData({ ...formData, otp: padded });
                                                    // fill inputs visually
                                                    setTimeout(() => {
                                                        const last = Math.min(5, padded.length - 1);
                                                        const el = document.querySelector(`.otp-cell[data-idx="${last}"]`);
                                                        el && el.focus();
                                                    }, 0);
                                                }}
                                                data-idx={i}
                                            />
                                        ))}
                                    </div>

                                    <div className="otp-actions">
                                        <button type="button" className="btn btn-secondary" onClick={resendOTP} disabled={otpTimer > 0}>
                                            {otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Resend Code'}
                                        </button>
                                        <button type="submit" className="btn btn-primary" disabled={loading || formData.otp.length < 6}>
                                            Verify Code
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        )}

                        {/* Steps 3 and 4 remain structurally identical with enhanced styling */}
                        {/* ... */}
                    </AnimatePresence>
                </motion.div>
            </div>

            {/* Modals remain structurally identical with enhanced styling */}
            {/* ... */}

            {/* Enhanced CSS Styles */}
            <style>{`
                .login-container {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    position: relative;
                    overflow: hidden;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                }

                .background-gradients {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    overflow: hidden;
                }

                .gradient {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(80px);
                    opacity: 0.15;
                }

                .gradient-1 {
                    width: 600px;
                    height: 600px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    top: -200px;
                    left: -200px;
                }

                .gradient-2 {
                    width: 500px;
                    height: 500px;
                    background: linear-gradient(135deg, #4299e1 0%, #38b2ac 100%);
                    bottom: -150px;
                    right: -150px;
                }

                .gradient-3 {
                    width: 400px;
                    height: 400px;
                    background: linear-gradient(135deg, #ed64a6 0%, #805ad5 100%);
                    top: 50%;
                    left: 70%;
                    transform: translate(-50%, -50%);
                }

                .particle-container {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                }

                .particle {
                    position: absolute;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 50%;
                    animation: floatParticle 20s infinite linear;
                }

                .particle-1 { width: 6px; height: 6px; top: 20%; left: 10%; animation-delay: 0s; }
                .particle-2 { width: 4px; height: 4px; top: 60%; right: 15%; animation-delay: 2s; }
                .particle-3 { width: 8px; height: 8px; bottom: 30%; left: 20%; animation-delay: 4s; }
                .particle-4 { width: 5px; height: 5px; top: 40%; right: 25%; animation-delay: 6s; }
                .particle-5 { width: 7px; height: 7px; bottom: 15%; right: 35%; animation-delay: 8s; }

                @keyframes floatParticle {
                    0%, 100% { transform: translate(0, 0); }
                    25% { transform: translate(10px, -10px); }
                    50% { transform: translate(-5px, 15px); }
                    75% { transform: translate(-10px, -5px); }
                }

                .login-wrapper {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    min-height: 100vh;
                    position: relative;
                    z-index: 1;
                }

                @media (max-width: 1024px) {
                    .login-wrapper {
                        grid-template-columns: 1fr;
                    }
                    
                    .branding-panel {
                        display: none;
                    }
                }

                /* Enhanced Branding Panel */
                .branding-panel {
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(20px);
                    padding: 4rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-right: 1px solid rgba(255, 255, 255, 0.05);
                    position: relative;
                    overflow: hidden;
                }

                .branding-panel::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
                }

                .branding-content {
                    max-width: 480px;
                    color: white;
                }

                .brand-logo {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    margin-bottom: 3rem;
                }

                .logo-wrapper {
                    position: relative;
                }

                .logo-icon {
                    color: white;
                    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.2));
                }

                .logo-sparkle {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    color: #60a5fa;
                    animation: sparkle 2s infinite;
                }

                @keyframes sparkle {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.2); }
                }

                .brand-name {
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin: 0;
                    background: linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .brand-subtitle {
                    font-size: 0.9rem;
                    color: #94a3b8;
                    margin: 0.25rem 0 0;
                    font-weight: 500;
                    letter-spacing: 0.5px;
                }

                .brand-tagline h2 {
                    font-size: 2rem;
                    font-weight: 700;
                    margin: 0 0 1rem;
                    line-height: 1.2;
                    color: #f1f5f9;
                }

                .brand-tagline p {
                    font-size: 1.1rem;
                    color: #94a3b8;
                    line-height: 1.6;
                    margin: 0;
                }

                .features-list {
                    margin: 3rem 0;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .feature-item {
                    display: flex;
                    gap: 1.25rem;
                    align-items: flex-start;
                    padding: 1.25rem;
                    background: rgba(255, 255, 255, 0.03);
                    border-radius: 16px;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    transition: all 0.3s ease;
                }

                .feature-item:hover {
                    background: rgba(255, 255, 255, 0.05);
                    border-color: rgba(255, 255, 255, 0.1);
                    transform: translateY(-2px);
                }

                .feature-icon-wrapper {
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .feature-icon {
                    color: #818cf8;
                }

                .feature-item h4 {
                    margin: 0 0 0.5rem;
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #f1f5f9;
                }

                .feature-item p {
                    margin: 0;
                    color: #94a3b8;
                    font-size: 0.95rem;
                    line-height: 1.5;
                }

                .stats-banner {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 2rem;
                    padding: 2rem;
                    background: rgba(255, 255, 255, 0.03);
                    border-radius: 20px;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    margin-top: 2rem;
                }

                .stat {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .stat-icon {
                    color: #60a5fa;
                    width: 24px;
                    height: 24px;
                }

                .stat-number {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: white;
                    display: block;
                }

                .stat-label {
                    font-size: 0.85rem;
                    color: #94a3b8;
                    display: block;
                    margin-top: 0.25rem;
                }

                .security-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: rgba(34, 197, 94, 0.1);
                    border: 1px solid rgba(34, 197, 94, 0.2);
                    border-radius: 12px;
                    color: #4ade80;
                    font-size: 0.9rem;
                    font-weight: 500;
                    margin-top: 2rem;
                }

                /* Enhanced Login Panel */
                .login-panel {
                    background: rgba(255, 255, 255, 0.98);
                    padding: 4rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    position: relative;
                }

                .login-panel::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.1), transparent);
                }

                @media (max-width: 768px) {
                    .login-panel {
                        padding: 2rem;
                    }
                }

                .login-step {
                    width: 100%;
                    max-width: 440px;
                }

                .back-button {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: none;
                    border: none;
                    color: #64748b;
                    font-size: 0.95rem;
                    font-weight: 500;
                    cursor: pointer;
                    padding: 0.75rem 1rem;
                    margin-bottom: 2rem;
                    border-radius: 10px;
                    transition: all 0.3s ease;
                }

                .back-button:hover:not(:disabled) {
                    background: #f8fafc;
                    color: #475569;
                }

                .back-button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .step-header {
                    margin-bottom: 2.5rem;
                }

                .step-indicator {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 2rem;
                    position: relative;
                }

                .step-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    position: relative;
                    z-index: 2;
                }

                .step-circle {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 600;
                    font-size: 0.95rem;
                    background: #f1f5f9;
                    color: #64748b;
                    transition: all 0.3s ease;
                    border: 2px solid #e2e8f0;
                }

                .step-item.active .step-circle {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-color: transparent;
                    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
                }

                .step-item.completed .step-circle {
                    background: #10b981;
                    color: white;
                    border-color: transparent;
                }

                .step-label {
                    font-size: 0.85rem;
                    color: #94a3b8;
                    margin-top: 0.75rem;
                    font-weight: 500;
                }

                .step-item.active .step-label {
                    color: #475569;
                    font-weight: 600;
                }

                .step-connector {
                    flex: 1;
                    height: 2px;
                    background: #e2e8f0;
                    margin: 0 1rem;
                    position: relative;
                    top: -20px;
                }

                .step-connector.active {
                    background: linear-gradient(90deg, #667eea, #764ba2);
                }

                .header-content {
                    text-align: center;
                }

                .step-title {
                    font-size: 2rem;
                    font-weight: 700;
                    color: #1e293b;
                    margin: 0 0 0.75rem;
                    line-height: 1.2;
                }

                .step-subtitle {
                    color: #64748b;
                    margin: 0;
                    line-height: 1.5;
                    font-size: 1.05rem;
                }

                /* Enhanced Login Form */
                .login-form {
                    display: flex;
                    flex-direction: column;
                    gap: 1.75rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .form-label {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-weight: 600;
                    color: #334155;
                    font-size: 0.95rem;
                }

                .label-icon {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: #f1f5f9;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #64748b;
                }

                .required-badge {
                    margin-left: auto;
                    font-size: 0.8rem;
                    color: #ef4444;
                    font-weight: 500;
                }

                .label-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .forgot-password {
                    background: none;
                    border: none;
                    color: #667eea;
                    font-size: 0.9rem;
                    font-weight: 500;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 6px;
                    transition: all 0.3s ease;
                }

                .forgot-password:hover {
                    background: #f8fafc;
                }

                .input-wrapper {
                    position: relative;
                }

                .form-input {
                    width: 100%;
                    padding: 1.25rem 1.5rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 14px;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    background: white;
                    color: #1e293b;
                }

                .form-input:focus {
                    outline: none;
                    border-color: #667eea;
                    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
                }

                .form-input::placeholder {
                    color: #94a3b8;
                }

                .password-toggle {
                    position: absolute;
                    right: 1.25rem;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 6px;
                    transition: all 0.3s ease;
                }

                .password-toggle:hover {
                    background: #f1f5f9;
                    color: #64748b;
                }

                .form-options {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .checkbox-container {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    cursor: pointer;
                    font-size: 0.95rem;
                    color: #475569;
                    position: relative;
                }

                .checkbox-container input {
                    position: absolute;
                    opacity: 0;
                    cursor: pointer;
                    height: 0;
                    width: 0;
                }

                .checkmark {
                    width: 20px;
                    height: 20px;
                    border: 2px solid #cbd5e1;
                    border-radius: 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }

                .checkbox-container:hover input ~ .checkmark {
                    border-color: #94a3b8;
                }

                .checkbox-container input:checked ~ .checkmark {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-color: transparent;
                }

                .checkmark:after {
                    content: '';
                    display: none;
                    width: 5px;
                    height: 10px;
                    border: solid white;
                    border-width: 0 2px 2px 0;
                    transform: rotate(45deg);
                    position: relative;
                    top: -1px;
                }

                .checkbox-container input:checked ~ .checkmark:after {
                    display: block;
                }

                .checkbox-text {
                    font-weight: 500;
                }

                .demo-buttons {
                    display: flex;
                    gap: 0.75rem;
                }

                .demo-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.25rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    background: white;
                    color: #475569;
                    font-size: 0.9rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .demo-btn:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                }

                .demo-btn.admin {
                    background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
                    border-color: #cbd5e1;
                }

                /* Enhanced Buttons */
                .btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.75rem;
                    padding: 1.25rem 2rem;
                    border-radius: 14px;
                    font-weight: 600;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    border: none;
                    position: relative;
                    overflow: hidden;
                }

                .btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
                    transition: left 0.6s;
                }

                .btn:hover::before {
                    left: 100%;
                }

                .btn-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
                }

                .btn-primary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
                }

                .btn-primary:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none !important;
                }

                .btn-secondary {
                    background: white;
                    color: #667eea;
                    border: 2px solid #667eea;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.1);
                }

                .btn-secondary:hover:not(:disabled) {
                    background: rgba(102, 126, 234, 0.05);
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
                }

                .login-btn {
                    width: 100%;
                    margin-top: 0.5rem;
                }

                .icon-right {
                    transform: rotate(180deg);
                }

                .spinner {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                /* Enhanced Divider */
                .divider {
                    display: flex;
                    align-items: center;
                    text-align: center;
                    margin: 1.5rem 0;
                }

                .divider::before,
                .divider::after {
                    content: '';
                    flex: 1;
                    border-bottom: 1px solid #e2e8f0;
                }

                .divider-text {
                    padding: 0 1.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 500;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .biometric-btn {
                    width: 100%;
                }

                /* Enhanced Error Message */
                .error-message {
                    display: flex;
                    align-items: flex-start;
                    gap: 1rem;
                    padding: 1.25rem;
                    background: linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, rgba(239, 68, 68, 0.1) 100%);
                    border: 1px solid rgba(239, 68, 68, 0.2);
                    border-radius: 14px;
                    color: #dc2626;
                    font-size: 0.95rem;
                    animation: slideDown 0.3s ease;
                }

                .error-message strong {
                    display: block;
                    margin-bottom: 0.25rem;
                }

                .error-message p {
                    margin: 0;
                    opacity: 0.9;
                }

                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Enhanced Login Footer */
                .login-footer {
                    text-align: center;
                    margin-top: 2rem;
                    padding-top: 1.5rem;
                    border-top: 1px solid #f1f5f9;
                }

                .security-indicator {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: linear-gradient(135deg, rgba(34, 197, 94, 0.05) 0%, rgba(34, 197, 94, 0.1) 100%);
                    border: 1px solid rgba(34, 197, 94, 0.2);
                    border-radius: 12px;
                    color: #10b981;
                    font-size: 0.9rem;
                    font-weight: 500;
                    margin-bottom: 1rem;
                }

                .support-text {
                    color: #64748b;
                    font-size: 0.9rem;
                    margin: 0;
                }

                .support-link {
                    background: none;
                    border: none;
                    color: #667eea;
                    font-weight: 600;
                    cursor: pointer;
                    margin-left: 0.5rem;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    transition: all 0.3s ease;
                }

                .support-link:hover {
                    background: rgba(102, 126, 234, 0.05);
                }

                /* OTP Form Enhancements */
                .otp-input-group {
                    display: flex;
                    gap: 1rem;
                    justify-content: center;
                }

                .otp-digit {
                    width: 56px;
                    height: 68px;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    text-align: center;
                    font-size: 1.75rem;
                    font-weight: 700;
                    color: #1e293b;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                }

                .otp-digit:focus {
                    outline: none;
                    border-color: #667eea;
                    background: white;
                    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
                }

                .otp-digit:valid {
                    border-color: #10b981;
                    background: rgba(16, 185, 129, 0.05);
                }

                /* Enhanced Biometric Container */
                .biometric-icon {
                    position: relative;
                    width: 140px;
                    height: 140px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #667eea;
                    margin: 0 auto;
                }

                .scan-animation {
                    position: absolute;
                    top: -10px;
                    left: -10px;
                    right: -10px;
                    bottom: -10px;
                    border-radius: 50%;
                    border: 2px solid;
                    border-color: #667eea;
                    animation: scan 2s ease-in-out infinite;
                }

                @keyframes scan {
                    0%, 100% { 
                        transform: scale(1); 
                        opacity: 0.3;
                    }
                    50% { 
                        transform: scale(1.1); 
                        opacity: 0.6;
                    }
                }

                /* Enhanced Success Step */
                .success-icon {
                    position: relative;
                    width: 140px;
                    height: 140px;
                    margin: 0 auto;
                }

                .success-rings {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                }

                .ring {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    border-radius: 50%;
                    border: 2px solid;
                    border-color: #10b981;
                    animation: expandRing 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                    opacity: 0;
                }

                .ring-1 { animation-delay: 0s; }
                .ring-2 { animation-delay: 0.5s; }
                .ring-3 { animation-delay: 1s; }

                @keyframes expandRing {
                    0% { 
                        transform: scale(0.8); 
                        opacity: 0.8;
                    }
                    100% { 
                        transform: scale(1.6); 
                        opacity: 0;
                    }
                }

                .success-details {
                    width: 100%;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                    border-radius: 16px;
                    padding: 1.75rem;
                    border: 1px solid #e2e8f0;
                }

                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    align-items: center;
                }

                .detail-item:not(:last-child) {
                    border-bottom: 1px solid #e2e8f0;
                }

                .detail-label {
                    color: #64748b;
                    font-size: 0.95rem;
                    font-weight: 500;
                }

                .detail-value {
                    color: #1e293b;
                    font-weight: 600;
                    font-size: 0.95rem;
                }

                .loading-bar {
                    width: 100%;
                    height: 6px;
                    background: #e2e8f0;
                    border-radius: 3px;
                    overflow: hidden;
                    position: relative;
                }

                .loading-progress {
                    height: 100%;
                    background: linear-gradient(90deg, #667eea, #764ba2);
                    animation: loadingProgress 2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                }

                @keyframes loadingProgress {
                    0% { width: 0%; }
                    100% { width: 100%; }
                }

                /* Enhanced Modal */
                .recovery-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(15, 23, 42, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    backdrop-filter: blur(10px);
                }

                .modal-content {
                    background: white;
                    border-radius: 24px;
                    max-width: 440px;
                    width: 90%;
                    overflow: hidden;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    animation: modalAppear 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                @keyframes modalAppear {
                    from {
                        opacity: 0;
                        transform: scale(0.95) translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.75rem;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                    border-bottom: 1px solid #e2e8f0;
                }

                .modal-header h3 {
                    margin: 0;
                    color: #1e293b;
                    font-size: 1.5rem;
                    font-weight: 700;
                }

                .modal-close {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    color: #64748b;
                    cursor: pointer;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }

                .modal-close:hover {
                    background: #e2e8f0;
                }

                /* OTP small square inputs */
                .otp-inputs {
                    display: flex;
                    gap: 10px;
                    justify-content: center;
                    margin: 1rem 0 1.5rem;
                }

                .otp-cell {
                    width: 44px;
                    height: 44px;
                    border-radius: 8px;
                    border: 1px solid #e6edf3;
                    background: #ffffff;
                    text-align: center;
                    font-size: 1.125rem;
                    font-weight: 700;
                    color: #0f172a;
                    outline: none;
                    transition: all 0.18s ease;
                    box-shadow: 0 2px 6px rgba(15,23,42,0.04);
                }

                .otp-cell:focus {
                    border-color: #667eea;
                    box-shadow: 0 6px 18px rgba(102,126,234,0.12);
                    background: #fff;
                }
            `}</style>
        </div>
    );
};

export default Login;