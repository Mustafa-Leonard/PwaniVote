/**
 * Download voter guide by opening a printable version
 * Users can then print to PDF using browser's print function (Ctrl+P)
 */
export const downloadVoterGuide = () => {
    // Create a new window with printable content
    const guideContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PwaniVote Voter Guide</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: white;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #667eea;
        }
        .logo {
            font-size: 36px;
            font-weight: 900;
            color: #1a237e;
            margin-bottom: 10px;
        }
        .logo span {
            color: #667eea;
        }
        .subtitle {
            font-size: 24px;
            color: #667eea;
            margin-bottom: 10px;
        }
        .date {
            font-size: 12px;
            color: #999;
        }
        
        h2 {
            color: #1a237e;
            margin-top: 30px;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 2px solid #667eea;
            page-break-after: avoid;
        }
        h3 {
            color: #475569;
            margin-top: 20px;
            margin-bottom: 10px;
            font-weight: 600;
        }
        p {
            margin-bottom: 12px;
            text-align: justify;
        }
        ul, ol {
            margin-left: 20px;
            margin-bottom: 12px;
        }
        li {
            margin-bottom: 8px;
        }
        .important {
            background: #fee2e2;
            border-left: 4px solid #dc2626;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .important strong {
            color: #dc2626;
        }
        .section {
            page-break-inside: avoid;
        }
        .toc {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .toc ol {
            margin-left: 20px;
        }
        .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 2px solid #e2e8f0;
            text-align: center;
            font-size: 11px;
            color: #999;
        }
        
        @media print {
            body {
                background: white;
            }
            .container {
                max-width: 100%;
                padding: 20px;
            }
            h2 {
                page-break-after: avoid;
            }
            .section {
                page-break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo"><span>PWANI</span>VOTE</div>
            <div class="subtitle">Voter Guide 2026</div>
            <div class="date">A Comprehensive Guide to Voting on the PwaniVote Platform</div>
        </div>

        <h2>Table of Contents</h2>
        <div class="toc">
            <ol>
                <li>Getting Started</li>
                <li>Creating Your Account</li>
                <li>Finding Elections</li>
                <li>Voter Registration & Verification</li>
                <li>How to Vote</li>
                <li>Submitting Your Ballot</li>
                <li>Voting Receipt</li>
                <li>Checking Results</li>
                <li>Security & Privacy</li>
                <li>Frequently Asked Questions</li>
            </ol>
        </div>

        <div class="section">
            <h2>1. Getting Started</h2>
            <p>Welcome to PwaniVote, a secure and transparent digital voting platform. This guide will walk you through every step of the voting process to ensure you have a smooth and confident voting experience.</p>
            <p>To use PwaniVote, you will need:</p>
            <ul>
                <li>A valid voter registration number</li>
                <li>Internet access (mobile or computer)</li>
                <li>A valid email address</li>
            </ul>
        </div>

        <div class="section">
            <h2>2. Creating Your Account</h2>
            <h3>Step 1:</h3>
            <p>Visit the PwaniVote login page at www.pwanivote.election</p>
            <h3>Step 2:</h3>
            <p>Click "Create Account" or "Register"</p>
            <h3>Step 3:</h3>
            <p>Enter your voter registration number and national ID number</p>
            <h3>Step 4:</h3>
            <p>Create a strong password (at least 8 characters with numbers and symbols)</p>
            <h3>Step 5:</h3>
            <p>Verify your email address by clicking the link sent to your email</p>
            <h3>Step 6:</h3>
            <p>Your account is ready! Log in with your credentials</p>
        </div>

        <div class="section">
            <h2>3. Finding Elections</h2>
            <p>Once logged in, you'll see the Elections page showing all available elections:</p>
            <ul>
                <li><strong>Active Elections:</strong> Elections currently open for voting</li>
                <li><strong>Past Elections:</strong> Completed elections with published results</li>
                <li><strong>Upcoming Elections:</strong> Elections scheduled for future dates</li>
            </ul>
            <p>Each election card shows:</p>
            <ul>
                <li>Election title and description</li>
                <li>Election dates (start and end times)</li>
                <li>Number of candidates</li>
                <li>Status (Active, Upcoming, Closed)</li>
            </ul>
        </div>

        <div class="section">
            <h2>4. Voter Registration & Verification</h2>
            <p>Before you can vote, your account must be verified by election officials:</p>
            <ul>
                <li>Your registration information is checked against official voter rolls</li>
                <li>Your account will show status: "Pending Verification", "Verified", or "Rejected"</li>
                <li>You cannot vote until your account is verified</li>
                <li>Verification typically takes 1-2 business days</li>
                <li>You'll receive an email notification when your account is verified</li>
            </ul>
        </div>

        <div class="section">
            <h2>5. How to Vote</h2>
            <h3>Step 1:</h3>
            <p>Navigate to the election you wish to vote in</p>
            <h3>Step 2:</h3>
            <p>Click "View Candidates" to see all candidates in the election</p>
            <h3>Step 3:</h3>
            <p>Review candidate information and platforms</p>
            <h3>Step 4:</h3>
            <p>Click "Vote for this candidate" next to your preferred candidate</p>
            <h3>Step 5:</h3>
            <p>Review your selection and confirm your choice</p>
            <div class="important">
                <strong>Important:</strong> Once you submit your vote, it cannot be changed. Please review carefully before confirming.
            </div>
        </div>

        <div class="section">
            <h2>6. Submitting Your Ballot</h2>
            <p>After selecting your candidate:</p>
            <ul>
                <li>Review the confirmation screen with your selection</li>
                <li>You will be asked "Are you sure?" one final time</li>
                <li>Click "Submit Ballot" to cast your vote</li>
                <li>Your vote is immediately encrypted and submitted to secure servers</li>
                <li>You will receive confirmation that your vote was recorded</li>
            </ul>
            <div class="important">
                <strong>⚠️ IMPORTANT:</strong> You can only vote ONCE per election. Multiple votes will be detected and rejected.
            </div>
        </div>

        <div class="section">
            <h2>7. Voting Receipt</h2>
            <p>After successfully voting, you will receive a voting receipt:</p>
            <ul>
                <li>The receipt contains a unique receipt number for your vote</li>
                <li>It shows the election name and timestamp</li>
                <li>It does NOT show who you voted for (maintaining your privacy)</li>
                <li>You can download and print your receipt for your records</li>
                <li>Keep your receipt number if you need to verify your vote later</li>
            </ul>
        </div>

        <div class="section">
            <h2>8. Checking Results</h2>
            <p>View election results:</p>
            <ul>
                <li><strong>During Voting:</strong> Live results are updated in real-time</li>
                <li><strong>Vote Counts:</strong> See the number of votes each candidate has received</li>
                <li><strong>Vote Percentages:</strong> See the percentage of votes each candidate has</li>
                <li><strong>After Voting Closes:</strong> Final results are certified and displayed</li>
                <li>Results are transparent and can be verified by election observers</li>
            </ul>
        </div>

        <div class="section">
            <h2>9. Security & Privacy</h2>
            <h3>Your vote is completely secure and private:</h3>
            <ul>
                <li>All data transmitted over encrypted connections (HTTPS)</li>
                <li>Your password is securely hashed and never stored in plain text</li>
                <li>Your vote is separated from your identity (end-to-end encryption)</li>
                <li>No one can see who you voted for</li>
                <li>Election officials can only see vote totals, never individual votes</li>
                <li>All voting transactions are audited and logged</li>
            </ul>
            <h3>Account Security Tips:</h3>
            <ul>
                <li>Never share your password with anyone</li>
                <li>Use a unique password not used on other websites</li>
                <li>Always log out after voting</li>
                <li>Do not use public WiFi for voting (use mobile data or home WiFi)</li>
                <li>Enable two-factor authentication if available</li>
            </ul>
        </div>

        <div class="section">
            <h2>10. Frequently Asked Questions</h2>
            
            <h3>Q: What if I accidentally vote for the wrong candidate?</h3>
            <p>A: Once your vote is submitted, it cannot be changed. You can only vote once per election. Please review carefully before confirming.</p>

            <h3>Q: Can poll officers see who I voted for?</h3>
            <p>A: No. Your vote is completely private and confidential. Election officials cannot see your individual vote, only aggregate vote totals.</p>

            <h3>Q: What happens if I forget my password?</h3>
            <p>A: Click "Forgot Password" on the login page. You'll receive an email with instructions to reset your password.</p>

            <h3>Q: Can I vote from my phone?</h3>
            <p>A: Yes! PwaniVote is mobile-friendly. You can vote from any device with internet access.</p>

            <h3>Q: How long are the results available?</h3>
            <p>A: Results are available indefinitely for transparency and auditing purposes.</p>

            <h3>Q: Who do I contact if I have issues or questions?</h3>
            <p>A: Use the Help section on PwaniVote or contact support at support@pwanivote.election</p>
        </div>

        <div class="footer">
            <p>PwaniVote - Secure Digital Voting Platform</p>
            <p>Version 1.0 | 2026</p>
            <p>For more information, visit www.pwanivote.election</p>
        </div>
    </div>

    <script>
        // Auto-open print dialog when page loads
        window.addEventListener('load', function() {
            // Give browser time to render
            setTimeout(function() {
                window.print();
            }, 500);
        });
    </script>
</body>
</html>
    `;

    // Create blob and open in new window
    const blob = new Blob([guideContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const newWindow = window.open(url, '_blank');
    
    if (newWindow) {
        newWindow.focus();
    } else {
        alert('Please allow pop-ups to download the voter guide');
    }
};
