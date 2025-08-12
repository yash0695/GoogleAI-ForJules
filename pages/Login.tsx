
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { KeyRound } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
            <img src="https://cybervidya.s3.ap-south-1.amazonaws.com/DEMO/instance-logo.png" alt="Cyber Vidya Logo" className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-text-primary">College Transport</h1>
            <p className="mt-2 text-text-secondary">Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-1">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-accent focus:border-accent transition"
              placeholder="admin or student"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-1">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-accent focus:border-accent transition"
              placeholder="password"
            />
          </div>

          {error && <p className="text-sm text-center text-error bg-red-50 p-3 rounded-md">{error}</p>}

          <div>
            <Button type="submit" className="w-full py-3" isLoading={isLoading} disabled={isLoading}>
              {!isLoading && <KeyRound size={18} />}
              Login
            </Button>
          </div>
        </form>
         <div className="text-xs text-center text-gray-500 bg-gray-50 p-3 rounded-md">
            <p>For demo purposes:</p>
            <ul className="mt-1">
                <li>Admin: <strong>admin</strong> / <strong>password</strong></li>
                <li>Student: <strong>student</strong> / <strong>password</strong></li>
            </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
