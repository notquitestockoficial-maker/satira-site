import { ContaDialog } from './components/ContaSas';
import { AvisoCookies, PaginasLegais } from './components/Legal';
import { useState } from 'react';
import { BANDS, type BandId } from './data/bands';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CinematicHero } from './components/CinematicHero';
import { VertentesSection } from './components/VertentesSection';
import { AztralDestaque } from './components/AztralDestaque';
import { AoVivoSection } from './components/AoVivoSection';
import { IntegrantesSection } from './components/IntegrantesSection';
import { VestuarioSection } from './components/VestuarioSection';
import { ClubeSection } from './components/ClubeSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { WhatsAppFlutuante } from './components/WhatsAppFlutuante';
import { Reveal } from './components/Reveal';
import { DepoimentosSection } from './components/DepoimentosSection';

export default function App() {
  const [selectedBandId, setSelectedBandId] = useState<BandId>('aztral');
  const [bookingDate, setBookingDate] = useState('');

  const activeBand = BANDS.find((band) => band.id === selectedBandId) ?? BANDS[0];

  const scrollToSection = (sectionId: string, bandId?: BandId) => {
    if (bandId) {
      setSelectedBandId(bandId);
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectDateFromAgenda = (isoDate: string) => {
    setBookingDate(isoDate);
    scrollToSection('contratar');
  };

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen bg-[#09090b] text-[#f7efe5]">
        <div
          aria-hidden="true"
          className="satira-grain pointer-events-none fixed inset-0 z-[42] opacity-40"
        />

        <ContaDialog />
        <PaginasLegais />
        <AvisoCookies />
        <main>
          <CinematicHero
            activeBand={activeBand}
            onSelectAndGo={(id) => scrollToSection('vertentes', id)}
            onBookClick={() => scrollToSection('contratar')}
          />

          <Reveal>
            <AztralDestaque onBook={() => scrollToSection('contratar', 'aztral')} />
          </Reveal>

          <Reveal>
            <VertentesSection
              activeBand={activeBand}
              onSelectBand={setSelectedBandId}
              onBookBand={(id) => scrollToSection('contratar', id)}
            />
          </Reveal>

          <Reveal>
            <AoVivoSection />
          </Reveal>

          <Reveal>
            <IntegrantesSection
              activeBand={activeBand}
              onSelectDateForBooking={handleSelectDateFromAgenda}
            />
          </Reveal>

          <Reveal>
            <DepoimentosSection />
          </Reveal>

          <Reveal>
            <VestuarioSection />
          </Reveal>

          <Reveal>
            <ClubeSection />
          </Reveal>

          <Reveal>
            <BookingSection
              activeBand={activeBand}
              onSelectBand={setSelectedBandId}
              selectedDate={bookingDate}
            />
          </Reveal>
        </main>

        <Footer />
        <WhatsAppFlutuante />
      </div>
    </ErrorBoundary>
  );
}
