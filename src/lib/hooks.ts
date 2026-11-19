import { useEffect, useMemo, useState } from 'react';
import { mockMachines, mockReviews } from '../data/mockData';
import type { Machine } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { todayISO } from './format';

/** Rating that includes reviews written by the current user. */
export function useMachineRating(m: Machine) {
  const userReviews = useAppStore((s) => s.userReviews);
  return useMemo(() => {
    const mine = userReviews.filter((r) => r.machineId === m.id);
    const count = m.reviewCount + mine.length;
    const sum = m.rating * m.reviewCount + mine.reduce((a, r) => a + r.rating, 0);
    return { rating: count ? sum / count : 0, count };
  }, [userReviews, m]);
}

export function useMachineReviews(machineId: string) {
  const userReviews = useAppStore((s) => s.userReviews);
  return useMemo(
    () => [...userReviews.filter((r) => r.machineId === machineId), ...mockReviews.filter((r) => r.machineId === machineId)],
    [userReviews, machineId],
  );
}

/** Status "efetivo" de uma máquina considerando as reservas do usuário. */
export function useStatusOf() {
  const rentals = useAppStore((s) => s.rentals);
  return useMemo(
    () => (m: Machine) => {
      if (m.status === 'maintenance' || m.status === 'rented') return m.status;
      const t = todayISO();
      return rentals.some((r) => r.machineId === m.id && r.status !== 'cancelled' && r.startDate <= t && r.endDate >= t) ? 'rented' : m.status;
    },
    [rentals],
  );
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Applies explore filters + sorting. */
export function useFilteredMachines() {
  const searchQuery = useAppStore((s) => s.searchQuery);
  const category = useAppStore((s) => s.selectedCategory);
  const quick = useAppStore((s) => s.quickFilters);
  const sort = useAppStore((s) => s.sort);
  const maxPrice = useAppStore((s) => s.maxPrice);
  const maxDistance = useAppStore((s) => s.maxDistance);
  const statusOf = useStatusOf();

  return useMemo(() => {
    const q = norm(searchQuery.trim());
    const has = (id: string) => quick.includes(id as never);

    const list = mockMachines.filter((m) => {
      if (category !== 'Todos' && m.category !== category) return false;
      if (m.dailyRate > maxPrice) return false;
      if (m.location.distanceKm > maxDistance) return false;
      if (has('available') && statusOf(m) !== 'available') return false;
      if (has('delivers') && !m.delivers) return false;
      if (has('near') && m.location.distanceKm > 10) return false;
      if (has('operator') && !m.operatorAvailable) return false;
      if (has('cheap') && m.dailyRate > 500) return false;
      if (has('tractor75') && !(m.category === 'Tratores' && parseInt(m.power) <= 100)) return false;
      if (has('sprayer') && m.category !== 'Pulverizadores') return false;
      if (has('harrow') && !norm(m.name).includes('grade')) return false;
      if (q) {
        const hay = norm(`${m.name} ${m.brand} ${m.model} ${m.category} ${m.location.city} ${m.features.join(' ')} ${m.includes}`);
        return q.split(/\s+/).every((t) => hay.includes(t));
      }
      return true;
    });

    const statusRank = (m: Machine) => {
      const s = statusOf(m);
      return s === 'available' ? 0 : s === 'scheduled' ? 1 : s === 'rented' ? 2 : 3;
    };
    switch (sort) {
      case 'price-asc':
        return list.sort((a, b) => a.dailyRate - b.dailyRate);
      case 'price-desc':
        return list.sort((a, b) => b.dailyRate - a.dailyRate);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating);
      case 'distance':
        return list.sort((a, b) => a.location.distanceKm - b.location.distanceKm);
      default:
        return list.sort((a, b) => statusRank(a) - statusRank(b) || b.rating * Math.log(b.reviewCount + 1) - a.rating * Math.log(a.reviewCount + 1));
    }
  }, [searchQuery, category, quick, sort, maxPrice, maxDistance, statusOf]);
}

export function useActiveFilterCount() {
  return useAppStore((s) => s.quickFilters.length + (s.maxPrice < 4000 ? 1 : 0) + (s.maxDistance < 50 ? 1 : 0) + (s.selectedCategory !== 'Todos' ? 1 : 0));
}

/** Breakpoint reativo (ex.: `useMediaQuery('(min-width: 1024px)')`). */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = () => setMatches(mql.matches);
    handler();
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);
  return matches;
}

export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');

/** Bloqueia o scroll do body enquanto um sheet/modal está aberto. */
export function useLockBody(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
