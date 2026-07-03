import React, { useState } from 'react';
import DashboardScreen from '@/screens/DashboardScreen';
import AnalyticsScreen from '@/screens/AnalyticsScreen';
import CodingScreen from '@/screens/CodingScreen';
import MockInterviewScreen from '@/screens/MockInterviewScreen';
import ResumeBuilder from '@/screens/ResumeBuilder';
import AptitudeRoundScreen from '@/screens/rounds/AptitudeRoundScreen';
import CodingRoundScreen from '@/screens/rounds/CodingRoundScreen';
import TechnicalRoundScreen from '@/screens/rounds/TechnicalRoundScreen';
import SoftSkillsRoundScreen from '@/screens/rounds/SoftSkillsRoundScreen';

type Screen =
| 'dashboard'
| 'analytics'
| 'coding'
| 'aptitude'
| 'technical'
| 'softSkills'
| 'interview'
| 'resume'
| 'practice'
| 'test'
| 'studyPlan';

export default function HomeScreen() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

  const navigateToScreen = (screen: string) => {
    setCurrentScreen(screen as Screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'analytics':
        return <AnalyticsScreen onBack={() => setCurrentScreen('dashboard')} />;

      case 'coding':
        return <CodingScreen onBack={() => setCurrentScreen('dashboard')} />;

      case 'interview':
        return <MockInterviewScreen onBack={() => setCurrentScreen('dashboard')} />;

      case 'resume':
        return <ResumeBuilder onBack={() => setCurrentScreen('dashboard')} />;

      case 'aptitude':
      case 'technical':
      case 'softSkills':
      case 'practice':
      case 'test':
      case 'studyPlan':
        // These can be implemented similarly or redirect to relevant screens
        return <DashboardScreen onNavigate={navigateToScreen} />;

      case 'dashboard':
      default:
        return <DashboardScreen onNavigate={navigateToScreen} />;
    }
  };

  return renderScreen();
}
