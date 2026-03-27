import React, { useState } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Activity, Shield, Clock, Users } from 'lucide-react';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  .ms-page {
    min-height: 100vh;
    background: #f5f7fa;
    font-family: 'Plus Jakarta Sans', sans-serif;
    display: flex;
    align-items: stretch;
  }

  /* ── LEFT SIDE ─────────────────────────────── */
  .ms-left {
    position: relative;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 2.8rem 3.2rem;
    overflow: hidden;
    border-right: 1px solid #eaecf0;
  }

  .ms-left::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(26,86,219,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(26,86,219,0.04) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }

  .ms-left::after {
    content: '';
    position: absolute;
    top: -120px; right: -120px;
    width: 380px; height: 380px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(26,86,219,0.07) 0%, transparent 70%);
    pointer-events: none;
  }

  .ms-brand {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ms-brand-logo {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, #1a56db, #3b82f6);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 14px rgba(26,86,219,0.32);
  }

  .ms-brand-name {
    font-size: 1.35rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.4px;
  }

  .ms-brand-name span { color: #1a56db; }

  .ms-hero {
    position: relative;
    z-index: 1;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 2rem 0;
  }

  .ms-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #eff6ff;
    color: #1a56db;
    font-size: 0.73rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    padding: 5px 12px;
    border-radius: 30px;
    margin-bottom: 1.4rem;
    width: fit-content;
    border: 1px solid #dbeafe;
  }

  .ms-eyebrow-dot {
    width: 6px; height: 6px;
    background: #1a56db;
    border-radius: 50%;
    animation: ms-pulse 2s infinite;
  }

  @keyframes ms-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(0.65); }
  }

  .ms-headline {
    font-size: 2.55rem;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.18;
    letter-spacing: -1.2px;
    margin-bottom: 1rem;
  }

  .ms-headline em {
    font-style: normal;
    color: #1a56db;
    position: relative;
  }

  .ms-sub {
    font-size: 0.96rem;
    color: #64748b;
    line-height: 1.68;
    max-width: 340px;
    margin-bottom: 2.4rem;
  }

  .ms-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 11px;
    max-width: 370px;
  }

  .ms-stat {
    background: #f8fafc;
    border: 1.5px solid #eef2f7;
    border-radius: 14px;
    padding: 15px 16px;
    display: flex;
    align-items: flex-start;
    gap: 11px;
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
    cursor: default;
  }

  .ms-stat:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(15,23,42,0.07);
  }

  .ms-stat.blue:hover  { border-color: #bfdbfe; }
  .ms-stat.amber:hover { border-color: #fde68a; }
  .ms-stat.green:hover { border-color: #bbf7d0; }
  .ms-stat.red:hover   { border-color: #fecaca; }

  .ms-stat-icon {
    width: 32px; height: 32px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }

  .ms-stat.blue  .ms-stat-icon { background: #eff6ff; }
  .ms-stat.amber .ms-stat-icon { background: #fffbeb; }
  .ms-stat.green .ms-stat-icon { background: #f0fdf4; }
  .ms-stat.red   .ms-stat-icon { background: #fef2f2; }

  .ms-stat-label { font-size: 0.7rem; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
  .ms-stat-val   { font-size: 1rem; color: #0f172a; font-weight: 700; margin-top: 2px; }

  .ms-left-footer {
    position: relative;
    z-index: 1;
    font-size: 0.77rem;
    color: #b0bec5;
  }

  /* ── RIGHT SIDE ─────────────────────────────── */
  .ms-right {
    background: linear-gradient(145deg, #f0f4ff 0%, #f5f7fa 50%, #f0fdf4 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2.5rem 1.5rem;
    position: relative;
    overflow: hidden;
  }

  .ms-right::before {
    content: '';
    position: absolute;
    bottom: -80px; right: -80px;
    width: 360px; height: 360px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%);
    pointer-events: none;
  }

  .ms-right::after {
    content: '';
    position: absolute;
    top: -60px; left: -60px;
    width: 240px; height: 240px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%);
    pointer-events: none;
  }

  .ms-card-wrap {
    width: 100%;
    max-width: 430px;
    position: relative;
    z-index: 1;
    animation: ms-card-in 0.5s cubic-bezier(0.22,1,0.36,1) both;
  }

  @keyframes ms-card-in {
    from { opacity: 0; transform: translateY(26px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .ms-card {
    background: #ffffff !important;
    border: 1.5px solid #e8edf3 !important;
    border-radius: 22px !important;
    box-shadow: 0 10px 50px rgba(15,23,42,0.10), 0 1px 4px rgba(15,23,42,0.05) !important;
    overflow: hidden;
  }

  .ms-card-top-bar {
    height: 4px;
    background: linear-gradient(90deg, #1a56db 0%, #3b82f6 40%, #10b981 70%, #f59e0b 100%);
  }

  .ms-card-body {
    padding: 2.4rem !important;
  }

  .ms-form-icon {
    width: 48px; height: 48px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    border-radius: 13px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 1.1rem;
    box-shadow: 0 2px 8px rgba(26,86,219,0.12);
  }

  .ms-form-title {
    font-size: 1.55rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.5px;
    margin: 0 0 0.3rem;
  }

  .ms-form-sub {
    font-size: 0.875rem;
    color: #64748b;
    margin-bottom: 1.8rem;
    line-height: 1.5;
  }

  .ms-label {
    font-size: 0.78rem !important;
    font-weight: 700 !important;
    color: #374151 !important;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 7px !important;
  }

  .ms-input {
    height: 48px !important;
    border: 1.5px solid #e2e8f0 !important;
    border-radius: 11px !important;
    font-size: 0.92rem !important;
    color: #0f172a !important;
    background: #f8fafc !important;
    padding-left: 14px !important;
    transition: all 0.18s !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
  }

  .ms-input:focus {
    border-color: #1a56db !important;
    background: #ffffff !important;
    box-shadow: 0 0 0 3.5px rgba(26,86,219,0.12) !important;
    outline: none !important;
  }

  .ms-input::placeholder { color: #b0bec5 !important; }

  .ms-btn {
    height: 50px !important;
    background: linear-gradient(135deg, #1a56db 0%, #2563eb 100%) !important;
    border: none !important;
    border-radius: 12px !important;
    font-weight: 700 !important;
    font-size: 0.95rem !important;
    letter-spacing: 0.2px !important;
    box-shadow: 0 4px 16px rgba(26,86,219,0.3) !important;
    transition: transform 0.18s, box-shadow 0.18s !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
  }

  .ms-btn:hover:not(:disabled) {
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 28px rgba(26,86,219,0.38) !important;
  }

  .ms-btn:active:not(:disabled) { transform: translateY(0) !important; }
  .ms-btn:disabled { opacity: 0.65 !important; }

  .ms-sep {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 1.3rem 0 1rem;
    color: #cbd5e1;
    font-size: 0.78rem;
    font-weight: 600;
  }

  .ms-sep::before, .ms-sep::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e8edf3;
  }

  .ms-footer-link {
    text-align: center;
    font-size: 0.875rem;
    color: #64748b;
  }

  .ms-footer-link a {
    color: #1a56db !important;
    font-weight: 700;
    text-decoration: none !important;
  }

  .ms-footer-link a:hover { text-decoration: underline !important; }

  .ms-trust-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    margin-top: 1.5rem;
    padding-top: 1.2rem;
    border-top: 1px solid #f1f5f9;
  }

  .ms-trust-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.73rem;
    color: #94a3b8;
    font-weight: 600;
  }

  .ms-alert {
    border: none !important;
    border-radius: 10px !important;
    font-size: 0.86rem !important;
    padding: 10px 14px !important;
    margin-bottom: 1.2rem !important;
  }

  .ms-mobile-brand { display: none; }

  @media (max-width: 767px) {
    .ms-right {
      background: #f5f7fa;
      align-items: flex-start;
      padding-top: 3rem;
    }
    .ms-mobile-brand {
      display: flex;
      align-items: center;
      gap: 9px;
      margin-bottom: 1.6rem;
    }
  }
`;

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        login(data.token, data.user);
        navigate('/');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="ms-page">
        <Container fluid className="p-0 d-flex flex-grow-1">
          <Row className="g-0 flex-grow-1 w-100">

            {/* ── LEFT PANEL ── */}
            <Col md={6} lg={5} className="ms-left d-none d-md-flex flex-column">
            <div className="ms-mobile-brand">
                  <div className="ms-brand-logo">
                    <Activity size={18} color="#fff" />
                  </div>
                  <span className="ms-brand-name" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Med<span style={{ color: '#1a56db' }}>Sync</span>
                  </span>
              </div>

              <div className="ms-hero">
                <div className="ms-eyebrow">
                  <span className="ms-eyebrow-dot" />
                  Hospital Resource Management
                </div>
                <h1 className="ms-headline">
                  Smart<br />Resource<br /><em>Control.</em>
                </h1>
                <p className="ms-sub">
                  Streamline bookings, manage approvals, and get live visibility into every hospital resource — all in one place.
                </p>
                <div className="ms-stats">
                  <div className="ms-stat blue">
                    <div className="ms-stat-icon">
                      <Activity size={15} color="#1a56db" />
                    </div>
                    <div>
                      <div className="ms-stat-label">Resources</div>
                      <div className="ms-stat-val">Live Sync</div>
                    </div>
                  </div>
                  <div className="ms-stat amber">
                    <div className="ms-stat-icon">
                      <Clock size={15} color="#d97706" />
                    </div>
                    <div>
                      <div className="ms-stat-label">Approvals</div>
                      <div className="ms-stat-val">Real-time</div>
                    </div>
                  </div>
                  <div className="ms-stat green">
                    <div className="ms-stat-icon">
                      <Shield size={15} color="#16a34a" />
                    </div>
                    <div>
                      <div className="ms-stat-label">Security</div>
                      <div className="ms-stat-val">Role-based</div>
                    </div>
                  </div>
                  <div className="ms-stat red">
                    <div className="ms-stat-icon">
                      <Users size={15} color="#dc2626" />
                    </div>
                    <div>
                      <div className="ms-stat-label">Network</div>
                      <div className="ms-stat-val">Multi-role</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="ms-left-footer">
                © {new Date().getFullYear()} MedSync · Hospital Resource Platform
              </div>
            </Col>

            {/* ── RIGHT PANEL ── */}
            <Col md={6} lg={7} className="ms-right">
              <div className="ms-card-wrap">

                {/* <div className="ms-mobile-brand">
                  <div className="ms-brand-logo">
                    <Activity size={18} color="#fff" />
                  </div>
                  <span className="ms-brand-name" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Med<span style={{ color: '#1a56db' }}>Sync</span>
                  </span>
                </div> */}

                <Card className="ms-card">
                  <div className="ms-card-top-bar" />
                  <Card.Body className="ms-card-body">

                    <div className="ms-form-icon">
                      <LogIn size={22} color="#1a56db" />
                    </div>
                    <h2 className="ms-form-title">Welcome back</h2>
                    <p className="ms-form-sub">Sign in to your MedSync account to continue</p>

                    {error && <Alert variant="danger" className="ms-alert">{error}</Alert>}

                    <Form onSubmit={handleSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label className="ms-label">Email Address</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="name@hospital.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="ms-input"
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="ms-label">Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="ms-input"
                        />
                      </Form.Group>

                      <Button
                        variant="primary"
                        type="submit"
                        className="w-100 ms-btn"
                        disabled={loading}
                      >
                        {loading ? 'Signing in…' : 'Sign In to MedSync'}
                      </Button>
                    </Form>

                    <div className="ms-sep">or</div>

                    <div className="ms-footer-link">
                      Don't have an account?{' '}
                      <Link to="/register">Create one here</Link>
                    </div>

                    {/* <div className="ms-trust-row">
                      <span className="ms-trust-item">
                        <Shield size={11} color="#94a3b8" /> Secure login
                      </span>
                      <span className="ms-trust-item">
                        <Activity size={11} color="#94a3b8" /> HIPAA ready
                      </span>
                      <span className="ms-trust-item">
                        <Clock size={11} color="#94a3b8" /> 24/7 uptime
                      </span>
                    </div> */}

                  </Card.Body>
                </Card>
              </div>
            </Col>

          </Row>
        </Container>
      </div>
    </>
  );
};

export default Login;