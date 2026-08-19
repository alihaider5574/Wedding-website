import './index.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import OurStory from './components/OurStory';
import EventDetails from './components/EventDetails';
import TravelAccommodation from './components/TravelAccommodation';
import WeddingParty from './components/WeddingParty';
import Gallery from './components/Gallery';
import RSVP from './components/RSVP';
import Registry from './components/Registry';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import AdminPanel from './admin/AdminPanel';

function App() {
  const isAdmin = window.location.pathname.startsWith('/admin');
  if (isAdmin) return <AdminPanel />;

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <OurStory />
        <EventDetails />
        <TravelAccommodation />
        <WeddingParty />
        <Gallery />
        <RSVP />
        <Registry />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}

export default App;
