import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { AboutSection } from './components/AboutSection';
import { AdminModal } from './components/AdminModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OwnerSection } from './components/OwnerSection';
import { ReviewsSection } from './components/ReviewsSection';
import { StockSection } from './components/StockSection';
import { TransportSection } from './components/TransportSection';
import { DEFAULT_OWNER_PROFILE, INITIAL_STOCK_ITEMS } from './data/defaults';
import {
  auth,
  checkIsAdminUser,
  db,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { GraphicType, Language, OwnerProfile, StockItem } from './types';

const LANG_STORAGE_KEY = 'shree_sai_lang';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'mr') {
      return saved;
    }
  } catch {
    // Ignore storage unavailability
  }
  return 'mr';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [stockItems, setStockItems] = useState<StockItem[]>(INITIAL_STOCK_ITEMS);
  const [hasFirestoreStock, setHasFirestoreStock] = useState(false);
  const [stockLoading, setStockLoading] = useState(true);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile>(DEFAULT_OWNER_PROFILE);

  // Firebase Auth & Admin CMS state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage unavailability
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Allow opening Admin CMS via #admin hash
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminFlag = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminFlag);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Live Firestore subscription for public Available Dry Fodder Stock
  useEffect(() => {
    const stockQuery = query(
      collection(db, 'stockItems'),
      where('order', '>=', 1),
      orderBy('order', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      stockQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setHasFirestoreStock(false);
          setStockItems(INITIAL_STOCK_ITEMS);
        } else {
          const liveItems: StockItem[] = snapshot.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              order: typeof d.order === 'number' ? d.order : 1,
              nameEn: String(d.nameEn || ''),
              nameMr: String(d.nameMr || ''),
              quantityEn: String(d.quantityEn || ''),
              quantityMr: String(d.quantityMr || ''),
              packingEn: String(d.packingEn || ''),
              packingMr: String(d.packingMr || ''),
              available: typeof d.available === 'boolean' ? d.available : true,
              imageUrl: String(d.imageUrl || ''),
              graphicType: (d.graphicType as GraphicType) || 'generic',
              isDefaultSeed: false,
            };
          });
          setHasFirestoreStock(true);
          setStockItems(liveItems);
        }
        setStockLoading(false);
      },
      (error) => {
        setStockLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'stockItems');
        } catch {
          // Keep default stock visible if offline/unseeded while logging structured FirestoreErrorInfo
        }
      }
    );

    return unsubscribe;
  }, []);

  // Live Firestore subscription for public Company Owner Profile
  useEffect(() => {
    const ownerRef = doc(db, 'siteProfile', 'owner');
    const unsubscribe = onSnapshot(
      ownerRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setOwnerProfile({
            fullNameMr: String(d.fullNameMr || DEFAULT_OWNER_PROFILE.fullNameMr),
            fullNameEn: String(d.fullNameEn || DEFAULT_OWNER_PROFILE.fullNameEn),
            roleMr: String(d.roleMr || DEFAULT_OWNER_PROFILE.roleMr),
            roleEn: String(d.roleEn || DEFAULT_OWNER_PROFILE.roleEn),
            introMr: String(d.introMr || DEFAULT_OWNER_PROFILE.introMr),
            introEn: String(d.introEn || DEFAULT_OWNER_PROFILE.introEn),
            photoUrl: String(d.photoUrl || ''),
            phone: String(d.phone || DEFAULT_OWNER_PROFILE.phone),
            whatsapp: String(d.whatsapp || DEFAULT_OWNER_PROFILE.whatsapp),
            locationMr: String(d.locationMr || DEFAULT_OWNER_PROFILE.locationMr),
            locationEn: String(d.locationEn || DEFAULT_OWNER_PROFILE.locationEn),
          });
        } else {
          setOwnerProfile(DEFAULT_OWNER_PROFILE);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'siteProfile/owner');
        } catch {
          // Preserve placeholder defaults while logging structured error
        }
      }
    );
    return unsubscribe;
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar lang={lang} onLanguageChange={handleLanguageChange} />

      <main className="flex-1">
        <HeroSection lang={lang} />
        <AboutSection lang={lang} />
        <StockSection lang={lang} items={stockItems} loading={stockLoading} />
        <TransportSection lang={lang} />
        <OwnerSection lang={lang} profile={ownerProfile} />
        <ReviewsSection lang={lang} />
        <ContactSection lang={lang} stockItems={stockItems} />
      </main>

      <Footer lang={lang} onOpenAdmin={() => setAdminOpen(true)} />

      <AdminModal
        open={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          if (window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        lang={lang}
        user={user}
        isAdmin={isAdmin}
        authReady={authReady}
        stockItems={stockItems}
        hasFirestoreStock={hasFirestoreStock}
        ownerProfile={ownerProfile}
      />
    </div>
  );
}
