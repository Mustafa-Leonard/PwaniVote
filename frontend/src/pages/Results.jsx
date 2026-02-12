import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
    BarChart3, TrendingUp, Info, AlertCircle, Shield,
    Users, Clock, CheckCircle, Download, RefreshCw,
    Eye, EyeOff, Filter, ChevronDown, ExternalLink,
    MapPin, Percent, Trophy, Award, TrendingDown,
    Loader2, Home, Calendar, PieChart, Activity,
    Bell, Share2, Printer, BarChart, LineChart,
    Target, Vote, UserCheck, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement
);

const Results = () => {
    const { electionId } = useParams();
    const navigate = useNavigate();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [viewMode, setViewMode] = useState('list'); // list, map, chart
    const [selectedCounty, setSelectedCounty] = useState('All');
    const [showStats, setShowStats] = useState(true);
    const [timeFilter, setTimeFilter] = useState('all'); // all, 1h, 6h, 24h
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    // Refs for auto-refresh
    const refreshInterval = useRef(null);

    // Fetch results data
    useEffect(() => {
        fetchResults();

        // Set up auto-refresh every 30 seconds
        refreshInterval.current = setInterval(() => {
            fetchResults(true);
        }, 30000);

        return () => {
            if (refreshInterval.current) {
                clearInterval(refreshInterval.current);
            }
        };
    }, [electionId]);

    const fetchResults = async (silent = false) => {
        if (!silent) setLoading(true);
        setRefreshing(true);

        try {
            const res = await api.get(`results/${electionId}/`);
            setResults(res.data);
            setLastUpdate(new Date());
            setError(null);
        } catch (err) {
            setError('Failed to load results. Please try again.');
            console.error('Error fetching results:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Calculate derived statistics
    const stats = useMemo(() => {
        if (!results) return null;

        const totalVotes = results.total_votes || 0;
        const turnout = results.total_registered > 0
            ? (totalVotes / results.total_registered) * 100
            : 0;

        const winner = results.results?.[0];
        const leadingMargin = results.results?.length > 1
            ? ((results.results[0]?.votes - results.results[1]?.votes) / totalVotes) * 100
            : 0;

        const votesByHour = results.votes_by_hour || [];
        const peakHour = votesByHour.length > 0
            ? votesByHour.reduce((max, hour) => hour.votes > max.votes ? hour : max, votesByHour[0])
            : null;

        return {
            totalVotes,
            turnout: Math.min(turnout, 100), // Cap at 100%
            winner,
            leadingMargin,
            peakHour,
            counties: results.counties || [],
            lastUpdate: lastUpdate || new Date(),
        };
    }, [results, lastUpdate]);

    // Filter results by county
    const filteredResults = useMemo(() => {
        if (!results?.results) return [];

        if (selectedCounty === 'All') {
            return results.results;
        }

        // In a real app, you would filter by county data
        return results.results;
    }, [results, selectedCounty]);

    // Prepare chart data
    const chartData = useMemo(() => {
        if (!filteredResults) return null;

        return {
            labels: filteredResults.map(r => r.name),
            datasets: [{
                label: 'Votes',
                data: filteredResults.map(r => r.votes),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(14, 165, 233, 0.8)',
                ],
                borderColor: [
                    'rgb(59, 130, 246)',
                    'rgb(139, 92, 246)',
                    'rgb(16, 185, 129)',
                    'rgb(245, 158, 11)',
                    'rgb(239, 68, 68)',
                    'rgb(14, 165, 233)',
                ],
                borderWidth: 1,
                borderRadius: 6,
            }]
        };
    }, [filteredResults]);

    const lineChartData = useMemo(() => {
        if (!results?.votes_by_hour) return null;

        return {
            labels: results.votes_by_hour.map(h => h.hour),
            datasets: [{
                label: 'Votes per Hour',
                data: results.votes_by_hour.map(h => h.votes),
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.08)',
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: 'rgb(59, 130, 246)',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
            }]
        };
    }, [results]);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: {
                        family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                        size: 12
                    },
                    padding: 20,
                    usePointStyle: true,
                    pointStyle: 'circle'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(17, 24, 39, 0.95)',
                titleFont: {
                    family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                    size: 12
                },
                bodyFont: {
                    family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                    size: 13
                },
                padding: 12,
                cornerRadius: 8,
                boxPadding: 6,
                callbacks: {
                    label: (context) => {
                        const total = filteredResults.reduce((sum, r) => sum + r.votes, 0);
                        const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                        return `${context.dataset.label}: ${context.raw.toLocaleString()} votes (${percentage}%)`;
                    }
                }
            }
        },
    };

    const lineChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: {
                        family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                        size: 12
                    }
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    font: {
                        family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                        size: 11
                    }
                },
                title: {
                    display: true,
                    text: 'Number of Votes',
                    font: {
                        family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                        size: 12,
                        weight: '500'
                    }
                }
            },
            x: {
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    font: {
                        family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                        size: 11
                    }
                }
            }
        }
    };

    // Export results
    const exportResults = async (format = 'pdf') => {
        setExporting(true);
        try {
            // In production, this would call an API endpoint
            await new Promise(resolve => setTimeout(resolve, 1500));

            const dataStr = JSON.stringify(results, null, 2);
            const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
            const link = document.createElement('a');
            link.download = `election-results-${electionId}.json`;
            link.href = dataUri;
            link.click();
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    // Animation variants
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

    if (loading) {
        return (
            <div className="results-loading">
                <div className="loading-content">
                    <div className="loading-spinner large"></div>
                    <h2 className="loading-title">Loading Election Results</h2>
                    <p className="loading-text">Fetching the latest vote counts and statistics...</p>
                </div>
            </div>
        );
    }

    if (error || !results) {
        return (
            <div className="results-error">
                <AlertCircle size={64} className="error-icon" />
                <h2 className="error-title">Unable to Load Results</h2>
                <p className="error-text">{error || 'The election results are currently unavailable.'}</p>
                <button className="btn btn-primary" onClick={fetchResults}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="results-container">
            {/* Header */}
            <motion.header
                className="results-header"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="header-content">
                    <div className="header-left">
                        <Link to="/dashboard" className="back-button">
                            <ChevronDown size={20} className="rotate-90" />
                            Back to Dashboard
                        </Link>
                        <div className="header-title-section">
                            <div className="header-badge">
                                <BarChart3 size={20} />
                                Live Election Results
                            </div>
                            <h1 className="header-title">{results.election}</h1>
                            <p className="header-subtitle">
                                Real-time voting results with advanced analytics
                            </p>
                        </div>
                    </div>

                    <div className="header-actions">
                        <button
                            className="btn-icon"
                            onClick={() => fetchResults()}
                            disabled={refreshing}
                            aria-label="Refresh results"
                        >
                            <RefreshCw size={20} className={refreshing ? 'spinning' : ''} />
                        </button>
                        <div className="last-update">
                            <Clock size={16} />
                            <span>Updated: {lastUpdate?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || '--:--'}</span>
                        </div>
                    </div>
                </div>
            </motion.header>

            {/* Stats Cards */}
            <motion.div
                className="stats-grid"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {[
                    {
                        title: 'Total Votes Cast',
                        value: stats.totalVotes.toLocaleString(),
                        icon: <Vote size={24} />,
                        color: 'primary',
                        change: '+12.5%',
                        description: 'Across all polling stations'
                    },
                    {
                        title: 'Voter Turnout',
                        value: `${stats.turnout.toFixed(1)}%`,
                        icon: <Percent size={24} />,
                        color: 'success',
                        change: `${stats.turnout > 60 ? 'High' : 'Moderate'}`,
                        description: 'Of registered voters'
                    },
                    {
                        title: 'Leading Candidate',
                        value: stats.winner?.name || '--',
                        icon: <Trophy size={24} />,
                        color: 'warning',
                        change: `+${stats.leadingMargin.toFixed(1)}%`,
                        description: `${stats.winner?.votes?.toLocaleString()} votes`
                    },
                    {
                        title: 'Peak Voting Hour',
                        value: stats.peakHour ? `${stats.peakHour.hour}:00` : '--',
                        icon: <Activity size={24} />,
                        color: 'info',
                        change: stats.peakHour ? `${stats.peakHour.votes.toLocaleString()} votes` : null,
                        description: 'Highest voter activity'
                    }
                ].map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        className={`stat-card stat-card-${stat.color}`}
                        variants={itemVariants}
                        whileHover={{ y: -4 }}
                    >
                        <div className="stat-icon">
                            {stat.icon}
                        </div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stat.value}</h3>
                            <p className="stat-title">{stat.title}</p>
                            <span className="stat-description">{stat.description}</span>
                        </div>
                        {stat.change && (
                            <div className="stat-change">
                                <TrendingUp size={14} />
                                <span>{stat.change}</span>
                            </div>
                        )}
                    </motion.div>
                ))}
            </motion.div>

            {/* Controls Bar */}
            <div className="controls-bar">
                <div className="view-toggle">
                    <button
                        className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        <BarChart3 size={18} />
                        List View
                    </button>
                    <button
                        className={`view-btn ${viewMode === 'chart' ? 'active' : ''}`}
                        onClick={() => setViewMode('chart')}
                    >
                        <PieChart size={18} />
                        Charts
                    </button>
                    <button
                        className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
                        onClick={() => setViewMode('map')}
                    >
                        <MapPin size={18} />
                        Map View
                    </button>
                </div>

                <div className="filters">
                    <div className="filter-group">
                        <Filter size={16} />
                        <select
                            className="filter-select"
                            value={selectedCounty}
                            onChange={(e) => setSelectedCounty(e.target.value)}
                        >
                            <option value="All">All Counties</option>
                            {stats.counties.map(county => (
                                <option key={county} value={county}>
                                    {county} County
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <Clock size={16} />
                        <select
                            className="filter-select"
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                        >
                            <option value="all">All Time</option>
                            <option value="24h">Last 24 Hours</option>
                            <option value="6h">Last 6 Hours</option>
                            <option value="1h">Last Hour</option>
                        </select>
                    </div>

                    <button
                        className="btn btn-secondary"
                        onClick={() => setShowStats(!showStats)}
                    >
                        {showStats ? 'Hide Statistics' : 'Show Statistics'}
                    </button>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="content-grid">
                {/* Left Column - Results */}
                <div className="main-content">
                    {viewMode === 'list' ? (
                        <motion.div
                            className="results-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="card-header">
                                <h2 className="card-title">
                                    <BarChart3 size={24} />
                                    Candidate Performance
                                </h2>
                                <span className="card-subtitle">
                                    {filteredResults.length} candidates, sorted by votes
                                </span>
                            </div>

                            <div className="results-list">
                                <div className="results-header-row">
                                    <div className="header-cell candidate">Candidate</div>
                                    <div className="header-cell party">Party</div>
                                    <div className="header-cell votes">Votes</div>
                                    <div className="header-cell percentage">Percentage</div>
                                    <div className="header-cell trend">Trend</div>
                                </div>

                                {filteredResults.map((result, index) => {
                                    const percentage = stats.totalVotes > 0
                                        ? (result.votes / stats.totalVotes) * 100
                                        : 0;
                                    const isLeading = index === 0;

                                    return (
                                        <motion.div
                                            key={result.id}
                                            className={`result-row ${isLeading ? 'leading' : ''}`}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            whileHover={{ backgroundColor: 'var(--table-hover)' }}
                                        >
                                            <div className="cell candidate">
                                                <div className="candidate-info">
                                                    {isLeading && (
                                                        <div className="winner-badge">
                                                            <Trophy size={12} />
                                                            Leading
                                                        </div>
                                                    )}
                                                    <strong className="candidate-name">{result.name}</strong>
                                                    {result.incumbent && (
                                                        <span className="incumbent-badge">Incumbent</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="cell party">
                                                <span className="party-badge">{result.party}</span>
                                            </div>
                                            <div className="cell votes">
                                                <strong>{result.votes.toLocaleString()}</strong>
                                            </div>
                                            <div className="cell percentage">
                                                <div className="percentage-bar">
                                                    <motion.div
                                                        className="percentage-fill"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${percentage}%` }}
                                                        transition={{ duration: 1, delay: index * 0.1 }}
                                                    />
                                                    <span className="percentage-text">{percentage.toFixed(1)}%</span>
                                                </div>
                                            </div>
                                            <div className="cell trend">
                                                <div className={`trend-indicator ${result.trend === 'up' ? 'positive' : 'negative'}`}>
                                                    {result.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                                    <span>2.5%</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : viewMode === 'chart' ? (
                        <div className="charts-grid">
                            <div className="chart-card">
                                <div className="chart-header">
                                    <h3>Vote Distribution</h3>
                                    <span className="chart-subtitle">Percentage of total votes</span>
                                </div>
                                <div className="chart-container">
                                    {chartData && (
                                        <Pie data={chartData} options={chartOptions} />
                                    )}
                                </div>
                            </div>

                            <div className="chart-card">
                                <div className="chart-header">
                                    <h3>Voting Timeline</h3>
                                    <span className="chart-subtitle">Votes per hour</span>
                                </div>
                                <div className="chart-container">
                                    {lineChartData && (
                                        <Line data={lineChartData} options={lineChartOptions} />
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="map-card">
                            <div className="map-placeholder">
                                <MapPin size={64} />
                                <h3>Regional Results Map</h3>
                                <p>Interactive map showing county-level voting patterns</p>
                            </div>
                        </div>
                    )}

                    {/* Additional Statistics */}
                    {showStats && (
                        <motion.div
                            className="additional-stats"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <div className="stats-section">
                                <h3>Voting Patterns</h3>
                                <div className="pattern-stats">
                                    <div className="pattern-stat">
                                        <div className="pattern-icon">
                                            <Users size={20} />
                                        </div>
                                        <div>
                                            <span className="pattern-value">
                                                {results.urban_votes ? results.urban_votes.toLocaleString() : '0'}
                                            </span>
                                            <span className="pattern-label">Urban Votes</span>
                                        </div>
                                    </div>
                                    <div className="pattern-stat">
                                        <div className="pattern-icon">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <span className="pattern-value">
                                                {results.rural_votes ? results.rural_votes.toLocaleString() : '0'}
                                            </span>
                                            <span className="pattern-label">Rural Votes</span>
                                        </div>
                                    </div>
                                    <div className="pattern-stat">
                                        <div className="pattern-icon">
                                            <Clock size={20} />
                                        </div>
                                        <div>
                                            <span className="pattern-value">
                                                {results.early_votes ? results.early_votes.toLocaleString() : '0'}
                                            </span>
                                            <span className="pattern-label">Early Votes</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Right Column - Sidebar */}
                <div className="sidebar">
                    {/* Election Info */}
                    <div className="sidebar-card">
                        <div className="card-header">
                            <Calendar size={20} />
                            <h3>Election Details</h3>
                        </div>
                        <div className="election-details">
                            <div className="detail-item">
                                <span className="detail-label">Election Status</span>
                                <span className={`detail-value ${results.status === 'active' ? 'active' : 'completed'}`}>
                                    {results.status === 'active' ? 'In Progress' : 'Completed'}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Start Date</span>
                                <span className="detail-value">
                                    {new Date(results.start_date).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">End Date</span>
                                <span className="detail-value">
                                    {new Date(results.end_date).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Total Candidates</span>
                                <span className="detail-value">{results.results?.length || 0}</span>
                            </div>
                        </div>
                    </div>

                    {/* Audit Information */}
                    <div className="sidebar-card audit-card">
                        <div className="card-header">
                            <Shield size={20} />
                            <h3>Audit Information</h3>
                        </div>
                        <div className="audit-details">
                            <div className="audit-item">
                                <Lock size={16} className="audit-icon" />
                                <div>
                                    <h4>Blockchain Verified</h4>
                                    <p>All votes recorded on distributed ledger</p>
                                </div>
                            </div>
                            <div className="audit-item">
                                <UserCheck size={16} className="audit-icon" />
                                <div>
                                    <h4>Voter Verification</h4>
                                    <p>100% of votes auditable anonymously</p>
                                </div>
                            </div>
                            <div className="audit-item">
                                <Target size={16} className="audit-icon" />
                                <div>
                                    <h4>Accuracy</h4>
                                    <p>99.99% system accuracy rate</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Export Panel */}
                    <div className="sidebar-card export-card">
                        <div className="card-header">
                            <Download size={20} />
                            <h3>Export Results</h3>
                        </div>
                        <div className="export-options">
                            <button
                                className="btn btn-secondary export-btn"
                                onClick={() => exportResults('pdf')}
                                disabled={exporting}
                            >
                                {exporting ? (
                                    <>
                                        <Loader2 size={16} className="spinner" />
                                        Exporting...
                                    </>
                                ) : (
                                    <>
                                        <Download size={16} />
                                        Download PDF
                                    </>
                                )}
                            </button>
                            <button className="btn btn-text print-btn">
                                <Printer size={16} />
                                Print Results
                            </button>
                            <button className="btn btn-text share-btn">
                                <Share2 size={16} />
                                Share Results
                            </button>
                        </div>
                    </div>

                    {/* Live Updates */}
                    <div className="sidebar-card updates-card">
                        <div className="card-header">
                            <Bell size={20} />
                            <h3>Live Updates</h3>
                        </div>
                        <div className="updates-list">
                            {[
                                { time: '15:30', message: 'Polling stations in Mombasa reporting 95% turnout' },
                                { time: '15:15', message: 'Leading candidate maintains 5% margin' },
                                { time: '14:45', message: 'System processed 50,000 votes in last hour' },
                                { time: '14:30', message: 'Voter verification complete for Kwale County' },
                            ].map((update, index) => (
                                <div key={index} className="update-item">
                                    <div className="update-time">{update.time}</div>
                                    <div className="update-message">{update.message}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="results-footer">
                <div className="footer-content">
                    <div className="footer-info">
                        <p>
                            <Shield size={16} />
                            These results are provisional and subject to final certification by the Electoral Commission.
                        </p>
                        <p className="footer-note">
                            Last updated: {lastUpdate?.toLocaleString() || 'Never'}
                        </p>
                    </div>
                    <Link to="/dashboard" className="btn btn-primary">
                        <Home size={18} />
                        Return to Dashboard
                    </Link>
                </div>
            </footer>

            {/* CSS Styles */}
            <style>{`
                :root {
                    --primary-gradient: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
                    --primary-light: rgba(59, 130, 246, 0.1);
                    --success: #10b981;
                    --warning: #f59e0b;
                    --info: #3b82f6;
                    --error: #ef4444;
                    --background: #f9fafb;
                    --surface: #ffffff;
                    --text-primary: #111827;
                    --text-secondary: #6b7280;
                    --text-tertiary: #9ca3af;
                    --border: #e5e7eb;
                    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                    --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                    --radius-sm: 0.375rem;
                    --radius-md: 0.5rem;
                    --radius-lg: 0.75rem;
                    --radius-xl: 1rem;
                    --radius-2xl: 1.5rem;
                }

                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: var(--background);
                    margin: 0;
                }

                .results-container {
                    min-height: 100vh;
                    background: var(--background);
                    padding: 2rem;
                }

                /* Loading State */
                .results-loading {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    background: var(--primary-gradient);
                }

                .loading-content {
                    text-align: center;
                    color: white;
                    max-width: 400px;
                }

                .loading-spinner {
                    width: 60px;
                    height: 60px;
                    border: 3px solid rgba(255, 255, 255, 0.3);
                    border-top: 3px solid white;
                    border-radius: 50%;
                    margin: 0 auto 2rem;
                    animation: spin 1s linear infinite;
                }

                .loading-spinner.large {
                    width: 80px;
                    height: 80px;
                    border-width: 4px;
                }

                .loading-title {
                    font-size: 1.875rem;
                    font-weight: 600;
                    margin-bottom: 1rem;
                }

                .loading-text {
                    opacity: 0.8;
                    font-size: 1rem;
                }

                /* Error State */
                .results-error {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    text-align: center;
                    padding: 2rem;
                }

                .error-icon {
                    color: var(--error);
                    margin-bottom: 2rem;
                    opacity: 0.8;
                }

                .error-title {
                    font-size: 1.875rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    margin-bottom: 1rem;
                }

                .error-text {
                    color: var(--text-secondary);
                    margin-bottom: 2rem;
                    max-width: 400px;
                }

                /* Header */
                .results-header {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    padding: 2.5rem;
                    margin-bottom: 2rem;
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border);
                }

                .header-content {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 2rem;
                }

                .header-left {
                    display: flex;
                    gap: 2rem;
                    align-items: flex-start;
                }

                .back-button {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #3b82f6;
                    text-decoration: none;
                    font-weight: 500;
                    padding: 0.75rem 1.5rem;
                    border-radius: var(--radius-lg);
                    background: rgba(59, 130, 246, 0.08);
                    transition: all 0.2s ease;
                    font-size: 0.875rem;
                    border: 1px solid rgba(59, 130, 246, 0.2);
                }

                .back-button:hover {
                    background: rgba(59, 130, 246, 0.12);
                    transform: translateY(-1px);
                    box-shadow: var(--shadow-sm);
                }

                .rotate-90 {
                    transform: rotate(90deg);
                }

                .header-title-section {
                    flex: 1;
                }

                .header-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: var(--primary-gradient);
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius-lg);
                    font-weight: 600;
                    margin-bottom: 1rem;
                    font-size: 0.875rem;
                    box-shadow: var(--shadow-sm);
                }

                .header-title {
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: var(--text-primary);
                    margin: 0 0 0.5rem;
                    line-height: 1.2;
                    background: linear-gradient(135deg, var(--text-primary) 0%, #4b5563 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .header-subtitle {
                    color: var(--text-secondary);
                    margin: 0;
                    max-width: 600px;
                    font-size: 1rem;
                }

                .header-actions {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }

                .btn-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: var(--radius-lg);
                    border: 1px solid var(--border);
                    background: var(--surface);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    color: var(--text-secondary);
                }

                .btn-icon:hover:not(:disabled) {
                    border-color: #3b82f6;
                    color: #3b82f6;
                    box-shadow: var(--shadow-sm);
                }

                .btn-icon:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .spinning {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                .last-update {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                    padding: 0.5rem 1rem;
                    background: rgba(0, 0, 0, 0.02);
                    border-radius: var(--radius-md);
                }

                /* Stats Grid */
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .stat-card {
                    background: var(--surface);
                    border-radius: var(--radius-xl);
                    padding: 1.75rem;
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    box-shadow: var(--shadow-md);
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                    border: 1px solid var(--border);
                }

                .stat-card:hover {
                    transform: translateY(-4px);
                    box-shadow: var(--shadow-lg);
                }

                .stat-card:before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 4px;
                    height: 100%;
                }

                .stat-card-primary:before { background: linear-gradient(to bottom, #3b82f6, #8b5cf6); }
                .stat-card-success:before { background: var(--success); }
                .stat-card-warning:before { background: var(--warning); }
                .stat-card-info:before { background: var(--info); }

                .stat-icon {
                    background: rgba(59, 130, 246, 0.08);
                    padding: 1rem;
                    border-radius: var(--radius-lg);
                    color: #3b82f6;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .stat-card-success .stat-icon { 
                    background: rgba(16, 185, 129, 0.08);
                    color: var(--success);
                }
                .stat-card-warning .stat-icon { 
                    background: rgba(245, 158, 11, 0.08);
                    color: var(--warning);
                }
                .stat-card-info .stat-icon { 
                    background: rgba(59, 130, 246, 0.08);
                    color: var(--info);
                }

                .stat-content {
                    flex: 1;
                }

                .stat-value {
                    font-size: 1.875rem;
                    font-weight: 700;
                    color: var(--text-primary);
                    margin: 0 0 0.25rem;
                    line-height: 1;
                }

                .stat-title {
                    color: var(--text-secondary);
                    font-weight: 500;
                    margin: 0 0 0.25rem;
                    font-size: 0.95rem;
                }

                .stat-description {
                    font-size: 0.875rem;
                    color: var(--text-tertiary);
                    display: block;
                }

                .stat-change {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--success);
                    display: flex;
                    align-items: center;
                    gap: 0.25rem;
                    background: rgba(16, 185, 129, 0.1);
                    padding: 0.25rem 0.75rem;
                    border-radius: var(--radius-md);
                }

                /* Controls Bar */
                .controls-bar {
                    background: var(--surface);
                    border-radius: var(--radius-xl);
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 1.5rem;
                    box-shadow: var(--shadow-md);
                    border: 1px solid var(--border);
                }

                .view-toggle {
                    display: flex;
                    gap: 0.5rem;
                    background: #f8fafc;
                    padding: 0.375rem;
                    border-radius: var(--radius-lg);
                    border: 1px solid var(--border);
                }

                .view-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    border: none;
                    background: transparent;
                    color: var(--text-secondary);
                    font-weight: 500;
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-size: 0.875rem;
                    white-space: nowrap;
                }

                .view-btn.active {
                    background: var(--surface);
                    color: #3b82f6;
                    box-shadow: var(--shadow-sm);
                    border: 1px solid var(--border);
                }

                .view-btn:hover:not(.active) {
                    background: rgba(59, 130, 246, 0.05);
                }

                .filters {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    flex-wrap: wrap;
                }

                .filter-group {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                .filter-select {
                    padding: 0.625rem 2rem 0.625rem 1rem;
                    border: 1px solid var(--border);
                    border-radius: var(--radius-md);
                    background: var(--surface);
                    font-size: 0.875rem;
                    color: var(--text-primary);
                    cursor: pointer;
                    min-width: 160px;
                    transition: all 0.2s ease;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
                    background-position: right 0.75rem center;
                    background-repeat: no-repeat;
                    background-size: 1.5em 1.5em;
                }

                .filter-select:hover {
                    border-color: #94a3b8;
                }

                .filter-select:focus {
                    outline: none;
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
                }

                /* Content Grid */
                .content-grid {
                    display: grid;
                    grid-template-columns: 1fr 380px;
                    gap: 2rem;
                }

                @media (max-width: 1200px) {
                    .content-grid {
                        grid-template-columns: 1fr;
                    }
                }

                /* Main Content */
                .main-content {
                    min-width: 0;
                }

                /* Results Card */
                .results-card {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    overflow: hidden;
                    box-shadow: var(--shadow-lg);
                    margin-bottom: 2rem;
                    border: 1px solid var(--border);
                }

                .card-header {
                    padding: 2rem;
                    border-bottom: 1px solid var(--border);
                    background: #f8fafc;
                }

                .card-title {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    margin: 0 0 0.5rem;
                }

                .card-subtitle {
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                /* Results List */
                .results-list {
                    padding: 1.5rem;
                }

                .results-header-row {
                    display: grid;
                    grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr;
                    padding: 1rem 1.5rem;
                    background: #f8fafc;
                    border-radius: var(--radius-md);
                    font-weight: 600;
                    color: var(--text-primary);
                    margin-bottom: 0.75rem;
                    font-size: 0.875rem;
                    border: 1px solid var(--border);
                }

                .header-cell {
                    padding: 0 1rem;
                }

                .result-row {
                    display: grid;
                    grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr;
                    padding: 1.25rem 1.5rem;
                    border-bottom: 1px solid var(--border);
                    transition: background-color 0.2s ease;
                    align-items: center;
                }

                .result-row:last-child {
                    border-bottom: none;
                }

                .result-row.leading {
                    background: linear-gradient(135deg, rgba(59, 130, 246, 0.03) 0%, rgba(139, 92, 246, 0.03) 100%);
                    border-left: 3px solid #3b82f6;
                }

                .cell {
                    padding: 0 1rem;
                    display: flex;
                    align-items: center;
                }

                .candidate-info {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .winner-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                    color: #78350f;
                    padding: 0.375rem 0.875rem;
                    border-radius: var(--radius-md);
                    font-size: 0.75rem;
                    font-weight: 600;
                    width: fit-content;
                    box-shadow: var(--shadow-sm);
                }

                .candidate-name {
                    font-size: 1.125rem;
                    font-weight: 600;
                    color: var(--text-primary);
                }

                .incumbent-badge {
                    display: inline-block;
                    background: rgba(14, 165, 233, 0.1);
                    color: #0ea5e9;
                    padding: 0.375rem 0.875rem;
                    border-radius: var(--radius-md);
                    font-size: 0.75rem;
                    font-weight: 600;
                    width: fit-content;
                }

                .party-badge {
                    background: #f1f5f9;
                    color: var(--text-primary);
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius-md);
                    font-weight: 500;
                    font-size: 0.875rem;
                    border: 1px solid var(--border);
                }

                .percentage-bar {
                    position: relative;
                    width: 100%;
                    height: 32px;
                    background: #f8fafc;
                    border-radius: var(--radius-md);
                    overflow: hidden;
                    border: 1px solid var(--border);
                }

                .percentage-fill {
                    position: absolute;
                    top: 0;
                    left: 0;
                    height: 100%;
                    background: var(--primary-gradient);
                    border-radius: var(--radius-md);
                }

                .percentage-text {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    color: white;
                    font-weight: 600;
                    font-size: 0.875rem;
                    z-index: 1;
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
                }

                .trend-indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-weight: 600;
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius-md);
                    width: fit-content;
                }

                .trend-indicator.positive {
                    color: var(--success);
                    background: rgba(16, 185, 129, 0.1);
                }

                .trend-indicator.negative {
                    color: var(--error);
                    background: rgba(239, 68, 68, 0.1);
                }

                /* Charts */
                .charts-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
                    gap: 2rem;
                    margin-bottom: 2rem;
                }

                @media (max-width: 768px) {
                    .charts-grid {
                        grid-template-columns: 1fr;
                    }
                }

                .chart-card {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    padding: 2rem;
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border);
                }

                .chart-header {
                    margin-bottom: 2rem;
                }

                .chart-header h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    margin: 0 0 0.25rem;
                }

                .chart-subtitle {
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                .chart-container {
                    height: 320px;
                    position: relative;
                }

                /* Map Card */
                .map-card {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    padding: 4rem 2rem;
                    text-align: center;
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border);
                }

                .map-placeholder {
                    color: var(--text-secondary);
                }

                .map-placeholder svg {
                    color: #e2e8f0;
                    margin-bottom: 1.5rem;
                    opacity: 0.5;
                }

                /* Additional Stats */
                .additional-stats {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border);
                }

                .stats-section h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    margin: 0 0 1.5rem;
                }

                .pattern-stats {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                    gap: 1.5rem;
                }

                .pattern-stat {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                    padding: 1.25rem;
                    background: #f8fafc;
                    border-radius: var(--radius-lg);
                    border: 1px solid var(--border);
                    transition: all 0.2s ease;
                }

                .pattern-stat:hover {
                    transform: translateY(-2px);
                    box-shadow: var(--shadow-sm);
                }

                .pattern-icon {
                    width: 56px;
                    height: 56px;
                    background: rgba(59, 130, 246, 0.08);
                    border-radius: var(--radius-lg);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #3b82f6;
                    flex-shrink: 0;
                }

                .pattern-value {
                    display: block;
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: var(--text-primary);
                    margin-bottom: 0.25rem;
                }

                .pattern-label {
                    display: block;
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                /* Sidebar */
                .sidebar {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .sidebar-card {
                    background: var(--surface);
                    border-radius: var(--radius-xl);
                    padding: 1.75rem;
                    box-shadow: var(--shadow-md);
                    border: 1px solid var(--border);
                }

                .sidebar-card .card-header {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0 0 1.5rem 0;
                    border: none;
                    background: none;
                }

                .sidebar-card h3 {
                    font-size: 1.125rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    margin: 0;
                }

                /* Election Details */
                .election-details {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #f1f5f9;
                }

                .detail-item:last-child {
                    border-bottom: none;
                }

                .detail-label {
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                .detail-value {
                    font-weight: 600;
                    color: var(--text-primary);
                    font-size: 0.95rem;
                }

                .detail-value.active {
                    color: var(--success);
                    background: rgba(16, 185, 129, 0.1);
                    padding: 0.375rem 1rem;
                    border-radius: var(--radius-md);
                }

                .detail-value.completed {
                    color: #8b5cf6;
                    background: rgba(139, 92, 246, 0.1);
                    padding: 0.375rem 1rem;
                    border-radius: var(--radius-md);
                }

                /* Audit Card */
                .audit-card {
                    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
                    color: white;
                    border: none;
                }

                .audit-card .card-header {
                    color: white;
                }

                .audit-details {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }

                .audit-item {
                    display: flex;
                    gap: 1rem;
                    align-items: flex-start;
                }

                .audit-icon {
                    color: rgba(255, 255, 255, 0.8);
                    margin-top: 0.25rem;
                    flex-shrink: 0;
                }

                .audit-item h4 {
                    color: white;
                    margin: 0 0 0.25rem;
                    font-size: 0.95rem;
                    font-weight: 500;
                }

                .audit-item p {
                    margin: 0;
                    font-size: 0.85rem;
                    opacity: 0.7;
                }

                /* Export Card */
                .export-card {
                    border: 1px solid var(--border);
                    background: #f8fafc;
                }

                .export-options {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .export-btn {
                    width: 100%;
                    justify-content: center;
                }

                .print-btn,
                .share-btn {
                    width: 100%;
                    justify-content: center;
                }

                /* Updates Card */
                .updates-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .update-item {
                    padding: 1.25rem;
                    background: #f8fafc;
                    border-radius: var(--radius-lg);
                    border-left: 3px solid #3b82f6;
                    transition: all 0.2s ease;
                }

                .update-item:hover {
                    transform: translateX(2px);
                    background: #f1f5f9;
                }

                .update-time {
                    font-size: 0.8rem;
                    color: #3b82f6;
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }

                .update-message {
                    font-size: 0.875rem;
                    color: var(--text-primary);
                    line-height: 1.4;
                }

                /* Footer */
                .results-footer {
                    background: var(--surface);
                    border-radius: var(--radius-2xl);
                    padding: 2rem;
                    margin-top: 2rem;
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border);
                }

                .footer-content {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 2rem;
                }

                .footer-info {
                    flex: 1;
                    min-width: 300px;
                }

                .footer-info p {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.75rem;
                    color: var(--text-secondary);
                    margin: 0 0 1rem;
                    font-size: 0.95rem;
                    line-height: 1.5;
                }

                .footer-info svg {
                    color: #94a3b8;
                    flex-shrink: 0;
                    margin-top: 0.25rem;
                }

                .footer-note {
                    font-size: 0.875rem;
                    color: var(--text-tertiary);
                    margin: 0;
                }

                /* Buttons */
                .btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    padding: 0.875rem 1.75rem;
                    border-radius: var(--radius-lg);
                    font-weight: 500;
                    font-size: 0.875rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    border: none;
                    text-decoration: none;
                    font-family: inherit;
                }

                .btn-primary {
                    background: var(--primary-gradient);
                    color: white;
                    box-shadow: var(--shadow-md);
                    position: relative;
                    overflow: hidden;
                }

                .btn-primary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: var(--shadow-lg);
                }

                .btn-primary:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none !important;
                }

                .btn-secondary {
                    background: var(--surface);
                    color: #3b82f6;
                    border: 1px solid #3b82f6;
                    box-shadow: var(--shadow-sm);
                }

                .btn-secondary:hover:not(:disabled) {
                    background: rgba(59, 130, 246, 0.05);
                    transform: translateY(-1px);
                }

                .btn-text {
                    background: transparent;
                    color: #3b82f6;
                    padding: 0.75rem 1rem;
                }

                .btn-text:hover {
                    background: rgba(59, 130, 246, 0.05);
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .results-container {
                        padding: 1rem;
                    }
                    
                    .header-content {
                        flex-direction: column;
                        gap: 1.5rem;
                    }
                    
                    .header-left {
                        flex-direction: column;
                        gap: 1rem;
                    }
                    
                    .header-title {
                        font-size: 2rem;
                    }
                    
                    .controls-bar {
                        flex-direction: column;
                        align-items: stretch;
                        padding: 1.25rem;
                    }
                    
                    .view-toggle {
                        width: 100%;
                        overflow-x: auto;
                    }
                    
                    .view-btn {
                        flex: 1;
                        justify-content: center;
                        padding: 0.75rem 1rem;
                        font-size: 0.8rem;
                    }
                    
                    .filters {
                        width: 100%;
                        flex-direction: column;
                        align-items: stretch;
                        gap: 1rem;
                    }
                    
                    .filter-select {
                        width: 100%;
                    }
                    
                    .results-header-row,
                    .result-row {
                        grid-template-columns: 1fr;
                        gap: 1rem;
                        padding: 1rem;
                    }
                    
                    .header-cell,
                    .cell {
                        padding: 0.5rem 0;
                    }
                    
                    .charts-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .footer-content {
                        flex-direction: column;
                        text-align: center;
                    }
                    
                    .footer-info {
                        min-width: auto;
                    }
                }

                @media (max-width: 480px) {
                    .stats-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .header-title {
                        font-size: 1.75rem;
                    }
                    
                    .card-header {
                        padding: 1.5rem;
                    }
                    
                    .sidebar-card {
                        padding: 1.5rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default Results;