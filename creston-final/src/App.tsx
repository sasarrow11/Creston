import { useState, useEffect, useRef, useCallback, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { propertiesDataset, heroSlides, faqs, Property } from "./data";

/* ─── Scroll-reveal hook (Elyse-style IntersectionObserver) ─── */
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── Reveal wrapper component ─── */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal-up${visible ? " is-visible" : ""}${delay ? ` delay-${delay}` : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* ─── Stagger reveal wrapper ─── */
function StaggerReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useReveal(0.1);
  return (
    <div ref={ref} className={`stagger-children${visible ? " is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isTabTransitioning, setIsTabTransitioning] = useState(false);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [hoveredSwatchId, setHoveredSwatchId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"home" | "about" | "properties" | "faq" | "contact">("home");
  const [typeFilter, setTypeFilter] = useState<"All" | "Buy" | "Rent">("All");
  const [classFilter, setClassFilter] = useState<"All" | "Residential" | "Commercial">("All");
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [phoneError, setPhoneError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [buyDropdownOpen, setBuyDropdownOpen] = useState(false);
  const [rentalDropdownOpen, setRentalDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaqId, setActiveFaqId] = useState<string | null>("01");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [cardImages, setCardImages] = useState<Record<number, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingCardIdRef = useRef<number | null>(null);

  useEffect(() => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        setLoadingProgress(100);
        clearInterval(interval);
        setTimeout(() => setIsLoading(false), 650);
      } else {
        setLoadingProgress(progress);
      }
    }, 45);
    return () => clearInterval(interval);
  }, []);

  const handleTabChange = (tab: "home" | "about" | "properties" | "faq" | "contact") => {
    if (tab === activeTab) return;
    setIsTabTransitioning(true);
    setTimeout(() => {
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => setIsTabTransitioning(false), 400);
    }, 400);
  };

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) setScrollProgress(window.scrollY / totalHeight);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (activeTab !== "home") return;
    const slideTimer = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 7000);
    return () => clearInterval(slideTimer);
  }, [activeTab]);

  const routeToProperties = (type: "All" | "Buy" | "Rent", classification: "All" | "Residential" | "Commercial") => {
    setTypeFilter(type);
    setClassFilter(classification);
    handleTabChange("properties");
    setBuyDropdownOpen(false);
    setRentalDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleCameraClick = (e: React.MouseEvent, cardId: number) => {
    e.stopPropagation();
    pendingCardIdRef.current = cardId;
    fileInputRef.current?.click();
  };

  const handleCardImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = pendingCardIdRef.current;
    pendingCardIdRef.current = null;
    e.target.value = "";
    if (!file || targetId === null) return;
    const objectUrl = URL.createObjectURL(file);
    setCardImages(prev => ({ ...prev, [targetId]: objectUrl }));
  };

  const handleInquireNow = (p: Property) => {
    setContactForm({
      name: "", email: "", phone: "",
      subject: `Acquisition Inquiry: ${p.title} (${p.location})`,
      message: `I would like to request high-resolution schematics, materials logs, and a private schedule availability checklist for "${p.title}" located in ${p.location}. Please designate Creston's primary regional liaison for this file.`
    });
    setPhoneError("");
    setSubmitSuccess(false);
    setSelectedProperty(null);
    handleTabChange("contact");
  };

  const handlePhoneInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const rawDigits = e.target.value.replace(/\D/g, "");
    if (rawDigits.length <= 10) setContactForm((prev) => ({ ...prev, phone: rawDigits }));
    if (rawDigits.length === 0) setPhoneError("Phone number is required.");
    else if (rawDigits.length < 10) setPhoneError(`Exactly 10 digits required (${rawDigits.length}/10 entered).`);
    else setPhoneError("");
  };

  const submitInquiryMessage = (e: FormEvent) => {
    e.preventDefault();
    if (contactForm.phone.length !== 10) {
      setPhoneError("Submission blocked: Your telephone number must consist of exactly 10 digits.");
      return;
    }
    setPhoneError("");
    setSubmitSuccess(true);
  };

  const handleResetForm = () => {
    setContactForm({ name: "", email: "", phone: "", subject: "", message: "" });
    setPhoneError("");
    setSubmitSuccess(false);
  };

  const getCatalogListings = () => {
    let dataset = [...propertiesDataset];
    if (typeFilter !== "All") dataset = dataset.filter((p) => p.type === typeFilter);
    if (classFilter !== "All") dataset = dataset.filter((p) => p.classification === classFilter);
    return dataset;
  };

  const currentCatalog = getCatalogListings();

  return (
    <div className="relative min-h-screen bg-brand-cream text-brand-charcoal overflow-x-hidden pt-0 selection:bg-brand-charcoal selection:text-brand-cream">

      {/* Hidden file input for card image replacement */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleCardImageChange}
      />

      {/* ── LOADER ── */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="pre-loader"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.95, ease: [0.85, 0, 0.15, 1] }}
            className="fixed inset-0 bg-[#161616] z-[999] flex flex-col justify-between p-8 sm:p-12 text-brand-sand overflow-hidden"
          >
            <div className="absolute inset-0 grid grid-cols-4 pointer-events-none opacity-[0.03]">
              <div className="border-r border-white h-full" />
              <div className="border-r border-white h-full" />
              <div className="border-r border-white h-full" />
              <div className="h-full" />
            </div>
            <div className="relative flex justify-between items-center text-[9px] tracking-[0.3em] font-mono text-brand-taupe uppercase font-semibold">
              <span></span>
              <span></span>
            </div>
            <div className="relative flex flex-col items-center justify-center my-auto space-y-12">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="text-center"
              >
                <h1 className="font-serif text-3xl sm:text-5xl lg:text-[4.5rem] tracking-[0.25em] font-light uppercase text-brand-cream select-none leading-none">
                  CRESTON LIVING
                </h1>
                <p className="text-[11px] tracking-[0.55em] text-brand-taupe uppercase mt-4 select-none">
                  
                </p>
              </motion.div>
              <div className="w-full max-w-[280px] sm:max-w-[400px] flex flex-col items-center space-y-4 pt-12">
                <div className="w-full h-[1px] bg-white/10 relative overflow-hidden">
                  <motion.div
                    className="absolute left-0 top-0 h-full bg-brand-gold"
                    style={{ width: `${loadingProgress}%` }}
                    transition={{ ease: "easeInOut" }}
                  />
                </div>
                <div className="w-full flex justify-between items-center text-[10px] font-mono text-brand-taupe">
                  <span className="tracking-widest"></span>
                  <span className="font-bold text-white tracking-[0.1em]">{loadingProgress}</span>
                </div>
              </div>
            </div>
            <div className="relative flex flex-col sm:flex-row justify-between items-center text-[8px] tracking-[0.2em] font-mono text-brand-taupe uppercase space-y-4 sm:space-y-0">
              <span></span>
              <span></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── TAB CURTAIN ── */}
      <AnimatePresence>
        {isTabTransitioning && (
          <motion.div
            key="tab-curtain"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
            className="fixed inset-0 bg-[#161616]/95 backdrop-blur-sm z-[98] origin-top flex items-center justify-center pointer-events-auto"
          >
            <div className="text-center space-y-2.5">
              <span className="font-serif text-3xl tracking-[0.25em] font-light text-brand-gold uppercase block">CRESTON LIVING</span>
              <div className="w-8 h-[1px] bg-brand-gold mx-auto" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── GRID LINES ── */}
      <div className="fixed inset-0 grid grid-cols-4 pointer-events-none opacity-[0.03] z-[1]">
        <div className="border-r border-brand-charcoal h-full" />
        <div className="border-r border-brand-charcoal h-full" />
        <div className="border-r border-brand-charcoal h-full" />
        <div className="h-full" />
      </div>

      {/* ── SCROLL PROGRESS ── */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-brand-gold z-[100] transition-all duration-300"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-brand-cream/90 backdrop-blur-md border-b border-brand-charcoal/[0.06] transition-all">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-20 sm:h-24 flex items-center justify-between">

          <button onClick={() => handleTabChange("home")} className="flex flex-col items-start cursor-pointer focus:outline-none transition group text-left">
            <span className="font-serif text-xl sm:text-2xl tracking-[0.3em] font-light text-brand-charcoal uppercase transition duration-300 group-hover:text-brand-gold">
              CRESTON LIVING
            </span>
          </button>

          <nav className="hidden lg:flex items-center space-x-8 xl:space-x-12 text-sm tracking-[0.2em] font-medium uppercase text-brand-charcoal">
            <button onClick={() => handleTabChange("home")} className={`line-hover-trigger cursor-pointer py-2 focus:outline-none transition-colors ${activeTab === 'home' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
              <span className="line-hover-draw">HOME</span>
            </button>

            <div className="relative py-2" onMouseEnter={() => setBuyDropdownOpen(true)} onMouseLeave={() => setBuyDropdownOpen(false)}>
              <button onClick={() => routeToProperties("Buy", "All")} className={`line-hover-trigger cursor-pointer flex items-center gap-1.5 focus:outline-none transition-colors ${activeTab === 'properties' && typeFilter === 'Buy' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
                <span className="line-hover-draw">BUY</span>
                <span className="text-[9px] transform relative top-[-1px] transition-transform font-light select-none">v</span>
              </button>
              <AnimatePresence>
                {buyDropdownOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }} className="absolute left-0 mt-3 w-56 bg-brand-cream border border-brand-charcoal/[0.08] shadow-lg py-3 z-50 text-left">
                    <button onClick={() => routeToProperties("Buy", "Residential")} className="w-full text-left px-5 py-3 text-[13px] tracking-[0.18em] uppercase text-brand-charcoal hover:bg-brand-sand hover:text-brand-gold transition-colors duration-200">Residential Buy</button>
                    <button onClick={() => routeToProperties("Buy", "Commercial")} className="w-full text-left px-5 py-3 text-[13px] tracking-[0.18em] uppercase text-brand-charcoal hover:bg-brand-sand hover:text-brand-gold transition-colors duration-200">Commercial Buy</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative py-2" onMouseEnter={() => setRentalDropdownOpen(true)} onMouseLeave={() => setRentalDropdownOpen(false)}>
              <button onClick={() => routeToProperties("Rent", "All")} className={`line-hover-trigger cursor-pointer flex items-center gap-1.5 focus:outline-none transition-colors ${activeTab === 'properties' && typeFilter === 'Rent' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
                <span className="line-hover-draw">RENTAL</span>
                <span className="text-[9px] transform relative top-[-1px] transition-transform font-light select-none">v</span>
              </button>
              <AnimatePresence>
                {rentalDropdownOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }} className="absolute left-0 mt-3 w-56 bg-brand-cream border border-brand-charcoal/[0.08] shadow-lg py-3 z-50 text-left">
                    <button onClick={() => routeToProperties("Rent", "Residential")} className="w-full text-left px-5 py-3 text-[13px] tracking-[0.18em] uppercase text-brand-charcoal hover:bg-brand-sand hover:text-brand-gold transition-colors duration-200">Residential Rental</button>
                    <button onClick={() => routeToProperties("Rent", "Commercial")} className="w-full text-left px-5 py-3 text-[13px] tracking-[0.18em] uppercase text-brand-charcoal hover:bg-brand-sand hover:text-brand-gold transition-colors duration-200">Commercial Rental</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={() => routeToProperties("All", "All")} className={`line-hover-trigger cursor-pointer py-2 focus:outline-none transition-colors ${activeTab === 'properties' && typeFilter === 'All' && classFilter === 'All' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
              <span className="line-hover-draw">ALL PROPERTIES</span>
            </button>
            <button onClick={() => handleTabChange("about")} className={`line-hover-trigger cursor-pointer py-2 focus:outline-none transition-colors ${activeTab === 'about' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
              <span className="line-hover-draw">ABOUT US</span>
            </button>
            <button onClick={() => handleTabChange("faq")} className={`line-hover-trigger cursor-pointer py-2 focus:outline-none transition-colors ${activeTab === 'faq' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
              <span className="line-hover-draw">FAQ</span>
            </button>
            <button onClick={() => handleTabChange("contact")} className={`line-hover-trigger cursor-pointer py-2 focus:outline-none transition-colors ${activeTab === 'contact' ? 'text-brand-gold' : 'hover:text-brand-gold'}`}>
              <span className="line-hover-draw">CONTACT</span>
            </button>
          </nav>

          <div className="lg:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-sm uppercase tracking-[0.16em] font-semibold text-brand-charcoal focus:outline-none border border-brand-charcoal/20 px-4 py-2 cursor-pointer bg-brand-sand/50">
              {mobileMenuOpen ? "[ CLOSE ]" : "[ MENU ]"}
            </button>
          </div>
        </div>
      </header>

      {/* ── MOBILE DRAWER ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }} className="lg:hidden fixed left-0 w-full bg-brand-cream border-b border-brand-charcoal z-40 overflow-hidden shadow-2xl">
            <div className="px-6 py-8 flex flex-col space-y-5 text-sm uppercase tracking-[0.2em] font-medium text-brand-charcoal">
              <button onClick={() => { setMobileMenuOpen(false); handleTabChange("home"); }} className="text-left py-2 border-b border-brand-charcoal/[0.04] hover:text-brand-gold transition">Home</button>
              <div className="py-1">
                <span className="text-[10px] tracking-[0.18em] text-brand-taupe uppercase block mb-2 select-none">BUY ACQUISITIONS</span>
                <div className="pl-4 flex flex-col space-y-2 mt-1">
                  <button onClick={() => routeToProperties("Buy", "Residential")} className="text-left text-[12px] text-brand-charcoal/80 hover:text-brand-gold">Residential for Buy</button>
                  <button onClick={() => routeToProperties("Buy", "Commercial")} className="text-left text-[12px] text-brand-charcoal/80 hover:text-brand-gold">Commercial for Buy</button>
                </div>
              </div>
              <div className="py-1">
                <span className="text-[10px] tracking-[0.18em] text-brand-taupe uppercase block mb-2 select-none">RENTAL PORTFOLIO</span>
                <div className="pl-4 flex flex-col space-y-2 mt-1">
                  <button onClick={() => routeToProperties("Rent", "Residential")} className="text-left text-[12px] text-brand-charcoal/80 hover:text-brand-gold">Residential for Rental</button>
                  <button onClick={() => routeToProperties("Rent", "Commercial")} className="text-left text-[12px] text-brand-charcoal/80 hover:text-brand-gold">Commercial for Rental</button>
                </div>
              </div>
              <button onClick={() => routeToProperties("All", "All")} className="text-left py-2 border-b border-brand-charcoal/[0.04] font-semibold text-brand-gold">All Properties</button>
              <button onClick={() => { setMobileMenuOpen(false); handleTabChange("about"); }} className="text-left py-2 border-b border-brand-charcoal/[0.04] hover:text-brand-gold">About Us</button>
              <button onClick={() => { setMobileMenuOpen(false); handleTabChange("faq"); }} className="text-left py-2 border-b border-brand-charcoal/[0.04] hover:text-brand-gold">FAQ</button>
              <button onClick={() => { setMobileMenuOpen(false); handleTabChange("contact"); }} className="text-left py-2 border-b border-brand-charcoal/[0.04] hover:text-brand-gold">Contact</button>
              <button onClick={() => { setMobileMenuOpen(false); handleTabChange("contact"); }} className="bg-brand-charcoal text-white text-center text-[11px] tracking-[0.25em] py-4 uppercase mt-3">BOOK PRIVATE VISIT</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN ── */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">

          {/* ══════════════════════════════════════════ HOME */}
          {activeTab === "home" && (
            <motion.div key="home-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="flex flex-col">

              {/* HERO */}
              <section className="relative h-[85vh] lg:h-[90vh] w-full bg-brand-charcoal overflow-hidden flex items-end pb-16 lg:pb-24">
                <AnimatePresence mode="wait">
                  <motion.div key={currentHeroIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: "easeInOut" }} className="absolute inset-0 w-full h-full">
                    <div className="absolute inset-0 bg-brand-charcoal/40 z-10 select-none" />
                    <motion.div initial={{ scale: 1.15 }} animate={{ scale: 1.0 }} transition={{ duration: 7, ease: "linear" }} className="absolute inset-0 w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${heroSlides[currentHeroIndex].image})` }} />
                  </motion.div>
                </AnimatePresence>
                <div className="relative z-20 max-w-[1400px] mx-auto w-full px-6 lg:px-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                    <div className="lg:col-span-8 flex flex-col items-start text-white">
                      <span className="text-brand-sand text-[11px] tracking-[0.35em] uppercase font-light mb-3 select-none">CRESTON EXCLUSIVE // ARCHIVE {heroSlides[currentHeroIndex].number}</span>
                      <h1 className="font-serif text-4xl sm:text-6xl lg:text-8xl tracking-tight leading-[1.05] font-light mb-6 uppercase text-brand-sand">
                        {heroSlides[currentHeroIndex].title}
                      </h1>
                      <p className="text-sm sm:text-base tracking-[0.06em] text-brand-sand/85 max-w-lg mb-8 uppercase leading-relaxed font-light">
                        {heroSlides[currentHeroIndex].description}
                      </p>
                      <div className="flex flex-wrap gap-4 items-center">
                        <button onClick={() => routeToProperties("All", "All")} className="btn-sweep bg-brand-cream text-brand-charcoal px-10 py-5 text-sm tracking-[0.25em] uppercase font-bold transition-all duration-300 cursor-pointer">
                          EXAMINE CATALOGS
                        </button>
                        <button onClick={() => { const fullObj = propertiesDataset.find(p => p.title === heroSlides[currentHeroIndex].title) || propertiesDataset[0]; handleInquireNow(fullObj); }} className="border border-white/40 text-white hover:border-white hover:bg-white/10 px-10 py-5 text-sm tracking-[0.25em] uppercase font-semibold transition-all duration-300 backdrop-blur-sm">
                          PRIVATE REGISTRY
                        </button>
                      </div>
                    </div>
                    <div className="lg:col-span-4 flex justify-between lg:justify-end items-center gap-10 text-white border-t border-white/20 pt-6 lg:border-t-0 lg:pt-0 pb-2">
                      <div className="text-left">
                        <p className="font-serif text-lg text-brand-sand uppercase tracking-wider mt-1 font-light">{heroSlides[currentHeroIndex].location}</p>
                      </div>
                      <div className="text-left lg:text-right">
                        <p className="font-serif text-lg text-brand-sand tracking-wider mt-1 font-semibold">{heroSlides[currentHeroIndex].price}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-12 border-t border-white/10 pt-8 w-full">
                    <div className="flex space-x-3 select-none">
                      {heroSlides.map((slide, idx) => (
                        <button key={slide.number} onClick={() => setCurrentHeroIndex(idx)} className={`h-0.5 transition-all duration-300 cursor-pointer ${currentHeroIndex === idx ? "w-10 bg-brand-gold" : "w-5 bg-white/30 hover:bg-white/60"}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* PHILOSOPHICAL SECTION */}
              <section className="py-24 lg:py-36 max-w-[1400px] mx-auto px-6 lg:px-12 border-b border-brand-charcoal/[0.06]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                  <div className="lg:col-span-5 flex flex-col justify-center">
                    <StaggerReveal>
                      <span className="text-sm tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block select-none"> </span>
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight text-brand-charcoal uppercase font-light mb-8">
                        Creston Living rejects artificial structures.
                      </h2>
                      <p className="text-base sm:text-lg tracking-[0.04em] text-brand-taupe leading-relaxed mb-6">
                        An unwavering dedication to architectural truth: utilizing hand-sanded timber alignments, natural sandstone bricks, and carbon-neutral glass systems.
                      </p>
                      <p className="text-base tracking-[0.04em] text-brand-charcoal/70 leading-relaxed font-light mb-8">
                        We believe every location, home, or office workspace should capture duration and daylight movement. In our collections, we omit chemical veneers. Every surface details the real story of the wood, block elements, and masonry alignments.
                      </p>
                      <div>
                        <button onClick={() => { setActiveTab("about"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-sm uppercase tracking-[0.2em] font-bold text-brand-charcoal hover:text-brand-gold transition-colors duration-300 border-b border-brand-charcoal hover:border-brand-gold pb-1.5 px-0.5 cursor-pointer">
                          THE CRESTON SYSTEM ARCHIVE →
                        </button>
                      </div>
                    </StaggerReveal>
                  </div>
                  <Reveal className="lg:col-span-7 relative group overflow-hidden border border-brand-charcoal/[0.08] p-1.5 bg-brand-sand">
                    <div className="overflow-hidden">
                      <motion.img whileHover={{ scale: 1.04 }} transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }} src="https://i0.wp.com/vivekkaul.com/wp-content/uploads/2021/01/architecture-1867187_1920.jpg?fit=1502%2C1024&ssl=1" alt="Unblemished architectural structure" className="w-full h-[380px] lg:h-[550px] object-cover transition-all" />
                    </div>
                  </Reveal>
                </div>
              </section>

              {/* SPATIAL PROGRESSION SHOWCASE */}
              <section className="py-24 lg:py-36 bg-brand-cream border-b border-brand-charcoal/[0.06]">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
                  <Reveal className="mb-16">
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight uppercase font-light text-brand-charcoal">The Geometry of Space</h2>
                  </Reveal>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-4 space-y-4">
                      {[
                        { id: "01", title: "THE SOLID FAÇADE", desc: "Heavy, unyielding limestone divisions designed to withstand peaks of solar radiant energy.", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1500&q=80" },
                        { id: "02", title: "THE CENTRAL ATRIUM", desc: "A double-height sunlight well drawing outdoor breezes deep into internal concrete cores.", image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1500&q=80" },
                        { id: "03", title: "THE VISTA CORRIDOR", desc: "Cantilevered structural decks extending elegantly into panoramic beach and ocean outlines.", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1500&q=80" },
                        { id: "04", title: "THE ROCKWELL WELLNESS", desc: "Steam cave layouts sculpted natively inside Arizona sandstone alignments to encapsulate duration.", image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1500&q=80" }
                      ].map((room, idx) => {
                        const isActive = activeRoomIndex === idx;
                        return (
                          <motion.div
                            key={room.id}
                            onClick={() => setActiveRoomIndex(idx)}
                            whileHover={{ x: 6 }}
                            transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                            className={`p-6 border transition-all duration-300 cursor-pointer ${isActive ? "bg-brand-sand border-brand-gold" : "bg-transparent border-brand-charcoal/[0.05] hover:border-brand-taupe"}`}
                          >
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-mono text-[10px] text-brand-gold tracking-widest font-semibold">{room.id}</span>
                            </div>
                            <h3 className="text-base uppercase text-brand-charcoal tracking-wide mb-1.5 font-light">{room.title}</h3>
                            <p className="text-sm tracking-wide  uppercase font- leading-relaxed ">{room.desc}</p>
                          </motion.div>
                        );
                      })}
                    </div>
                    <div className="lg:col-span-8 relative aspect-[16/10] bg-brand-charcoal overflow-hidden border border-brand-charcoal/[0.08] p-1.5 bg-brand-sand">
                      <AnimatePresence mode="wait">
                        <motion.div key={activeRoomIndex} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.85, ease: [0.25, 1, 0.5, 1] }} className="w-full h-full relative">
                          <img src={["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1500&q=80","https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1500&q=80","https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1500&q=80","https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1500&q=80"][activeRoomIndex]} alt="Spatial frame" className="w-full h-full object-cover" />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6 text-white flex justify-between items-end">
                            <span className="text-sm font-mono text-brand-sand">{activeRoomIndex + 1}</span>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </section>

              {/* MATERIALS SWATCHES */}
              <section className="py-24 lg:py-32 bg-brand-sand/30 border-b border-brand-charcoal/[0.06] select-none">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
                  <Reveal className="text-center max-w-2xl mx-auto mb-16">
                    <h2 className="font-serif text-3xl lg:text-4xl tracking-tight uppercase font-light text-brand-charcoal">Why Choose Creston </h2>
                    <p className="text-sm tracking-[0.05em] uppercase text-brand-taupe mt-3 font-light leading-relaxed">
                      Settle your cursor over each material swatch to review their genuine structural parameters.
                    </p>
                  </Reveal>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { id: "A", title: "Legal Clarity First", orig: "", desc: "Legal clarity first is the baseline requirement for any successful business transaction, regulatory policy, or judicial interpretation" },
                      { id: "B", title: "Concierge Service", orig: "", desc: " specialized personal assistance programs designed to handle everyday, specialized, or luxury tasks for individuals and corporate entities." },
                      { id: "C", title: "Transparent Pricing", orig: "", desc: "a business practice where a company clearly, accurately, and completely discloses the full cost of a product or service upfront." },
                      { id: "D", title: "Market Specialists", orig: "", desc: "data-driven professionals responsible for analyzing consumer trends, evaluating competitor landscapes, and deploying targeted strategies " }
                    ].map((swatch, i) => {
                      const isHovered = hoveredSwatchId === swatch.id;
                      return (
                        <motion.div
                          key={swatch.id}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-60px" }}
                          transition={{ duration: 0.7, delay: i * 0.1, ease: [0.25, 1, 0.5, 1] }}
                          onMouseEnter={() => setHoveredSwatchId(swatch.id)}
                          onMouseLeave={() => setHoveredSwatchId(null)}
                          className={`swatch-card relative p-8 border transition-all duration-500 bg-brand-cream flex flex-col justify-between overflow-hidden cursor-pointer min-h-[300px] ${isHovered ? "border-brand-gold shadow-lg" : "border-brand-charcoal/[0.06] shadow-sm"}`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-mono text-sm text-brand-gold font-bold">{swatch.id}</span>
                          </div>
                          <div className="my-8">
                            <h3 className="font-serif text-xl tracking-wide text-brand-charcoal uppercase mb-2 font-normal">{swatch.title}</h3>
                            <p className="text-xs text-brand-taupe uppercase tracking-wider">{swatch.orig}</p>
                          </div>
                          <div className="relative">
                            <p className="text-sm tracking-wide text-brand-black leading-relaxed">{swatch.desc}</p>
                          </div>
                          <div className={`absolute bottom-0 left-0 h-[2px] bg-brand-gold transition-all duration-500 ${isHovered ? "w-full" : "w-0"}`} />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* FEATURED GRID — 6 cards on home */}
              <section className="py-24 lg:py-36 bg-brand-sand/40 border-b border-brand-charcoal/[0.06]">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
                  <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-brand-charcoal/[0.06] pb-8">
                    <Reveal>
                      <span className="text-[11px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-3 block select-none"></span>
                      <h2 className="font-serif text-3xl lg:text-4xl tracking-tight uppercase font-light text-brand-charcoal">Featured Living Collections</h2>
                    </Reveal>
                    <div className="flex flex-wrap gap-3 mt-6 md:mt-0 text-[10px] tracking-[0.18em] uppercase font-bold text-brand-charcoal">
                      <button onClick={() => routeToProperties("Buy", "All")} className="hover:text-brand-gold border border-brand-charcoal/30 px-5 py-3 transition hover:border-brand-charcoal">INVESTMENT ACQUISITIONS</button>
                      <button onClick={() => routeToProperties("Rent", "All")} className="hover:text-brand-gold bg-brand-charcoal text-brand-cream px-5 py-3 transition hover:bg-brand-charcoal/90">LEASING RESIDENCES</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {propertiesDataset.slice(0, 6).map((p, i) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.75, delay: i * 0.08, ease: [0.25, 1, 0.5, 1] }}
                        onClick={() => setSelectedProperty(p)}
                        className="property-card bg-brand-cream border border-brand-charcoal/[0.06] flex flex-col justify-between cursor-pointer"
                      >
                        <div>
                          <div className="card-image-wrap relative aspect-[4/3] bg-brand-sand group/img">
                            <img key={cardImages[p.id] ?? p.image} src={cardImages[p.id] ?? p.image} alt={p.title} className="w-full h-full object-cover" />
                            <div className="absolute top-4 left-4 bg-brand-cream/95 backdrop-blur px-3 py-1.5 text-[9px] tracking-[0.16em] uppercase font-bold text-brand-charcoal border border-brand-charcoal/[0.06] select-none">
                              {p.type === "Buy" ? "BUY" : "RENT"} // {p.classification}
                            </div>
                            {/* Camera change button */}
                            <button
                              onClick={(e) => handleCameraClick(e, p.id)}
                              className="absolute bottom-3 right-3 w-9 h-9 bg-brand-charcoal/80 hover:bg-brand-gold backdrop-blur-sm flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover/img:opacity-100 transition-all duration-300 cursor-pointer z-10"
                              title="Change image"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                                <circle cx="12" cy="13" r="4"/>
                              </svg>
                            </button>
                          </div>
                          <div className="p-7">
                            <span className="text-[10px] tracking-[0.18em] uppercase text-brand-taupe block mb-1">{p.location}</span>
                            <h3 className="card-title font-serif text-xl tracking-wide text-brand-charcoal mb-2 font-light uppercase">{p.title}</h3>
                            <p className="text-sm tracking-[0.03em] text-brand-charcoal/70 leading-relaxed font-light line-clamp-2">{p.description}</p>
                          </div>
                        </div>
                        <div className="px-7 pb-7 pt-0 border-t border-brand-charcoal/[0.04] mt-auto">
                          <div className="flex items-center justify-between pt-4">
                            <span className="font-serif tracking-wide font-medium text-brand-charcoal text-base">{p.price}</span>
                            <span className="card-cta text-[9px] tracking-[0.3em] uppercase font-bold text-brand">VIEW SPEC →</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-16 text-center">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => routeToProperties("All", "All")}
                      className="border border-brand-charcoal text-brand-charcoal hover:bg-brand-charcoal hover:text-brand-cream text-sm uppercase tracking-[0.25em] py-5 px-14 transition-all duration-300 font-semibold focus:outline-none cursor-pointer"
                    >
                      EXAMINE ALL {propertiesDataset.length} PROPERTIES
                    </motion.button>
                  </div>
                </div>
              </section>

              {/* BANNER */}
              <section className="relative py-32 lg:py-44 w-full bg-brand-charcoal text-white overflow-hidden select-none">
                <div className="absolute inset-0 bg-brand-charcoal/60 z-10" />
                <div className="absolute inset-0 w-full h-full bg-cover bg-fixed bg-center opacity-70" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80')` }} />
                <div className="relative z-20 max-w-[950px] mx-auto text-center px-6">
                  <Reveal>
                    <span className="text-[10px] tracking-[0.35em] uppercase text-brand-gold font-bold mb-6 block">THE GEOMETRY OF TIME</span>
                    <h3 className="font-serif text-2xl sm:text-4xl lg:text-5xl leading-tight text-white font-light uppercase mb-8 tracking-wide">
                      "An elegant dwelling is not built for active stimulation, but as a container of silent focus."
                    </h3>
                    <div className="w-12 h-[1px] bg-brand-gold mx-auto mb-8" />
                    <p className="text-sm tracking-[0.22em] uppercase text-brand-sand/60 max-w-lg mx-auto leading-relaxed">
                      CRESTON LIVING ASSOCIATES // INTEGRATING NATURE, AXIS LINE AND DWELLING TIMELINE.
                    </p>
                  </Reveal>
                </div>
              </section>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════ ABOUT */}
          {activeTab === "about" && (
            <motion.div key="about-screen" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }}>

              {/* ── HERO BANNER ── */}
              <div className="relative h-[380px] sm:h-[480px] bg-brand-charcoal overflow-hidden">
                <img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=90" alt="Creston Living HQ" className="w-full h-full object-cover opacity-40" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                  <span className="text-[11px] tracking-[0.4em] uppercase text-brand-gold font-bold mb-4 block select-none"></span>
                  <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl leading-tight uppercase font-light tracking-tight text-white mb-6">About Creston Living</h1>
                  <p className="text-sm sm:text-base tracking-[0.08em] text-brand-sand/80 uppercase leading-relaxed font-light max-w-2xl">
                    An unyielding dedication to architectural truth, tactile material integrity, and the curation of spaces that endure.
                  </p>
                </div>
              </div>

              <div className="max-w-[1240px] mx-auto px-6 lg:px-12">

                {/* ── WHO WE ARE ── */}
                <section className="py-20 lg:py-28 border-b border-brand-charcoal/[0.06]">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <StaggerReveal>
                      <span className="text-[13px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block select-none"> WHO WE ARE</span>
                      <h2 className="font-serif text-3xl sm:text-4xl uppercase tracking-wide mb-6 font-light text-brand-charcoal">The Creston Philosophy</h2>
                      <p className="text-base text-brand-charcoal/85 leading-relaxed font-light mb-5">
                         Creston Living was founded to reject the era of synthetic veneers and mass-market construction. We specialize in providing all-around real estate advisory solutions — from residential acquisitions to premium commercial leasing — built on a foundation of Commitment, Honesty, and Reliability.
                      </p>
                      <p className="text-base text-brand-charcoal/80 leading-relaxed font-light mb-5">
                        In this period of operation, we have established ourselves as a premier architectural real estate advisory in the United States by continuously identifying the best possible opportunities for our clients and assisting them in making smart, prudent, and lasting decisions.
                      </p>
                      <p className="text-base text-brand-charcoal/75 leading-relaxed font-light">
                        The materials we champion — limestone, unprocessed slate, raw mahogany, brushed solid brass — are selected to mature alongside the passage of decades, creating a structural connection between every dweller and their environment.
                      </p>
                    </StaggerReveal>
                    <Reveal className="bg-brand-sand border border-brand-charcoal/[0.06] p-1.5">
                      <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80" alt="Creston architectural integrity" className="w-full h-[320px] sm:h-[420px] object-cover" />
                    </Reveal>
                  </div>
                </section>

                {/* ── VISION / MISSION / GOAL ── */}
                <section className="py-20 lg:py-28 border-b border-brand-charcoal/[0.06]">
                  <Reveal className="text-center max-w-2xl mx-auto mb-16 select-none">
                    <span className="text-[13px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block"> OUR FOUNDATION</span>
                    <h2 className="font-serif text-3xl lg:text-4xl uppercase tracking-tight font-light text-brand-charcoal">Vision, Mission & Goal</h2>
                  </Reveal>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                      { label: "Our Vision", icon: "◈", heading: "Transparency in Every Transaction", body: "Transparency and uniformity in contracts is our second name. We believe every buying experience should be a seamless transformation from a Dream to Reality — backed by advisors who lead with credibility and professionalism." },
                      { label: "Our Mission", icon: "◉", heading: "Building a Dynamic Market", body: "We aim to build a dynamic market landscape through innovative strategies and new-age advisory tools. This enables a seamless value chain that encompasses end-users, industry stakeholders, and investors at every level." },
                      { label: "Our Goal", icon: "◎", heading: "Building Client Value", body: "Creston Living is focused to help clients 'build value' by providing custom solutions for their real estate requirements — from initial search and acquisition through to post-transaction support and portfolio management." }
                    ].map((item, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6 }} className="border border-brand-charcoal/[0.08] p-8 bg-brand-cream hover:border-brand-gold transition-all duration-300">
                        <span className="text-brand-gold text-2xl block mb-4 select-none">{item.icon}</span>
                        <span className="text-[10px] tracking-[0.25em] uppercase text-brand-taupe font-bold block mb-2 select-none">{item.label}</span>
                        <h3 className="font-serif text-xl uppercase tracking-wide text-brand-charcoal mb-4 font-light">{item.heading}</h3>
                        <p className="text-sm text-brand-charcoal/70 leading-relaxed font-light">{item.body}</p>
                      </motion.div>
                    ))}
                  </div>
                </section>

                

                {/* ── OUR SERVICES ── */}
                <section className="py-20 lg:py-28 border-b border-brand-charcoal/[0.06]">
                  <Reveal className="mb-16">
                    <span className="text-[13px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block select-none"> WHAT WE DO</span>
                    <h2 className="font-serif text-3xl lg:text-4xl uppercase tracking-tight font-light text-brand-charcoal mb-4">Our Core Services</h2>
                    <p className="text-base text-brand-taupe font-light leading-relaxed max-w-2xl">
                      Whether you are searching for residential estates, commercial workspaces, or curated investment portfolios — we assist you throughout the entire ownership cycle.
                    </p>
                  </Reveal>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[
                      { num: "A", title: "Real Estate Consulting", body: "From initial property search to final deed closure, our advisors guide you through every step. We assess market conditions, structural integrity, and long-term value potential for each acquisition — ensuring smart, well-informed decisions for residential and commercial clients alike." },
                      { num: "B", title: "Residential Leasing", body: "Our residential leasing division manages premium rentals across key U.S. markets. We negotiate lease terms, vet properties for material authenticity, and connect clients with extraordinary living spaces — from coastal retreats to urban penthouses — matched to their lifestyle requirements." },
                      { num: "C", title: "Commercial Advisory", body: "For corporate tenants and commercial property owners, Creston Living provides transaction advisory for leasing, acquisition, disposition, and asset management. We specialize in sourcing spaces that align with brand identity, operational efficiency, and long-term growth trajectories." },
                      { num: "D", title: "Portfolio Management", body: "Real estate is an increasingly preferred asset class for high-net-worth investors. Creston helps HNI clients acquire and manage multiple properties, navigating all possible alternatives to identify lucrative deals while mitigating risk across diverse portfolios." },
                      { num: "E", title: "After-Sales Assistance", body: "Our commitment does not end at closing. Our client relations team provides ongoing support for all documentation, legal requirements, and post-transactional needs — ensuring complete peace of mind throughout the ownership lifecycle." },
                      { num: "F", title: "Interior & Design Referrals", body: "Through our trusted network of design studios, we connect clients with bespoke interior architects who specialize in preserving and enhancing the natural material character of each property — from raw concrete treatments to custom brass fixtures and reclaimed timber installations." }
                    ].map((s, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.55 }} className="flex gap-6 p-8 border border-brand-charcoal/[0.06] hover:border-brand-gold transition-all duration-300 group">
                        <span className="font-mono text-2xl text-brand-gold select-none shrink-0 font-bold group-hover:scale-110 transition-transform duration-300">{s.num}</span>
                        <div>
                          <h3 className="font-serif text-lg uppercase tracking-wide text-brand-charcoal mb-3 font-light">{s.title}</h3>
                          <p className="text-1sm text-brand-charcoal/70 leading-relaxed font-light">{s.body}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>

               

              

             

                {/* ── CTA ── */}
                <section className="py-20 lg:py-24 text-center">
                  <Reveal>
                    <h2 className="font-serif text-3xl lg:text-4xl uppercase font-light tracking-wide text-brand-charcoal mb-6">Ready to Begin Your Acquisition?</h2>
                    <p className="text-base text-brand-taupe uppercase tracking-wider font-light mb-10 max-w-lg mx-auto">
                      Connect with a Creston   today to explore our curated portfolio and initiate your private walkthrough.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleTabChange("properties")} className="bg-brand-charcoal text-white text-sm tracking-[0.2em] uppercase font-bold py-5 px-12 hover:bg-brand-gold transition cursor-pointer">
                        VIEW ALL PROPERTIES →
                      </motion.button>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleTabChange("contact")} className="border border-brand-charcoal text-brand-charcoal text-sm tracking-[0.2em] uppercase font-bold py-5 px-12 hover:bg-brand-charcoal hover:text-white transition cursor-pointer">
                        CONTACT US →
                      </motion.button>
                    </div>
                  </Reveal>
                </section>

              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════ PROPERTIES */}
          {activeTab === "properties" && (
            <motion.div key="properties-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16 lg:py-24">

              <Reveal className="text-center max-w-3xl mx-auto mb-16 select-none">
                <span className="text-[11px] tracking-[0.35em] uppercase text-brand-gold font-bold mb-4 block">CRESTON REGISTRY // {propertiesDataset.length} AVAILABLE</span>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight font-light text-brand-charcoal mb-6">Catalog Portfolio</h1>
                <p className="text-base sm:text-lg tracking-[0.05em] text-brand-taupe uppercase font-light">
                  Browse our full collection of curated residential and commercial estates.
                </p>
              </Reveal>

              {/* Category Filter Buttons (NO search bar, NO sort dropdown) */}
              <div className="mb-12 flex flex-col sm:flex-row gap-4 items-center justify-center">
             
               
              </div>

            

              {currentCatalog.length === 0 ? (
                <div className="py-24 text-center border border-brand-charcoal/[0.04] bg-brand-sand/20">
                  <p className="font-serif text-xl uppercase text-brand-taupe tracking-wider mb-2">No Properties Matching Your Criteria</p>
                  <p className="text-sm tracking-widest text-brand-taupe/80 uppercase">Please adjust your filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {currentCatalog.map((p, i) => (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: Math.min(i, 5) * 0.07, ease: [0.25, 1, 0.5, 1] }}
                      onClick={() => setSelectedProperty(p)}
                      className="property-card bg-brand-cream border border-brand-charcoal/[0.06] flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        <div className="card-image-wrap relative aspect-[4/3] bg-brand-sand group/img">
                          <img key={cardImages[p.id] ?? p.image} src={cardImages[p.id] ?? p.image} alt={p.title} className="w-full h-full object-cover" />
                          <div className="absolute top-4 left-4 bg-brand-cream/95 backdrop-blur px-3 py-1.5 text-[9px] tracking-[0.16em] uppercase font-bold text-brand-charcoal border border-brand-charcoal/[0.06] select-none">
                            {p.type === "Buy" ? "BUY" : "RENT"} // {p.classification}
                          </div>
                          {/* Camera change button */}
                          <button
                            onClick={(e) => handleCameraClick(e, p.id)}
                            className="absolute bottom-3 right-3 w-9 h-9 bg-brand-charcoal/80 hover:bg-brand-gold backdrop-blur-sm flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover/img:opacity-100 transition-all duration-300 cursor-pointer z-10"
                            title="Change image"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                              <circle cx="12" cy="13" r="4"/>
                            </svg>
                          </button>
                        </div>
                        <div className="p-7">
                          <span className="text-[10px] tracking-[0.18em] uppercase text-brand-taupe block mb-1">{p.location}</span>
                          <h3 className="card-title font-serif text-xl uppercase tracking-wide text-brand-charcoal mb-2 font-light">{p.title}</h3>
                          <p className="text-sm tracking-[0.03em] text-brand-charcoal/70 leading-relaxed font-light mb-4 line-clamp-3">{p.description}</p>
                          <div className="text-[10px] tracking-widest text-brand-charcoal uppercase block bg-brand-sand py-2 px-3 border-l border-brand-gold font-mono mb-1">{p.spec}</div>
                        </div>
                      </div>
                      <div className="px-7 pb-7 pt-0 border-t border-brand-charcoal/[0.04] mt-auto">
                        <div className="flex items-center justify-between pt-4">
                          <span className="font-serif tracking-wider font-semibold text-brand-charcoal text-base">{p.price}</span>
                          <span className="card-cta text-[9px] tracking-[0.2em] uppercase font-bold text-brand-charcoal">VIEW BLUEPRINT →</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ══════════════════════════════════════════ FAQ */}
          {activeTab === "faq" && (
            <motion.div key="faq-screen" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="max-w-[900px] mx-auto px-6 py-20 lg:py-32">
              <Reveal className="text-center mb-16 select-none">
                <span className="text-[13px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block"> RESOURCE CORRIDOR</span>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight font-light text-brand-charcoal mb-4">Frequently Asked Questions</h1>
                <p className="text-base sm:text-lg tracking-[0.05em] text-brand-taupe uppercase font-light">Direct structural and leasing parameters outlined for your examination.</p>
              </Reveal>

              <div className="space-y-4">
                {faqs.map((faq, i) => {
                  const isOpen = activeFaqId === faq.id;
                  return (
                    <motion.div
                      key={faq.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: i * 0.08 }}
                      className={`faq-item border border-brand-charcoal/[0.08] bg-brand-cream hover:border-brand-taupe transition-all duration-300`}
                    >
                      <button onClick={() => setActiveFaqId(isOpen ? null : faq.id)} className="w-full text-left p-6 sm:p-8 flex items-center justify-between focus:outline-none cursor-pointer">
                        <div className="flex items-start space-x-4 sm:space-x-6">
                          <span className="font-mono text-sm sm:text-base text-brand-gold select-none mt-1 font-semibold">{faq.id}</span>
                          <span className="font-serif text-lg sm:text-1.2xl uppercase tracking-wide text-brand-charcoal font-medium pr-4 leading-tight">{faq.question}</span>
                        </div>
                        <motion.span
                          animate={{ rotate: isOpen ? 45 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="text-sm font-mono text-brand-taupe select-none shrink-0 text-xl"
                        >
                          +
                        </motion.span>
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }} className="overflow-hidden">
                            <div className="px-6 pb-8 pl-12 sm:pl-16 text-base text-brand-charcoal/75 leading-relaxed font-light border-t border-brand-charcoal/[0.04] pt-4">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

              <Reveal className="mt-20 text-center border-t border-brand-charcoal/[0.06] pt-12">
                <p className="font-serif text-xl uppercase font-light text-brand-charcoal mb-4 select-none">Require custom site advice?</p>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => { setActiveTab("contact"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="bg-brand-charcoal text-white text-sm tracking-[0.2em] uppercase font-bold py-4 px-10 hover:bg-brand-gold transition cursor-pointer">
                  DISPATCH MESSAGE →
                </motion.button>
              </Reveal>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════ CONTACT */}
          {activeTab === "contact" && (
            <motion.div key="contact-screen" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.4 }} className="max-w-[1100px] mx-auto px-6 py-20 lg:py-32">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                <Reveal className="lg:col-span-5 select-none text-left">
                  <span className="text-[11px] tracking-[0.3em] uppercase text-brand-gold font-bold mb-4 block">01 / PRIVATE RECORD</span>
                  <h1 className="font-serif text-4xl sm:text-5xl uppercase tracking-tight leading-none font-light text-brand-charcoal mb-8">Registration Registry</h1>
                  <p className="text-base tracking-[0.04em] text-brand-charcoal/80 leading-relaxed font-light mb-8">
                    To maintain strict client and corporate tenant security, Creston Living processes on-site walkthrough requests manually. Please supply your authentic details and telecommunication corridor below.
                  </p>
                  <div className="border-t border-brand-charcoal/[0.08] pt-8 space-y-6">
                    <div>
                      <span className="text-[11px] tracking-widest text-brand- block uppercase mb-1">PHONE:</span>
                      <p className="font-arial text-1sm tracking-wider text-brand-charcoal font- mt-1">8768954321</p>
                    </div>
                    <div>
                      <span className="text-[11px] tracking-widest text-brand- block uppercase mb-1">EMAIL:</span>
                      <p className="font-arial text-1sm tracking-wider text-brand-charcoal font- mt-1">hello@crestonliving.in</p>
                    </div>
                    <div>
                      <span className="text-[11px] tracking-widest text-brand- block uppercase mb-1">ADDRESS:</span>
                      <p className="text-base uppercase text-brand-charcoal tracking-widest mt-1 font-medium leading-relaxed">MYLAPORE, CHENNAI</p>
                    </div>
                    <div>
                      <span className="text-[11px] tracking-widest text-brand- block uppercase mb-1">HOURS OF RECEPTION:</span>
                      <p className="text-base text-brand- tracking-widest mt-1 uppercase font-">MON — SAT  09:00 AM — 7:00 PM</p>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={2} className="lg:col-span-7 bg-brand-sand/50 border border-brand-charcoal/[0.08] p-8 sm:p-10">
                  <AnimatePresence mode="wait">
                    {!submitSuccess ? (
                      <motion.form key="contact-form" onSubmit={submitInquiryMessage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                        <h2 className="font-serif text-2xl sm:text-3xl uppercase tracking-wide text-brand-charcoal mb-4 font-light">Registration Request Form</h2>

                        <div className="flex flex-col">
                          <label className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe mb-2 select-none">Legal Full Name</label>
                          <input type="text" required placeholder="e.g. Julien Thorne" value={contactForm.name} onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))} className="creston-input bg-brand-cream text-brand-charcoal p-4 border border-brand-charcoal/[0.08] text-sm tracking-widest placeholder:text-brand-taupe/40" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe mb-2 select-none">Secure Email Address</label>
                          <input
                            type="email"
                            className="creston-input bg-brand-cream text-brand-charcoal p-4 border border-brand-charcoal/[0.08] text-sm tracking-widest placeholder:text-brand-taupe/40"
                            placeholder="you@email.com"
                            pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.(?:com|net|org|in|io|edu|gov|info|biz)$"
                            onKeyDown={(event) => {
                              const v = (event.target as HTMLInputElement).value;
                              if (/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.(?:com|net|org|in|io|edu|gov|info|biz)$/.test(v) && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
                                event.preventDefault();
                                (event.target as HTMLInputElement).setCustomValidity('No extra characters after .com');
                                (event.target as HTMLInputElement).reportValidity();
                              } else {
                                (event.target as HTMLInputElement).setCustomValidity('');
                              }
                            }}
                            autoComplete="email"
                            required
                            value={contactForm.email}
                            onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe mb-2 select-none">Subject of Communication</label>
                          <input type="text" required placeholder="e.g. Montecito Property Inquiry" value={contactForm.subject} onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))} className="creston-input bg-brand-cream text-brand-charcoal p-4 border border-brand-charcoal/[0.08] text-sm tracking-widest placeholder:text-brand-taupe/40" />
                        </div>

                        <div className="flex flex-col">
                          <div className="flex items-center justify-between mb-2 select-none">
                            <label className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe">Contact Telephone</label>
                            <span className="text-[10px] font-mono tracking-wider font-bold text-brand-gold">[ EXACTLY 10 DIGITS ]</span>
                          </div>
                          <input type="tel" required placeholder="e.g. 9876543210" value={contactForm.phone} onChange={handlePhoneInputChange} className={`creston-input bg-brand-cream text-brand-charcoal p-4 border text-sm tracking-widest placeholder:text-brand-taupe/40 ${phoneError ? "border-red-400" : "border-brand-charcoal/[0.08]"}`} />
                          {phoneError ? (
                            <span className="text-sm tracking-wider font-medium text-red-500 uppercase mt-2 select-none font-mono">* {phoneError}</span>
                          ) : contactForm.phone.length === 10 ? (
                            <span className="text-sm tracking-widest text-emerald-600 uppercase font-bold mt-2 select-none font-mono">✓ Verified</span>
                          ) : (
                            <span className="text-sm tracking-wider text-brand-taupe/80 uppercase mt-2 select-none font-mono">Digits only.</span>
                          )}
                        </div>

                        <div className="flex flex-col">
                          <label className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe mb-2 select-none">Brief Inquiry Details</label>
                          <textarea rows={4} required placeholder="e.g. I am highly interested in..." value={contactForm.message} onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))} className="creston-input bg-brand-cream text-brand-charcoal p-4 border border-brand-charcoal/[0.08] text-sm tracking-widest placeholder:text-brand-taupe/40 resize-none" />
                        </div>

                        <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="w-full bg-brand-charcoal text-white hover:bg-brand-gold py-5 text-sm tracking-[0.25em] font-bold uppercase transition focus:outline-none cursor-pointer">
                          SEND MESSAGE
                        </motion.button>
                      </motion.form>
                    ) : (
                      <motion.div key="submit-success" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="py-16 text-center text-brand-charcoal flex flex-col items-center justify-center space-y-6"
                        ref={(el) => { if (el) { setTimeout(() => { setSubmitSuccess(false); setContactForm({ name: "", email: "", phone: "", subject: "", message: "" }); setPhoneError(""); }, 3000); } }}
                      >
                        <div className="flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 border-2 border-emerald-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl uppercase tracking-wide leading-tight text-brand-charcoal font-light">Thank You for Booking</h2>
                        <p className="text-base tracking-[0.05em] text-brand-taupe leading-relaxed max-w-sm font-light">
                          Our team will reach out to you soon.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* ── PROPERTY DRAWER ── */}
      <AnimatePresence>
        {selectedProperty && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-brand-charcoal/70 backdrop-blur-sm flex justify-end">
            <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedProperty(null)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 150 }} className="relative w-full max-w-[640px] bg-brand-cream border-l border-brand-charcoal h-full flex flex-col z-10 shadow-2xl overflow-y-auto no-scrollbar">
              <div className="sticky top-0 bg-brand-cream z-20 px-6 sm:px-8 py-6 border-b border-brand-charcoal/[0.06] flex items-center justify-between select-none">
                <span className="text-[11px] tracking-[0.25em] text-brand-gold uppercase font-bold">PROPERTY BLUEPRINT ARCHIVE</span>
                <button onClick={() => setSelectedProperty(null)} className="font-mono text-sm tracking-widest text-brand-charcoal hover:text-brand-gold uppercase py-1 px-2.5 cursor-pointer "> X </button>
              </div>
              <div className="relative aspect-[16/10] bg-brand-charcoal overflow-hidden group/modalimg">
                <motion.img whileHover={{ scale: 1.04 }} transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }} src={cardImages[selectedProperty.id] ?? selectedProperty.image} alt={selectedProperty.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4 bg-brand-cream/95 backdrop-blur font-mono text-[9px] tracking-[0.15em] px-3.5 py-1.5 uppercase font-bold border border-brand-charcoal/[0.08] select-none"> {selectedProperty.id}</div>
                {/* Camera change button */}
                <button
                  onClick={(e) => handleCameraClick(e, selectedProperty.id)}
                  className="absolute bottom-4 right-4 w-10 h-10 bg-brand-charcoal/80 hover:bg-brand-gold backdrop-blur-sm flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover/modalimg:opacity-100 transition-all duration-300 cursor-pointer z-10"
                  title="Change image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </button>
              </div>
              <div className="p-6 sm:p-10 space-y-8 flex-grow">
                <div>
                  <span className="text-[10px] tracking-[0.22em] text-brand-taupe uppercase block mb-1">{selectedProperty.location}</span>
                  <h2 className="font-serif text-2xl sm:text-3xl uppercase tracking-wide font-normal text-brand-charcoal leading-tight">{selectedProperty.title}</h2>
                  <p className="font-serif text-2xl font-bold mt-2 text-brand-gold">{selectedProperty.price}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-b border-brand-charcoal/[0.08] py-6 text-sm select-none">
                  <div>
                    <span className="text-[9px] tracking-widest text-brand-taupe block uppercase mb-1">SPECIFICATION</span>
                    <p className="font-medium text-brand-charcoal uppercase">{selectedProperty.spec}</p>
                  </div>
                  <div>
                    <span className="text-[9px] tracking-widest text-brand-taupe block uppercase mb-1">FLOORPLAN AREA</span>
                    <p className="font-medium text-brand-charcoal uppercase">{selectedProperty.sqft.toLocaleString()} NET SQFT</p>
                  </div>
                  <div className="pt-2">
                    <span className="text-[9px] tracking-widest text-brand-taupe block uppercase mb-1">SECTOR</span>
                    <p className="font-medium text-brand-charcoal uppercase">{selectedProperty.type} / {selectedProperty.classification}</p>
                  </div>
                  
                </div>
                <div className="space-y-4">
                  <h4 className="text-[12.5px] tracking-widest uppercase font-arial text-brand- select-none">ARCHITECTURAL BRIEF</h4>
                  <p className="text-base text-brand-charcoal/80 leading-relaxed font-light">{selectedProperty.description}</p>
                </div>
                <div className="space-y-4 pt-2">
                  <h4 className="text-[10px] tracking-widest uppercase font-bold text-brand-taupe select-none">MATERIAL INCORPORATIONS</h4>
                  <div className="space-y-2.5">
                    {selectedProperty.amenities.map((item, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center space-x-3 text-sm text-brand-charcoal/85 bg-brand-sand py-3 px-4 border-l-2 border-brand-gold select-none font-medium uppercase tracking-wider">
                        <span>— {item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="sticky bottom-0 bg-brand-cream border-t border-brand-charcoal/[0.08] p-6 lg:p-8 select-none z-10">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handleInquireNow(selectedProperty)} className="w-full bg-brand-charcoal text-white hover:bg-brand-gold text-sm tracking-[0.25em] uppercase font-bold py-5 text-center transition cursor-pointer">
                  ACQUIRE THIS PROPERTY BLUEPRINT
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── FOOTER ── */}
      <footer className="bg-brand-charcoal-light text-brand-sand border-t border-brand-charcoal py-16 sm:py-24 select-none">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-16 pb-16 border-b border-brand-sand/[0.06]">
          <div className="lg:col-span-5 space-y-6 text-left">
            <h3 className="font-serif text-2xl uppercase tracking-[0.2em] font-light text-brand-sand">CRESTON LIVING</h3>
            <p className="text-sm text-brand-sand/60 leading-relaxed tracking-wide uppercase font-light max-w-sm">An unyielding dedication to solid masonry, structural symmetry, raw redwood assemblies, and zero synthetic coverings.</p>
            <div className="flex items-center gap-4 pt-2">
              {/* Instagram */}
              <button className="w-9 h-9 flex items-center justify-center border border-brand-sand/20 hover:border-brand-gold hover:text-brand-gold text-brand-sand/50 transition-all duration-300 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
                </svg>
              </button>
              {/* Facebook */}
              <button className="w-9 h-9 flex items-center justify-center border border-brand-sand/20 hover:border-brand-gold hover:text-brand-gold text-brand-sand/50 transition-all duration-300 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
                </svg>
              </button>
              {/* LinkedIn */}
              <button className="w-9 h-9 flex items-center justify-center border border-brand-sand/20 hover:border-brand-gold hover:text-brand-gold text-brand-sand/50 transition-all duration-300 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </button>
              {/* X / Twitter */}
              <button className="w-9 h-9 flex items-center justify-center border border-brand-sand/20 hover:border-brand-gold hover:text-brand-gold text-brand-sand/50 transition-all duration-300 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              {/* YouTube */}
              <button className="w-9 h-9 flex items-center justify-center border border-brand-sand/20 hover:border-brand-gold hover:text-brand-gold text-brand-sand/50 transition-all duration-300 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.54 6.42a2.78 2.78 0 00-1.94-1.96C18.88 4 12 4 12 4s-6.88 0-8.6.46A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58 2.78 2.78 0 001.94 1.95C5.12 20 12 20 12 20s6.88 0 8.6-.47a2.78 2.78 0 001.94-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58z" />
                  <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
                </svg>
              </button>
            </div>
          </div>
          <div className="lg:col-span-4 text-left">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col space-y-4">
                <span className="text-[11px] tracking-[0.2em] uppercase text-brand-gold font-bold block">REGIONAL DIRECTORIES</span>
                <div className="flex flex-col space-y-3 text-sm text-brand-sand/70 uppercase font-light tracking-widest leading-relaxed">
                  <button onClick={() => routeToProperties("Buy", "All")} className="text-left hover:text-white transition cursor-pointer">INVESTMENT BUY</button>
                  <button onClick={() => routeToProperties("Rent", "All")} className="text-left hover:text-white transition cursor-pointer">LEASING RESIDENCES</button>
                  <button onClick={() => routeToProperties("All", "Residential")} className="text-left hover:text-white transition cursor-pointer">RESIDENTIAL SECTOR</button>
                </div>
              </div>
              <div className="flex flex-col space-y-4">
                <span className="text-[11px] tracking-[0.3em] uppercase text-brand-gold font-bold block">LINKS</span>
                <div className="flex flex-col space-y-3 text-sm text-brand-sand/70 uppercase font-light tracking-widest leading-relaxed">
                  <button onClick={() => handleTabChange("about")} className="text-left hover:text-white transition cursor-pointer">ABOUT US</button>
                  <button onClick={() => handleTabChange("faq")} className="text-left hover:text-white transition cursor-pointer">FAQ</button>
                  <button onClick={() => handleTabChange("contact")} className="text-left hover:text-white transition cursor-pointer">CONTACT</button>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-3 text-left space-y-5">
            <span className="text-[10px] tracking-[0.2em] uppercase text-brand-gold font-bold block">GET IN TOUCH</span>
            <div className="flex flex-col space-y-4">
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 text-brand-gold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-brand-taupe font-bold mb-0.5">Phone</p>
                  <p className="text-sm text-brand-sand/70 tracking-wider font-light">8768954321</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 text-brand-gold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-brand-taupe font-bold mb-0.5">Email</p>
                  <p className="text-sm text-brand-sand/70 tracking-wider font-light">hello@crestonliving.in</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 text-brand-gold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-brand-taupe font-bold mb-0.5">Address</p>
                  <p className="text-sm text-brand-sand/70 tracking-wider font-light uppercase">Mylapore, Chennai</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 text-brand-gold">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-brand-taupe font-bold mb-0.5">Hours</p>
                  <p className="text-sm text-brand-sand/70 tracking-wider font-light uppercase">Mon – Sat 09:00 AM – 7:00 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-[1300px] mx-auto px-6 lg:px-12 pt-8 flex flex-col md:flex-row items-center justify-between text-[12px] tracking-[0.25em] text-brand-taupe/60 uppercase text-center md:text-left font-arial">
          <p>© {new Date().getFullYear()} CRESTON LIVING GROUP LLC. ALL RIGHTS ARCHIVED.</p>
          <p className="mt-4 md:mt-0 select-none"></p>
        </div>
      </footer>
    </div>
  );
}
