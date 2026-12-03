/**
 * data.js — Curated gratitude messages across 6 ATI staff categories,
 * 7 Staff Gallery groups, and Digital Card Studio template metadata.
 */

export const THANK_YOU_MESSAGES = [
  {
    id: 'ati-lec-01',
    category: 'Thank You to Lecturers',
    occasion: 'Knowledge & Instruction',
    text: 'Thank you for turning complex HND IT subjects into clear, practical understanding. Your patience, real-world examples, and passion for teaching inspired us to strive for excellence every day.',
    featured: true,
  },
  {
    id: 'ati-lec-02',
    category: 'Thank You to Lecturers',
    occasion: 'Project & Assignment Guidance',
    text: 'We are deeply grateful for every moment you spent reviewing our coursework, answering questions after lectures, and encouraging us to think like true computing professionals.',
    featured: false,
  },
  {
    id: 'ati-lec-03',
    category: 'Thank You to Lecturers',
    occasion: 'Academic Mentorship',
    text: 'Behind every confident graduate is a lecturer who believed in their potential early on. Thank you for challenging us to grow and supporting us through every academic milestone at ATI.',
    featured: false,
  },
  {
    id: 'ati-acad-01',
    category: 'Appreciation to Academic Staff',
    occasion: 'Curriculum & Assessments',
    text: 'Thank you to our academic staff for maintaining high educational standards, organising structured assessments, and guiding students with fairness, clarity, and unwavering professionalism.',
    featured: true,
  },
  {
    id: 'ati-acad-02',
    category: 'Appreciation to Academic Staff',
    occasion: 'Student Progress Support',
    text: 'Your dedication to academic coordination, timetable planning, and continuous student advising ensured that our learning journey at ATI remained focused and rewarding.',
    featured: false,
  },
  {
    id: 'ati-acad-03',
    category: 'Appreciation to Academic Staff',
    occasion: 'Practical Readiness',
    text: 'We sincerely appreciate how our academic staff bridge classroom theory with industry expectations, preparing HND IT students for future employment and lifelong learning.',
    featured: false,
  },
  {
    id: 'ati-nonacad-01',
    category: 'Gratitude to Non-Academic Staff',
    occasion: 'Daily Campus Care',
    text: 'Thank you to all non-academic staff members whose quiet dedication keeps lecture halls, corridors, and common spaces welcoming, orderly, and ready for learning each morning.',
    featured: false,
  },
  {
    id: 'ati-nonacad-02',
    category: 'Gratitude to Non-Academic Staff',
    occasion: 'Kindness & Hospitality',
    text: 'Your warm greetings, helpfulness, and dependable daily service make ATI feel like a supportive academic home. We truly appreciate everything you do behind the scenes.',
    featured: false,
  },
  {
    id: 'ati-admin-01',
    category: 'Thank You to Administrative Staff',
    occasion: 'Records & Examinations',
    text: 'Thank you to the administrative staff for handling student registrations, examination schedules, official letters, and academic records with patience, accuracy, and care.',
    featured: true,
  },
  {
    id: 'ati-admin-02',
    category: 'Thank You to Administrative Staff',
    occasion: 'Student Guidance',
    text: 'Navigating institute procedures is effortless because of your responsiveness and clear communication. We are sincerely grateful for your administrative support throughout our studies.',
    featured: false,
  },
  {
    id: 'ati-tech-01',
    category: 'Appreciation to Technical and Support Staff',
    occasion: 'Computer Labs & Systems',
    text: 'As HND IT students, our practical skills depend on reliable computer laboratories, networks, and software environments. Thank you to our technical staff for keeping every lab running smoothly.',
    featured: false,
  },
  {
    id: 'ati-tech-02',
    category: 'Appreciation to Technical and Support Staff',
    occasion: 'Troubleshooting & Lab Support',
    text: 'Whenever equipment needed maintenance or practical sessions required rapid setup, your technical expertise and calm assistance kept our learning uninterrupted. Thank you.',
    featured: false,
  },
  {
    id: 'ati-all-01',
    category: 'Special Appreciation to All ATI Staff',
    occasion: 'Institute-Wide Tribute',
    text: 'To every lecturer, coordinator, administrator, technician, librarian, and staff member at ATI—thank you for working together to uplift students and make our educational journey unforgettable.',
    featured: false,
  },
  {
    id: 'ati-all-02',
    category: 'Special Appreciation to All ATI Staff',
    occasion: 'Farewell & Gratitude',
    text: 'As we prepare for the next chapter beyond ATI, we carry your lessons, kindness, and high standards with us. Every effort you invested in our education will always be remembered.',
    featured: false,
  },
  {
    id: 'ati-all-03',
    category: 'Special Appreciation to All ATI Staff',
    occasion: 'HND IT Cohort Appreciation',
    text: 'Thank you for creating an environment where curiosity is encouraged, challenges are met with guidance, and students are empowered to build bright futures.',
    featured: false,
  },
];

export const STAFF_GALLERY_GROUPS = [
  {
    id: 'group-lecturers',
    index: '01',
    title: 'Lecturers and Instructors',
    roleFocus: 'Teaching, Practical Mentorship & Academic Inspiration',
    message:
      'Thank you for sharing your knowledge with clarity and enthusiasm, guiding us through complex IT modules, and encouraging us to exceed what we thought possible.',
  },
  {
    id: 'group-coordinators',
    index: '02',
    title: 'Academic Coordinators',
    roleFocus: 'Programme Structure, Guidance & Assessment Oversight',
    message:
      'Your steady coordination of modules, timetables, project milestones, and academic guidance ensured every semester progressed smoothly for HND IT students.',
  },
  {
    id: 'group-admin',
    index: '03',
    title: 'Administrative Staff',
    roleFocus: 'Student Records, Examinations & Institutional Care',
    message:
      'We sincerely appreciate your diligence in managing student registrations, examination logistics, and official documentation with patience and professionalism.',
  },
  {
    id: 'group-office',
    index: '04',
    title: 'Office Staff',
    roleFocus: 'Daily Assistance, Inquiries & Campus Coordination',
    message:
      'Thank you for welcoming students warmly at every counter, answering countless everyday questions, and helping resolve requests promptly.',
  },
  {
    id: 'group-technical',
    index: '05',
    title: 'Technical Support Staff',
    roleFocus: 'IT Laboratories, Hardware, Networks & Software Readiness',
    message:
      'Every coding lab, networking practical, and project demonstration succeeded thanks to your dedicated maintenance of ATI computers and technical infrastructure.',
  },
  {
    id: 'group-library',
    index: '06',
    title: 'Library Staff',
    roleFocus: 'Study Resources, Reference Support & Quiet Scholarship',
    message:
      'Thank you for maintaining a calm space for research, helping students locate textbooks and past references, and supporting focused academic study.',
  },
  {
    id: 'group-all-other',
    index: '07',
    title: 'All Other Dedicated ATI Staff Members',
    roleFocus: 'Campus Operations, Security, Maintenance & Support',
    message:
      'To every individual across ATI whose daily care, vigilance, and hard work keep the campus safe, clean, and welcoming—your contribution is deeply noticed and appreciated.',
    fullSpan: true,
  },
];

export const CARD_DESIGNS = {
  'royal-filigree': {
    id: 'royal-filigree',
    label: 'Royal Navy Filigree',
    imageSrc: null,
    bgStart: '#0B1B35',
    bgEnd: '#050505',
  },
  'botanical-linen': {
    id: 'botanical-linen',
    label: 'Gold Botanical Foil',
    imageSrc: './src/assets/images/card_botanical_gold_1796313974481.jpg',
    bgStart: '#061225',
    bgEnd: '#050505',
  },
  'celestial-crest': {
    id: 'celestial-crest',
    label: 'Academic Crest Seal',
    imageSrc: './src/assets/images/card_celestial_crest_1796313975778.jpg',
    bgStart: '#061225',
    bgEnd: '#050505',
  },
  'obsidian-minimal': {
    id: 'obsidian-minimal',
    label: 'Obsidian Gold Frame',
    imageSrc: null,
    bgStart: '#050505',
    bgEnd: '#0B1B35',
  },
};
