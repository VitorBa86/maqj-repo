import { useMemo } from 'react';
import { mockMachines, mockReviews } from '../data/mockData';
import type { Machine } from '../data/mockData';
import { useAppStore } from '../store/appStore';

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

/** Applies explore filters + sorting. */
export function useFilteredMachines() {
  const searchQuery = useAppStore((s) => s.searchQuery);
  const category = useAppStore((s) => s.selectedCategory);
  const sort = useAppStore((s) => s.sort);
  const maxPrice = useAppStore((s) => s.maxPrice);
  const onlyAvailable = useAppStore((s) => s.onlyAvailable);

  return useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const list = mockMachines.filter((m) => {
      if (category !== 'Todos' && m.category !== category) return false;
      if (m.dailyRate > maxPrice) return false;
      if (onlyAvailable && m.status !== 'available') return false;
      if (q) {
        const hay = norm(`${m.name} ${m.brand} ${m.model} ${m.category} ${m.location.city} ${m.features.join(' ')}`);
        return q.split(/\s+/).every((t) => hay.includes(t));
      }
      return true;
    });

    const statusRank = (m: Machine) => (m.status === 'available' ? 0 : m.status === 'rented' ? 1 : 2);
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
  }, [searchQuery, category, sort, maxPrice, onlyAvailable]);
}
