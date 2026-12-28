import React from 'react';
import { LayoutShell } from './components/LayoutShell';
import { BrakeProvider, useBrakeSafe } from './context/NumLabContext';
import { MatlabCodesView } from './views/MatlabCodesView';
import { PresentationView } from './views/PresentationView';
import { SpeedErrorView } from './views/SpeedErrorView';
import { StoppingTimeView } from './views/StoppingTimeView';
import { SuspensionView } from './views/SuspensionView';

const ActiveView: React.FC = () => {
  const { activeTab } = useBrakeSafe();

  switch (activeTab) {
    case 'stopping':
      return <StoppingTimeView />;
    case 'speed':
      return <SpeedErrorView />;
    case 'suspension':
      return <SuspensionView />;
    case 'matlab':
      return <MatlabCodesView />;
    case 'presentation':
      return <PresentationView />;
    default:
      return <StoppingTimeView />;
  }
};

export function App() {
  return (
    <BrakeProvider>
      <LayoutShell>
        <ActiveView />
      </LayoutShell>
    </BrakeProvider>
  );
}

export default App;
