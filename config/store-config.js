/* =====================================================================
   PARFUM SURGEON — CENTRAL STORE CONFIGURATION
   =====================================================================
   Edit THIS FILE to change prices, delivery fee, bank details, WhatsApp
   number, social links, and product content. Nothing else in the code
   needs to change for everyday store updates.

   DO NOT put real API keys or backend secrets in this file — it is
   public once pushed to GitHub. See README.md "Connecting the backend"
   section for where secrets actually belong (Supabase Row Level
   Security + a serverless email function keep real secrets server-side).
   ===================================================================== */

const STORE_CONFIG = {

  // ---------------------------------------------------------------
  // NEW YEAR SALE (default; the dashboard setting overrides this)
  // Regular prices below are never changed: the sale price is
  // calculated from them (rounded to the nearest PKR 10).
  // ---------------------------------------------------------------
  newYearSale: {
    enabled: true,
    title: "The New Year Sale",
    percent: 15,
    products: ["the-antidote", "the-catalyst", "the-compound", "the-dosage", "the-elixir", "the-formula", "the-panacea", "the-prescription", "the-remedy", "the-serum", "markhor", "shaheen", "buraq", "vanilla-28", "leader", "midnight-after-hours", "office-for-men", "hawas", "elan", "9pm", "sigar", "wanted", "pink-flora", "florisse", "miss-desire", "beckham-07"],
    endsAt: "2027-01-10T23:59:59+05:00"
  },

  // ---------------------------------------------------------------
  // BRAND
  // ---------------------------------------------------------------
  brand: {
    name: "Parfum Surgeon",
    tagline: "The Science of Signature Scents.",
    supportEmail: "parfumsurgeon@gmail.com",
    location: "Lahore, Pakistan",
    deliveryArea: "Nationwide Pakistan",
    instagramUrl: "https://www.instagram.com/parfumsurgeon",
    facebookUrl: "https://www.facebook.com/share/1G25dWLNv8/?mibextid=wwXIfr",
    // Leave blank until you have a number. Format: "923001234567" (no + , no spaces).
    // The WhatsApp button automatically hides itself when this is blank.
    whatsappNumber: "923399002263",
    logoImage: "assets/logo/parfum-surgeon-logo.png"
  },

  // ---------------------------------------------------------------
  // CURRENCY / PRICING / DELIVERY  — edit these as your business needs change
  // ---------------------------------------------------------------
  currency: "PKR",
  deliveryFee: 250,              // Flat delivery charge per order (PKR)
  freeDeliveryThreshold: null,   // Set a number (e.g. 10000) to enable free delivery above that subtotal, or leave null to disable.

  // EDITABLE SETTING: no confirmed delivery estimate was provided.
  // Set this once you know real dispatch/delivery timelines, e.g. "2-4 business days".
  // Leave as null and the site will simply not display a delivery-time claim.
  estimatedDeliveryTime: null,

  returnPolicyDays: 30,

  // ---------------------------------------------------------------
  // PAYMENT METHODS
  // ---------------------------------------------------------------
  payments: {
    cod: {
      enabled: true,
      label: "Cash on Delivery",
      description: "Pay in cash when your order is delivered to your doorstep."
    },
    bankTransfer: {
      enabled: false,
      label: "Bank Transfer",
      bankName: "",
      accountHolder: "",
      accountNumber: "",
      iban: "",
      instructions: ""
    },
    easypaisa: {
      enabled: true,
      label: "EasyPaisa",
      accountNumber: "03234028507",
      note: "Send payment to this EasyPaisa number. Your order will remain pending until payment is verified."
    },
    jazzcash: {
      enabled: true,
      label: "JazzCash",
      accountTitle: "Parfum Surgeon",
      accountNumber: "03234028507",
      note: "Send payment to this JazzCash number. Your order will remain pending until payment is verified."
    }
  },

  // ---------------------------------------------------------------
  // BACKEND ENDPOINTS (filled in once you follow the README setup)
  // These are PUBLIC-safe values by design:
  //   - Supabase "anon" key is meant to be exposed in frontend code;
  //     real protection comes from Row Level Security rules on the server.
  //   - EmailJS "public key" is also meant to be exposed client-side.
  // Real secrets (Supabase service_role key, email provider private keys)
  // must never be placed here — see README.md.
  // ---------------------------------------------------------------
  backend: {
    supabaseUrl: "https://shtksedfchykyfbwjuoo.supabase.co",          // Supabase project URL
    supabaseAnonKey: "sb_publishable_1p3o7U50k5ycXj9NIkwhEw_f5hLtgQZ",      // public publishable key
    reviewsEnabled: true,     // Live Supabase reviews + automatic local fallback
    emailjsPublicKey: "",     // EmailJS public key
    emailjsServiceId: "",     // EmailJS service ID
    emailjsCustomerTemplateId: "",  // EmailJS template ID for customer confirmation
    emailjsOwnerTemplateId: ""      // EmailJS template ID for owner notification
  },

  // ---------------------------------------------------------------
  // PAKISTAN PROVINCES & MAJOR CITIES (for checkout dropdowns)
  // ---------------------------------------------------------------
  locations: {
    "Punjab": ["Lahore", "Faisalabad", "Rawalpindi", "Multan", "Gujranwala", "Sialkot", "Bahawalpur", "Sargodha", "Sheikhupura", "Other"],
    "Sindh": ["Karachi", "Hyderabad", "Sukkur", "Larkana", "Mirpur Khas", "Other"],
    "Khyber Pakhtunkhwa": ["Peshawar", "Abbottabad", "Mardan", "Swat", "Kohat", "Other"],
    "Balochistan": ["Quetta", "Gwadar", "Turbat", "Other"],
    "Islamabad Capital Territory": ["Islamabad"],
    "Azad Jammu & Kashmir": ["Muzaffarabad", "Mirpur", "Other"],
    "Gilgit-Baltistan": ["Gilgit", "Skardu", "Other"]
  },

  // ---------------------------------------------------------------
  // PRODUCTS — ALL 10 PERFUMES
  // "fragranceImpression" is kept here ONLY as an internal writing
  // reference. It is never shown to customers and no customer-facing
  // text claims association with, or manufacture by, any other brand.
  // ---------------------------------------------------------------
  products: [
    {
      id: "the-antidote",
      name: "THE ANTIDOTE",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Profondo", // internal reference only — not displayed
      size: "50ml",
      price: 3299,
      image: ["assets/products/the-antidote/01-hero.jpg?v=23", "assets/dark-luxury/01-the-antidote-dark-hand.jpg?v=20", "assets/social-posts/01-the-antidote-in-hand.jpg?v=20", "assets/notes-campaign-hd/01-the-antidote-notes-hd.jpg?v=20", "assets/signature-series/01-the-antidote-signature.jpg?v=20", "assets/products/the-antidote/02-box.jpg?v=12", "assets/products/the-antidote/03-macro.jpg?v=12", "assets/products/the-antidote/04-flatlay.jpg?v=12"],
      shortDescription: "A deep, resinous composition built for presence rather than noise.",
      description: "THE ANTIDOTE opens with a sharp, aromatic clarity before settling into a warm bed of amber and dark woods. It was composed for the man who would rather be remembered than remarked upon — confident, deliberate, and unmistakably grounded.",
      personality: "Confident, grounded, enigmatic",
      occasions: "Evening wear, formal dinners, winter days",
      fragranceFamily: "Woody Amber"
    },
    {
      id: "the-prescription",
      name: "THE PRESCRIPTION",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Janan Support",
      size: "50ml",
      price: 3299,
      image: ["assets/products/the-prescription/01-hero.jpg?v=23", "assets/social-posts/04-the-prescription-luxury-car.jpg?v=20", "assets/notes-campaign-hd/07-the-prescription-notes-hd.jpg?v=20", "assets/signature-series/07-the-prescription-signature.jpg?v=20", "assets/products/the-prescription/02-box.jpg?v=12", "assets/products/the-prescription/03-macro.jpg?v=12", "assets/products/the-prescription/04-flatlay.jpg?v=12"],
      shortDescription: "A warm, spiced oriental designed to feel both familiar and commanding.",
      description: "THE PRESCRIPTION blends spiced top notes with a rich, slightly sweet heart, finishing on a smooth, woody base. It carries a quiet authority — the kind of scent that fills a room before a word is spoken.",
      personality: "Warm, assured, magnetic",
      occasions: "Everyday wear, gatherings, cooler evenings",
      fragranceFamily: "Spicy Oriental"
    },
    {
      id: "the-compound",
      name: "THE COMPOUND",
      gender: "men",
      capColor: "black",
      fragranceImpression: "9PM",
      size: "50ml",
      price: 3249,
      image: ["assets/products/the-compound/01-hero.jpg?v=23", "assets/dark-luxury/06-the-compound-dark-table.jpg?v=20", "assets/social-posts/06-the-compound-hotel-morning.jpg?v=20", "assets/notes-campaign-hd/06-the-compound-notes-hd.jpg?v=20", "assets/signature-series/06-the-compound-signature.jpg?v=20", "assets/products/the-compound/02-box.jpg?v=12", "assets/products/the-compound/03-macro.jpg?v=12", "assets/products/the-compound/04-flatlay.jpg?v=12"],
      shortDescription: "A sweet, addictive blend of vanilla and spice, built for the night.",
      description: "THE COMPOUND is dark, sweet and unapologetically bold — a swirl of vanilla, spice and amber wrapped in a smooth woody base. Composed for nights that are remembered the next morning.",
      personality: "Bold, seductive, unforgettable",
      occasions: "Nightlife, dates, celebrations",
      fragranceFamily: "Sweet Oriental"
    },
    {
      id: "the-dosage",
      name: "THE DOSAGE",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Dunhill Desire",
      size: "50ml",
      price: 3049,
      image: ["assets/products/the-dosage/01-hero.jpg?v=23", "assets/dark-luxury/03-the-dosage-dark-upfront.jpg?v=20", "assets/social-posts/03-the-dosage-morning-vanity.jpg?v=20", "assets/notes-campaign-hd/03-the-dosage-notes-hd.jpg?v=20", "assets/signature-series/03-the-dosage-signature.jpg?v=20", "assets/products/the-dosage/02-box.jpg?v=12", "assets/products/the-dosage/03-macro.jpg?v=12", "assets/products/the-dosage/04-flatlay.jpg?v=12"],
      shortDescription: "A crisp, energetic fresh-woody scent for the man always in motion.",
      description: "THE DOSAGE opens bright and citrus-fresh, moving into a clean woody heart with a soft, lasting base. Light enough for daily wear, distinct enough to notice.",
      personality: "Energetic, clean, approachable",
      occasions: "Office, daytime, casual outings",
      fragranceFamily: "Fresh Woody"
    },
    {
      id: "the-catalyst",
      name: "THE CATALYST",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Cigar",
      size: "50ml",
      price: 3499,
      image: ["assets/products/the-catalyst/01-hero.jpg?v=23", "assets/social-posts/07-the-catalyst-executive-desk.jpg?v=20", "assets/notes-campaign-hd/09-the-catalyst-notes-hd.jpg?v=20", "assets/signature-series/09-the-catalyst-signature.jpg?v=20", "assets/products/the-catalyst/02-box.jpg?v=12", "assets/products/the-catalyst/03-macro.jpg?v=12", "assets/products/the-catalyst/04-flatlay.jpg?v=12"],
      shortDescription: "A rich, tobacco-leather composition with old-world confidence.",
      description: "THE CATALYST is built on warm tobacco, leather and a touch of sweetness — a composition that feels lived-in and luxurious from the very first spray. Not for the quiet room.",
      personality: "Rich, mature, commanding",
      occasions: "Formal events, winter evenings, special occasions",
      fragranceFamily: "Tobacco Leather"
    },
    {
      id: "the-elixir",
      name: "THE ELIXIR",
      gender: "unisex",
      capColor: "black",
      fragranceImpression: "Cool Water",
      size: "50ml",
      price: 3149,
      image: ["assets/products/the-elixir/01-hero.jpg?v=23", "assets/products/the-elixir/02-box.jpg?v=12", "assets/products/the-elixir/03-macro.jpg?v=12", "assets/products/the-elixir/04-flatlay.jpg?v=12"],
      shortDescription: "A crisp aquatic classic — clean, fresh and endlessly versatile.",
      description: "THE ELIXIR captures the feeling of sea spray and open air — bright, aquatic and clean, resting on a soft woody-musk base. An everyday signature that never overstays its welcome.",
      personality: "Fresh, clean, effortless",
      occasions: "Daily wear, summer, sport and casual settings",
      fragranceFamily: "Aromatic Aquatic"
    },
    {
      id: "the-remedy",
      name: "THE REMEDY",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Midnight",
      size: "50ml",
      price: 3099,
      image: ["assets/products/the-remedy/01-hero.jpg?v=23", "assets/dark-luxury/10-the-remedy-dark-basalt.jpg?v=20", "assets/social-posts/08-the-remedy-hand-window.jpg?v=20", "assets/notes-campaign-hd/10-the-remedy-notes-hd.jpg?v=20", "assets/signature-series/10-the-remedy-signature.jpg?v=20", "assets/products/the-remedy/02-box.jpg?v=12", "assets/products/the-remedy/03-macro.jpg?v=12", "assets/products/the-remedy/04-flatlay.jpg?v=12"],
      shortDescription: "A smooth, mysterious scent made for low light and long nights.",
      description: "THE REMEDY moves through dark spice and smooth woods, finishing on a soft musk that lingers just enough. Composed for the hours after sunset.",
      personality: "Mysterious, smooth, quietly intense",
      occasions: "Evenings, dinners, special nights out",
      fragranceFamily: "Spicy Woody"
    },
    {
      id: "the-formula",
      name: "THE FORMULA",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Wanted",
      size: "50ml",
      price: 3099,
      image: ["assets/products/the-formula/01-hero.jpg?v=23", "assets/social-posts/09-the-formula-travel-bag.jpg?v=20", "assets/signature-series/04-the-formula-signature.jpg?v=20", "assets/products/the-formula/02-box.jpg?v=12", "assets/products/the-formula/03-macro.jpg?v=12", "assets/products/the-formula/04-flatlay.jpg?v=12"],
      shortDescription: "A sharp, fruity-spiced scent with unmistakable charisma.",
      description: "THE FORMULA opens with a burst of dark fruit and spice before settling into a smooth, woody-amber base. Charismatic and a little daring — built to be noticed.",
      personality: "Charismatic, daring, magnetic",
      occasions: "Social events, dates, evenings out",
      fragranceFamily: "Fruity Spicy"
    },
    {
      id: "the-panacea",
      name: "THE PANACEA",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Sauvage",
      size: "50ml",
      price: 3499,
      image: ["assets/products/the-panacea/01-hero.jpg?v=23", "assets/dark-luxury/08-the-panacea-dark-flying-water.jpg?v=20", "assets/social-posts/10-the-panacea-cafe-table.jpg?v=20", "assets/notes-campaign-hd/08-the-panacea-notes-hd.jpg?v=20", "assets/signature-series/08-the-panacea-signature.jpg?v=20", "assets/products/the-panacea/02-box.jpg?v=12", "assets/products/the-panacea/03-macro.jpg?v=12", "assets/products/the-panacea/04-flatlay.jpg?v=12"],
      shortDescription: "A powerful fresh-spicy composition with raw, modern energy.",
      description: "THE PANACEA combines a sharp citrus opening with a radiant, peppery heart and a clean ambery base. Modern, powerful and built for confidence on any occasion.",
      personality: "Powerful, modern, confident",
      occasions: "Versatile — day to night, any season",
      fragranceFamily: "Fresh Spicy"
    },
    {
      id: "the-serum",
      name: "THE SERUM",
      gender: "women",
      capColor: "gold",
      fragranceImpression: "Bright Crystal",
      size: "50ml",
      price: 3199,
      image: ["assets/products/the-serum/01-hero.jpg?v=23", "assets/dark-luxury/02-the-serum-dark-bag.jpg?v=20", "assets/social-posts/02-the-serum-in-handbag.jpg?v=20", "assets/notes-campaign-hd/02-the-serum-notes-hd.jpg?v=20", "assets/signature-series/02-the-serum-signature.jpg?v=20", "assets/products/the-serum/02-box.jpg?v=12", "assets/products/the-serum/03-macro.jpg?v=12", "assets/products/the-serum/04-flatlay.jpg?v=12"],
      shortDescription: "A luminous floral-fruity scent, light, feminine and effortlessly elegant.",
      description: "THE SERUM opens with juicy, sparkling fruit before unfolding into a soft floral heart of peony and magnolia, resting on a delicate musky base. Elegant, light and endlessly wearable.",
      personality: "Elegant, graceful, luminous",
      occasions: "Daytime, office, everyday elegance",
      fragranceFamily: "Floral Fruity"
    },
    {
      id: "markhor",
      name: "MARKHOR",
      gender: "men",
      capColor: "silver",
      fragranceImpression: "Royal Oud Heritage",
      isNewArrival: true,
      size: "50ml",
      price: 3999,
      image: ["assets/products/markhor/01-card.jpg?v=21", "assets/products/markhor/02-lifestyle.jpg?v=21"],
      shortDescription: "A regal oud and leather composition crowned with Pakistani pride.",
      description: "MARKHOR opens with crisp bergamot and pink pepper before revealing a commanding heart of rich oud and supple leather, settling into a warm golden ambergris base. Crafted for presence that commands every room.",
      personality: "Regal, bold, unmistakable",
      occasions: "Formal evenings, weddings, winter signature",
      fragranceFamily: "Royal Woody Oud"
    },
    {
      id: "shaheen",
      name: "SHAHEEN",
      gender: "men",
      capColor: "gold",
      fragranceImpression: "Imperial Oud Amber",
      isNewArrival: true,
      size: "50ml",
      price: 3999,
      image: ["assets/products/shaheen/01-card.jpg?v=20", "assets/products/shaheen/02-lifestyle.jpg?v=20"],
      shortDescription: "An imperial saffron, oud and amber signature inspired by soaring strength.",
      description: "SHAHEEN opens with royal saffron and sunlit bergamot, rising into a majestic heart of dark oud and velvet rose, before resting on glowing amber and smooth musk. Built for men who lead from the front.",
      personality: "Majestic, proud, commanding",
      occasions: "Weddings, formal receptions, winter nights",
      fragranceFamily: "Imperial Oud Amber"
    },
    {
      id: "buraq",
      name: "BURAQ",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Dark Amber Oud",
      isNewArrival: true,
      size: "50ml",
      price: 3799,
      image: ["assets/products/buraq/01-card.jpg?v=20", "assets/products/buraq/02-lifestyle.jpg?v=20"],
      shortDescription: "A sculpted dark amber and smoked oud blend radiating warm intensity.",
      description: "BURAQ ignites with spicy saffron and black pepper, deepens into smoked oud wood, and finishes on a glowing trail of golden amber resin. Powerful, smooth, and unforgettable after dusk.",
      personality: "Mysterious, intense, magnetic",
      occasions: "Nightlife, formal dinners, cooler evenings",
      fragranceFamily: "Amber Oud Oriental"
    },
    {
      id: "vanilla-28",
      name: "VANILLA 28",
      gender: "women",
      capColor: "crystal",
      fragranceImpression: "Vanilla 28",
      isNewArrival: true,
      size: "50ml",
      price: 3799,
      image: ["assets/products/vanilla-28/01-card.jpg?v=20", "assets/products/vanilla-28/02-lifestyle.jpg?v=20"],
      shortDescription: "A decadent velvet blend of creamy vanilla orchid, brown sugar and warm amber.",
      description: "VANILLA 28 wraps lush Madagascar vanilla orchid and caramelized brown sugar around a smooth heart of tonka bean, resting on warm amber and soft musk. Rich, cozy, and deeply addictive.",
      personality: "Warm, addictive, sensual",
      occasions: "Evening dates, dinners, winter & festive wear",
      fragranceFamily: "Gourmand Vanilla Amber"
    },
    {
      id: "leader",
      name: "LEADER",
      gender: "men",
      capColor: "gold",
      fragranceImpression: "Leader Amber",
      isNewArrival: true,
      size: "50ml",
      price: 3699,
      image: ["assets/products/leader/01-card.jpg?v=20", "assets/products/leader/02-lifestyle.jpg?v=20"],
      shortDescription: "A commanding woody-amber composition crafted for effortless authority.",
      description: "LEADER blends spiced mandarin with warm aromatic incense before settling into dark amber, smooth leather, and polished woods. Composed for men who set the tone wherever they walk in.",
      personality: "Authoritative, poised, refined",
      occasions: "Boardrooms, formal events, evening wear",
      fragranceFamily: "Woody Amber Leather"
    },
    {
      id: "midnight-after-hours",
      name: "MID NIGHT AFTER HOURS",
      gender: "unisex",
      capColor: "amber",
      fragranceImpression: "Midnight After Hours",
      isNewArrival: true,
      size: "50ml",
      price: 3699,
      image: ["assets/products/midnight-after-hours/01-card.jpg?v=20", "assets/products/midnight-after-hours/02-lifestyle.jpg?v=20"],
      shortDescription: "A velvety nocturnal blend of warm spice, dark amber and smoked sandalwood.",
      description: "MID NIGHT AFTER HOURS moves slowly through spiced cardamom and velvet amber into a hypnotic base of smoked sandalwood and dark musk. Made for low light and unforgettable nights.",
      personality: "Intimate, sultry, nocturnal",
      occasions: "Late evenings, date nights, winter gatherings",
      fragranceFamily: "Dark Oriental Woody"
    },
    {
      id: "office-for-men",
      name: "OFFICE FOR MEN",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Office For Men",
      isNewArrival: true,
      size: "50ml",
      price: 3599,
      image: ["assets/products/office-for-men/01-card.jpg?v=20", "assets/products/office-for-men/02-lifestyle.jpg?v=20"],
      shortDescription: "A razor-sharp citrus, ambroxan and woody powerhouse built for all-day compliments.",
      description: "OFFICE FOR MEN opens with electric bergamot and crisp orris before locking into a radiant ambroxan and jasmine heart over clean cedarwood. Engineered for massive projection from morning meetings to evening drives.",
      personality: "Sharp, ambitious, compliment-getter",
      occasions: "Office, daily signature, business meetings",
      fragranceFamily: "Woody Fresh Citrus"
    },
    {
      id: "hawas",
      name: "HAWAS",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Hawas Ice",
      isNewArrival: true,
      size: "50ml",
      price: 3599,
      image: ["assets/products/hawas/01-card.jpg?v=20", "assets/products/hawas/02-lifestyle.jpg?v=20"],
      shortDescription: "An icy burst of zesty lemon, crisp apple and watery ambergris built for Pakistani heat.",
      description: "HAWAS hits with a chilled wave of lemon zest, crisp apple, and fresh mint before gliding into watery marine accords and a long-lasting ambergris-musk base. Effortlessly refreshing even in peak summer.",
      personality: "Vibrant, icy-fresh, magnetic",
      occasions: "Summer days, casual outings, daytime signature",
      fragranceFamily: "Aquatic Citrus Amber"
    },
    {
      id: "elan",
      name: "ELAN",
      gender: "unisex",
      capColor: "crystal",
      fragranceImpression: "Elan Signature",
      isNewArrival: true,
      size: "50ml",
      price: 3499,
      image: ["assets/products/elan/01-card.jpg?v=22", "assets/products/elan/02-lifestyle.jpg?v=22", "assets/products/elan/03-lifestyle-hand.jpg?v=22"],
      shortDescription: "A crystalline fresh-aromatic composition balancing sparkling citrus with smooth vetiver.",
      description: "ELAN pairs bright citrus and cool aromatic lavender with a refined heart of crisp herbs, resting on clean vetiver and soft musk. Polished, modern, and wearable from morning to night.",
      personality: "Effortless, polished, versatile",
      occasions: "Daily wear, smart casual, year-round signature",
      fragranceFamily: "Fresh Woody Aromatic"
    },
    {
      id: "9pm",
      name: "9PM",
      gender: "men",
      capColor: "black",
      fragranceImpression: "9PM Evening",
      isNewArrival: true,
      size: "50ml",
      price: 3499,
      image: ["assets/products/9pm/01-card.jpg?v=20", "assets/products/9pm/02-lifestyle.jpg?v=20"],
      shortDescription: "An addictive sweet-spicy swirl of crisp apple, cinnamon and warm vanilla built for after dark.",
      description: "9PM bursts open with juicy apple and warm cinnamon, softens into orange blossom, and dries down into a rich, crowd-pleasing cloud of sweet vanilla and tonka bean. Unapologetically loud and unforgettable.",
      personality: "Playful, bold, addictive",
      occasions: "Night out, parties, dates, winter evenings",
      fragranceFamily: "Sweet Oriental"
    },
    {
      id: "sigar",
      name: "SIGAR",
      gender: "men",
      capColor: "gold",
      fragranceImpression: "Cigar Classic",
      isNewArrival: true,
      size: "50ml",
      price: 3499,
      image: ["assets/products/sigar/01-card.jpg?v=22", "assets/products/sigar/02-lifestyle.jpg?v=22", "assets/products/sigar/03-hand.jpg?v=22"],
      shortDescription: "A rich cured tobacco leaf and honeyed spice fragrance with timeless old-world warmth.",
      description: "SIGAR weaves sun-cured tobacco leaf with warm honeyed spices and subtle white blossom, resting on a smooth base of aged cedarwood and golden vanilla. Classic, warm, and deeply distinguished.",
      personality: "Classic, rich, distinguished",
      occasions: "Winter evenings, formal gatherings, heritage events",
      fragranceFamily: "Tobacco Amber Woody"
    },
    {
      id: "wanted",
      name: "WANTED",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Azzaro Wanted",
      isNewArrival: true,
      size: "50ml",
      price: 3399,
      image: ["assets/products/wanted/01-card.jpg?v=22", "assets/products/wanted/02-lifestyle.jpg?v=22"],
      shortDescription: "A sharp, charismatic burst of lemon, ginger and warm cardamom over bold amberwood.",
      description: "WANTED opens with zesty lemon and fiery ginger, unfolding into spiced Guatemalan cardamom before settling on a smooth, magnetic base of amberwood and tonka. Built to turn heads effortlessly.",
      personality: "Charismatic, daring, confident",
      occasions: "Social nights, dates, smart-casual outings",
      fragranceFamily: "Spicy Woody"
    },
    {
      id: "pink-flora",
      name: "PINK FLORA",
      gender: "women",
      capColor: "pink",
      fragranceImpression: "Flora Gorgeous",
      isNewArrival: true,
      size: "50ml",
      price: 3399,
      image: ["assets/products/pink-flora/01-card.jpg?v=20", "assets/products/pink-flora/02-lifestyle.jpg?v=20"],
      shortDescription: "A radiant bouquet of blooming magnolia, soft peony and sparkling mandarin.",
      description: "PINK FLORA opens with sunlit mandarin and juicy red fruit, blooming into an airy floral heart of pink peony and magnolia, resting on creamy sandalwood and soft musk. Fresh, graceful, and effortlessly feminine.",
      personality: "Radiant, feminine, joyful",
      occasions: "Daytime, brunch, university, spring & summer wear",
      fragranceFamily: "Luminous Floral Fruity"
    },
    {
      id: "florisse",
      name: "FLORISSE",
      gender: "women",
      capColor: "black",
      fragranceImpression: "Bright Crystal",
      isNewArrival: true,
      size: "50ml",
      price: 3499,
      image: ["assets/products/florisse/01-card.jpg?v=20", "assets/products/florisse/02-lifestyle.jpg?v=20"],
      shortDescription: "Luminous yuzu, pomegranate and dewy pink peony in a sparkling feminine signature.",
      description: "FLORISSE opens with crisp iced yuzu and juicy pomegranate before blooming into a luminous heart of dewy pink peony, magnolia and lotus flower, settling into a clean base of plant amber, soft mahogany and sheer musk. Fresh, graceful and effortlessly radiant for Pakistani daytime and evening wear.",
      personality: "Luminous, graceful, sparkling",
      occasions: "Daytime, office, brunches, summer signature",
      fragranceFamily: "Floral Fruity"
    },

    {
      id: "miss-desire",
      name: "MISS DESIRE",
      gender: "women",
      capColor: "pink",
      fragranceImpression: "Miss Desire Floral",
      isNewArrival: true,
      size: "50ml",
      price: 3299,
      image: ["assets/products/miss-desire/01-card.jpg?v=20", "assets/products/miss-desire/02-lifestyle.jpg?v=20"],
      shortDescription: "A romantic blush of juicy pear, velvet rose petals and powdery white musk.",
      description: "MISS DESIRE opens with crisp pear and soft rosebud, unfolding into a tender floral heart of pink lily and peony, and finishing on a dreamy cloud of powdery white musk. Soft, chic, and universally loved.",
      personality: "Romantic, delicate, enchanting",
      occasions: "Everyday elegance, dates, gifting, office wear",
      fragranceFamily: "Floral Powdery Musk"
    },
    {
      id: "beckham-07",
      name: "BECKHAM 07",
      gender: "men",
      capColor: "wood",
      fragranceImpression: "Beckham Instinct / Classic",
      isNewArrival: true,
      size: "50ml",
      price: 3199,
      image: ["assets/products/beckham-07/01-card.jpg?v=22", "assets/products/beckham-07/02-lifestyle.jpg?v=22"],
      shortDescription: "A crisp, clean aromatic-woody everyday scent with sporty refinement.",
      description: "BECKHAM 07 opens with bright bergamot and mandarin, moving into an aromatic heart of spiced cardamom and star anise over smooth cedarwood and white amber. Crisp, dependable, and effortlessly sharp every day.",
      personality: "Clean, athletic, effortlessly sharp",
      occasions: "Daily wear, gym-to-office, daytime casual",
      fragranceFamily: "Fresh Aromatic Woody"
    },
    {
      id: "tester-pack-3",
      name: "DISCOVERY SET — PACK OF 3",
      gender: "unisex",
      capColor: "black",
      fragranceImpression: "5ml Tester Pack of 3",
      size: "3 × 5ml",
      price: 699,
      image: ["tester-pack-3.jpg?v=12", "assets/dark-luxury/11-discovery-set-pack-of-3-dark.jpg", "assets/products/discovery-set/01-hero.jpg"],
      shortDescription: "Experience any 3 Parfum Surgeon signature fragrances in travel-ready 5ml glass atomizers.",
      description: "Our 5ml Discovery Set (Pack of 3) lets you test three Parfum Surgeon Eau de Parfum creations on your skin before choosing your full 50ml bottle. Each 5ml glass spray vial delivers lasting projection and comes in our signature black-and-gold presentation.",
      personality: "Versatile, curated, travel-ready",
      occasions: "Testing at home, travel, everyday carry",
      fragranceFamily: "Discovery Set (3 × 5ml)"
    },
    {
      id: "tester-pack-5",
      name: "DISCOVERY SET — PACK OF 5",
      gender: "unisex",
      capColor: "black",
      fragranceImpression: "5ml Tester Pack of 5",
      size: "5 × 5ml",
      price: 999,
      image: ["tester-pack-5.jpg?v=12", "assets/dark-luxury/12-discovery-set-pack-of-5-dark.jpg", "assets/deals-and-testers/02-discovery-set-pack-of-5.jpg", "assets/products/discovery-set/01-hero.jpg"],
      shortDescription: "Explore 5 Parfum Surgeon signature scents in sleek 5ml glass spray vials — our best-value tester kit.",
      description: "Our 5ml Discovery Set (Pack of 5) brings together five Parfum Surgeon Eau de Parfum creations in convenient 5ml glass spray atomizers. Ideal for discovering your signature scent across office, evening and special occasions, or gifting someone a complete fragrance wardrobe.",
      personality: "Complete, exploratory, gift-ready",
      occasions: "Full collection trial, travel, gifting",
      fragranceFamily: "Discovery Set (5 × 5ml)"
    },
    {
      id: "tester-pack-men-5",
      name: "MEN'S BESTSELLER — 5 × 5ML PACK",
      gender: "men",
      capColor: "black",
      fragranceImpression: "Markhor, Shaheen, Office, Buraq & Antidote",
      size: "5 × 5ml",
      price: 1149,
      comparePrice: 1499,
      image: ["assets/dark-luxury/12-discovery-set-pack-of-5-dark.jpg", "tester-pack-5.jpg?v=12"],
      shortDescription: "5×5ml pocket atomisers: Markhor, Shaheen, Office For Men, Buraq & The Antidote.",
      description: "Test our five most-wanted men's signatures in compact 5ml glass pocket atomisers before committing to a full 50ml bottle. Includes Markhor, Shaheen, Office For Men, Buraq, and The Antidote — identical Eau de Parfum concentration, delivered nationwide with Cash on Delivery.",
      personality: "Bold, executive, royal",
      occasions: "Office, formal evenings, weddings, travel",
      fragranceFamily: "Men's Discovery Pack (5 × 5ml)"
    },
    {
      id: "tester-pack-women-5",
      name: "WOMEN'S LUXURY — 5 × 5ML PACK",
      gender: "women",
      capColor: "gold",
      fragranceImpression: "Vanilla 28, Florisse, Pink Flora, Miss Desire & Serum",
      size: "5 × 5ml",
      price: 1149,
      comparePrice: 1499,
      image: ["assets/deals-and-testers/02-discovery-set-pack-of-5.jpg", "tester-pack-5.jpg?v=12"],
      shortDescription: "5×5ml pocket atomisers: Vanilla 28, Florisse, Pink Flora, Miss Desire & The Serum.",
      description: "Experience our complete women's collection in five handbag-ready 5ml glass spray atomisers. Includes Vanilla 28, Florisse, Pink Flora, Miss Desire, and The Serum — from sparkling daytime florals to warm evening vanilla.",
      personality: "Luminous, romantic, feminine",
      occasions: "Daytime, brunches, dinners, gifting",
      fragranceFamily: "Women's Discovery Pack (5 × 5ml)"
    },
    {
      id: "tester-pack-bespoke-6",
      name: "NEW BESPOKE LAUNCH — 6 × 5ML PACK",
      gender: "unisex",
      capColor: "black",
      fragranceImpression: "Elan, Wanted, Beckham 07, 9PM, Hawas & Leader",
      size: "6 × 5ml",
      price: 1349,
      comparePrice: 1799,
      image: ["assets/dark-luxury/11-discovery-set-pack-of-3-dark.jpg", "assets/dark-luxury/12-discovery-set-pack-of-5-dark.jpg"],
      shortDescription: "6×5ml pocket atomisers: Elan, Wanted, Beckham 07, 9PM, Hawas & Leader.",
      description: "Discover six of our newest bespoke compositions in 5ml travel glass atomisers: Elan (Unisex flagship), Wanted, Beckham 07, 9PM, Hawas, and Leader. Ideal for testing day-to-night versatility across Pakistani weather.",
      personality: "Modern, charismatic, versatile",
      occasions: "Daily wear, nightlife, travel, gifting",
      fragranceFamily: "Bespoke Discovery Pack (6 × 5ml)"
    },
    {
      id: "tester-pack-royal-7",
      name: "HIS & HERS ROYAL MIX — 7 × 5ML PACK",
      gender: "unisex",
      capColor: "black",
      fragranceImpression: "Markhor, Elan, Vanilla 28, Florisse, Midnight, Sigar & Compound",
      size: "7 × 5ml",
      price: 1499,
      comparePrice: 1999,
      image: ["assets/products/discovery-set/01-hero.jpg", "assets/dark-luxury/12-discovery-set-pack-of-5-dark.jpg"],
      shortDescription: "7×5ml royal mix: Markhor, Elan, Vanilla 28, Florisse, Mid Night After Hours, Sigar & The Compound.",
      description: "Our most generous discovery bundle featuring seven curated 5ml Eau de Parfum pocket atomisers across Men's, Women's, and Unisex signatures. Gift-ready black & gold presentation with nationwide Cash on Delivery.",
      personality: "Complete wardrobe, couples, gift-ready",
      occasions: "Couples gifting, weddings, full trial",
      fragranceFamily: "Royal Mix Pack (7 × 5ml)"
    }
  ],
  analytics: {
    ga4Id: "",
    metaPixelId: "",
    googleSiteVerification: ""
  },
  supabase: {
    get url() { return STORE_CONFIG.backend.supabaseUrl; },
    get anonKey() { return STORE_CONFIG.backend.supabaseAnonKey; }
  }
};

// Expose globally for the rest of the site's scripts
window.STORE_CONFIG = STORE_CONFIG;
