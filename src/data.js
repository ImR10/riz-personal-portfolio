export const profile = {
  name: 'Syed Rizwan Hoque',
  school: 'University of Georgia',
  studies: 'Computer Science and Applied Mathematics',
  bio: `I’m a third-year Computer Science and Applied Mathematics student at the University of Georgia, planning to graduate in Spring 2028. I have two years of professional experience building software, with interests in backend development, full-stack development, and system design. After graduation, I hope to pursue a career in software engineering.

Over the past few years, I’ve had the opportunity to build software that addresses real problems in my community. At the UGA Small Satellite Research Lab, I helped develop a centralized ground station platform for coordinating and monitoring satellite systems. I also co-founded Rivet, a paratransit startup focused on helping universities manage transportation for students and staff with disabilities or injuries.

These experiences have shown me how meaningful software can improve people’s daily lives. I’m excited to keep building with that same purpose and make an impact at a larger scale. I’m open to new opportunities and would love to hear from you. Use any of the links below, or type ‘contact’ at the prompt and press Enter to send me a message.`,
}

// Empty values display as placeholders. Use full URLs or ./filename for public files.
export const links = {
  Email: 'imrizwanhoque@gmail.com',
  GitHub: 'https://github.com/ImR10',
  LinkedIn: 'https://www.linkedin.com/in/syed--hoque/',
  TikTok: 'https://www.tiktok.com/@rizzy_codes_stuff',
  Resume: './syed_hoque_CS_resume.pdf',
}
export const resumes = {
  main: { title: 'Main', url: links.Resume },
}
export const skills = [
  { category: 'Languages', items: ['Java', 'Python', 'JavaScript', 'C'] },
  { category: 'Web & APIs', items: ['React.js', 'FastAPI', 'Flask', 'REST APIs', 'WebSockets', 'JWT'] },
  { category: 'Data & machine learning', items: ['TensorFlow', 'NumPy', 'pandas', 'Matplotlib', 'Jupyter Notebook', 'Data preprocessing', 'Data visualization'] },
  { category: 'Databases & deployment', items: ['PostgreSQL', 'PostGIS', 'SQLAlchemy', 'Redis', 'RocksDB', 'AWS ECS', 'GitHub Actions'] },
  { category: 'Embedded & ground systems', items: ['ESP32', 'Yamcs', 'GNU Radio', 'XTCE', 'CCSDS', 'TCP/UDP'] },
]
export const experience = [
  {
    id: 'rivet.txt',
    aliases: ['rivet'],
    organization: 'Rivet Labs LLC',
    role: 'Co-Founder & Lead Software Developer',
    theme: 'rivet',
    logo: { file: 'rivet-labs-logo.png', alt: 'Rivet Labs logo' },
    description: `I co-founded Rivet Labs to build software for university paratransit services. We’re developing a platform designed to connect riders, drivers, and dispatchers and make transportation operations easier to manage.

On the technical side, I’ve worked on the platform’s backend and system design, including a FastAPI/Python REST API and PostgreSQL with PostGIS for geospatial data. The platform also uses the Mapbox API for location services, WebSockets for live driver tracking, and Redis for asynchronous job queuing.

I’ve also worked with containerized deployment on AWS ECS. Building Rivet has given me experience thinking through the needs of multiple users while turning a problem in my community into a software product.`,
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'PostGIS', 'Mapbox API', 'WebSockets', 'Redis', 'AWS ECS'],
    links: [
      { label: 'Rivet Labs website', url: 'https://www.rivetlabsllc.com/', icon: 'website' },
      { label: 'Rivet Labs LinkedIn', url: 'https://www.linkedin.com/company/rivet-labs-llc/', icon: 'LinkedIn' },
    ],
  },
  {
    id: 'ssrl.txt',
    organization: 'NASA / UGA Small Satellite Research Lab',
    role: 'Software Engineer Intern',
    dates: 'February 2026 – Present',
    theme: 'ssrl',
    logo: { file: 'cosmo-patch.png', alt: 'SSRL wordmark' },
    description: `At the UGA Small Satellite Research Lab, I work on software for COSMO, the team responsible for ground station operations. I’ve helped develop ORBIT, a centralized ground-control platform built around Yamcs that supports integrating and monitoring multiple satellite missions.

My work includes designing Java interfaces between Yamcs, GNU Radio, and mission-specific software, as well as working with mission databases, packet preprocessing, data links, and telemetry storage. I also help coordinate technical requirements and integration plans across satellite teams. For my first project, I built a mock CCSDS depacketizer to understand how packets are separated after downlink and how that fits into the ground station’s demodulation workflow.`,
    technologies: ['Java', 'Yamcs', 'GNU Radio', 'XTCE', 'TCP/UDP', 'RocksDB', 'GitHub Actions'],
    relatedProjects: ['orbit', 'mock_depacketizer'],
  },
  {
    id: 'climate_ai_research.txt',
    organization: 'University of Georgia',
    role: 'Machine Learning / AI Undergraduate Researcher',
    dates: 'August 2025 – January 2026',
    theme: 'climate',
    description: `As an undergraduate researcher at UGA, I explored how machine learning could be used to model environmental processes. My work involved training an AI emulator with TensorFlow to help predict forest carbon sequestration and working on forecasts related to photosynthesis.

This experience introduced me to applying machine learning to climate-related research and working with scientific data.`,
    technologies: ['TensorFlow', 'NumPy', 'pandas', 'Jupyter Notebook', 'Matplotlib'],
    skills: ['Data preprocessing', 'Data visualization', 'Machine learning'],
  },
  {
    id: 'kpmg.txt',
    organization: 'KPMG',
    role: 'Incoming Software Engineer Intern',
    dates: 'May 2027 – August 2027',
    location: 'McLean, VA',
    theme: 'kpmg',
    logo: { file: 'kpmg-logo.svg', alt: 'KPMG logo' },
    description: 'I’ll be joining KPMG as a Software Engineer Intern in the Federal Advisory practice. I’m looking forward to working on software solutions for federal clients and gaining experience with the technologies and processes used to modernize large-scale systems.',
    status: 'Incoming',
  },
]

export const projects = {
  orbit: {
    filename: 'orbit.txt',
    title: 'ORBIT',
    aliases: ['ssrl'],
    subtitle: 'Satellite Ground Station Software',
    theme: 'orbit',
    logo: { file: 'cosmo-patch.png', alt: 'COSMO mission patch' },
    details: `ORBIT is the COSMO team’s centralized ground-control platform for integrating and monitoring multiple satellite missions. Built around the open-source Yamcs mission control system, it gives mission teams a shared way to bring telemetry and command data into the ground station workflow.

I designed modular Java interfaces between Yamcs, GNU Radio, and mission-specific software so teams could deliver telemetry and command data through a consistent interface. I also built and debugged parts of the telemetry pipeline, including TCP/UDP data links, packet preprocessing, XTCE mission databases, and RocksDB storage.

I’m developing GitHub Actions workflows for unit, integration, and regression tests to support changes across mission integrations.`,
    role: 'Software Engineer Intern, COSMO Team',
    technologies: ['Java', 'Yamcs', 'GNU Radio', 'XTCE', 'TCP/UDP', 'RocksDB', 'GitHub Actions'],
  },
  mock_depacketizer: {
    filename: 'mock_depacketizer.txt',
    title: 'Mock Depacketizer',
    subtitle: 'CCSDS Packet Handling',
    details: `I built a mock depacketizer using the CCSDS standard to support packet handling for uplink and downlink.

More project details coming soon.`,
    url: 'https://github.com/ImR10/SSRL_COSMO_mock_depacketizer',
    linkLabel: 'GitHub',
  },
  nutrislice_meal_prepper: {
    filename: 'nutrislice_meal_prepper.txt',
    title: 'Nutrislice Meal Prepper',
    aliases: ['nutrislice'],
    subtitle: 'Dining Hall Nutrition Planner',
    theme: 'nutrislice',
    details: `I deployed a full-stack app with 20+ users that fetches and caches daily dining hall menus from the NutriSlice API. It uses a greedy algorithm to optimize meal selections.

I built a RESTful Flask backend that uses JWT authentication and bcrypt password hashing, with SQLAlchemy to manage user accounts.`,
    technologies: ['Python', 'Flask', 'SQLAlchemy', 'React.js', 'JWT', 'bcrypt', 'REST API'],
    url: 'https://github.com/ImR10/nutrislice-meal-prepper',
    linkLabel: 'GitHub',
  },
  dormOS: {
    filename: 'dormOS.txt',
    title: 'dormOS',
    subtitle: 'Smart Dorm Automation',
    theme: 'dormos',
    details: `dormOS is a smart dorm automation project that brings custom hardware devices together in one app. Built around ESP32 microcontrollers, it aims to monitor room conditions and control features like lighting, blinds, and an AC unit.

A planned dashboard will display device status, weather, and upcoming events. The project combines embedded programming, electronics, and full-stack development.`,
    technologies: ['ESP32', 'C', 'React.js'],
    linkNote: 'GitHub link coming soon.',
  },
}
