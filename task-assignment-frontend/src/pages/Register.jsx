import { useState } from 'react';
import { ArrowRight, CheckSquare, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, loading } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'MEMBER' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    try {
      const result = await register(form);
      if (localStorage.getItem('token')) navigate(form.role === 'MANAGER' ? '/manager' : '/member');
      else { setSuccess(result.message || 'Account created. Please sign in.'); }
    } catch (err) { setError(err.message); }
  };
  return <main className="auth-layout"><section className="auth-aside"><div className="aside-content"><span className="eyebrow">YOUR TEAM, IN SYNC</span><h1>Good work starts with <em>clarity.</em></h1><p>Create your account and bring your team's tasks, owners, and deadlines together.</p><div className="feature-line"><span><CheckSquare size={17}/></span>Managers assign and oversee work</div><div className="feature-line"><span><CheckSquare size={17}/></span>Members focus on their assignments</div></div><div className="aside-footer">TASKFLOW · FSD-18</div></section><section className="auth-main"><form className="auth-card" onSubmit={submit}><div className="mobile-mark"><CheckSquare/> TaskFlow</div><span className="eyebrow dark">GET STARTED</span><h2>Create your account</h2><p className="muted">Choose the role that matches how you use the workspace.</p>{error && <div className="alert error">{error}</div>}{success && <div className="alert success">{success} <Link to="/login">Sign in</Link></div>}<label>Full name</label><div className="input-icon"><UserRound size={17}/><input name="name" placeholder="Your name" value={form.name} onChange={change} required minLength={2}/></div><label>Email address</label><div className="input-icon"><Mail size={17}/><input name="email" type="email" placeholder="you@company.com" value={form.email} onChange={change} required/></div><label>Password</label><div className="input-icon"><LockKeyhole size={17}/><input name="password" type="password" placeholder="At least 6 characters" value={form.password} onChange={change} required minLength={6}/></div><label>Your role</label><div className="role-choice"><label className={form.role === 'MANAGER' ? 'role-option selected' : 'role-option'}><input type="radio" name="role" value="MANAGER" checked={form.role === 'MANAGER'} onChange={change}/><span><b>Manager</b><small>Create and assign tasks</small></span></label><label className={form.role === 'MEMBER' ? 'role-option selected' : 'role-option'}><input type="radio" name="role" value="MEMBER" checked={form.role === 'MEMBER'} onChange={change}/><span><b>Member</b><small>View and update tasks</small></span></label></div><button className="btn btn-primary btn-wide" disabled={loading}>{loading ? 'Creating account…' : <>Create account <ArrowRight size={17}/></>}</button><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p></form></section></main>;
}
