/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BarProvider, useBar } from './context/BarContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ScheduleModal } from './components/ScheduleModal';
import { ProfileModal } from './components/ProfileModal';
import { MatchRewardsScreen } from './screens/MatchRewardsScreen';
import { MenuScreen } from './screens/MenuScreen';
import { OrderTrackerScreen } from './screens/OrderTrackerScreen';
import { KdsKitchenScreen } from './screens/KdsKitchenScreen';
import { AdminScreen } from './screens/AdminScreen';

function AppShell() {
  const { activeTab } = useBar();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <Header
        onOpenSchedule={() => setScheduleOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto pt-20 pb-28 px-4 sm:px-6">
        {activeTab === 'match-rewards' && (
          <MatchRewardsScreen onOpenSchedule={() => setScheduleOpen(true)} />
        )}
        {activeTab === 'menu' && <MenuScreen />}
        {activeTab === 'live-tracker' && <OrderTrackerScreen />}
        {activeTab === 'kds-kitchen' && <KdsKitchenScreen />}
        {activeTab === 'admin' && <AdminScreen />}
      </main>

      <BottomNav />

      <ScheduleModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BarProvider>
      <AppShell />
    </BarProvider>
  );
}
