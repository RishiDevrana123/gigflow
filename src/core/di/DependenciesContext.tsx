import { createContext, useContext, type ReactNode } from 'react';
import type { AppDependencies } from './container';

const DependenciesContext = createContext<AppDependencies | null>(null);

interface DependenciesProviderProps {
  dependencies: AppDependencies;
  children: ReactNode;
}

export function DependenciesProvider({
  dependencies,
  children,
}: DependenciesProviderProps) {
  return (
    <DependenciesContext.Provider value={dependencies}>
      {children}
    </DependenciesContext.Provider>
  );
}

export function useDependencies(): AppDependencies {
  const dependencies = useContext(DependenciesContext);
  if (!dependencies) {
    throw new Error(
      'useDependencies must be used inside <DependenciesProvider>.',
    );
  }
  return dependencies;
}
