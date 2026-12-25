import { ThemeProvider } from './context/ThemeContext';
import { FloatingNav } from './components/FloatingNav';
import { GenerativeEdgeCanvas } from './components/GenerativeEdgeCanvas';
import { HeroSection } from './components/HeroSection';
import { StatementSection } from './components/StatementSection';
import { ExperienceSection } from './components/ExperienceSection';
import { SelectedWorkSection } from './components/SelectedWorkSection';
import { CredentialsSection } from './components/CredentialsSection';
import { StageAndWritingSection } from './components/StageAndWritingSection';
import { FieldAndLifeSection } from './components/FieldAndLifeSection';
import { FooterSection } from './components/FooterSection';

export default function App() {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen bg-ground text-ink">
        {/* Global ambient monochrome generative contour field behind the entire site */}
        <GenerativeEdgeCanvas />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0D0D0F]"
        >
          Skip to content
        </a>

        <FloatingNav />

        <main id="main-content" className="relative z-10">
          <HeroSection />
          <StatementSection />
          <ExperienceSection />
          <SelectedWorkSection />
          <CredentialsSection />
          <StageAndWritingSection />
          <FieldAndLifeSection />
        </main>

        <div className="relative z-10">
          <FooterSection />
        </div>
      </div>
    </ThemeProvider>
  );
}
