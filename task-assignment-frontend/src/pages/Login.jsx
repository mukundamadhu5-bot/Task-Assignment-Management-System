import { useState } from 'react';
import { ArrowRight, CheckSquare, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const user = await login(form);
      const target = location.state?.from?.pathname || (String(user.role).toUpperCase() === 'MANAGER' ? '/manager' : '/member');
      navigate(target, { replace: true });
    } catch (err) { setError(err.message); }
  };
  return <main className="auth-layout"><section className="auth-aside"><div className="aside-content"><span className="eyebrow">PLAN · ASSIGN · DELIVER</span><h1>Make work move <em>forward.</em></h1><p>One clear place to assign work, track progress, and keep your team aligned.</p><div className="feature-line"><span><CheckSquare size={17}/></span>Clear ownership for every task</div><div className="feature-line"><span><CheckSquare size={17}/></span>Deadlines your team can trust</div><div className="feature-line"><span><CheckSquare size={17}/></span>Live progress visibility</div></div><div className="aside-footer">TASKFLOW · FSD-18</div></section><section className="auth-main"><form className="auth-card" onSubmit={submit}><div className="mobile-mark"><CheckSquare/> TaskFlow</div><span className="eyebrow dark">WELCOME BACK</span><h2>Sign in to your workspace</h2><p className="muted">Enter your account details to continue.</p>{error && <div className="alert error">{error}</div>}<label>Email address</label><div className="input-icon"><Mail size={17}/><input name="email" type="email" placeholder="you@company.com" value={form.email} onChange={change} required autoComplete="email"/></div><label>Password</label><div className="input-icon"><LockKeyhole size={17}/><input name="password" type={show ? 'text' : 'password'} placeholder="Enter your password" value={form.password} onChange={change} required autoComplete="current-password"/><button type="button" className="reveal" onClick={() => setShow(!show)} aria-label="Toggle password">{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div><button className="btn btn-primary btn-wide" disabled={loading}>{loading ? 'Signing in…' : <>Sign in <ArrowRight size={17}/></>}</button><p className="auth-switch">New to TaskFlow? <Link to="/register">Create an account</Link></p></form></section></main>;
}
