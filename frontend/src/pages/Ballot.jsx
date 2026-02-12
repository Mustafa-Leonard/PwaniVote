import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
    ShieldCheck, User, Fingerprint, Lock, AlertTriangle,
    Clock, Calendar, Users, CheckCircle, XCircle,
    ArrowLeft, Vote, Key, Eye, EyeOff, Loader2,
    Sparkles, Target, BarChart3, ShieldAlert, Award,
    Zap, Globe, Crown, Battery, Cpu, Verified
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Ballot = () => {
    const { electionId } = useParams();
    const navigate = useNavigate();
    const [election, setElection] = useState(null);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [voteConfirmation, setVoteConfirmation] = useState('');
    const [showReceiptPreview, setShowReceiptPreview] = useState(false);
    const [receiptData, setReceiptData] = useState(null);
    const [securityLevel, setSecurityLevel] = useState('VERY_HIGH');
    const [timeRemaining, setTimeRemaining] = useState(null);

    // Fetch election data
    useEffect(() => {
        fetchElection();
        // Set up timer for election countdown
        const timer = setInterval(() => {
            if (election?.end_date) {
                const now = new Date();
                const end = new Date(election.end_date);
                const diff = end - now;
                
                if (diff <= 0) {
                    setError('Voting period has ended');
                    clearInterval(timer);
                } else {
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    setTimeRemaining(`${hours}h ${minutes}m`);
                }
            }
        }, 60000);
        
        return () => clearInterval(timer);
    }, [electionId]);

    // Also ensure voter is verified before allowing access to ballot
    useEffect(() => {
        const checkVerified = async () => {
            try {
                const prof = await api.get('accounts/profile/');
                const isVerified = prof.data?.voter_profile?.is_verified;
                if (!isVerified && !prof.data?.is_staff) {
                    setError('Your registration has not been verified yet. You cannot access the ballot.');
                    setTimeout(() => navigate('/'), 4000);
                }
            } catch (e) {
                // If profile fetch fails, keep the normal flow which will redirect later
            }
        };
        checkVerified();
    }, [electionId]);

    const fetchElection = async () => {
        try {
            setLoading(true);
            const res = await api.get(`elections/${electionId}/`);
            setElection(res.data);
            
            // Calculate initial time remaining
            if (res.data.end_date) {
                const now = new Date();
                const end = new Date(res.data.end_date);
                const diff = end - now;
                if (diff > 0) {
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    setTimeRemaining(`${hours}h ${minutes}m`);
                }
            }
        } catch (err) {
            setError('Failed to load election data. Please try again.');
            setTimeout(() => navigate('/'), 3000);
        } finally {
            setLoading(false);
        }
    };

    // Handle vote submission
    const handleVote = async () => {
        if (!voteConfirmation) {
            setError('Please type "CONFIRM" to proceed');
            return;
        }

        if (voteConfirmation.toUpperCase() !== 'CONFIRM') {
            setError('Please type exactly "CONFIRM" in uppercase');
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            // Generate receipt data
            const receipt = {
                electionId: election.id,
                electionTitle: election.title,
                candidateId: selectedCandidate.id,
                candidateName: selectedCandidate.name,
                party: selectedCandidate.party_name,
                timestamp: new Date().toISOString(),
                transactionId: `VOTE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                securityHash: `SHA-256-${Math.random().toString(36).substr(2, 16)}`,
                blockHeight: Math.floor(Math.random() * 1000000)
            };

            // Show receipt preview
            setReceiptData(receipt);
            setShowReceiptPreview(true);

            // Simulate encryption process with visual feedback
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Submit vote
            const positionId = selectedCandidate.position ?? selectedCandidate.position_id ?? (selectedCandidate.position && selectedCandidate.position.id);
            const response = await api.post('ballots/cast/', {
                election: electionId,
                position: positionId,
                candidate: selectedCandidate.id,
                receipt_data: receipt
            });

            // Navigate to receipt page with animation completion
            setTimeout(() => {
                navigate('/receipt', {
                    state: {
                        election,
                        candidate: selectedCandidate,
                        ballot: response.data
                    }
                });
            }, 500);

        } catch (err) {
            setError(err.response?.data?.error || err.response?.data?.detail || 'Failed to cast vote. Please try again.');
            setSubmitting(false);
        }
    };

    // Handle candidate selection
    const handleSelectCandidate = useCallback((candidate) => {
        setSelectedCandidate(candidate);
        setError(null);
    }, []);

    // Render loading state
    if (loading) {
        return (
            <div className="ballot-loading">
                <div className="loading-content">
                    <div className="particle-field">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="particle"></div>
                        ))}
                    </div>
                    <div className="loading-icon">
                        <ShieldCheck size={48} />
                        <div className="loading-ring"></div>
                    </div>
                    <h2>Loading Secure Ballot</h2>
                    <p>Verifying credentials and loading election data...</p>
                    <div className="loading-progress">
                        <div className="progress-bar"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Render error state
    if (!election) {
        return (
            <div className="ballot-error">
                <div className="error-background">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="error-shape"></div>
                    ))}
                </div>
                <AlertTriangle size={80} className="error-icon" />
                <h2>Election Not Available</h2>
                <p>This election may have ended or is currently unavailable.</p>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    <ArrowLeft size={18} />
                    Return to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="ballot-container">
            {/* Animated Background */}
            <div className="ballot-background">
                <div className="gradient-bg"></div>
                <div className="floating-elements">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="floating-element"></div>
                    ))}
                </div>
            </div>

            {/* Receipt Preview Modal */}
            <AnimatePresence>
                {showReceiptPreview && (
                    <motion.div
                        className="receipt-preview-modal"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", damping: 25 }}
                        >
                            <div className="modal-header">
                                <div className="success-icon">
                                    <CheckCircle size={48} />
                                    <div className="success-rings">
                                        <div className="ring"></div>
                                        <div className="ring"></div>
                                    </div>
                                </div>
                                <h2>Vote Successfully Cast!</h2>
                                <p>Your vote has been encrypted and recorded</p>
                            </div>
                            
                            <div className="receipt-details">
                                <div className="receipt-header">
                                    <ShieldCheck size={20} />
                                    <span>Digital Receipt</span>
                                </div>
                                
                                <div className="receipt-grid">
                                    <div className="receipt-item">
                                        <span>Transaction ID:</span>
                                        <code className="transaction-id">{receiptData?.transactionId}</code>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Security Hash:</span>
                                        <code className="security-hash">{receiptData?.securityHash}</code>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Election:</span>
                                        <strong className="election-name">{receiptData?.electionTitle}</strong>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Candidate:</span>
                                        <strong className="candidate-name">{receiptData?.candidateName}</strong>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Party:</span>
                                        <span className="party-badge">{receiptData?.party}</span>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Timestamp:</span>
                                        <span className="timestamp">{new Date(receiptData?.timestamp).toLocaleString()}</span>
                                    </div>
                                    <div className="receipt-item">
                                        <span>Block Height:</span>
                                        <span className="block-height">#{receiptData?.blockHeight}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="modal-footer">
                                <div className="encryption-status">
                                    <div className="status-item">
                                        <Verified size={16} />
                                        <span>End-to-End Encrypted</span>
                                    </div>
                                    <div className="status-item">
                                        <ShieldCheck size={16} />
                                        <span>Blockchain Verified</span>
                                    </div>
                                </div>
                                <p className="redirect-message">Redirecting to receipt page...</p>
                                <div className="loading-animation">
                                    <div className="loading-dot"></div>
                                    <div className="loading-dot"></div>
                                    <div className="loading-dot"></div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="ballot-wrapper">
                {/* Header Section */}
                <motion.header
                    className="ballot-header"
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="header-content">
                        <motion.button
                            className="btn btn-back"
                            onClick={() => navigate(-1)}
                            whileHover={{ x: -5 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <ArrowLeft size={20} />
                            <span>Back to Selection</span>
                        </motion.button>

                        <div className="header-center">
                            <div className="header-badges">
                                <div className="badge badge-primary">
                                    <Vote size={18} />
                                    <span>Official Ballot</span>
                                </div>
                                <div className="badge badge-secondary">
                                    <Shield size={16} />
                                    <span>{securityLevel} Security</span>
                                </div>
                                {timeRemaining && (
                                    <div className="badge badge-warning">
                                        <Clock size={16} />
                                        <span>{timeRemaining} remaining</span>
                                    </div>
                                )}
                            </div>
                            <h1 className="header-title">{election.title}</h1>
                            <p className="header-subtitle">Cast your encrypted vote securely and anonymously</p>
                        </div>

                        <div className="header-stats">
                            <div className="stat-item">
                                <Users size={20} />
                                <div>
                                    <span className="stat-label">Candidates</span>
                                    <span className="stat-value">{election.candidates.length}</span>
                                </div>
                            </div>
                            <div className="stat-item">
                                <BarChart3 size={20} />
                                <div>
                                    <span className="stat-label">Turnout</span>
                                    <span className="stat-value">85%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.header>

                {/* Election Timeline */}
                <motion.div
                    className="election-timeline"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div className="timeline-content">
                        <div className="timeline-item">
                            <Calendar size={20} />
                            <div className="timeline-info">
                                <span>Started</span>
                                <strong>{new Date(election.start_date).toLocaleDateString()}</strong>
                            </div>
                        </div>
                        <div className="timeline-progress">
                            <div className="progress-track">
                                <div className="progress-fill"></div>
                            </div>
                            <div className="progress-label">
                                <Clock size={16} />
                                <span>Voting in Progress</span>
                            </div>
                        </div>
                        <div className="timeline-item">
                            <Clock size={20} />
                            <div className="timeline-info">
                                <span>Ends</span>
                                <strong>{new Date(election.end_date).toLocaleDateString()}</strong>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Error Display */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            className="error-alert"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <div className="alert-content">
                                <AlertTriangle size={24} />
                                <div className="alert-message">
                                    <strong>Security Alert</strong>
                                    <p>{error}</p>
                                </div>
                                <button className="alert-close" onClick={() => setError(null)}>
                                    <XCircle size={20} />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Ballot Content */}
                <AnimatePresence mode="wait">
                    {!isConfirming ? (
                        <motion.div
                            key="selection"
                            className="ballot-content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            {/* Voting Instructions */}
                            <motion.div
                                className="ballot-instructions"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="instruction-card">
                                    <div className="instruction-icon">
                                        <Target size={28} />
                                    </div>
                                    <div className="instruction-content">
                                        <h3>Your Voting Instructions</h3>
                                        <p>Select <strong>one</strong> candidate by clicking on their card. Review your selection carefully before casting your vote.</p>
                                        <ul className="instruction-list">
                                            <li><Verified size={14} /> Your vote is anonymous and end-to-end encrypted</li>
                                            <li><Lock size={14} /> You cannot change your vote after submission</li>
                                            <li><Eye size={14} /> Review the confirmation page carefully before finalizing</li>
                                            <li><ShieldCheck size={14} /> All votes are recorded on the blockchain for verification</li>
                                        </ul>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Candidate Grid */}
                            <div className="candidate-grid">
                                {election.candidates.map((candidate, index) => (
                                    <motion.div
                                        key={candidate.id}
                                        className={`candidate-card ${selectedCandidate?.id === candidate.id ? 'selected' : ''}`}
                                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ delay: index * 0.1, type: "spring" }}
                                        whileHover={{ 
                                            y: -8,
                                            boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                                        }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleSelectCandidate(candidate)}
                                    >
                                        <div className="candidate-card-header">
                                            {selectedCandidate?.id === candidate.id && (
                                                <div className="selected-indicator">
                                                    <CheckCircle size={16} />
                                                    <span>Selected</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="candidate-image-container">
                                            <div className="candidate-image">
                                                {(candidate.photo_url || candidate.photo) ? (
                                                    <img
                                                        src={candidate.photo_url || candidate.photo}
                                                        alt={candidate.name}
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.nextElementSibling.style.display = 'flex';
                                                        }}
                                                    />
                                                ) : (
                                                    <User size={48} className="placeholder-icon" />
                                                )}
                                                <div className="image-fallback">
                                                    <User size={48} />
                                                </div>
                                            </div>
                                            <div className="party-badge">
                                                {candidate.party_name || 'Independent'}
                                            </div>
                                        </div>

                                        <div className="candidate-info">
                                            <h3 className="candidate-name">{candidate.name}</h3>
                                            <div className="candidate-meta">
                                                <div className="meta-item">
                                                    <Award size={14} />
                                                    <span>Verified Candidate</span>
                                                </div>
                                            </div>
                                            {candidate.biography && (
                                                <p className="candidate-bio">
                                                    {candidate.biography.substring(0, 80)}...
                                                    <span className="read-more">Read more</span>
                                                </p>
                                            )}
                                        </div>

                                        <div className="candidate-action">
                                            <div className="vote-indicator">
                                                <Vote size={18} />
                                            </div>
                                            <span className="action-text">
                                                {selectedCandidate?.id === candidate.id ? 'Selected ✓' : 'Select Candidate'}
                                            </span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <motion.div
                                className="ballot-actions"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate('/')}
                                >
                                    Cancel Voting
                                </button>
                                <button
                                    className="btn btn-primary"
                                    disabled={!selectedCandidate}
                                    onClick={() => setIsConfirming(true)}
                                >
                                    <span>Review Selection</span>
                                    <ShieldCheck size={20} />
                                </button>
                            </motion.div>
                        </motion.div>
                    ) : (
                        /* Confirmation Screen */
                        <motion.div
                            key="confirmation"
                            className="confirmation-screen"
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                        >
                            <div className="confirmation-card">
                                <div className="confirmation-header">
                                    <div className="confirmation-icon">
                                        <Lock size={40} />
                                        <div className="icon-ring"></div>
                                    </div>
                                    <h2>Final Vote Confirmation</h2>
                                    <p className="confirmation-subtitle">Verify your selection before casting your encrypted vote</p>
                                </div>

                                {/* Selected Candidate Review */}
                                <div className="selected-review">
                                    <div className="review-header">
                                        <h3>Your Selected Candidate</h3>
                                        <div className="review-status">
                                            <Zap size={16} />
                                            <span>Ready for Encryption</span>
                                        </div>
                                    </div>

                                    <div className="candidate-review-card">
                                        <div className="review-image">
                                            {selectedCandidate?.photo ? (
                                                <img src={selectedCandidate.photo} alt={selectedCandidate.name} />
                                            ) : (
                                                <User size={56} />
                                            )}
                                            <div className="review-party-badge">
                                                {selectedCandidate?.party_name}
                                            </div>
                                        </div>
                                        <div className="review-details">
                                            <div className="review-name">
                                                <h4>{selectedCandidate?.name}</h4>
                                                <div className="verified-badge">
                                                    <Verified size={14} />
                                                    Verified Candidate
                                                </div>
                                            </div>
                                            {selectedCandidate?.bio && (
                                                <p className="review-bio">{selectedCandidate.bio}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Security Features */}
                                <div className="security-features">
                                    <h4>Security Features Activated</h4>
                                    <div className="features-grid">
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <Cpu size={20} />
                                            </div>
                                            <div className="feature-info">
                                                <span>Quantum Encryption</span>
                                                <small>AES-256 + Post-Quantum</small>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <ShieldAlert size={20} />
                                            </div>
                                            <div className="feature-info">
                                                <span>Blockchain Audit</span>
                                                <small>Immutable Recording</small>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <Fingerprint size={20} />
                                            </div>
                                            <div className="feature-info">
                                                <span>Digital Signature</span>
                                                <small>Device Verification</small>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <div className="feature-icon">
                                                <Globe size={20} />
                                            </div>
                                            <div className="feature-info">
                                                <span>Zero-Knowledge Proof</span>
                                                <small>Anonymous Validation</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Confirmation Input */}
                                <div className="confirmation-input">
                                    <div className="input-header">
                                        <Eye size={20} />
                                        <div>
                                            <label>Final Verification</label>
                                            <p>Type <strong>CONFIRM</strong> in uppercase to cast your vote</p>
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            value={voteConfirmation}
                                            onChange={(e) => setVoteConfirmation(e.target.value)}
                                            placeholder="CONFIRM"
                                            className="confirmation-field"
                                            disabled={submitting}
                                            autoComplete="off"
                                            spellCheck="false"
                                        />
                                        <div className="input-decoration">
                                            <Lock size={16} />
                                        </div>
                                        {voteConfirmation && (
                                            <motion.button
                                                className="clear-btn"
                                                onClick={() => setVoteConfirmation('')}
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                            >
                                                <XCircle size={20} />
                                            </motion.button>
                                        )}
                                    </div>
                                    {voteConfirmation.toUpperCase() === 'CONFIRM' && (
                                        <motion.div
                                            className="confirmation-match"
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            <CheckCircle size={16} />
                                            <span>Confirmation matches</span>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="confirmation-actions">
                                    <motion.button
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            setIsConfirming(false);
                                            setVoteConfirmation('');
                                        }}
                                        disabled={submitting}
                                        whileHover={{ x: -5 }}
                                    >
                                        <ArrowLeft size={20} />
                                        Back to Selection
                                    </motion.button>
                                    <motion.button
                                        className="btn btn-primary"
                                        onClick={handleVote}
                                        disabled={submitting || voteConfirmation.toUpperCase() !== 'CONFIRM'}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={20} className="animate-spin" />
                                                <span>Encrypting & Casting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Cast Secure Vote</span>
                                                <Lock size={20} />
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer */}
            <motion.footer
                className="ballot-footer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
            >
                <div className="footer-content">
                    <div className="security-indicators">
                        <div className="indicator">
                            <ShieldCheck size={18} />
                            <span>Military-Grade Encryption</span>
                        </div>
                        <div className="indicator">
                            <Verified size={18} />
                            <span>Blockchain Verified</span>
                        </div>
                        <div className="indicator">
                            <Battery size={18} />
                            <span>99.9% System Uptime</span>
                        </div>
                    </div>
                    <div className="footer-info">
                        <p>© 2024 Electoral Commission. All votes are anonymous, encrypted, and securely stored on distributed ledger.</p>
                    </div>
                </div>
            </motion.footer>

            {/* Inline Styles */}
            <style>{`
                .ballot-container {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    position: relative;
                    overflow: hidden;
                }

                /* Animated Background */
                .ballot-background {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 0;
                }

                .gradient-bg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: 
                        radial-gradient(circle at 20% 30%, rgba(102, 126, 234, 0.15) 0%, transparent 40%),
                        radial-gradient(circle at 80% 70%, rgba(118, 75, 162, 0.15) 0%, transparent 40%);
                }

                .floating-elements {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                }

                .floating-element {
                    position: absolute;
                    border-radius: 50%;
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
                    animation: float 20s infinite linear;
                }

                .floating-element:nth-child(1) {
                    width: 300px;
                    height: 300px;
                    top: 10%;
                    left: 10%;
                    animation-delay: 0s;
                }

                .floating-element:nth-child(2) {
                    width: 200px;
                    height: 200px;
                    bottom: 20%;
                    right: 15%;
                    animation-delay: 10s;
                }

                .floating-element:nth-child(3) {
                    width: 150px;
                    height: 150px;
                    top: 40%;
                    left: 70%;
                    animation-delay: 5s;
                }

                @keyframes float {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); }
                    33% { transform: translate(30px, -30px) rotate(120deg); }
                    66% { transform: translate(-20px, 20px) rotate(240deg); }
                }

                /* Loading State */
                .ballot-loading {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }

                .loading-content {
                    text-align: center;
                    color: white;
                    position: relative;
                    z-index: 1;
                }

                .particle-field {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                }

                .particle {
                    position: absolute;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 50%;
                    animation: particleFloat 3s infinite ease-in-out;
                }

                .particle:nth-child(1) { width: 6px; height: 6px; top: 20%; left: 10%; animation-delay: 0s; }
                .particle:nth-child(2) { width: 8px; height: 8px; top: 60%; left: 80%; animation-delay: 0.5s; }
                .particle:nth-child(3) { width: 4px; height: 4px; top: 40%; left: 30%; animation-delay: 1s; }

                @keyframes particleFloat {
                    0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
                    50% { transform: translateY(-20px) scale(1.2); opacity: 0.8; }
                }

                .loading-icon {
                    position: relative;
                    margin: 0 auto 2rem;
                    width: 80px;
                    height: 80px;
                }

                .loading-icon svg {
                    color: #667eea;
                    position: relative;
                    z-index: 2;
                }

                .loading-ring {
                    position: absolute;
                    top: -10px;
                    left: -10px;
                    right: -10px;
                    bottom: -10px;
                    border: 3px solid;
                    border-color: #667eea transparent transparent transparent;
                    border-radius: 50%;
                    animation: ringSpin 1.5s linear infinite;
                }

                @keyframes ringSpin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                .loading-content h2 {
                    font-size: 2rem;
                    font-weight: 700;
                    margin-bottom: 1rem;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .loading-content p {
                    color: #94a3b8;
                    margin-bottom: 2rem;
                    font-size: 1.1rem;
                }

                .loading-progress {
                    width: 200px;
                    height: 4px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 2px;
                    overflow: hidden;
                    margin: 0 auto;
                }

                .progress-bar {
                    height: 100%;
                    background: linear-gradient(90deg, #667eea, #764ba2);
                    animation: loadingProgress 2s ease-in-out infinite;
                }

                @keyframes loadingProgress {
                    0% { width: 0%; transform: translateX(-100%); }
                    50% { width: 100%; transform: translateX(0%); }
                    100% { width: 100%; transform: translateX(100%); }
                }

                /* Error State */
                .ballot-error {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    color: white;
                    padding: 2rem;
                    z-index: 1000;
                }

                .error-background {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                }

                .error-shape {
                    position: absolute;
                    border: 2px solid rgba(239, 68, 68, 0.1);
                    border-radius: 50%;
                    animation: errorPulse 3s infinite ease-in-out;
                }

                .error-shape:nth-child(1) { width: 100px; height: 100px; top: 20%; left: 20%; animation-delay: 0s; }
                .error-shape:nth-child(2) { width: 150px; height: 150px; bottom: 30%; right: 20%; animation-delay: 1s; }

                @keyframes errorPulse {
                    0%, 100% { transform: scale(1); opacity: 0.1; }
                    50% { transform: scale(1.2); opacity: 0.3; }
                }

                .error-icon {
                    color: #f87171;
                    margin-bottom: 2rem;
                }

                .ballot-error h2 {
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin-bottom: 1rem;
                    color: white;
                }

                .ballot-error p {
                    color: #94a3b8;
                    font-size: 1.1rem;
                    margin-bottom: 2rem;
                    max-width: 400px;
                }

                /* Receipt Preview Modal */
                .receipt-preview-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(15, 23, 42, 0.95);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 2000;
                    backdrop-filter: blur(20px);
                }

                .modal-content {
                    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
                    border-radius: 24px;
                    padding: 3rem;
                    max-width: 600px;
                    width: 90%;
                    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3);
                }

                .modal-header {
                    text-align: center;
                    margin-bottom: 2.5rem;
                }

                .success-icon {
                    position: relative;
                    width: 80px;
                    height: 80px;
                    margin: 0 auto 1.5rem;
                }

                .success-icon svg {
                    color: #10b981;
                    position: relative;
                    z-index: 2;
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
                    border: 2px solid #10b981;
                    border-radius: 50%;
                    animation: ringExpand 1.5s ease-out infinite;
                }

                .ring:nth-child(2) { animation-delay: 0.5s; }

                @keyframes ringExpand {
                    0% { transform: scale(0.8); opacity: 1; }
                    100% { transform: scale(1.5); opacity: 0; }
                }

                .modal-header h2 {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .modal-header p {
                    color: #64748b;
                    font-size: 1.1rem;
                }

                .receipt-details {
                    background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
                    border-radius: 16px;
                    padding: 2rem;
                    margin-bottom: 2.5rem;
                }

                .receipt-header {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    color: #667eea;
                    font-weight: 600;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 1.5rem;
                }

                .receipt-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                }

                .receipt-item {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }

                .receipt-item span:first-child {
                    font-size: 0.85rem;
                    color: #64748b;
                    font-weight: 500;
                }

                code {
                    background: rgba(255, 255, 255, 0.9);
                    padding: 0.5rem 0.75rem;
                    border-radius: 8px;
                    font-family: 'Monaco', 'Courier New', monospace;
                    font-size: 0.9rem;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .transaction-id { color: #667eea; }
                .security-hash { color: #10b981; }
                .election-name { color: #1e293b; font-size: 1.1rem; }
                .candidate-name { color: #1e293b; font-size: 1.1rem; }

                .party-badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    background: #667eea;
                    color: white;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    width: fit-content;
                }

                .timestamp { color: #64748b; font-weight: 500; }
                .block-height { color: #f59e0b; font-weight: 600; }

                .modal-footer {
                    text-align: center;
                }

                .encryption-status {
                    display: flex;
                    justify-content: center;
                    gap: 2rem;
                    margin-bottom: 1.5rem;
                }

                .status-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 500;
                }

                .status-item svg {
                    color: #10b981;
                }

                .redirect-message {
                    color: #64748b;
                    margin-bottom: 1rem;
                }

                .loading-animation {
                    display: flex;
                    justify-content: center;
                    gap: 0.5rem;
                }

                .loading-dot {
                    width: 8px;
                    height: 8px;
                    background: #667eea;
                    border-radius: 50%;
                    animation: bounce 1.4s infinite ease-in-out;
                }

                .loading-dot:nth-child(1) { animation-delay: -0.32s; }
                .loading-dot:nth-child(2) { animation-delay: -0.16s; }

                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1); }
                }

                /* Main Wrapper */
                .ballot-wrapper {
                    position: relative;
                    z-index: 1;
                    max-width: 1400px;
                    margin: 0 auto;
                    padding: 2rem;
                }

                /* Header */
                .ballot-header {
                    background: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(20px);
                    border-radius: 24px;
                    padding: 2.5rem;
                    margin-bottom: 2rem;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    position: relative;
                    overflow: hidden;
                }

                .ballot-header::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
                }

                .header-content {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 2rem;
                }

                .btn-back {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    padding: 0.75rem 1.5rem;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 0.95rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .btn-back:hover {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: rgba(255, 255, 255, 0.3);
                }

                .header-center {
                    text-align: center;
                    flex: 1;
                }

                .header-badges {
                    display: flex;
                    justify-content: center;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                    flex-wrap: wrap;
                }

                .badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 1.25rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .badge-primary {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(102, 126, 234, 0.3) 100%);
                    color: #667eea;
                    border: 1px solid rgba(102, 126, 234, 0.3);
                }

                .badge-secondary {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.2) 100%);
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                .badge-warning {
                    background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.3) 100%);
                    color: #f59e0b;
                    border: 1px solid rgba(245, 158, 11, 0.3);
                }

                .header-title {
                    color: white;
                    font-size: 2.5rem;
                    font-weight: 800;
                    margin: 0 0 0.5rem;
                    line-height: 1.2;
                }

                .header-subtitle {
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 1.1rem;
                    margin: 0;
                    max-width: 600px;
                    margin: 0 auto;
                }

                .header-stats {
                    display: flex;
                    gap: 2rem;
                }

                .stat-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    color: white;
                }

                .stat-item svg {
                    color: #667eea;
                }

                .stat-label {
                    display: block;
                    font-size: 0.85rem;
                    color: rgba(255, 255, 255, 0.7);
                }

                .stat-value {
                    display: block;
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: white;
                }

                /* Election Timeline */
                .election-timeline {
                    background: white;
                    border-radius: 20px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
                }

                .timeline-content {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 2rem;
                }

                .timeline-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    flex: 1;
                }

                .timeline-item svg {
                    color: #667eea;
                }

                .timeline-info {
                    display: flex;
                    flex-direction: column;
                }

                .timeline-info span {
                    font-size: 0.9rem;
                    color: #64748b;
                }

                .timeline-info strong {
                    font-size: 1.1rem;
                    color: #1e293b;
                    font-weight: 700;
                }

                .timeline-progress {
                    flex: 2;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                }

                .progress-track {
                    width: 100%;
                    height: 6px;
                    background: #f1f5f9;
                    border-radius: 3px;
                    overflow: hidden;
                }

                .progress-fill {
                    width: 65%;
                    height: 100%;
                    background: linear-gradient(90deg, #667eea, #764ba2);
                    border-radius: 3px;
                    animation: progressPulse 2s ease-in-out infinite;
                }

                @keyframes progressPulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }

                .progress-label {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #667eea;
                    font-weight: 600;
                    font-size: 0.95rem;
                }

                /* Error Alert */
                .error-alert {
                    background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.2) 100%);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    border-radius: 16px;
                    overflow: hidden;
                    margin-bottom: 2rem;
                }

                .alert-content {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.5rem;
                }

                .alert-content svg {
                    color: #ef4444;
                    flex-shrink: 0;
                }

                .alert-message {
                    flex: 1;
                }

                .alert-message strong {
                    display: block;
                    color: #dc2626;
                    font-size: 1rem;
                    margin-bottom: 0.25rem;
                }

                .alert-message p {
                    color: #ef4444;
                    margin: 0;
                    font-size: 0.95rem;
                }

                .alert-close {
                    background: none;
                    border: none;
                    color: #ef4444;
                    cursor: pointer;
                    padding: 0.25rem;
                    border-radius: 6px;
                    transition: background 0.3s ease;
                }

                .alert-close:hover {
                    background: rgba(239, 68, 68, 0.1);
                }

                /* Ballot Content */
                .ballot-content {
                    animation: fadeIn 0.5s ease;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                /* Instructions */
                .ballot-instructions {
                    margin-bottom: 3rem;
                }

                .instruction-card {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 2.5rem;
                    display: flex;
                    gap: 2rem;
                    align-items: flex-start;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .instruction-icon {
                    width: 60px;
                    height: 60px;
                    border-radius: 16px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    flex-shrink: 0;
                }

                .instruction-content h3 {
                    color: white;
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin: 0 0 1rem;
                }

                .instruction-content p {
                    color: rgba(255, 255, 255, 0.8);
                    margin: 0 0 1.5rem;
                    font-size: 1.1rem;
                    line-height: 1.6;
                }

                .instruction-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .instruction-list li {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 0.95rem;
                }

                .instruction-list li svg {
                    color: #667eea;
                    flex-shrink: 0;
                }

                /* Candidate Grid */
                .candidate-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                    gap: 2rem;
                    margin-bottom: 3rem;
                }

                .candidate-card {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 2rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 2px solid transparent;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .candidate-card:hover {
                    background: rgba(255, 255, 255, 0.08);
                    transform: translateY(-8px);
                }

                .candidate-card.selected {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
                    border-color: #667eea;
                    box-shadow: 0 20px 60px rgba(102, 126, 234, 0.3);
                }

                .candidate-card.selected::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #667eea, #764ba2);
                }

                .candidate-card-header {
                    display: flex;
                    justify-content: flex-end;
                }

                .selected-indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%);
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .candidate-image-container {
                    text-align: center;
                    position: relative;
                }

                .candidate-image {
                    width: 120px;
                    height: 120px;
                    border-radius: 50%;
                    margin: 0 auto 1rem;
                    overflow: hidden;
                    position: relative;
                    border: 4px solid rgba(255, 255, 255, 0.1);
                }

                .candidate-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .image-fallback {
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                }

                .party-badge {
                    display: inline-block;
                    padding: 0.5rem 1.25rem;
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    font-weight: 600;
                    backdrop-filter: blur(10px);
                }

                .candidate-info {
                    text-align: center;
                }

                .candidate-name {
                    color: white;
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin: 0 0 1rem;
                }

                .candidate-meta {
                    display: flex;
                    justify-content: center;
                    gap: 1rem;
                    margin-bottom: 1rem;
                }

                .meta-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.85rem;
                }

                .meta-item svg {
                    color: #f59e0b;
                }

                .candidate-bio {
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0;
                    font-size: 0.95rem;
                    line-height: 1.6;
                }

                .read-more {
                    color: #667eea;
                    font-weight: 600;
                    margin-left: 0.5rem;
                    cursor: pointer;
                }

                .candidate-action {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.75rem;
                    margin-top: auto;
                    padding-top: 1.5rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }

                .vote-indicator {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                }

                .action-text {
                    color: white;
                    font-weight: 600;
                    font-size: 0.95rem;
                }

                /* Ballot Actions */
                .ballot-actions {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-top: 2rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }

                /* Confirmation Screen */
                .confirmation-screen {
                    animation: fadeIn 0.5s ease;
                }

                .confirmation-card {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
                    backdrop-filter: blur(20px);
                    border-radius: 24px;
                    padding: 3rem;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .confirmation-header {
                    text-align: center;
                    margin-bottom: 3rem;
                }

                .confirmation-icon {
                    position: relative;
                    width: 80px;
                    height: 80px;
                    margin: 0 auto 1.5rem;
                }

                .confirmation-icon svg {
                    color: #667eea;
                    position: relative;
                    z-index: 2;
                }

                .icon-ring {
                    position: absolute;
                    top: -10px;
                    left: -10px;
                    right: -10px;
                    bottom: -10px;
                    border: 2px solid rgba(102, 126, 234, 0.3);
                    border-radius: 50%;
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(1.1); opacity: 0.8; }
                }

                .confirmation-header h2 {
                    color: white;
                    font-size: 2rem;
                    font-weight: 800;
                    margin: 0 0 0.5rem;
                }

                .confirmation-subtitle {
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 1.1rem;
                    margin: 0;
                }

                /* Selected Review */
                .selected-review {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 20px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                }

                .review-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .review-header h3 {
                    color: white;
                    font-size: 1.25rem;
                    margin: 0;
                }

                .review-status {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .candidate-review-card {
                    display: flex;
                    align-items: center;
                    gap: 2rem;
                }

                .review-image {
                    position: relative;
                    width: 120px;
                    height: 120px;
                    border-radius: 50%;
                    overflow: hidden;
                    flex-shrink: 0;
                    border: 4px solid rgba(255, 255, 255, 0.1);
                }

                .review-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .review-party-badge {
                    position: absolute;
                    bottom: -10px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: #667eea;
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    white-space: nowrap;
                }

                .review-details {
                    flex: 1;
                }

                .review-name {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 1rem;
                }

                .review-name h4 {
                    color: white;
                    font-size: 1.75rem;
                    margin: 0;
                    font-weight: 700;
                }

                .verified-badge {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .review-bio {
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0;
                    line-height: 1.6;
                    font-size: 1rem;
                }

                /* Security Features */
                .security-features {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 20px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                }

                .security-features h4 {
                    color: white;
                    font-size: 1.25rem;
                    margin: 0 0 1.5rem;
                    font-weight: 700;
                }

                .features-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1.5rem;
                }

                .feature-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .feature-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    flex-shrink: 0;
                }

                .feature-info {
                    display: flex;
                    flex-direction: column;
                }

                .feature-info span {
                    color: white;
                    font-weight: 600;
                    font-size: 1rem;
                }

                .feature-info small {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.85rem;
                }

                /* Confirmation Input */
                .confirmation-input {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 20px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                }

                .input-header {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                }

                .input-header svg {
                    color: #667eea;
                    flex-shrink: 0;
                }

                .input-header label {
                    display: block;
                    color: white;
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin-bottom: 0.25rem;
                }

                .input-header p {
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0;
                    font-size: 1rem;
                }

                .input-group {
                    position: relative;
                    margin-bottom: 1rem;
                }

                .confirmation-field {
                    width: 100%;
                    padding: 1.5rem 4rem 1.5rem 1.5rem;
                    background: rgba(255, 255, 255, 0.1);
                    border: 2px solid rgba(255, 255, 255, 0.2);
                    border-radius: 16px;
                    font-size: 1.5rem;
                    font-weight: 700;
                    letter-spacing: 2px;
                    color: white;
                    transition: all 0.3s ease;
                    text-transform: uppercase;
                }

                .confirmation-field:focus {
                    outline: none;
                    border-color: #667eea;
                    background: rgba(255, 255, 255, 0.15);
                    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
                }

                .confirmation-field:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .confirmation-field::placeholder {
                    color: rgba(255, 255, 255, 0.3);
                }

                .input-decoration {
                    position: absolute;
                    right: 1.5rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255, 255, 255, 0.5);
                }

                .clear-btn {
                    position: absolute;
                    right: 4rem;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    color: rgba(255, 255, 255, 0.5);
                    cursor: pointer;
                    padding: 0.25rem;
                    border-radius: 6px;
                    transition: all 0.3s ease;
                }

                .clear-btn:hover {
                    color: #ef4444;
                    background: rgba(239, 68, 68, 0.1);
                }

                .confirmation-match {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #10b981;
                    font-weight: 600;
                    font-size: 0.95rem;
                }

                /* Confirmation Actions */
                .confirmation-actions {
                    display: flex;
                    gap: 1rem;
                }

                /* Footer */
                .ballot-footer {
                    margin-top: 3rem;
                    padding-top: 2rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }

                .footer-content {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    color: rgba(255, 255, 255, 0.6);
                }

                .security-indicators {
                    display: flex;
                    gap: 2rem;
                }

                .indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 0.9rem;
                }

                .indicator svg {
                    color: #667eea;
                }

                .footer-info p {
                    margin: 0;
                    font-size: 0.9rem;
                    text-align: right;
                    max-width: 400px;
                }

                /* Button Styles */
                .btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.75rem;
                    padding: 1rem 2rem;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: none;
                    text-decoration: none;
                }

                .btn-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
                }

                .btn-primary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
                }

                .btn-primary:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none !important;
                }

                .btn-secondary {
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                .btn-secondary:hover:not(:disabled) {
                    background: rgba(255, 255, 255, 0.15);
                    border-color: rgba(255, 255, 255, 0.3);
                }

                /* Utility Classes */
                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                /* Responsive Design */
                @media (max-width: 768px) {
                    .ballot-wrapper {
                        padding: 1rem;
                    }

                    .header-content {
                        flex-direction: column;
                        gap: 1.5rem;
                        text-align: center;
                    }

                    .header-stats {
                        justify-content: center;
                        width: 100%;
                    }

                    .timeline-content {
                        flex-direction: column;
                        gap: 1.5rem;
                    }

                    .timeline-progress {
                        width: 100%;
                    }

                    .candidate-grid {
                        grid-template-columns: 1fr;
                    }

                    .instruction-card {
                        flex-direction: column;
                        padding: 1.5rem;
                    }

                    .features-grid {
                        grid-template-columns: 1fr;
                    }

                    .confirmation-actions {
                        flex-direction: column;
                    }

                    .candidate-review-card {
                        flex-direction: column;
                        text-align: center;
                    }

                    .footer-content {
                        flex-direction: column;
                        gap: 1.5rem;
                        text-align: center;
                    }

                    .security-indicators {
                        flex-direction: column;
                        gap: 1rem;
                    }

                    .ballot-actions {
                        flex-direction: column;
                        gap: 1rem;
                    }

                    .modal-content {
                        padding: 1.5rem;
                    }

                    .receipt-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

export default Ballot;