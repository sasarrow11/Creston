export interface Property {
  id: number;
  title: string;
  price: string;
  location: string;
  type: "Buy" | "Rent";
  classification: "Residential" | "Commercial";
  spec: string;
  image: string;
  description: string;
  sqft: number;
  yearBuilt: number;
  amenities: string[];
}

export interface HeroSlide {
  number: string;
  subtitle: string;
  title: string;
  location: string;
  price: string;
  image: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

// 22 Ultra-Luxurious, Architecturally Prestigious Properties
export const propertiesDataset: Property[] = [
  // ── BUY / RESIDENTIAL ── (6 total)
  {
    id: 1,
    title: "The Alabaster Atrium",
    price: "$14,200,000",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "6 Beds • 7 Baths • 9,400 SQFT",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    description: "A masterful limestone and alabaster glass structure blending effortlessly into the tranquil California coastal canopy.",
    sqft: 9400,
    yearBuilt: 2022,
    amenities: ["Private Shoreline View", "Geothermal Heating Atrium", "14m Glass Saltwater Pool"]
  },
  {
    id: 2,
    title: "The Obsidian Pavilion",
    price: "$18,500,000",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "5 Beds • 6 Baths • 8,800 SQFT",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    description: "Sculpted out of heavy deep basalt panels and custom raw brass structural frames, this architectural masterpiece commands panoramic city skylines.",
    sqft: 8800,
    yearBuilt: 2023,
    amenities: ["Charcoal Basalt Deck", "Zero-Edge Reflexive Pond", "Subterranean Cellars"]
  },
  {
    id: 3,
    title: "The Cascade Ravine",
    price: "$9,800,050",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "4 Beds • 5 Baths • 7,200 SQFT",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    description: "Multi-level raw redwood living defined by floating glass terraces cascading organically into natural alpine elevations.",
    sqft: 7200,
    yearBuilt: 2021,
    amenities: ["Redwood Heated Deck", "External Steam Grotto", "Dual Sculptural Fire-hearths"]
  },
  {
    id: 13,
    title: "The Meridian Crest",
    price: "$11,750,000",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "5 Beds • 6 Baths • 8,200 SQFT",
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=80",
    description: "A cliff-edge residential landmark cantilevered over Pacific ocean panoramas. Raw concrete and Douglas fir converge beneath a living sedum roof.",
    sqft: 8200,
    yearBuilt: 2023,
    amenities: ["Infinity Edge Oceanside Pool", "Living Sedum Roof Garden", "Private Cliffside Elevator"]
  },
  {
    id: 14,
    title: "The Verdant Enclave",
    price: "$7,400,000",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "4 Beds • 4 Baths • 6,100 SQFT",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80",
    description: "Nestled within rolling vineyard terrain, this estate pairs hand-laid travertine walls with expansive raked-gravel courtyards.",
    sqft: 6100,
    yearBuilt: 2020,
    amenities: ["Private Vineyard Grounds", "Wine Cave Cellar", "Geothermal Radiant Floors"]
  },
  {
    id: 21,
    title: "The Basalt Sanctuary",
    price: "$13,500,000",
    location: "",
    type: "Buy",
    classification: "Residential",
    spec: "5 Beds • 5 Baths • 7,800 SQFT",
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
    description: "A dramatic Malibu hillside compound wrapped in raw volcanic basalt and floor-to-ceiling ocean glass, delivering 270-degree Pacific horizon views.",
    sqft: 7800,
    yearBuilt: 2024,
    amenities: ["270° Pacific Ocean Views", "Volcanic Basalt Exterior", "Saltwater Lap Pool with Fire Ledge"]
  },

  // ── BUY / COMMERCIAL ── (3 total)
  {
    id: 4,
    title: "Soleil Corporate Plaza",
    price: "$42,000,000",
    location: "",
    type: "Buy",
    classification: "Commercial",
    spec: "24 Offices • 8 Conference Floors • 45,000 SQFT",
    image: "https://images.squarespace-cdn.com/content/v1/5c8bcb1f7046805c81a7a1f2/6f61d5c4-fa7b-4ae1-be7d-120b2be8365e/SoleilBuilding_A3board.jpg",
    description: "A sleek, pristine monolith of high-end sustainable commerce, designed with intelligent solar-reactive structural glass facades.",
    sqft: 45000,
    yearBuilt: 2024,
    amenities: ["LEED Gold Certified", "Executive Sky Gardens", "Hyperbaric Oxygen Room"]
  },
  {
    id: 5,
    title: "The Helix Innovation Hub",
    price: "$29,500,000",
    location: "",
    type: "Buy",
    classification: "Commercial",
    spec: "12 Grand Suites • 4 Sky Terraces • 30,000 SQFT",
    image: "https://njbiz.com/files/2024/10/HELIX-rendering_cropped.jpg",
    description: "State-of-the-art interactive lab workspaces complete with integrated indoor micro-forests and soaring structural vaults.",
    sqft: 30000,
    yearBuilt: 2023,
    amenities: ["Internal Living Wall", "Precision Clean-Air Filtration", "Private Heli-lounge"]
  },
  {
    id: 6,
    title: "The Apex Slate Tower",
    price: "$55,000,000",
    location: "",
    type: "Buy",
    classification: "Commercial",
    spec: "30 Modular Suites • Glass Galleria • 60,000 SQFT",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToV8mSYG9mxHzQjqEobadmC9w4vYIwGJF3cyB6UyoPFTkLPoVYebY0z1CY&s=10",
    description: "An iconic structural skyline address wrapped in sandblasted raw slate framing, engineered to carbon-neutral efficiency tolerances.",
    sqft: 60000,
    yearBuilt: 2025,
    amenities: ["Geothermal Climate Core", "Soaring Triple Atrium Entrance", "Acoustic Separation Pods"]
  },
  

  // ── RENT / RESIDENTIAL ── (6 total)
  {
    id: 7,
    title: "Vellum Industrial Loft",
    price: "$16,500 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "3 Beds • 3.5 Baths • 4,500 SQFT",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    description: "Double-height concrete-casted ceilings and exquisite gallery walls positioned directly in Chelsea's primary art district.",
    sqft: 4500,
    yearBuilt: 2019,
    amenities: ["Exposed Cast-Iron Pillars", "Integrated Gallery Track-Lighting", "Custom Sanded Oak Finishes"]
  },
  {
    id: 8,
    title: "The Canopy Sky-Villa",
    price: "$24,000 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "4 Beds • 5 Baths • 5,800 SQFT",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    description: "Elevated, sun-tracked tropical living boasting custom-molded sustainable mahogany cabinetry, panoramic pools, and perfect bay breezes.",
    sqft: 5800,
    yearBuilt: 2021,
    amenities: ["Oceanfront Horizon Balconies", "Mahogany Wood Joinery", "Private Speedboat Dock Access"]
  },
  {
    id: 9,
    title: "The Sedona Redrock Pavillion",
    price: "$12,500 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "3 Beds • 4 Baths • 4,100 SQFT",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    description: "Crafted to trace Sedona's crimson sandstone alignments. Designed so shifting light frames paint live art onto natural clay walls daily.",
    sqft: 4100,
    yearBuilt: 2022,
    amenities: ["Celestial Star-gazing Deck", "Ambient Sandstone Earth-walls", "Zero Water Desert Landscaping"]
  },
  {
    id: 17,
    title: "The Marbled Penthouse",
    price: "$38,000 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "5 Beds • 5.5 Baths • 6,400 SQFT",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    description: "A full-floor Tribeca penthouse sheathed in Calacatta marble and floor-to-ceiling steel-framed glass, commanding the entire Hudson River skyline.",
    sqft: 6400,
    yearBuilt: 2022,
    amenities: ["360° Wraparound Terrace", "Calacatta Marble Throughout", "Private Rooftop Plunge Pool"]
  },
  {
    id: 18,
    title: "The Dune Retreat",
    price: "$14,800 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "3 Beds • 3 Baths • 3,600 SQFT",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    description: "A sculptural cedar-clad dwelling perched directly on Atlantic dunes. Sea-glass and bleached timber surfaces respond organically to coastal salt air.",
    sqft: 3600,
    yearBuilt: 2020,
    amenities: ["Direct Oceanfront Access", "Cedar Exterior Cladding", "Dune Grass Landscape Design"]
  },
  {
    id: 22,
    title: "The Copper Ridge Villa",
    price: "$19,200 / mo",
    location: "",
    type: "Rent",
    classification: "Residential",
    spec: "4 Beds • 4 Baths • 5,100 SQFT",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
    description: "A desert-contemporary residence clad in aged copper panels and hand-formed rammed earth walls, designed to harmonize with Arizona's high-desert landscape.",
    sqft: 5100,
    yearBuilt: 2021,
    amenities: ["Rammed Earth Feature Walls", "Aged Copper Panel Cladding", "Resort-Style Infinity Pool"]
  },

  // ── RENT / COMMERCIAL ── (4 total)
  {
    id: 10,
    title: "Apex Creative Atelier",
    price: "$8,900 / mo",
    location: "",
    type: "Rent",
    classification: "Commercial",
    spec: "Open Workroom • Skylight Boardroom • 2,800 SQFT",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
    description: "Distinguished sandblasted historical brick arches and structural steel trusses, optimized for digital creation labs and architectural design ateliers.",
    sqft: 2800,
    yearBuilt: 2018,
    amenities: ["Sanded Timber Rafters", "Natural High North Skylight", "Flexible Workstation Layouts"]
  },
  {
    id: 11,
    title: "The Zenith Tech-Suite",
    price: "$32,000 / mo",
    location: "",
    type: "Rent",
    classification: "Commercial",
    spec: "6 Tech Labs • Open Atrium Floor • 15,000 SQFT",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    description: "Sleek, high-spec modern tech space featuring automated temperature ventilation louver designs, state-of-the-art acoustics, and spacious executive lounges.",
    sqft: 15000,
    yearBuilt: 2023,
    amenities: ["Automated Shade Louvers", "Sub-Decibel Acoustic Separation", "Electric Mobility Ports"]
  },
  {
    id: 12,
    title: "The Shorefront Showroom",
    price: "$19,500 / mo",
    location: "",
    type: "Rent",
    classification: "Commercial",
    spec: "Grand Showroom • 2 Partner Lounges • 8,500 SQFT",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRitfyTgC_QHkT8tjp2Ux-D0k6FeiNh3HOc4RJqHyW-ZuAWFWMDefWin4LF&s=10",
    description: "Pristine shorefront lounge and showroom ideal for flagship gallery curation, sustainable display structures, and invite-only previews.",
    sqft: 8500,
    yearBuilt: 2022,
    amenities: ["Panoramic Oceanfront Facing", "Exposed White Terrazzo Floors", "Integrated Surround Audio Channels"]
  },
 
  
];

// Curated Hero Slides
export const heroSlides: HeroSlide[] = [
  {
    number: "01",
    subtitle: "Commanding Monolith",
    title: "The Obsidian Pavilion",
    location: "",
    price: "",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=90",
    description: "Sculpted elegantly from black volcanic basalt and sand-polished bronze sheets, tracing magnificent horizons above LA."
  },
  {
    number: "02",
    subtitle: "Coastal Transcendence",
    title: "The Alabaster Atrium",
    location: "",
    price: "",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=90",
    description: "A masterful glass structure blending effortlessly into maritime pines. Captures pristine daytime solar progressions."
  },
  {
    number: "03",
    subtitle: "Metropolitan Pinnacle",
    title: "Soleil Corporate Plaza",
    location: "",
    price: "",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=90",
    description: "An awe-inspiring corporate headquarters defined by zero-emission active solar curtain walls."
  }
];

// 8 FAQs about Creston Living website
export const faqs: FaqItem[] = [
  {
    id: "01",
    question: "What types of properties does Creston Living offer?",
    answer: "Creston Living curates an exclusive portfolio of residential and commercial properties available for both purchase and lease. Our residential collection spans luxury villas, penthouses, and coastal retreats, while our commercial sector includes innovation hubs, corporate plazas, and design ateliers — all selected for their architectural integrity and material authenticity."
  },
  {
    id: "02",
    question: "How do I schedule a private property walkthrough?",
    answer: "Creston Living maintains strict client discretion protocols. You can request a private walkthrough — physical or secure virtual — directly through our Contact page. Our regional liaison will reach out within 24 hours to coordinate a time that suits your schedule. All walkthroughs are handled exclusively by a dedicated Creston advisor."
  },
  {
    id: "03",
    question: "What is included in a property's Blueprint Archive?",
    answer: "Each property listing on Creston Living includes a comprehensive Blueprint Archive: high-resolution architectural images, detailed floor specifications, material incorporation lists, structural year of build, and full square footage data. For verified inquiries, we also provide supplementary materials such as environmental ratings and utility footprint reports."
  },
  {
    id: "04",
    question: "Can I filter properties by type, sector, or budget?",
    answer: "Yes. Our Catalog Portfolio page features precision filters for Transaction Type (Buy / Rent) and Sector (Residential / Commercial). Simply navigate to the Properties tab and use the filter controls to narrow your search. Each active filter combination displays a live property count so you always know exactly how many listings match your criteria."
  },
  {
    id: "05",
    question: "Does Creston Living assist with home loan or financing guidance?",
    answer: "While Creston Living focuses primarily on architectural curation and property advisory, we maintain close partnerships with leading financial institutions. Through our liaison network, we can connect clients with trusted home loan advisors, facilitate documentation support, and provide guidance on applicable tax benefits and financing structures suited to luxury property acquisitions."
  },
  {
    id: "06",
    question: "How are Creston's commercial properties assessed for sustainability?",
    answer: "Every commercial asset in our portfolio is evaluated against passive sustainability benchmarks — including solar tracking systems, natural thermal storage, on-site wastewater recycling, and carbon-neutral structural design. Many listings carry LEED certifications or equivalent green building credentials. Detailed sustainability metrics are included in each property's Blueprint Archive upon request."
  },
  {
    id: "07",
    question: "Is Creston Living available outside the United States?",
    answer: "Creston Living currently operates across key architectural markets in the United States — including New York, Los Angeles, Miami, Austin, and Chicago. Our advisory team also engages with select international clients seeking to acquire or lease premier American properties. Contact our liaison team for a consultation regarding cross-border property inquiries."
  },
  {
    id: "08",
    question: "What happens after I submit an inquiry through the Contact page?",
    answer: "Once you submit your inquiry via our Registration Registry form, a dedicated Creston liaison will contact you at the telephone number provided, typically within one business day. They will confirm your property interest, answer any preliminary questions, and coordinate the next steps — whether that's arranging a walkthrough, dispatching detailed schematics, or initiating the formal acquisition process."
  }
];
