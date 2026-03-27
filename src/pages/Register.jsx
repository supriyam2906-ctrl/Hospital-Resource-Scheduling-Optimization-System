import React, { useState } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Activity, Shield, Clock, Users } from 'lucide-react';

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
    font-size: 2.4rem;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.18;
    letter-spacing: -1.2px;
    margin-bottom: 1rem;
  }

  .ms-headline em {
    font-style: normal;
    color: #1a56db;
  }

  .ms-sub {
    font-size: 0.96rem;
    color: #64748b;
    line-height: 1.68;
    max-width: 340px;
    margin-bottom: 2.2rem;
  }

  /* Role showcase cards */
  .ms-role-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 370px;
  }

  .ms-role-item {
    background: #f8fafc;
    border: 1.5px solid #eef2f7;
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    gap: 13px;
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
    cursor: default;
  }

  .ms-role-item:hover {
    transform: translateX(4px);
    box-shadow: 0 3px 14px rgba(15,23,42,0.07);
  }

  .ms-role-item.blue:hover  { border-color: #bfdbfe; }
  .ms-role-item.amber:hover { border-color: #fde68a; }
  .ms-role-item.red:hover   { border-color: #fecaca; }

  .ms-role-dot {
    width: 10px; height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .ms-role-badge {
    font-size: 0.73rem;
    font-weight: 800;
    padding: 3px 11px;
    border-radius: 30px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }

  .ms-role-desc {
    font-size: 0.84rem;
    color: #64748b;
    font-weight: 500;
  }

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
    max-width: 440px;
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
    padding: 2.2rem !important;
  }

  .ms-form-icon {
    width: 48px; height: 48px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    border-radius: 13px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 1rem;
    box-shadow: 0 2px 8px rgba(26,86,219,0.12);
  }

  .ms-form-title {
    font-size: 1.5rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.5px;
    margin: 0 0 0.25rem;
  }

  .ms-form-sub {
    font-size: 0.875rem;
    color: #64748b;
    margin-bottom: 1.6rem;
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
    height: 46px !important;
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

  /* ── Role Toggle Buttons ── */
  .ms-role-toggle {
    display: flex;
    gap: 8px;
    margin-top: 6px;
  }

  .ms-rtoggle {
    flex: 1;
    padding: 10px 6px;
    border-radius: 11px;
    font-size: 0.83rem;
    font-weight: 700;
    border: 1.5px solid #e2e8f0;
    background: #f8fafc;
    color: #64748b;
    cursor: pointer;
    transition: all 0.18s;
    text-align: center;
    font-family: 'Plus Jakarta Sans', sans-serif;
    letter-spacing: 0.1px;
    line-height: 1;
  }

  .ms-rtoggle:hover {
    border-color: #cbd5e1;
    background: #f1f5f9;
    color: #374151;
  }

  .ms-rtoggle.on-doctor {
    background: #eff6ff;
    border-color: #1a56db;
    color: #1a56db;
    box-shadow: 0 2px 8px rgba(26,86,219,0.14);
  }

  .ms-rtoggle.on-staff {
    background: #fffbeb;
    border-color: #d97706;
    color: #d97706;
    box-shadow: 0 2px 8px rgba(217,119,6,0.14);
  }

  .ms-rtoggle.on-admin {
    background: #fef2f2;
    border-color: #dc2626;
    color: #dc2626;
    box-shadow: 0 2px 8px rgba(220,38,38,0.14);
  }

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
    margin: 1.2rem 0 1rem;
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
    margin-top: 1.4rem;
    padding-top: 1.1rem;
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
    margin-bottom: 1.1rem !important;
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

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor'
  });
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeClass = (role) => {
    if (formData.role !== role) return '';
    return `on-${role}`;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="ms-page">
        <Container fluid className="p-0 d-flex flex-grow-1">
          <Row className="g-0 flex-grow-1 w-100">

            {/* ── LEFT PANEL ── */}
            <Col md={6} lg={5} className="ms-left d-none d-md-flex flex-column">
              {/* <div className="ms-brand">
                <div className="ms-brand-logo">
                  <Activity size={20} color="#fff" strokeWidth={2.5} />
                </div>
                <span className="ms-brand-name">Med<span>Sync</span></span>
              </div> */}

              <div className="ms-hero">
                <div className="ms-eyebrow">
                  <span className="ms-eyebrow-dot" />
                  Hospital Resource Management
                </div>
                <h1 className="ms-headline">
                  Join the<br />Hospital<br /><em>Network.</em>
                </h1>
                <p className="ms-sub">
                  Create your account and get instant access to resource scheduling, approvals, and real-time hospital management.
                </p>

                {/* <div className="ms-role-list">
                  <div className="ms-role-item blue">
                    <span className="ms-role-dot" style={{ background: '#1a56db' }} />
                    <span className="ms-role-badge" style={{ background: '#eff6ff', color: '#1a56db' }}>Doctor</span>
                    <span className="ms-role-desc">Book & manage medical resources</span>
                  </div>
                  <div className="ms-role-item amber">
                    <span className="ms-role-dot" style={{ background: '#d97706' }} />
                    <span className="ms-role-badge" style={{ background: '#fffbeb', color: '#d97706' }}>Staff</span>
                    <span className="ms-role-desc">Assist with scheduling & operations</span>
                  </div>
                  <div className="ms-role-item red">
                    <span className="ms-role-dot" style={{ background: '#dc2626' }} />
                    <span className="ms-role-badge" style={{ background: '#fef2f2', color: '#dc2626' }}>Admin</span>
                    <span className="ms-role-desc">Full control & approval access</span>
                  </div>
                </div> */}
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
                      <UserPlus size={22} color="#1a56db" />
                    </div>
                    <h2 className="ms-form-title">Create account</h2>
                    <p className="ms-form-sub">Join the MedSync hospital network today</p>

                    {error   && <Alert variant="danger"  className="ms-alert">{error}</Alert>}
                    {success && <Alert variant="success" className="ms-alert">Registration successful! Redirecting to login…</Alert>}

                    <Form onSubmit={handleSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label className="ms-label">Full Name</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Dr. John Doe"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          className="ms-input"
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label className="ms-label">Email Address</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="name@hospital.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          className="ms-input"
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label className="ms-label">Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Create a password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          required
                          className="ms-input"
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="ms-label">Your Role</Form.Label>
                        <div className="ms-role-toggle">
                          {['doctor', 'staff', 'admin'].map((role) => (
                            <button
                              key={role}
                              type="button"
                              className={`ms-rtoggle ${activeClass(role)}`}
                              onClick={() => setFormData({ ...formData, role })}
                            >
                              {role.charAt(0).toUpperCase() + role.slice(1)}
                            </button>
                          ))}
                        </div>
                        {/* hidden select keeps the value wired — do not remove */}
                        <Form.Select
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          style={{ display: 'none' }}
                        >
                          <option value="doctor">Doctor</option>
                          <option value="staff">Staff</option>
                          <option value="admin">Admin</option>
                        </Form.Select>
                      </Form.Group>

                      <Button
                        variant="primary"
                        type="submit"
                        className="w-100 ms-btn"
                        disabled={loading}
                      >
                        {loading ? 'Creating Account…' : 'Create My Account'}
                      </Button>
                    </Form>

                    <div className="ms-sep">or</div>

                    <div className="ms-footer-link">
                      Already have an account?{' '}
                      <Link to="/login">Sign in here</Link>
                    </div>

                    <div className="ms-trust-row">
                      <span className="ms-trust-item">
                        <Shield size={11} color="#94a3b8" /> Secure signup
                      </span>
                      <span className="ms-trust-item">
                        <Users size={11} color="#94a3b8" /> Role access
                      </span>
                      <span className="ms-trust-item">
                        <Clock size={11} color="#94a3b8" /> Instant setup
                      </span>
                    </div>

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

export default Register;