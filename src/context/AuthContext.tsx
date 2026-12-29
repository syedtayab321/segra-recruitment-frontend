import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';
import type { AuthMe, CompanyMembership } from '../types';

type MembershipStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface AuthContextValue {
  session: Session | null;
  /** True while the initial Supabase session or workspace memberships are loading. */
  loading: boolean;
  memberships: CompanyMembership[];
  membershipsStatus: MembershipStatus;
  membershipError: string | null;
  activeCompanyId: string | null;
  profile: AuthMe | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  selectCompany: (companyId: string) => Promise<void>;
  refreshMemberships: () => Promise<CompanyMembership[]>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const ACTIVE_COMPANY_KEY = 'segra.activeCompanyId';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [memberships, setMemberships] = useState<CompanyMembership[]>([]);
  const [membershipsStatus, setMembershipsStatus] = useState<MembershipStatus>('idle');
  const [membershipError, setMembershipError] = useState<string | null>(null);
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(() =>
    localStorage.getItem(ACTIVE_COMPANY_KEY),
  );
  const [profile, setProfile] = useState<AuthMe | null>(null);

  // Ignore stale responses if the user signs out or changes session while a request is in flight.
  const membershipRequestId = useRef(0);
  const mountedRef = useRef(true);

  const refreshMemberships = useCallback(async (): Promise<CompanyMembership[]> => {
    const requestId = ++membershipRequestId.current;
    setMembershipsStatus('loading');
    setMembershipError(null);

    try {
      const result = await api.get<CompanyMembership[]>('/auth/companies');
      if (!mountedRef.current || requestId !== membershipRequestId.current) return result;

      const safeMemberships = Array.isArray(result) ? result : [];
      setMemberships(safeMemberships);

      const savedCompanyId = localStorage.getItem(ACTIVE_COMPANY_KEY);
      const selectedCompanyId = safeMemberships.some(item => item.company_id === savedCompanyId)
        ? savedCompanyId
        : safeMemberships[0]?.company_id ?? null;

      setActiveCompanyId(selectedCompanyId);
      if (selectedCompanyId) localStorage.setItem(ACTIVE_COMPANY_KEY, selectedCompanyId);
      else localStorage.removeItem(ACTIVE_COMPANY_KEY);

      setMembershipsStatus('loaded');
      return safeMemberships;
    } catch (error) {
      if (mountedRef.current && requestId === membershipRequestId.current) {
        // A failed request is NOT the same as a successful request returning no memberships.
        setMembershipError(error instanceof Error ? error.message : 'Unable to load your workspaces.');
        setMembershipsStatus('error');
      }
      throw error;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session || !activeCompanyId) {
      setProfile(null);
      return;
    }

    try {
      const result = await api.get<AuthMe>('/auth/me');
      setProfile(result);
    } catch (error) {
      setProfile(null);
      throw error;
    }
  }, [session, activeCompanyId]);

  useEffect(() => {
    mountedRef.current = true;
    let active = true;

    const initialize = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!active) return;

        setSession(data.session);
        if (data.session) {
          try {
            await refreshMemberships();
          } catch {
            // Keep the explicit error state. Do not turn a network/API failure into "no access".
          }
        } else {
          setMemberships([]);
          setMembershipsStatus('idle');
          setMembershipError(null);
          setActiveCompanyId(null);
          setProfile(null);
        }
      } catch (error) {
        if (active) {
          setMembershipError(error instanceof Error ? error.message : 'Unable to restore your session.');
          setMembershipsStatus('error');
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    // Subscribe before reading the session so auth changes during startup are not missed.
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      // getSession() handles INITIAL_SESSION. Ignoring this event prevents duplicate startup calls.
      if (event === 'INITIAL_SESSION') return;

      setSession(nextSession);
      if (!nextSession) {
        membershipRequestId.current += 1;
        setMemberships([]);
        setMembershipsStatus('idle');
        setMembershipError(null);
        setProfile(null);
        setActiveCompanyId(null);
        localStorage.removeItem(ACTIVE_COMPANY_KEY);
        return;
      }

      // Supabase recommends keeping auth callbacks synchronous; perform API work after the callback.
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        queueMicrotask(() => {
          if (active) {
            refreshMemberships().catch(() => {
              // The error is exposed through membershipError and can be retried by the user.
            });
          }
        });
      }
    });

    void initialize();

    return () => {
      active = false;
      mountedRef.current = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshMemberships]);

  useEffect(() => {
    if (session && activeCompanyId && membershipsStatus === 'loaded') {
      refreshProfile().catch(() => {
        // Profile failures should not incorrectly change workspace membership state.
      });
    } else {
      setProfile(null);
    }
  }, [session, activeCompanyId, membershipsStatus, refreshProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    setSession(data.session);
    // Wait for workspace resolution before the login page navigates to the dashboard.
    await refreshMemberships();
  }, [refreshMemberships]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const selectCompany = useCallback(async (companyId: string) => {
    if (!memberships.some(item => item.company_id === companyId)) {
      throw new Error('You do not have access to this company.');
    }
    localStorage.setItem(ACTIVE_COMPANY_KEY, companyId);
    setActiveCompanyId(companyId);
    setProfile(null);
  }, [memberships]);

  const loading = authLoading || (!!session && membershipsStatus === 'loading');

  const value = useMemo<AuthContextValue>(() => ({
    session,
    loading,
    memberships,
    membershipsStatus,
    membershipError,
    activeCompanyId,
    profile,
    signIn,
    signOut,
    selectCompany,
    refreshMemberships,
    refreshProfile,
  }), [
    session,
    loading,
    memberships,
    membershipsStatus,
    membershipError,
    activeCompanyId,
    profile,
    signIn,
    signOut,
    selectCompany,
    refreshMemberships,
    refreshProfile,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
