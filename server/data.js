const industries = [
  {
    id: "manufacturing",
    name: "Manufacturing",
    icon: "🏭",
    color: "#3b82f6",
    tagline: "Smart factories, resilient supply chains",
    description:
      "Manufacturing faces a seismic shift toward automation, sustainability, and real-time global coordination.",
    challenges: [
      {
        title: "Supply Chain Disruption",
        year: "2025-2030",
        severity: "high",
        description:
          "Geopolitical tensions and climate events will force manufacturers to diversify suppliers and build regional hubs.",
      },
      {
        title: "Workforce Skills Gap",
        year: "2026-2032",
        severity: "high",
        description:
          "70% of factory roles will require digital skills. Upskilling programs become critical for competitiveness.",
      },
      {
        title: "Carbon Neutrality Mandates",
        year: "2027-2035",
        severity: "medium",
        description:
          "Regulatory pressure demands zero-emission production lines and circular economy models.",
      },
    ],
    solutions: [
      "Deploy IoT-enabled predictive maintenance",
      "Invest in workforce digital academies",
      "Adopt circular manufacturing processes",
    ],
  },
  {
    id: "technology",
    name: "Technology & AI",
    icon: "💻",
    color: "#8b5cf6",
    tagline: "Ethical AI, quantum leaps, cyber resilience",
    description:
      "Tech industries must balance rapid innovation with trust, security, and responsible AI governance.",
    challenges: [
      {
        title: "AI Regulation & Ethics",
        year: "2025-2028",
        severity: "high",
        description:
          "Global AI frameworks will reshape how companies develop, deploy, and audit intelligent systems.",
      },
      {
        title: "Quantum Computing Threat",
        year: "2028-2035",
        severity: "medium",
        description:
          "Quantum breakthroughs will obsolete current encryption — post-quantum security becomes urgent.",
      },
      {
        title: "Talent War Intensifies",
        year: "2025-2030",
        severity: "high",
        description:
          "Demand for AI engineers will outpace supply 3:1. Companies must rethink hiring and retention strategies.",
      },
    ],
    solutions: [
      "Establish AI ethics boards and audit trails",
      "Migrate to post-quantum cryptography early",
      "Build distributed global talent pipelines",
    ],
  },
  {
    id: "healthcare",
    name: "Healthcare & Pharma",
    icon: "🏥",
    color: "#10b981",
    tagline: "Personalized medicine, aging populations",
    description:
      "Healthcare systems must evolve to serve aging demographics while embracing genomics and telemedicine.",
    challenges: [
      {
        title: "Aging Population Crisis",
        year: "2025-2040",
        severity: "high",
        description:
          "By 2030, 1 in 6 people will be 60+. Healthcare infrastructure must scale dramatically.",
      },
      {
        title: "Drug Resistance & Pandemics",
        year: "2026-2035",
        severity: "high",
        description:
          "Antimicrobial resistance and novel pathogens demand faster R&D and global surveillance networks.",
      },
      {
        title: "Data Privacy in Health Tech",
        year: "2025-2030",
        severity: "medium",
        description:
          "Wearables and genomic data create vast privacy risks requiring new consent and security frameworks.",
      },
    ],
    solutions: [
      "Scale preventive and telehealth programs",
      "Accelerate mRNA and AI-driven drug discovery",
      "Implement federated health data architectures",
    ],
  },
  {
    id: "energy",
    name: "Energy & Utilities",
    icon: "⚡",
    color: "#f59e0b",
    tagline: "Renewable transition, grid modernization",
    description:
      "The energy sector races to decarbonize while meeting surging demand from electrification and data centers.",
    challenges: [
      {
        title: "Grid Instability",
        year: "2025-2032",
        severity: "high",
        description:
          "Intermittent renewables strain aging grids. Smart grid investments become non-negotiable.",
      },
      {
        title: "Critical Mineral Shortages",
        year: "2026-2035",
        severity: "high",
        description:
          "Lithium, cobalt, and rare earth shortages threaten battery and solar supply chains.",
      },
      {
        title: "Data Center Energy Demand",
        year: "2025-2030",
        severity: "medium",
        description:
          "AI workloads could consume 4% of global electricity by 2030, pressuring clean energy commitments.",
      },
    ],
    solutions: [
      "Invest in battery storage and microgrids",
      "Diversify mineral sourcing and recycling",
      "Deploy nuclear and geothermal for baseload power",
    ],
  },
  {
    id: "finance",
    name: "Finance & Banking",
    icon: "🏦",
    color: "#06b6d4",
    tagline: "Digital assets, fraud, financial inclusion",
    description:
      "Financial institutions navigate digital transformation, regulatory evolution, and emerging fintech disruption.",
    challenges: [
      {
        title: "CBDC & Digital Currency Shift",
        year: "2026-2032",
        severity: "medium",
        description:
          "Central bank digital currencies will reshape payment rails and monetary policy worldwide.",
      },
      {
        title: "AI-Powered Fraud",
        year: "2025-2030",
        severity: "high",
        description:
          "Deepfake-enabled fraud and AI phishing attacks will cost banks billions without advanced detection.",
      },
      {
        title: "ESG Compliance Pressure",
        year: "2025-2028",
        severity: "medium",
        description:
          "Investors demand transparent ESG reporting, forcing banks to overhaul risk assessment models.",
      },
    ],
    solutions: [
      "Build real-time AI fraud detection systems",
      "Develop CBDC-ready payment infrastructure",
      "Integrate ESG metrics into core banking platforms",
    ],
  },
  {
    id: "retail",
    name: "Retail & E-Commerce",
    icon: "🛒",
    color: "#ec4899",
    tagline: "Omnichannel, sustainability, last-mile",
    description:
      "Retailers must merge physical and digital experiences while meeting consumer demands for sustainability.",
    challenges: [
      {
        title: "Last-Mile Delivery Costs",
        year: "2025-2030",
        severity: "high",
        description:
          "Same-day delivery expectations squeeze margins. Autonomous and drone logistics become essential.",
      },
      {
        title: "Sustainable Packaging Mandates",
        year: "2026-2032",
        severity: "medium",
        description:
          "Plastic bans and carbon taxes force complete packaging redesign across the supply chain.",
      },
      {
        title: "Hyper-Personalization at Scale",
        year: "2025-2028",
        severity: "medium",
        description:
          "Consumers expect AI-curated experiences. Retailers need real-time data pipelines and privacy balance.",
      },
    ],
    solutions: [
      "Deploy autonomous delivery networks",
      "Switch to biodegradable packaging supply chains",
      "Use AI for real-time personalization engines",
    ],
  },
];

const stats = [
  { label: "Industries Covered", value: "6+", icon: "📊" },
  { label: "Future Challenges Mapped", value: "18+", icon: "🎯" },
  { label: "Years of Foresight", value: "2035", icon: "🔮" },
  { label: "Actionable Solutions", value: "18+", icon: "✅" },
];

const trends = [
  {
    title: "AI Everywhere",
    growth: "+340%",
    description: "AI adoption across industries accelerates faster than any prior technology wave.",
  },
  {
    title: "Green Transition",
    growth: "+180%",
    description: "Sustainability investments double as regulations tighten globally.",
  },
  {
    title: "Cyber Threats",
    growth: "+220%",
    description: "Cyberattacks on critical infrastructure rise with digital transformation.",
  },
  {
    title: "Skills Revolution",
    growth: "+150%",
    description: "Reskilling programs become the #1 corporate investment priority.",
  },
];

module.exports = { industries, stats, trends };
