import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContextObject.js';
import { useQueryClient } from '@tanstack/react-query';
import * as authService from '../services/authService.js';
import { setSessionExpiredHandler } from '../services/apiClient.js';

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', admin: null });
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    authService
      .restoreSession()
      .then((admin) => !cancelled && setState({ status: 'authenticated', admin }))
      .catch(() => !cancelled && setState({ status: 'anonymous', admin: null }));
    setSessionExpiredHandler(() => {
      queryClient.clear();
      setState({ status: 'anonymous', admin: null, expired: true });
    });
    return () => { cancelled = true; };
  }, [queryClient]);

  const login = useCallback(async (credentials) => {
    const admin = await authService.login(credentials);
    setState({ status: 'authenticated', admin });
    return admin;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout().catch(() => {});
    queryClient.clear();
    setState({ status: 'anonymous', admin: null });
  }, [queryClient]);

  const value = useMemo(() => {
    const permissions = state.admin?.permissions || [];
    return { ...state, login, logout, can: (p) => permissions.includes(p) };
  }, [state, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
