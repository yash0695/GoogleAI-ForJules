import React, { createContext, useContext, ReactNode } from 'react';
import { ApiService } from '../api/apiService';
import { MockApiService } from '../api/mockApiService';
// import { RealApiService } from '../api/realApiService'; // Step 2: Uncomment this line

// --- Integration Point for Backend AI ---
// To switch from the mock service to a real backend API, follow the instructions in README.md.
// The primary steps are:
// 1. Ensure your Java backend implements the API specified in README.md.
// 2. Uncomment the `RealApiService` import above.
// 3. Change `apiService` to be an instance of `RealApiService` as shown below.

const apiService = new MockApiService(); // Step 1: This is the mock service.
// const apiService = new RealApiService(); // Step 3: Replace the line above with this one.

const ApiContext = createContext<ApiService | undefined>(undefined);

export const ApiProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ApiContext.Provider value={apiService}>
      {children}
    </ApiContext.Provider>
  );
};

export const useApi = (): ApiService => {
  const context = useContext(ApiContext);
  if (context === undefined) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};
