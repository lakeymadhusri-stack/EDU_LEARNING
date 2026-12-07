
const officialResources = [
  // SCHOOL
  {
    category: "School",
    level: "Class 1–5",
    title: "AP Government School Textbooks",
    description: "Official Andhra Pradesh textbooks and workbooks.",
    url: "https://cse.ap.gov.in/textBooksDownloadingPageTEBilingual"
  },
  {
    category: "School",
    level: "Class 6–10",
    title: "AP Government Textbooks",
    description: "Class-wise and subject-wise AP textbooks.",
    url: "https://cse.ap.gov.in/textBooksDownloadingPageTEBilingual"
  },
  {
    category: "School",
    level: "Class 1–10",
    title: "AP Textbooks – Title-wise Downloads",
    description: "Find textbooks by class and book title.",
    url: "https://cse.ap.gov.in/textBooksDownloadingPagetitleWise"
  },
  {
    category: "School",
    level: "Class 1–12",
    title: "NCERT Textbooks",
    description: "Official NCERT textbook downloads.",
    url: "https://ncert.nic.in/textbook.php"
  },
  {
    category: "School",
    level: "CBSE Class 9–12",
    title: "CBSE Curriculum",
    description: "Official CBSE subject curriculum and syllabus.",
    url: "https://cbseacademic.nic.in/curriculum_2027.html"
  },

  // INTERMEDIATE
  {
    category: "Intermediate",
    level: "MPC / BiPC / MEC / CEC / HEC",
    title: "AP Board of Intermediate Education",
    description: "Official AP Intermediate board information and updates.",
    url: "https://bie.ap.gov.in/"
  },
  {
    category: "Intermediate",
    level: "MPC / BiPC / MEC / CEC / HEC",
    title: "NCERT Class 11 and 12 Textbooks",
    description: "Subject-wise senior secondary textbooks.",
    url: "https://ncert.nic.in/textbook.php"
  },
  {
    category: "Intermediate",
    level: "CBSE Class 11–12",
    title: "CBSE Senior Secondary Curriculum",
    description: "Class 11 and 12 subject syllabus.",
    url: "https://cbseacademic.nic.in/curriculum_2027.html"
  },

  // DEGREE
  {
    category: "Degree",
    level: "Undergraduate",
    title: "UGC Undergraduate Curriculum",
    description: "Undergraduate curriculum framework and guidelines.",
    url: "https://www.ugc.gov.in/"
  },
  {
    category: "Degree",
    level: "UG Courses",
    title: "SWAYAM Online Courses",
    description: "Free online courses from recognised institutions.",
    url: "https://swayam.gov.in/"
  },
  {
    category: "Degree",
    level: "UG Courses",
    title: "NPTEL Courses",
    description: "Engineering, science, humanities and other courses.",
    url: "https://nptel.ac.in/courses"
  },

  // PG AND RESEARCH
  {
    category: "PG and Research",
    level: "Postgraduate",
    title: "UGC Official Resources",
    description: "Higher education frameworks and guidelines.",
    url: "https://www.ugc.gov.in/"
  },
  {
    category: "PG and Research",
    level: "PG / Research",
    title: "NPTEL Advanced Courses",
    description: "Advanced subject learning and technical courses.",
    url: "https://nptel.ac.in/courses"
  },
  {
    category: "PG and Research",
    level: "Research / PhD",
    title: "CSIR NET Official Portal",
    description: "Research eligibility exam information and notices.",
    url: "https://csirnet.nta.ac.in/"
  },

  // APPSC
  {
    category: "APPSC",
    level: "Group 1",
    title: "APPSC Group 1 Syllabus",
    description: "Official Group 1 syllabus and examination information.",
    url: "https://portal-psc.ap.gov.in/HomePages/GroupISyllubus"
  },
  {
    category: "APPSC",
    level: "Group 2",
    title: "APPSC Group 2 Syllabus",
    description: "Official APPSC groups syllabus information.",
    url: "https://portal-psc.ap.gov.in/HomePages/GroupsSyllabus"
  },
  {
    category: "APPSC",
    level: "All APPSC Exams",
    title: "APPSC Official Website",
    description: "Notifications, syllabus and recruitment updates.",
    url: "https://portal-psc.ap.gov.in/"
  },

  // POLICE AND EXCISE
  {
    category: "Police and Excise",
    level: "Police SI",
    title: "AP Police SI Recruitment",
    description: "Official recruitment notifications and exam details.",
    url: "https://slprb.ap.gov.in/"
  },
  {
    category: "Police and Excise",
    level: "Police Constable",
    title: "AP Police Constable Recruitment",
    description: "Official recruitment and examination updates.",
    url: "https://slprb.ap.gov.in/"
  },
  {
    category: "Police and Excise",
    level: "Excise SI",
    title: "AP SLPRB Recruitment Portal",
    description: "Check the relevant Excise recruitment notification.",
    url: "https://slprb.ap.gov.in/"
  },

  // NATIONAL COMPETITIVE EXAMS
  {
    category: "National Exams",
    level: "UPSC",
    title: "UPSC Civil Services",
    description: "Official examination notifications and syllabus.",
    url: "https://upsc.gov.in/"
  },
  {
    category: "National Exams",
    level: "SSC",
    title: "SSC Official Website",
    description: "CGL, CHSL, MTS and other examination notices.",
    url: "https://ssc.gov.in/"
  },
  {
    category: "National Exams",
    level: "Banking",
    title: "IBPS Official Website",
    description: "PO, Clerk and other banking recruitment information.",
    url: "https://www.ibps.in/"
  },
  {
    category: "National Exams",
    level: "Railways",
    title: "Railway Recruitment Board",
    description: "Official railway recruitment information.",
    url: "https://www.rrbcdg.gov.in/"
  },

  // PROGRAMMING
  {
    category: "Programming",
    level: "HTML",
    title: "Learn HTML – MDN",
    description: "Learn web page structure and HTML fundamentals.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content"
  },
  {
    category: "Programming",
    level: "CSS",
    title: "Learn CSS – MDN",
    description: "Learn website styling and CSS fundamentals.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics"
  },
  {
    category: "Programming",
    level: "JavaScript",
    title: "Learn JavaScript – MDN",
    description: "Learn JavaScript programming and scripting.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting"
  },
  {
    category: "Programming",
    level: "Web Development",
    title: "MDN Web Development",
    description: "Complete web development learning pathway.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development"
  },
  {
    category: "Programming",
    level: "Python",
    title: "Python Official Tutorial",
    description: "Learn Python programming from official documentation.",
    url: "https://docs.python.org/3/tutorial/"
  },

  // AI AND TECHNOLOGY
  {
    category: "AI and Technology",
    level: "Artificial Intelligence",
    title: "Microsoft Learn – AI",
    description: "Beginner-friendly AI concepts and learning modules.",
    url: "https://learn.microsoft.com/en-us/training/paths/ai-concepts/"
  },
  {
    category: "AI and Technology",
    level: "Machine Learning",
    title: "Google Machine Learning",
    description: "Machine learning concepts and learning resources.",
    url: "https://developers.google.com/machine-learning"
  },
  {
    category: "AI and Technology",
    level: "Machine Learning",
    title: "Google ML Crash Course",
    description: "Interactive machine learning lessons and exercises.",
    url: "https://developers.google.com/machine-learning/crash-course"
  },

  // ENGLISH AND COMMUNICATION
  {
    category: "English and Communication",
    level: "Speaking",
    title: "British Council – Speaking",
    description: "English speaking practice and activities.",
    url: "https://learnenglish.britishcouncil.org/free-resources/speaking"
  },
  {
    category: "English and Communication",
    level: "Listening",
    title: "British Council – Listening",
    description: "English listening practice by learning level.",
    url: "https://learnenglish.britishcouncil.org/free-resources/listening"
  },
  {
    category: "English and Communication",
    level: "Grammar",
    title: "British Council – Grammar",
    description: "English grammar lessons and practice.",
    url: "https://learnenglish.britishcouncil.org/grammar"
  },
  {
    category: "English and Communication",
    level: "Vocabulary",
    title: "British Council – Vocabulary",
    description: "Build English vocabulary with exercises.",
    url: "https://learnenglish.britishcouncil.org/vocabulary"
  }
];

export default officialResources;
