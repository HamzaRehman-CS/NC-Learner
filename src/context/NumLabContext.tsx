import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { simulateCarBraking, type CarParams, type CarSimulation } from '../engine/carPhysics';

export type BrakeTab = 'stopping' | 'speed' | 'suspension' | 'matlab' | 'presentation';

interface BrakeContextValue {
  activeTab: BrakeTab;
  setActiveTab: (tab: BrakeTab) => void;
  carParams: CarParams;
  updateCarParams: (patch: Partial<CarParams>) => void;
  sim: CarSimulation;
  currentT: number;
  setCurrentT: (t: number) => void;
  isDriving: boolean;
  startDrive: () => void;
  stopDrive: () => void;
}

const BrakeContext = createContext<BrakeContextValue | null>(null);

export const BrakeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<BrakeTab>('stopping');
  const [carParams, setCarParams] = useState<CarParams>({
    v0: 20,
    brake: 4,
    target: 35,
  });
  const [currentT, setCurrentT] = useState<number>(0);
  const [isDriving, setIsDriving] = useState<boolean>(false);

  const sim = useMemo(() => simulateCarBraking(carParams), [carParams]);

  useEffect(() => {
    setCurrentT((prev) => Math.min(prev, sim.tStop));
  }, [sim.tStop]);

  useEffect(() => {
    if (!isDriving) return;
    const timer = window.setInterval(() => {
      setCurrentT((prev) => {
        const next = prev + 0.1;
        if (next >= sim.tStop) {
          setIsDriving(false);
          return sim.tStop;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(timer);
  }, [isDriving, sim.tStop]);

  const updateCarParams = (patch: Partial<CarParams>) => {
    setIsDriving(false);
    setCarParams((prev) => ({ ...prev, ...patch }));
  };

  const startDrive = () => {
    setCurrentT(0);
    setIsDriving(true);
  };

  const stopDrive = () => setIsDriving(false);

  return (
    <BrakeContext.Provider
      value={{
        activeTab,
        setActiveTab,
        carParams,
        updateCarParams,
        sim,
        currentT,
        setCurrentT,
        isDriving,
        startDrive,
        stopDrive,
      }}
    >
      {children}
    </BrakeContext.Provider>
  );
};

export function useBrakeSafe(): BrakeContextValue {
  const ctx = useContext(BrakeContext);
  if (!ctx) throw new Error('useBrakeSafe must be used within BrakeProvider');
  return ctx;
}
