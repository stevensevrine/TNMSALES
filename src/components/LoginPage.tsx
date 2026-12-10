import React, { useState } from 'react';
import { LogIn } from 'lucide-react';

interface LoginPageProps {
  onAdminLogin: () => void;
  onClose: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onAdminLogin, onClose }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplify login logic to only check for owner/manager positions
    if (formData.username === 'admin' && formData.password === 'admin') {
      onAdminLogin();
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="max-w-md w-full bg-white rounded-xl border border-gold-200 shadow-xl p-8">
        <div className="text-center mb-8">
          <img 
            src="https://r2.fivemanage.com/L3J8u53Rm5fZCzc5pvmsv/ChatGPT_Image_Dec_9_2026_04_47_58_PM(1).png" 
            alt="Riders Pub" 
            className="h-16 mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold text-gold-900">Admin Login</h2>
          <p className="text-gray-600 mt-2">Access employee management</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="mt-1 block w-full rounded-lg border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="mt-1 block w-full rounded-lg border-gold-200 shadow-sm focus:border-gold-400 focus:ring-gold-300"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gold-200 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gold-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 flex justify-center py-2 px-4 border border-gold-400/60 rounded-lg shadow-sm text-sm font-semibold text-gold-900 bg-gold-300 hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold-400"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};