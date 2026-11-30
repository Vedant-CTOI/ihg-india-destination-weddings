import React, { useState, useEffect, useRef } from 'react';
import { PageView, InquiryFormData, LegalTab } from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { WebMotionDirector, PALETTE } from './components/webMotion';
import { useMobileLayout } from './components/useMobileLayout';
import { AboutUs } from './components/AboutUs';
import { LoyaltyPackages } from './components/LoyaltyPackages';
import { DestinationDiscovery } from './components/DestinationDiscovery';
import { HotelsExploration } from './components/HotelsExploration';
import { RealWeddings } from './components/RealWeddings';
import { DiscoveryForm } from './components/DiscoveryForm';
import { EnquiryConsentFlowModal } from './components/EnquiryConsentFlowModal';
import { Footer } from './components/Footer';

// Standalone Full-Page Views (NO POPUPS)
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { GenreDetailPage } from './pages/GenreDetailPage';
import { GenreListingPage } from './pages/GenreListingPage';
import { AllHotelsPage } from './pages/AllHotelsPage';
import { AboutPage } from './pages/AboutPage';
import { LoremIpsumPage } from './pages/LoremIpsumPage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { StoryDetailPage } from './pages/StoryDetailPage';
import { AllStoriesPage } from './pages/AllStoriesPage';
import { ConversationPage } from './pages/ConversationPage';
import { SitemapPage } from './pages/SitemapPage';
import { LegalInfoPage } from './pages/LegalInfoPage';
import { GoToTopButton } from './components/GoToTopButton';

const viewToHash = (view: PageView, anchor?: string): string => {
  switch (view.type) {
    case 'home': return anchor ? `#/${anchor}` : '#/';
    case 'about-page': return '#/about';
    case 'lorem-page': return '#/loyalty';
    case 'genre-listing': return '#/destinations';
    case 'genre-detail': return `#/genre/${encodeURIComponent(view.genreId)}`;
    case 'destination-detail': return `#/destination/${encodeURIComponent(view.destinationId)}`;
    case 'all-hotels': return view.selectedCity ? `#/hotels/${encodeURIComponent(view.selectedCity)}` : '#/hotels';
    case 'hotel-detail': return `#/hotel/${encodeURIComponent(view.hotelId)}`;
    case 'all-stories': return view.selectedCategory ? `#/real-weddings/${encodeURIComponent(view.selectedCategory)}` : '#/real-weddings';
    case 'story-detail': return `#/story/${encodeURIComponent(view.storyId)}`;
    case 'conversation': {
      const qs = new URLSearchParams();
      if (view.prefilledDestination) qs.set('dest', view.prefilledDestination);
      if (view.prefilledHotel) qs.set('hotel', view.prefilledHotel);
      const q = qs.toString();
      return q ? `#/enquire?${q}` : '#/enquire';
    }
    case 'legal-info': return `#/legal/${view.initialTab || 'terms'}`;
    case 'sitemap': return '#/sitemap';
  }
};

const hashToView = (rawHash: string): PageView => {
  const clean = (rawHash || '').replace(/^#\/?/, '');
  if (!clean) return { type: 'home' };
  const [pathPart, queryPart] = clean.split('?');
  const segs = pathPart.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  const [head, arg] = segs;
  switch (head) {
    case 'about': return { type: 'about-page' };
    case 'loyalty': return { type: 'lorem-page' };
    case 'destinations': return { type: 'genre-listing' };
    case 'genre': return arg ? { type: 'genre-detail', genreId: arg } : { type: 'genre-listing' };
    case 'destination': return arg ? { type: 'destination-detail', destinationId: arg } : { type: 'genre-listing' };
    case 'hotels': return { type: 'all-hotels', selectedCity: arg };
    case 'hotel': return arg ? { type: 'hotel-detail', hotelId: arg } : { type: 'all-hotels' };
    case 'real-weddings': return { type: 'all-stories', selectedCategory: arg };
    case 'story': return arg ? { type: 'story-detail', storyId: arg } : { type: 'all-stories' };
    case 'enquire': {
      const qs = new URLSearchParams(queryPart || '');
      return {
        type: 'conversation',
        prefilledDestination: qs.get('dest') || undefined,
        prefilledHotel: qs.get('hotel') || undefined,
      };
    }
    case 'legal': return { type: 'legal-info', initialTab: arg === 'privacy' ? 'privacy' : 'terms' };
    case 'sitemap': return { type: 'sitemap' };
    default: return { type: 'home' };
  }
};

const viewsEqual = (a: PageView, b: PageView): boolean => JSON.stringify(a) === JSON.stringify(b);

export const App: React.FC = () => {
  // Navigation state synced with window.history so browser Back/Forward & iOS swipe-back work natively
  const [currentView, setCurrentView] = useState<PageView>(() =>
    typeof window !== 'undefined' ? hashToView(window.location.hash) : { type: 'home' }
  );
  const currentViewRef = useRef<PageView>(currentView);
  currentViewRef.current = currentView;

  // --- Client commenting system (prototype-only overlay) ---
  // Tracks which genre the homepage carousel is currently showing (for header nav)
  const genreIndexRef = useRef<number>(0);
  // Re-render the layer when a comment is added outside React state (e.g. screenshot attach)

  // Post-submission Consent & Notification popup states
  const mobileLayout = useMobileLayout(); // Web/Mobile toggle — web-only landing styling keys off this
  const [pendingInquiryData, setPendingInquiryData] = useState<InquiryFormData | null>(null);
  const [consentFlowStep, setConsentFlowStep] = useState<'none' | 'notification'>('none');

  // Seed initial history state + listen to browser Back / Forward (popstate)
  useEffect(() => {
    const initial = currentViewRef.current;
    try {
      window.history.replaceState({ view: initial }, '', window.location.hash || viewToHash(initial));
    } catch {}
    const onPop = (e: PopStateEvent) => {
      const next: PageView = e.state?.view || hashToView(window.location.hash);
      setCurrentView(next);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (next: PageView, anchor?: string) => {
    const same = viewsEqual(currentViewRef.current, next);
    setCurrentView(next);
    if (!same || anchor) {
      try {
        window.history.pushState({ view: next, anchor }, '', viewToHash(next, anchor));
      } catch {}
    }
  };

  // Scroll to top whenever navigating to a separate page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  const handleNavigateHome = (anchor?: string) => {
    navigate({ type: 'home' }, anchor);
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  const handleNavigateToGenre = (genreId: string) => {
    navigate({ type: 'genre-detail', genreId });
  };

  const handleNavigateToGenreListing = () => {
    navigate({ type: 'genre-listing' });
  };

  const handleNavigateToDestination = (destinationId: string) => {
    navigate({ type: 'destination-detail', destinationId });
  };

  const handleNavigateToAllHotels = (city?: string) => {
    navigate({ type: 'all-hotels', selectedCity: city });
  };

  const handleNavigateToHotel = (hotelId: string) => {
    navigate({ type: 'hotel-detail', hotelId });
  };

  const handleNavigateToStory = (storyId: string) => {
    navigate({ type: 'story-detail', storyId });
  };

  const handleNavigateToAllStories = (category?: string) => {
    navigate({ type: 'all-stories', selectedCategory: category });
  };

  const handleNavigateToAboutPage = () => {
    navigate({ type: 'about-page' });
  };

  const handleNavigateToLoremPage = () => {
    navigate({ type: 'lorem-page' });
  };

  const handleNavigateToLegal = (tab: LegalTab = 'terms') => {
    navigate({ type: 'legal-info', initialTab: tab });
  };

  const handleNavigateToConversation = (prefilledDestination?: string, prefilledHotel?: string) => {
    // Always open the dedicated Conversation (lead form) page — no inline scroll on home
    navigate({ type: 'conversation', prefilledDestination, prefilledHotel });
  };

  // Called when user submits the inquiry form:
  // Step 1: Open the Consent Form Popup
  const handleFormSubmitted = (data: InquiryFormData) => {
    setPendingInquiryData(data);
    setConsentFlowStep('notification');
  };

  // User acknowledges the notification popup -> Return back to exploration smoothly
  const handleAcknowledgeNotification = () => {
    setConsentFlowStep('none');
    setPendingInquiryData(null);
    handleNavigateHome();
  };


  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1F2937] font-body">
      
      {/* 1. Main Sticky Header */}
      <Header
        currentView={currentView}
        onNavigateHome={handleNavigateHome}
        onNavigateToConversation={() => handleNavigateToConversation()}
        onNavigateToAboutPage={handleNavigateToAboutPage}
        onNavigateToGenre={handleNavigateToGenreListing}
        onNavigateToAllHotels={() => handleNavigateToAllHotels()}
        onNavigateToAllStories={() => handleNavigateToAllStories()}
        onNavigateToLoremPage={handleNavigateToLoremPage}
      />

      {/* 2. Page View Routing */}
      <main className="flex-grow">
        {currentView.type === 'about-page' && (
          <AboutPage
            onNavigateBack={() => handleNavigateHome()}
            onNavigateToInquiry={() => handleNavigateToConversation()}
          />
        )}

        {currentView.type === 'lorem-page' && (
          <LoremIpsumPage
            onNavigateBack={() => handleNavigateHome()}
          />
        )}

        {currentView.type === 'home' && (
          <div className="animate-fade-in landing-home">
            {/* Hero Section (Splash Screen Carousel) */}
            <HeroSection />

            {/* About Us — IHG Weddings */}
            <AboutUs onOpenAboutPage={handleNavigateToAboutPage} />

            {/* Section 1: Discover by Genre */}
            <DestinationDiscovery
              onOpenDetail={() => handleNavigateToGenreListing()}
            />

            {/* Section 2: Hotels & Sanctuaries Exploration */}
            <HotelsExploration
              onSelectHotel={(hotel) => handleNavigateToHotel(hotel.id)}
              onViewAll={() => handleNavigateToAllHotels()}
            />

            {/* Section 4: Loyalty Packages — photo + 3 package cards + CTA. Go back = tag checkpoint-before-loyalty-rw */}
            <LoyaltyPackages onViewPackages={handleNavigateToLoremPage} />

            {/* Section 3: Real Weddings Cultural Confluence */}
            <RealWeddings
              onSelectStory={(wedding) => handleNavigateToStory(wedding.id)}
              onViewAllStories={() => handleNavigateToAllStories()}
            />

            {/* Section 5: Begin the Conversation Form */}
            <DiscoveryForm
              onSubmitSuccess={handleFormSubmitted}
              onOpenConversationPage={() => handleNavigateToConversation()}
            />
          </div>
        )}

        {/* Separate Page 0: All Curated Wedding Types (Genre Listing) */}
        {currentView.type === 'genre-listing' && (
          <GenreListingPage
            onNavigateBack={() => handleNavigateHome('destinations')}
            onNavigateToHotelDetail={handleNavigateToHotel}
            onNavigateToDestinationProperties={handleNavigateToAllHotels}
          />
        )}

        {/* Separate Page 1: Wedding Genre Atmosphere & Property List Page */}
        {currentView.type === 'genre-detail' && (
          <GenreDetailPage
            genreId={currentView.genreId}
            onNavigateBack={() => handleNavigateHome('destinations')}
            onNavigateToHotel={handleNavigateToHotel}
            onNavigateToInquiry={(name) => handleNavigateToConversation(name)}
          />
        )}

        {/* Separate Page 1b: Destination Genre Dossier Page */}
        {currentView.type === 'destination-detail' && (
          <DestinationDetailPage
            destinationId={currentView.destinationId}
            onNavigateBack={() => handleNavigateHome('destinations')}
            onNavigateToHotel={handleNavigateToHotel}
            onNavigateToInquiry={(name) => handleNavigateToConversation(name)}
          />
        )}

        {/* Separate Page 2: All Hotels Page with top Cities in India filter, popup preview overlay & direct full-page opening */}
        {currentView.type === 'all-hotels' && (
          <AllHotelsPage
            initialCity={currentView.selectedCity || 'All Cities'}
            onNavigateBack={() => handleNavigateHome('hotels-exploration')}
            onNavigateToInquiry={(hotelName) => handleNavigateToConversation(undefined, hotelName)}
            onNavigateToHotelDetail={handleNavigateToHotel}
          />
        )}

        {/* Separate Page 3: Comprehensive Hotel Page with About Us, Venue 1/2/3 Galleries, and embedded Begin the Conversation Form on the Right */}
        {currentView.type === 'hotel-detail' && (
          <HotelDetailPage
            hotelId={currentView.hotelId}
            onNavigateBack={() => handleNavigateHome('hotels-exploration')}
            onNavigateToInquiry={(name) => handleNavigateToConversation(undefined, name)}
            onSubmitSuccess={handleFormSubmitted}
          />
        )}

        {/* Separate Page 4: All Real Weddings Page */}
        {currentView.type === 'all-stories' && (
          <AllStoriesPage
            initialCategory={currentView.selectedCategory || 'All'}
            onNavigateBack={() => handleNavigateHome('real-weddings')}
            onSelectStory={handleNavigateToStory}
          />
        )}

        {/* Separate Page 5: Comprehensive Real Wedding Case Study Page */}
        {currentView.type === 'story-detail' && (
          <StoryDetailPage
            storyId={currentView.storyId}
            onNavigateBack={() => handleNavigateToAllStories()}
            onNavigateToInquiry={(hotel) => handleNavigateToConversation(undefined, hotel)}
            onSelectStory={handleNavigateToStory}
          />
        )}

        {/* Separate Page 6: Dedicated 'Begin the Conversation' Full Intake Page */}
        {currentView.type === 'conversation' && (
          <ConversationPage
            prefilledDestination={currentView.prefilledDestination}
            prefilledHotel={currentView.prefilledHotel}
            onNavigateBack={() => handleNavigateHome('contact')}
            onSubmitSuccess={handleFormSubmitted}
          />
        )}

        {/* Separate Page 8: Dedicated Terms & Conditions, Privacy Policy Page */}
        {currentView.type === 'legal-info' && (
          <LegalInfoPage
            initialTab={currentView.initialTab || 'terms'}
            onNavigateBack={() => handleNavigateHome()}
            onNavigateToInquiry={() => handleNavigateHome('contact')}
          />
        )}

        {/* Separate Page 9: Site Map Directory */}
        {currentView.type === 'sitemap' && (
          <SitemapPage
            onNavigateBack={() => handleNavigateHome()}
            onNavigateHome={handleNavigateHome}
            onNavigateToGenre={handleNavigateToGenre}
            onNavigateToAllHotels={() => handleNavigateToAllHotels()}
            onNavigateToHotel={handleNavigateToHotel}
            onNavigateToAllStories={() => handleNavigateToAllStories()}
            onNavigateToStory={handleNavigateToStory}
            onNavigateToConversation={() => handleNavigateToConversation()}
                        onNavigateToLegal={handleNavigateToLegal}
          />
        )}
      </main>

      {/* 3. Footer with Terms, Privacy Policy, and FAQ Links */}
      <Footer
        onNavigateToLegal={handleNavigateToLegal}
        onNavigateToSitemap={() => navigate({ type: 'sitemap' })}
      />

      {/* 4. Two-Step Post-Submission Flow: Consent Form Popup -> Notification of Registration Popup */}
      <EnquiryConsentFlowModal
        isOpen={consentFlowStep !== 'none'}
        step={consentFlowStep}
        data={pendingInquiryData}
        onAcknowledgeNotification={handleAcknowledgeNotification}
      />

      {/* 5. Floating Go-to-Top Button — on all pages */}
      <GoToTopButton />
      <WebMotionDirector />

    </div>
  );
};

export default App;
