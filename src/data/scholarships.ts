export interface Scholarship {
  name: string
  category: string
  amount: string
  income: string
  deadline: string
  eligibility: string
  stream: string[]
  link: string
  badge: string
  badgeColor: string
  priority: string
}

export const scholarships: Scholarship[] = [
  // Government — State
  {
    name: "MahaDBT: Freeship / Tuition Fee Waiver",
    category: "EBC (Economically Backward Class)",
    amount: "Full tuition fee waiver",
    income: "< ₹8 LPA family income",
    deadline: "September 30, 2026",
    eligibility: "Maharashtra domicile; enrolled in degree course (Engg, Medical, Pharmacy, Arts, Science)",
    stream: ["Engineering", "Medical", "MBA", "Arts", "Pharmacy", "BCA", "BBA"],
    link: "https://mahadbt.maharashtra.gov.in",
    badge: "🏛️ Government",
    badgeColor: "bg-blue-50 text-blue-700",
    priority: "High",
  },
  {
    name: "MahaDBT: OBC Scholarship",
    category: "OBC / VJNT / NT / SBC",
    amount: "₹2,000–₹5,000/year + maintenance allowance",
    income: "< ₹8 LPA",
    deadline: "September 30, 2026",
    eligibility: "OBC/VJNT/NT/SBC caste certificate; Maharashtra domicile; 60%+ in previous exam",
    stream: ["Engineering", "Medical", "MBA", "Arts", "All"],
    link: "https://mahadbt.maharashtra.gov.in",
    badge: "🏛️ Government",
    badgeColor: "bg-blue-50 text-blue-700",
    priority: "High",
  },
  {
    name: "MahaDBT: SC/ST Post-Matric Scholarship",
    category: "SC / ST Students",
    amount: "Full fees + maintenance ₹550–₹1,200/month",
    income: "SC: < ₹2.5 LPA · ST: < ₹2.5 LPA",
    deadline: "November 30, 2026",
    eligibility: "SC/ST caste certificate; studying in govt-recognized college in Maharashtra",
    stream: ["All streams"],
    link: "https://mahadbt.maharashtra.gov.in",
    badge: "🏛️ Government",
    badgeColor: "bg-blue-50 text-blue-700",
    priority: "High",
  },
  // Government — Central
  {
    name: "NSP: Central Sector Scheme (CSS)",
    category: "Merit-based (All categories)",
    amount: "₹10,000/year (1st–3rd yr) · ₹20,000/year (professional courses)",
    income: "Family income < ₹4.5 LPA",
    deadline: "October 31, 2026",
    eligibility: "Scored above 80th percentile in Class 12 board; enrolled in regular college",
    stream: ["Engineering", "Medical", "Arts", "Commerce", "Science"],
    link: "https://scholarships.gov.in",
    badge: "🇮🇳 Central Govt",
    badgeColor: "bg-green-50 text-green-700",
    priority: "High",
  },
  {
    name: "NSP: Minority Scholarship (Post-Matric)",
    category: "Muslim, Sikh, Christian, Buddhist, Jain, Parsi",
    amount: "₹3,000–₹20,000/year",
    income: "Family income < ₹2 LPA",
    deadline: "October 31, 2026",
    eligibility: "Minority community certificate; 50%+ in previous exam; regular college enrollment",
    stream: ["All streams"],
    link: "https://scholarships.gov.in",
    badge: "🇮🇳 Central Govt",
    badgeColor: "bg-green-50 text-green-700",
    priority: "High",
  },
  // College / Private
  {
    name: "COEP Merit Scholarship",
    category: "Merit: Open/All",
    amount: "₹25,000–₹50,000/year",
    income: "No income limit",
    deadline: "August 31, 2026",
    eligibility: "Enrolled in COEP; top 10 rankers per branch in Sem 1 onward",
    stream: ["Engineering"],
    link: "https://coep.org.in",
    badge: "🎓 College",
    badgeColor: "bg-purple-50 text-purple-700",
    priority: "Medium",
  },
  {
    name: "Symbiosis Scholarship (SIU)",
    category: "Merit-based",
    amount: "25%–100% tuition fee waiver",
    income: "No income limit",
    deadline: "July 31, 2026",
    eligibility: "SNAP/SET/other Symbiosis entrance; top percentile rank",
    stream: ["MBA", "Engineering", "Law", "Design"],
    link: "https://www.siu.edu.in",
    badge: "🎓 College",
    badgeColor: "bg-purple-50 text-purple-700",
    priority: "Medium",
  },
  {
    name: "Aditya Birla Scholarship",
    category: "Merit: All",
    amount: "₹65,000/year (Engineering) · ₹1 LPA (MBA)",
    income: "No income limit",
    deadline: "September 30, 2026",
    eligibility: "Top 20 rank in JEE Advanced / CAT; enrolled in premier institute including MIT-WPU, VIT Pune",
    stream: ["Engineering", "MBA"],
    link: "https://www.adityabirla.com/scholarship",
    badge: "🏢 Corporate",
    badgeColor: "bg-orange-50 text-orange-700",
    priority: "Medium",
  },
  {
    name: "Inspire Scholarship (DST)",
    category: "Science students",
    amount: "₹80,000/year for 5 years",
    income: "No income limit",
    deadline: "November 30, 2026",
    eligibility: "Top 1% in Class 12 board; enrolled in BSc/BSc Hons Natural & Basic Sciences",
    stream: ["Arts (Science)"],
    link: "https://online-inspire.gov.in",
    badge: "🇮🇳 Central Govt",
    badgeColor: "bg-green-50 text-green-700",
    priority: "Medium",
  },
  {
    name: "HDFC Educational Crisis Scholarship",
    category: "Students facing financial crisis",
    amount: "₹15,000–₹75,000/year",
    income: "Family annual income < ₹2.5 LPA",
    deadline: "Rolling basis",
    eligibility: "Financial crisis due to death/illness of parent; 55%+ marks; any stream",
    stream: ["All streams"],
    link: "https://www.hdfcbank.com/content/bbp/repositories/723fb80a-2dde-42a3-9793-7ae1be57c87f",
    badge: "🏦 Private",
    badgeColor: "bg-yellow-50 text-yellow-700",
    priority: "Medium",
  },
]
