import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AdminCircle,
  Candidate,
  initialCandidates,
  initialCircles,
} from '../data/admin';

type AdminState = {
  candidates: Candidate[];
  circles: AdminCircle[];
  verifyCandidate: (id: string) => void;
  formCircle: (selectedIds: string[], hostId: string) => AdminCircle | null;
  updateCircle: (id: string, patch: Partial<AdminCircle>) => void;
};

const AdminContext = createContext<AdminState | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [circles, setCircles] = useState<AdminCircle[]>(initialCircles);

  const value = useMemo<AdminState>(
    () => ({
      candidates,
      circles,
      verifyCandidate: (id) =>
        setCandidates((prev) =>
          prev.map((c) => (c.id === id ? { ...c, verified: true } : c))
        ),
      formCircle: (selectedIds, hostId) => {
        const selected = candidates.filter((c) => selectedIds.includes(c.id));
        const host = selected.find((c) => c.id === hostId);
        if (!host || selected.length < 6 || selected.length > 8) return null;
        const neighbourhood = selected[0].neighbourhood;
        const circle: AdminCircle = {
          id: `circle-${Date.now()}`,
          name: `Les Voisines du ${neighbourhood}`,
          neighbourhood,
          ageBand: Array.from(new Set(selected.map((c) => c.babyAgeBand))).join(' et '),
          hostName: host.firstName,
          members: selected.map((c) => c.firstName),
          ritualLabel: 'Premier rituel à planifier',
          rsvpYes: 0,
          showedUp: 0,
          repeatRate: 0,
          helpExchanges: 0,
          soufflerYes: 0,
          soufflerTotal: 0,
          payIntentRate: 0,
        };
        setCircles((prev) => [circle, ...prev]);
        setCandidates((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
        return circle;
      },
      updateCircle: (id, patch) =>
        setCircles((prev) =>
          prev.map((circle) => (circle.id === id ? { ...circle, ...patch } : circle))
        ),
    }),
    [candidates, circles]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used inside AdminProvider');
  return context;
}

export function aggregate(circles: AdminCircle[]) {
  const active = circles.filter((c) => c.rsvpYes > 0);
  const rsvp = active.reduce((sum, c) => sum + c.rsvpYes, 0);
  const showed = active.reduce((sum, c) => sum + c.showedUp, 0);
  const soufflerYes = active.reduce((sum, c) => sum + c.soufflerYes, 0);
  const soufflerTotal = active.reduce((sum, c) => sum + c.soufflerTotal, 0);
  const avg = (values: number[]) =>
    values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
  return {
    activeCircles: active.length,
    showUpRate: rsvp ? Math.round((showed / rsvp) * 100) : 0,
    repeatRate: avg(active.map((c) => c.repeatRate)),
    helpPerCircle: active.length
      ? Math.round((active.reduce((s, c) => s + c.helpExchanges, 0) / active.length) * 10) / 10
      : 0,
    soufflerRate: soufflerTotal ? Math.round((soufflerYes / soufflerTotal) * 100) : 0,
    payIntentRate: avg(active.map((c) => c.payIntentRate)),
  };
}
