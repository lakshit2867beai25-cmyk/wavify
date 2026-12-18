import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { PLAN_CAPABILITIES } from '../data/plansData';

const USERS_STORAGE_KEY = 'wavify-users';
const CURRENT_USER_KEY = 'wavify-current-user';
const CURRENT_PLAN_KEY = 'wavify-current-plan';
const SUBSCRIPTION_KEY = 'wavify-subscription';

const AuthContext = createContext();

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function createNextBillingDate(billingCycle) {
  const next = new Date();
  if (billingCycle === 'annual') {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next.toISOString();
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readJson(CURRENT_USER_KEY, null));

  const [subscription, setSubscription] = useState(() => {
    const savedSub = readJson(SUBSCRIPTION_KEY, null);
    if (savedSub && savedSub.planName) return savedSub;
    let legacyPlan = 'Free';
    try {
      legacyPlan = localStorage.getItem(CURRENT_PLAN_KEY) || 'Free';
    } catch {
      legacyPlan = 'Free';
    }
    return {
      planName: legacyPlan,
      billingCycle: 'monthly',
      paymentMethod: legacyPlan === 'Free' ? null : 'UPI',
      startedAt: new Date().toISOString(),
      nextBillingDate: legacyPlan === 'Free' ? null : createNextBillingDate('monthly'),
      status: 'active',
    };
  });

  const currentPlan = subscription.planName || 'Free';

  const persistUser = useCallback((user) => {
    setCurrentUser(user);
    try {
      if (user) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const signup = useCallback(
    ({ name, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const users = readJson(USERS_STORAGE_KEY, []);

      if (users.some((u) => u.email === normalizedEmail)) {
        return { ok: false, field: 'email', message: 'An account with this email already exists.' };
      }

      const newUser = {
        id: `${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        createdAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
      } catch {
        // Ignore storage errors
      }

      const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt,
      };
      persistUser(sessionUser);
      return { ok: true, user: sessionUser };
    },
    [persistUser]
  );

  const login = useCallback(
    ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const users = readJson(USERS_STORAGE_KEY, []);
      const matched = users.find(
        (u) => u.email === normalizedEmail && u.password === password
      );

      if (!matched) {
        return {
          ok: false,
          message: 'Invalid email or password. Check your credentials or create an account.',
        };
      }

      const sessionUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        createdAt: matched.createdAt || new Date().toISOString(),
      };
      persistUser(sessionUser);
      return { ok: true, user: sessionUser };
    },
    [persistUser]
  );

  const loginDemoUser = useCallback(() => {
    const demoEmail = 'listener@wavify.app';
    const users = readJson(USERS_STORAGE_KEY, []);
    let demo = users.find((u) => u.email === demoEmail);
    if (!demo) {
      demo = {
        id: 'demo-user-1',
        name: 'Aarav Sharma',
        email: demoEmail,
        password: 'wavify123',
        createdAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, demo]));
      } catch {
        // Ignore storage errors
      }
    }
    const sessionUser = {
      id: demo.id,
      name: demo.name,
      email: demo.email,
      createdAt: demo.createdAt,
    };
    persistUser(sessionUser);
    return sessionUser;
  }, [persistUser]);

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const subscribeToPlan = useCallback(
    ({ planName, billingCycle = 'monthly', paymentMethod = 'UPI', billingName = '' }) => {
      const nextSub = {
        planName,
        billingCycle,
        paymentMethod: planName === 'Free' ? null : paymentMethod,
        billingName: billingName || currentUser?.name || 'Wavify Listener',
        startedAt: new Date().toISOString(),
        nextBillingDate: planName === 'Free' ? null : createNextBillingDate(billingCycle),
        status: 'active',
      };
      setSubscription(nextSub);
      try {
        localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(nextSub));
        localStorage.setItem(CURRENT_PLAN_KEY, planName);
      } catch {
        // Ignore storage errors
      }
      return nextSub;
    },
    [currentUser]
  );

  const cancelSubscription = useCallback(() => {
    return subscribeToPlan({ planName: 'Free', billingCycle: 'monthly', paymentMethod: null });
  }, [subscribeToPlan]);

  const planCapabilities = useMemo(() => {
    return PLAN_CAPABILITIES[currentPlan] || PLAN_CAPABILITIES.Free;
  }, [currentPlan]);

  const value = useMemo(
    () => ({
      currentUser,
      currentPlan,
      subscription,
      planCapabilities,
      signup,
      login,
      loginDemoUser,
      logout,
      subscribeToPlan,
      cancelSubscription,
    }),
    [
      currentUser,
      currentPlan,
      subscription,
      planCapabilities,
      signup,
      login,
      loginDemoUser,
      logout,
      subscribeToPlan,
      cancelSubscription,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
