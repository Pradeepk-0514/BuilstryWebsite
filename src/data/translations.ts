import { ORDIX_ASSETS } from "../assets/assets";
import { TESTIMONIAL_MASK_PATHS } from "./svgPaths";
import type {
  ChallengeItem,
  HowItWorksStep,
  IndustryItem,
  Lang,
  TestimonialItem,
} from "../types/site";

export interface SiteCopy {
  meta: {
    homeTitle: string;
    contactsTitle: string;
    auditTitle: string;
    cookiesTitle: string;
    notFoundTitle: string;
  };
  nav: {
    menu: string;
    close: string;
    requestAudit: string;
    logoTitle: string;
    dropdown: { label: string; href: string; isRoute?: boolean }[];
  };
  hero: {
    lines: [string, string, string];
    subLines: [string, string];
    cta: string;
    scrollLabel: string;
  };
  challenges: {
    headingLine1: string;
    headingLine2: string;
    subLine1: string;
    subLine2: string;
    cards: ChallengeItem[];
    summary: string;
  };
  optimize: {
    prefix: string;
    highlightWord: string;
    suffix: string;
    noNeed: [string, string, string];
    services: string[];
  };
  howItWorks: {
    heading: string;
    description: string;
    steps: HowItWorksStep[];
  };
  whoItsFor: {
    letters: string[];
    intro1: string;
    intro2: string;
    cards: IndustryItem[];
  };
  whyNotInternally: {
    heading: string;
    items: string[];
    summary: string;
  };
  whoWeAre: {
    ceoCaption: string;
    headingWords: string[];
    description: string;
  };
  testimonials: {
    headingBefore: string;
    headingAfter: string;
    items: TestimonialItem[];
  };
  footer: {
    requestAudit: string;
    contactsTitle: string;
    companyTitle: string;
    companyName: string;
    regLabel: string;
    vatLabel: string;
    addressLabel: string;
    bankLabel: string;
    swiftLabel: string;
    accountLabel: string;
    socialTitle: string;
    cookiesTitle: string;
    cookiesPolicy: string;
    cookieSettings: string;
    madeBy: string;
    copyright: string;
  };
  contacts: {
    heading: string;
    emailPrefix: string;
    callPrefix: string;
    closingLine1: string;
    closingLine2: string;
    cta: string;
  };
  audit: {
    title: string;
    namePlaceholder: string;
    surnamePlaceholder: string;
    emailPlaceholder: string;
    phonePlaceholder: string;
    companyPlaceholder: string;
    notesPlaceholder: string;
    submitLabel: string;
    successTitle: string;
    successSubtitle: string;
  };
  cookiesModal: {
    collapsedTitle: string;
    collapsedTextPrefix: string;
    policyLinkText: string;
    deny: string;
    settings: string;
    accept: string;
    expandedTitle: string;
    expandedTextPrefix: string;
    allowAll: string;
    denyAll: string;
    save: string;
    categories: {
      id: "necessary" | "statistics" | "marketing" | "functional";
      label: string;
      description: string;
    }[];
  };
  cookiesPolicyPage: {
    heading: string;
    intro: string;
    sections: {
      heading: string;
      paragraphs?: string[];
      bullets?: { bold?: string; text: string }[];
      emailLink?: string;
    }[];
  };
  notFound: {
    title: string;
    description: string;
    goHome: string;
  };
}

export const SITE_COPY: Record<Lang, SiteCopy> = {
  en: {
    meta: {
      homeTitle: "Ordix™ — We deliver logistics optimization",
      contactsTitle: "Contacts",
      auditTitle: "Request an audit",
      cookiesTitle: "Cookies policy",
      notFoundTitle: "404 – Ordix",
    },
    nav: {
      menu: "Services",
      close: "Close",
      requestAudit: "Let's talk",
      logoTitle: "Builstry",
      dropdown: [
        { label: "Logistics Challenges", href: "/#challenges" },
        { label: "How can we help", href: "/#how-can-we-help" },
        { label: "Who it's for", href: "/#who-its-for" },
        { label: "Who we are", href: "/#who-we-are" },
        { label: "Testimonials", href: "/#testimonials" },
        { label: "Contacts", href: "/contacts/", isRoute: true },
      ],
    },
    hero: {
      lines: ["We Deliver", "Logistics", "Optimization"],
      subLines: ["Where hidden costs", "become visible savings"],
      cta: "Request an audit",
      scrollLabel: "Scroll",
    },
    challenges: {
      headingLine1: "Logistics costs are",
      headingLine2: "rising",
      subLine1: "But you don’t clearly",
      subLine2: "see where the losses occur",
      cards: [
        {
          titleLines: ["Trucks leave", "partially empty"],
          description:
            "You pay for full transport capacity while shipping unused space. Low load efficiency directly increases your cost per unit.",
          image: ORDIX_ASSETS.images.problems[0],
          alt: "Trucks leave partially empty",
          rotateDeg: 15,
          hoverVariant: "orange",
        },
        {
          titleLines: ["Overpayment", "for packaging"],
          description:
            "Standard packaging is rarely optimized for transport economics. Small inefficiencies scale into significant recurring costs.",
          image: ORDIX_ASSETS.images.problems[1],
          alt: "Overpayment for packaging",
          rotateDeg: -10,
          hoverVariant: "brown",
        },
        {
          titleLines: ["Inefficient", "pallet usage"],
          description:
            "Poor stacking logic reduces load density and increases shipments. More pallets mean more transport, handling, and storage expenses.",
          image: ORDIX_ASSETS.images.problems[2],
          alt: "Inefficient pallet usage",
          rotateDeg: 15,
          hoverVariant: "orange",
        },
        {
          titleLines: ["Excess", "printed materials"],
          description:
            "Paper documents add hidden administrative and processing costs. They slow down workflows and increase error risk.",
          image: ORDIX_ASSETS.images.problems[3],
          alt: "Excess printed materials",
          rotateDeg: -20,
          hoverVariant: "brown",
        },
        {
          titleLines: ["Manual,", "paper-based processes"],
          description:
            "Operational time is spent on repetitive coordination and approvals. Manual steps reduce visibility and limit scalability.",
          image: ORDIX_ASSETS.images.problems[4],
          alt: "Manual, paper-based processes",
          rotateDeg: 20,
          hoverVariant: "orange",
        },
      ],
      summary: "Most companies lose 5–20% of their logistics budget, quietly and continuously.",
    },
    optimize: {
      prefix: "We optimize what",
      highlightWord: "already",
      suffix: "works",
      noNeed: [
        "No need to change carriers.",
        "No complex IT implementation.",
        "No disruption to your business.",
      ],
      services: [
        "( Packaging efficiency )",
        "( Pallet optimization )",
        "( Truck load maximization )",
        "( Backhaul and partial-load utilization )",
        "( Digitalization of documentation )",
        "( Shipment and warehouse processes )",
      ],
    },
    howItWorks: {
      heading: "How It Works",
      description:
        "First, we analyze your current logistics processes from packaging and pallet usage to transport and documentation. Then we identify inefficiencies and design practical improvements that can be implemented quickly, delivering measurable savings without disrupting operations.",
      steps: [
        {
          titleLines: ["Analysis"],
          description:
            "We examine your actual shipments, routes, packaging, and documentation flow.",
          image: ORDIX_ASSETS.images.howItWorks[0],
          alt: "Analysis",
          rotateDeg: 20,
        },
        {
          titleLines: ["Loss", "identification"],
          description: "We highlight specific inefficiencies in measurable numbers.",
          image: ORDIX_ASSETS.images.howItWorks[1],
          alt: "Loss identification",
          rotateDeg: -20,
        },
        {
          titleLines: ["Optimization plan"],
          description:
            "We propose realistic improvements without breaking your existing system.",
          image: ORDIX_ASSETS.images.howItWorks[2],
          alt: "Optimization plan",
          rotateDeg: 20,
        },
        {
          titleLines: ["Implementation"],
          description: "We support execution and help secure measurable results.",
          image: ORDIX_ASSETS.images.howItWorks[3],
          alt: "Implementation",
          rotateDeg: 0,
        },
      ],
    },
    whoItsFor: {
      letters: ["W", "h", "o", " ", "I", "t", "’", "s", " ", "F", "o", "r"],
      intro1:
        "Our services are designed for companies whose operations depend on regular shipments, efficient packaging, and structured logistics processes.",
      intro2:
        "We work especially well with cosmetic producers, medicine and pharmaceutical product companies, furniture manufacturers, building material suppliers, and food producers — businesses where logistics efficiency directly impacts margins.",
      cards: [
        {
          titleLines: ["Cosmetics producers"],
          description:
            "Optimizing packaging sizes, pallet layouts, and shipment planning to reduce transport costs while maintaining product protection and brand standards.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[0],
        },
        {
          titleLines: ["Medicine & Pharmaceutical Companies"],
          description:
            "Improving packaging efficiency, documentation workflows, and shipment planning while maintaining strict regulatory and handling requirements.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[1],
        },
        {
          titleLines: ["Furniture Manufacturers"],
          description:
            "Increasing load density and optimizing packaging to transport more products per shipment, reducing logistics costs and improving delivery efficiency.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[2],
        },
        {
          titleLines: ["Building Material Suppliers"],
          description:
            "Optimizing pallet usage, load planning, and transport efficiency for heavy and bulky materials where logistics costs directly affect margins.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[3],
        },
        {
          titleLines: ["Food", "Producers"],
          description:
            "Improving pallet layouts, packaging formats, and shipment planning to maximize transport efficiency while maintaining product safety.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[4],
        },
      ],
    },
    whyNotInternally: {
      heading: "So, why not do it internally?",
      items: [
        "No time",
        "No outside benchmark",
        "Too close to the process",
        "Urgent work always wins",
        "Hidden inefficiencies stay hidden",
      ],
      summary: "That is why an external perspective often finds savings internal teams miss.",
    },
    whoWeAre: {
      ceoCaption: "CEO, Ineta Pelše",
      headingWords: ["Who", "we", "are"],
      description:
        "We are a team focused on practical logistics optimization and measurable efficiency. The driving force behind the company is founder and CEO Ineta Pelše, whose experience and leadership shape the strategies that turn operational complexity into tangible savings.",
    },
    testimonials: {
      headingBefore: "What Clients Say About Working With ",
      headingAfter: " Us",
      items: [
        {
          name: "Marcus Heide",
          role: "Head of Supply Chain, Kühne AG",
          quote:
            "Working with Ordix reshaped how we think about route planning. We cut annual logistics costs by 11% in the first year, savings that went directly into expanding our last-mile coverage in Eastern Europe. The system paid for itself within eight months.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[0],
          maskPath: TESTIMONIAL_MASK_PATHS[0].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[0].maxStroke,
        },
        {
          name: "Elena Makinen",
          role: "Business Process Lead, ABC logistics",
          quote:
            "I was skeptical about yet another optimization platform, but the integration was seamless and the analytics are genuinely useful. We identified two redundant carrier contracts in the first audit, eliminating them saved us €38,000 annually without impacting service levels.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[1],
          maskPath: TESTIMONIAL_MASK_PATHS[1].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[1].maxStroke,
        },
        {
          name: "Andrei Volkov",
          role: "Operations Director, Asstra AT",
          quote:
            "We were losing roughly 3–4 hours per week per dispatcher to manual load matching. Ordix reduced that to under 30 minutes. That efficiency gain scaled across a team of 14 people, it's the equivalent of hiring two additional coordinators without the overhead.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[2],
          maskPath: TESTIMONIAL_MASK_PATHS[2].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[2].maxStroke,
        },
        {
          name: "Tomáš Brůžek",
          role: "Logistics Process Manager, LGSM",
          quote:
            "Our on-time delivery rate was sitting at 81%. Six months after implementing Ordix, it climbed to 94%. For our clients in the automotive sector, that margin is the difference between a renewed contract and a lost one.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[3],
          maskPath: TESTIMONIAL_MASK_PATHS[3].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[3].maxStroke,
        },
      ],
    },
    footer: {
      requestAudit: "Request an audit",
      contactsTitle: "Contacts",
      companyTitle: "Company details",
      companyName: "SIA ARC Transport",
      regLabel: "Reg.No.:",
      vatLabel: "VAT no.:",
      addressLabel: "Legal address:",
      bankLabel: "Bank name:",
      swiftLabel: "SWIFT code:",
      accountLabel: "Bank account:",
      socialTitle: "Social networks",
      cookiesTitle: "Cookies",
      cookiesPolicy: "Cookies policy",
      cookieSettings: "Cookie settings",
      madeBy: "Made by",
      copyright: "© 2026 Ordix",
    },
    contacts: {
      heading: "Contacts",
      emailPrefix: "Feel free to email us at:",
      callPrefix: "or call:",
      closingLine1:
        "we'll be happy to hear your questions, ideas, and explore new connections.",
      closingLine2: "Or you can:",
      cta: "Request an audit",
    },
    audit: {
      title: "Request an audit",
      namePlaceholder: "NAME",
      surnamePlaceholder: "SURNAME",
      emailPlaceholder: "EMAIL",
      phonePlaceholder: "PHONE",
      companyPlaceholder: "COMPANY NAME",
      notesPlaceholder: "NOTES",
      submitLabel: "SEND REQUEST",
      successTitle: "Your request has been successfully sent",
      successSubtitle: "We will get in touch with you shortly",
    },
    cookiesModal: {
      collapsedTitle: "We use cookies",
      collapsedTextPrefix:
        "Our website uses cookies to give you the best experience. Read more about how we handle your data in our ",
      policyLinkText: "Cookies policy",
      deny: "Deny",
      settings: "Settings",
      accept: "Accept",
      expandedTitle: "Privacy preferences",
      expandedTextPrefix:
        "This website uses cookies and similar tracking technologies. You can choose to accept or decline their use below. Read more about how we handle your data in our ",
      allowAll: "Allow All",
      denyAll: "Deny All",
      save: "Save",
      categories: [
        {
          id: "necessary",
          label: "Essential",
          description:
            "Essential cookies and services are used to support key website functions, such as remembering the user’s selected language.",
        },
        {
          id: "statistics",
          label: "Statistics",
          description:
            "Statistical cookies help us understand how visitors interact with the website by collecting and reporting information anonymously.",
        },
        {
          id: "marketing",
          label: "Marketing",
          description:
            "Marketing cookies are used to track visitors across websites to display ads that are relevant and engaging.",
        },
        {
          id: "functional",
          label: "Functional",
          description:
            "Functional cookies enable the website to provide enhanced features, such as the use of Google Maps in the Contacts section.",
        },
      ],
    },
    cookiesPolicyPage: {
      heading: "Cookies policy",
      intro:
        'This Cookies Policy explains how ordix.org ("we", "our", or "us") uses cookies and similar technologies to recognize you when you visit our website. It explains what cookies are, why we use them, and your rights to control their use.',
      sections: [
        {
          heading: "What are cookies?",
          paragraphs: [
            "Cookies are small data files that are placed on your computer or mobile device when you visit a website. Website owners widely use cookies to ensure the website functions properly or to make it work more efficiently, as well as to provide analytical information.",
          ],
        },
        {
          heading: "Why do we use cookies?",
          paragraphs: ["We use cookies for various reasons, including:"],
          bullets: [
            { text: "To ensure the functionality and operation of the website." },
            { text: "To improve your user experience." },
            { text: "To analyze how our website is used." },
            { text: "To ensure the effectiveness of our marketing campaigns." },
          ],
        },
        {
          heading: "Types of cookies we use",
          paragraphs: ["On our website, we use the following types of cookies:"],
          bullets: [
            {
              bold: "Essential cookies",
              text: ": These cookies are necessary for the website to function and for you to be able to use its features.",
            },
            {
              bold: "Performance cookies",
              text: ": These cookies help us understand how visitors interact with our website by providing information about visited pages and time spent on the site.",
            },
            {
              bold: "Functional cookies",
              text: ": These cookies allow our website to remember your choices (such as username, language, or region) and provide enhanced, more personalized features.",
            },
            {
              bold: "Targeting or advertising cookies",
              text: ": These cookies are used to deliver advertisements that are more relevant to you and your interests.",
            },
          ],
        },
        {
          heading: "Your rights to control cookies",
          paragraphs: [
            "You have the right to decide whether to accept or reject cookies. You can manage your cookie preferences by adjusting your browser settings. If you choose to reject cookies, you will still be able to use our website, but some features and availability may be limited.",
          ],
        },
        {
          heading: "Changes to this Cookies Policy",
          paragraphs: [
            "We may update this Cookies Policy from time to time to reflect changes in our cookie practices or for other operational, legal, or regulatory reasons. Please review this Cookies Policy regularly to stay informed about our use of cookies.",
          ],
        },
        {
          heading: "Contact us",
          paragraphs: [
            "If you have any questions or comments about this Cookies Policy, please contact us by email:",
          ],
          emailLink: "info@ordix.org",
        },
      ],
    },
    notFound: {
      title: "Error",
      description:
        "Page has either been moved or deleted, or you entered the wrong URL or document.",
      goHome: "Go home",
    },
  },
  lv: {
    meta: {
      homeTitle: "Ordix™ — Mēs nodrošinām loģistikas optimizāciju",
      contactsTitle: "Kontakti",
      auditTitle: "Pasūtīt auditu",
      cookiesTitle: "Sīkdatņu informācija",
      notFoundTitle: "404 – Ordix",
    },
    nav: {
      menu: "Services",
      close: "Aizvērt",
      requestAudit: "Let's talk",
      logoTitle: "Builstry",
      dropdown: [
        { label: "Loģistikas izaicinājumi", href: "/lv/#challenges" },
        { label: "Kā mēs varam palīdzēt", href: "/lv/#how-can-we-help" },
        { label: "Kam tas domāts", href: "/lv/#who-its-for" },
        { label: "Kas mēs esam", href: "/lv/#who-we-are" },
        { label: "Atsauksmes", href: "/lv/#testimonials" },
        { label: "Kontakti", href: "/lv/contacts/", isRoute: true },
      ],
    },
    hero: {
      lines: ["Mēs Nodrošinām", "Loģistikas", "Optimizāciju"],
      subLines: ["Kur slēptās izmaksas kļūst", "redzami ietaupījumi"],
      cta: "Pasūtīt auditu",
      scrollLabel: "Scroll",
    },
    challenges: {
      headingLine1: "Loģistikas izmaksas",
      headingLine2: "pieaug",
      subLine1: "Bet nav skaidrs,",
      subLine2: "kur rodas zaudējumi",
      cards: [
        {
          titleLines: ["Kravas auto brauc", "daļēji tukšas"],
          description:
            "Jūs maksājat par pilnu transporta jaudu, kaut nosūtāt neizmantotu telpu. Zema kravas efektivitāte tieši palielina izmaksas uz vienību.",
          image: ORDIX_ASSETS.images.problems[0],
          alt: "Kravas auto brauc daļēji tukšas",
          rotateDeg: 15,
          hoverVariant: "orange",
        },
        {
          titleLines: ["Pārmaksa", "par iepakojumu"],
          description:
            "Standarta iepakojums reti ir optimizēts transporta ekonomikai. Nelielas nepilnības pārvēršas par ievērojamām atkārtotām izmaksām.",
          image: ORDIX_ASSETS.images.problems[1],
          alt: "Pārmaksa par iepakojumu",
          rotateDeg: -10,
          hoverVariant: "brown",
        },
        {
          titleLines: ["Neefektīva", "palešu izmantošana"],
          description:
            "Nepilnīga krāvuma loģika samazina kravas blīvumu un palielina sūtījumu skaitu. Vairāk palešu nozīmē vairāk transporta, apstrādes un uzglabāšanas izdevumu.",
          image: ORDIX_ASSETS.images.problems[2],
          alt: "Neefektīva palešu izmantošana",
          rotateDeg: 15,
          hoverVariant: "orange",
        },
        {
          titleLines: ["Pārmērīgi", "drukātie materiāli"],
          description:
            "Papīra dokumenti rada slēptās administratīvās un apstrādes izmaksas. Tie palēnina darba plūsmas un palielina kļūdu risku.",
          image: ORDIX_ASSETS.images.problems[3],
          alt: "Pārmērīgi drukātie materiāli",
          rotateDeg: -20,
          hoverVariant: "brown",
        },
        {
          titleLines: ["Manuāli,", "papīra procesi"],
          description:
            "Operacionālais laiks tiek tērēts atkārtotai koordinācijai un apstiprinājumiem. Manuālie soļi samazina pārskatāmību un ierobežo mērogojamību.",
          image: ORDIX_ASSETS.images.problems[4],
          alt: "Manuāli, papīra procesi",
          rotateDeg: 20,
          hoverVariant: "orange",
        },
      ],
      summary: "Lielākā daļa uzņēmumu nemanāmi un nepārtraukti zaudē 5–20% no sava loģistikas budžeta.",
    },
    optimize: {
      prefix: "Mēs optimizējam to, kas",
      highlightWord: "jau",
      suffix: "darbojas",
      noNeed: [
        "Nav jāmaina pārvadātāji.",
        "Nav sarežģītas IT ieviešanas.",
        "Nav traucējumu jūsu biznesam.",
      ],
      services: [
        "( Iepakojuma efektivitāte )",
        "( Palešu optimizācija )",
        "( Kravas maksimizācija )",
        "( Atpakaļreisu un nepilno kravu izmantošana )",
        "( Dokumentācijas digitalizācija )",
        "( Sūtījumu un noliktavas procesi )",
      ],
    },
    howItWorks: {
      heading: "Kā Tas Darbojas",
      description:
        "Vispirms mēs analizējam jūsu esošos loģistikas procesus – no iepakojuma un palešu izmantošanas līdz transportam un dokumentācijai. Pēc tam identificējam neefektivitātes un izstrādājam praktiskus uzlabojumus, ko var ieviest ātri, nodrošinot izmērāmus ietaupījumus bez darbības traucējumiem.",
      steps: [
        {
          titleLines: ["Analīze"],
          description:
            "Mēs izvērtējam jūsu faktiskos sūtījumus, maršrutus, iepakojumu un dokumentu plūsmu.",
          image: ORDIX_ASSETS.images.howItWorks[0],
          alt: "Analīze",
          rotateDeg: 20,
        },
        {
          titleLines: ["Zaudējumu", "noteikšana"],
          description: "Mēs uzsveram konkrētas neefektivitātes izmērāmos skaitļos.",
          image: ORDIX_ASSETS.images.howItWorks[1],
          alt: "Zaudējumu noteikšana",
          rotateDeg: -20,
        },
        {
          titleLines: ["Optimizācijas plāns"],
          description:
            "Mēs piedāvājam reālistiskus uzlabojumus, netraucējot jūsu esošajai sistēmai.",
          image: ORDIX_ASSETS.images.howItWorks[2],
          alt: "Optimizācijas plāns",
          rotateDeg: 20,
        },
        {
          titleLines: ["Ieviešana"],
          description: "Mēs atbalstām izpildi un palīdzam nodrošināt izmērāmus rezultātus.",
          image: ORDIX_ASSETS.images.howItWorks[3],
          alt: "Ieviešana",
          rotateDeg: 0,
        },
      ],
    },
    whoItsFor: {
      letters: ["K", "a", "m", " ", "T", "a", "s", " ", "D", "o", "m", "ā", "t", "s"],
      intro1:
        "Mūsu pakalpojumi ir paredzēti uzņēmumiem, kuru darbība ir atkarīga no regulāriem sūtījumiem, efektīva iepakojuma un strukturētiem loģistikas procesiem.",
      intro2:
        "Mēs īpaši efektīvi strādājam ar kosmētikas ražotājiem, zāļu un farmācijas uzņēmumiem, mēbeļu ražotājiem, būvmateriālu piegādātājiem un pārtikas ražotājiem — uzņēmumiem, kur loģistikas efektivitāte tieši ietekmē peļņas rādītājus.",
      cards: [
        {
          titleLines: ["Kosmētikas ražotāji"],
          description:
            "Iepakojuma izmēru, palešu izkārtojuma un sūtījumu plānošanas optimizācija transporta izmaksu samazināšanai, saglabājot produkta aizsardzību un zīmola standartus.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[0],
        },
        {
          titleLines: ["Zāļu un farmācijas uzņēmumi"],
          description:
            "Iepakojuma efektivitātes, dokumentācijas darbplūsmu un sūtījumu plānošanas uzlabošana, ievērojot stingras regulatīvās un apstrādes prasības.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[1],
        },
        {
          titleLines: ["Mēbeļu ražotāji"],
          description:
            "Kravas blīvuma palielināšana un iepakojuma optimizācija, lai vienā sūtījumā transportētu vairāk produktu, samazinot loģistikas izmaksas un uzlabojot piegādes efektivitāti.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[2],
        },
        {
          titleLines: ["Būvmateriālu piegādātāji"],
          description:
            "Palešu izmantošanas, kravas plānošanas un transporta efektivitātes optimizācija smagiem un apjomīgiem materiāliem, kur loģistikas izmaksas tieši ietekmē peļņu.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[3],
        },
        {
          titleLines: ["Pārtikas", "ražotāji"],
          description:
            "Palešu izkārtojumu, iepakojuma formātu un sūtījumu plānošanas uzlabošana transporta efektivitātes maksimizācijai, saglabājot produktu drošību.",
          icon: ORDIX_ASSETS.images.whoItsForIcons[4],
        },
      ],
    },
    whyNotInternally: {
      heading: "Tad kāpēc to nedarīt pašiem?",
      items: [
        "Nav laika",
        "Nav ārēja etalona",
        "Pārāk tuvu procesam",
        "Steidzamie uzdevumi vienmēr uzvar",
        "Slēptās neefektivitātes paliek neredzamas",
      ],
      summary:
        "Tāpēc neatkarīgs ārējs skatiens bieži atklāj ietaupījumus, ko iekšējās komandas nepamanās.",
    },
    whoWeAre: {
      ceoCaption: "CEO, Ineta Pelše",
      headingWords: ["Kas", "mēs", "esam"],
      description:
        "Mēs esam komanda, kas koncentrējas uz praktisku loģistikas optimizāciju un izmērāmu efektivitāti. Uzņēmuma virzošais spēks ir dibinātāja un izpilddirektore Ineta Pelše, kuras pieredze un vadība veido stratēģijas, kas pārvērš operacionālo sarežģītību taustāmos ietaupījumos.",
    },
    testimonials: {
      headingBefore: "Ko Klienti Saka Par Sadarbību ",
      headingAfter: " Ar Mums",
      items: [
        {
          name: "Markuss Heide",
          role: "Piegādes ķēdes vadītājs, Kühne AG",
          quote:
            "Sadarbība ar Ordix mainīja mūsu pieeju maršrutu plānošanā. Jau pirmajā gadā mēs samazinājām loģistikas izmaksas par 11%, šie līdzekļi tika novirzīti pēdējās jūdzes piegādes tīkla paplašināšanai Austrumeiropā. Sistēma atmaksājās astoņu mēnešu laikā.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[0],
          maskPath: TESTIMONIAL_MASK_PATHS[0].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[0].maxStroke,
        },
        {
          name: "Jeļena Makinena",
          role: "Biznesa procesu vadītāja, ABC logistics",
          quote:
            "Sākotnēji biju skeptiska pret vēl vienu optimizācijas platformu, taču integrācija noritēja bez traucējumiem, un analītika izrādījās patiesi noderīga. Jau pirmajā auditā identificējām divus liekus pārvadātāju līgumus, to atcelšana ietaupīja €38 000 gadā, neietekmējot servisa kvalitāti.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[1],
          maskPath: TESTIMONIAL_MASK_PATHS[1].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[1].maxStroke,
        },
        {
          name: "Andrejs Voļkovs",
          role: "Operāciju direktors, Asstra AT",
          quote:
            "Iepriekš katrs dispečers nedēļā pavadīja no 3 līdz 4 stundām, manuāli saskaņojot kravas. Ordix šo laiku samazināja līdz 30 minūtēm. 14 cilvēku komandas mērogā tas atbilst divu papildu koordinatoru darba kapacitātei, bez attiecīgajām personāla izmaksām.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[2],
          maskPath: TESTIMONIAL_MASK_PATHS[2].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[2].maxStroke,
        },
        {
          name: "Tomašs Brūžeks",
          role: "Loģistikas procesu vadītājs, LGSM",
          quote:
            "Mūsu savlaicīgas piegādes rādītājs bija 81%. Sešus mēnešus pēc Ordix ieviešanas tas pieauga līdz 94%. Mūsu klientiem automobiļu nozarē šī starpība nozīmē atšķirību starp līguma atjaunošanu un tā zaudēšanu.",
          photo: ORDIX_ASSETS.images.testimonialsMembers[3],
          maskPath: TESTIMONIAL_MASK_PATHS[3].d,
          maxStroke: TESTIMONIAL_MASK_PATHS[3].maxStroke,
        },
      ],
    },
    footer: {
      requestAudit: "Pasūtīt auditu",
      contactsTitle: "Kontakti",
      companyTitle: "Rekvizīti",
      companyName: "SIA ARC Transport",
      regLabel: "Reg.Nr.:",
      vatLabel: "PVN nr.:",
      addressLabel: "Juridiskā adrese:",
      bankLabel: "Banks:",
      swiftLabel: "SWIFT code:",
      accountLabel: "Konts nr.:",
      socialTitle: "Sociālie tīkli",
      cookiesTitle: "Sīkdatnes",
      cookiesPolicy: "Sīkdatņu informācija",
      cookieSettings: "Sīkdatņu iestatījumi",
      madeBy: "Vietnes izveide –",
      copyright: "© 2026 Ordix",
    },
    contacts: {
      heading: "Kontakti",
      emailPrefix: "Rakstiet mums uz e-pastu:",
      callPrefix: "vai zvaniet:",
      closingLine1:
        "Mēs ar prieku atbildēsim uz jūsu jautājumiem, uzklausīsim idejas un izpētīsim jaunas sadarbības",
      closingLine2: "vai arī varat:",
      cta: "Pasūtīt auditu",
    },
    audit: {
      title: "Pasūtīt auditu",
      namePlaceholder: "VĀRDS",
      surnamePlaceholder: "UZVĀRDS",
      emailPlaceholder: "E-PASTS",
      phonePlaceholder: "TELEFONS",
      companyPlaceholder: "UZŅĒMUMA NOSAUKUMS",
      notesPlaceholder: "PIEZĪMES",
      submitLabel: "NOSŪTĪT PIEPRASĪJUMU",
      successTitle: "Jūsu pieprasījums ir veiksmīgi nosūtīts",
      successSubtitle: "Mēs sazināsimies ar jums tuvākajā laikā",
    },
    cookiesModal: {
      collapsedTitle: "Mēs izmantojam sīkdatnes",
      collapsedTextPrefix:
        "Mūsu vietne izmanto sīkdatnes, lai nodrošinātu jums vislabāko pieredzi. Vairāk par to, kā mēs apstrādājam jūsu datus, lasiet mūsu ",
      policyLinkText: "Sīkdatņu informācija",
      deny: "Noraidīt",
      settings: "Iestatījumi",
      accept: "Pieņemt",
      expandedTitle: "Privātuma iestatījumi",
      expandedTextPrefix:
        "Šī vietne izmanto sīkdatnes un līdzīgas izsekošanas tehnoloģijas. Zemāk varat izvēlēties pieņemt vai noraidīt to izmantošanu. Vairāk lasiet mūsu ",
      allowAll: "Atļaut visas",
      denyAll: "Noraidīt visas",
      save: "Saglabāt",
      categories: [
        {
          id: "necessary",
          label: "Obligātās",
          description:
            "Obligātās sīkdatnes un pakalpojumi ir nepieciešami vietnes pamatfunkciju nodrošināšanai, piemēram, izvēlētās valodas saglabāšanai.",
        },
        {
          id: "statistics",
          label: "Statistika",
          description:
            "Statistikas sīkdatnes palīdz mums saprast, kā apmeklētāji mijiedarbojas ar vietni, apkopojot un sniedzot informāciju anonīmi.",
        },
        {
          id: "marketing",
          label: "Mārketings",
          description:
            "Mārketinga sīkdatnes tiek izmantotas, lai izsekotu apmeklētājus vietnēs un rādītu atbilstošas reklāmas.",
        },
        {
          id: "functional",
          label: "Funkcionālās",
          description:
            "Funkcionālās sīkdatnes nodrošina papildu funkcijas, piemēram, Google Maps izmantošanu sadaļā Kontakti.",
        },
      ],
    },
    cookiesPolicyPage: {
      heading: "Sīkdatņu informācija",
      intro:
        'Šī Cookies politika paskaidro, kā ordix.org ("mēs", "mūsu" vai "mūs") izmanto sīkfailus un līdzīgas tehnoloģijas, lai atpazītu jūs, kad apmeklējat mūsu mājaslapu. Tajā paskaidrots, kas ir sīkfaili, kāpēc mēs tos izmantojam, un kādas ir jūsu tiesības kontrolēt to lietošanu.',
      sections: [
        {
          heading: "Kas ir sīkfaili?",
          paragraphs: [
            "Sīkfaili ir mazi datu faili, kas tiek novietoti jūsu datorā vai mobilajā ierīcē, kad apmeklējat mājaslapu. Sīkfailus plaši izmanto mājaslapu īpašnieki, lai nodrošinātu mājaslapu darbību vai padarītu to darbību efektīvāku, kā arī lai sniegtu analītisko informāciju.",
          ],
        },
        {
          heading: "Kāpēc mēs izmantojam sīkfailus?",
          paragraphs: ["Mēs izmantojam sīkfailus dažādu iemeslu dēļ, tostarp:"],
          bullets: [
            { text: "Lai nodrošinātu mājaslapas darbību un funkcionalitāti." },
            { text: "Lai uzlabotu jūsu lietotāja pieredzi." },
            { text: "Lai analizētu, kā mūsu mājaslapa tiek izmantota." },
            { text: "Lai nodrošinātu mūsu mārketinga kampaņu efektivitāti." },
          ],
        },
        {
          heading: "Sīkfailu veidi, kurus mēs izmantojam",
          paragraphs: ["Mūsu mājaslapā mēs izmantojam šādus sīkfailu veidus:"],
          bullets: [
            {
              bold: "Obligātie sīkfaili:",
              text: " Šie sīkfaili ir nepieciešami, lai mājaslapa darbotos un lai jūs varētu izmantot tās funkcijas.",
            },
            {
              bold: "Veiktspējas sīkfaili:",
              text: " Šie sīkfaili palīdz mums saprast, kā apmeklētāji izmanto mūsu mājaslapu, sniedzot informāciju par apmeklētajām lapām un laikus, kas pavadīti lapā.",
            },
            {
              bold: "Funkcionālie sīkfaili:",
              text: " Šie sīkfaili ļauj mūsu mājaslapai atcerēties jūsu izvēles (piemēram, lietotājvārdu, valodu vai reģionu) un nodrošina uzlabotas, personalizētas funkcijas.",
            },
            {
              bold: "Mērķa vai reklāmas sīkfaili:",
              text: " Šie sīkfaili tiek izmantoti, lai sniegtu jums atbilstošākas reklāmas.",
            },
          ],
        },
        {
          heading: "Jūsu tiesības kontrolēt sīkfailus",
          paragraphs: [
            "Jums ir tiesības izlemt, vai pieņemt vai noraidīt sīkfailus. Jūs varat izmantot savas sīkfailu preferences, pielāgojot sava pārlūkprogrammas iestatījumus. Ja izvēlēsities noraidīt sīkfailus, jūs joprojām varēsiet izmantot mūsu mājaslapu, taču dažu funkciju un pieejamība var būt ierobežota.",
          ],
        },
        {
          heading: "Izmaiņas šajā Cookies politikā",
          paragraphs: [
            "Mēs varam laiku pa laikam atjaunināt šo Cookies politiku, lai atspoguļotu, piemēram, izmaiņas mūsu sīkfailu lietošanā vai citu darbības, juridisku vai regulējošu iemeslu dēļ. Lūdzu, regulāri pārskatiet šo Cookies politiku, lai iegūtu jaunāko informāciju par mūsu sīkfailu izmantošanu.",
          ],
        },
        {
          heading: "Sazinieties ar mums",
          paragraphs: [
            "Ja jums ir kādi jautājumi vai komentāri par šo Cookies politiku, lūdzu, sazinieties ar mums pa e-pastu:",
          ],
          emailLink: "info@ordix.org",
        },
      ],
    },
    notFound: {
      title: "Kļūda",
      description:
        "Lapa ir pārvietota vai dzēsta, vai arī esat ievadījis nepareizu URL adresi.",
      goHome: "Uz sākumu",
    },
  },
};
