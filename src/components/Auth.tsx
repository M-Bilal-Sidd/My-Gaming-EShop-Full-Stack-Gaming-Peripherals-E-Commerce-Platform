import { useState } from 'react';
import { useAppContext } from '../AppContext';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAppContext();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setUser(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#05060b] p-4 relative z-0 overflow-hidden text-white font-sans">
      <div className="fixed top-[-100px] left-[-100px] w-[400px] h-[400px] bg-indigo-600/30 rounded-full blur-[150px] pointer-events-none -z-10"></div>
      <div className="fixed bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[150px] pointer-events-none -z-10"></div>

      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 shadow-2xl relative z-10">
        <div className="flex items-center justify-center gap-3 font-bold text-2xl tracking-tight text-white mb-8">
          <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center font-bold text-2xl shadow-[0_0_20px_rgba(99,102,241,0.5)]">E</div>
          <span className="font-bold tracking-tight">ESPORTS<span className="text-indigo-400 font-light">CORE</span></span>
        </div>
        
        <h2 className="mb-8 text-center text-xl font-semibold text-white/80">
          {isLogin ? 'Sign in to your account' : 'Create a new account'}
        </h2>
        
        {error && (
          <div className="mb-6 rounded-xl bg-red-500/20 p-4 text-sm text-red-400 border border-red-500/30 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-xs font-bold text-white/50 uppercase tracking-wider">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm text-white"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-bold text-white/50 uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm text-white"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 py-3 mt-4 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all text-white"
          >
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-white/50">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-400 hover:text-indigo-300 transition-colors font-bold"
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
