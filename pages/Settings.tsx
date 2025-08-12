import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Button from '../components/Button';
import { KeyRound, Eye, EyeOff } from 'lucide-react';

const API_KEY_STORAGE_KEY = 'googleMapsApiKey';

const SettingsPage: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSave = () => {
    try {
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
      setSaveStatus('success');
      // The map script is loaded once per session. A page reload is necessary 
      // to apply the new API key and re-initialize the map services.
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Failed to save API key:', error);
      setSaveStatus('error');
    }
  };

  return (
    <>
      <Header title="Settings" />
      <div className="bg-surface p-6 md:p-8 rounded-lg shadow-md max-w-2xl mx-auto">
        <h2 className="text-xl font-semibold text-text-primary mb-1">Google Maps API Key</h2>
        <p className="text-text-secondary mb-6">
          This key is required for map previews and route visualization. It is stored locally in your browser and is not sent to any server.
        </p>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-text-secondary mb-1">API Key</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                id="apiKey"
                type={isKeyVisible ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full p-3 pl-10 border border-gray-300 rounded-md bg-white focus:ring-accent focus:border-accent"
                placeholder="Enter your Google Maps API Key"
              />
              <button 
                type="button"
                onClick={() => setIsKeyVisible(!isKeyVisible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-text-primary"
                aria-label={isKeyVisible ? 'Hide API Key' : 'Show API Key'}
              >
                {isKeyVisible ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-end gap-4">
            {saveStatus === 'success' && (
              <p className="text-sm text-success">Key saved! Reloading page...</p>
            )}
            {saveStatus === 'error' && (
              <p className="text-sm text-error">Failed to save API Key.</p>
            )}
            <Button onClick={handleSave} disabled={!apiKey || saveStatus === 'success'}>
              Save Changes
            </Button>
          </div>
        </div>
        
        <div className="mt-8 border-t pt-6 text-sm text-text-secondary">
          <h3 className="font-semibold text-text-primary mb-2">How to Fix Map Errors?</h3>
           <p className="mb-3">
            If you see map errors like <code className="text-xs bg-red-100 text-error p-1 rounded">ApiNotActivatedMapError</code>, it means the necessary Google Maps services are not enabled for your API key. Follow these steps:
          </p>
          <ol className="list-decimal list-inside space-y-2 mb-4">
            <li>Go to the <a href="https://console.cloud.google.com/google/maps-apis/overview" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Google Cloud Console</a>.</li>
            <li>Select the project associated with your API key.</li>
            <li>Navigate to "APIs & Services" &rarr; "Library".</li>
            <li>
              Search for and <strong>enable</strong> these three APIs:
              <ul className="list-disc list-inside ml-5 mt-2 space-y-1 bg-gray-50 p-3 rounded-md">
                  <li><code className="font-semibold text-text-primary">Maps JavaScript API</code></li>
                  <li><code className="font-semibold text-text-primary">Directions API</code></li>
                  <li><code className="font-semibold text-text-primary">Places API</code></li>
              </ul>
            </li>
            <li className="mt-2">After enabling the APIs, it may take a few minutes for the changes to take effect. You may need to refresh this page.</li>
          </ol>
        </div>
      </div>
    </>
  );
};

export default SettingsPage;