export const profile = {
  name: 'Syed Rizwan Hoque',
  school: 'University of Georgia',
  studies: 'Computer Science and Applied Mathematics',
  bio: `I’m a third-year Computer Science and Applied Mathematics student at the University of Georgia, planning to graduate in Spring 2028. I have two years of professional experience building software, with interests in backend development, full-stack development, and system design. After graduation, I hope to pursue a career in software engineering.

Over the past few years, I’ve had the opportunity to build software that addresses real problems in my community. At the UGA Small Satellite Research Lab, I helped develop a centralized ground station platform for coordinating and monitoring satellite systems. I also co-founded Rivet, a paratransit startup focused on helping universities manage transportation for students and staff with disabilities or injuries.

These experiences have shown me how meaningful software can improve people’s daily lives. I’m excited to keep building with that same purpose and make an impact at a larger scale. I’m open to new opportunities, so feel free to reach out through any of the links below!`,
}

// Empty values display as placeholders. Use full URLs or ./filename for public files.
export const links = {
  Email: '',
  GitHub: 'https://github.com/ImR10',
  LinkedIn: 'https://www.linkedin.com/in/syed--hoque/',
  X: '',
  TikTok: 'https://www.tiktok.com/@rizzy_codes_stuff',
  Resume: './syed_hoque_CS_resume.pdf',
}
export const linkPlaceholders = { X: 'Coming soon' }
export const resumes = {
  main: { title: 'Main', url: links.Resume },
}
export const skills = []
export const experience = [] // Each entry has role, organization, dates, description and an optional id.

export const projects = {
  rivet: {
    title: 'Rivet',
    summary: 'A paratransit dispatch project.',
    details: '',
    image: '',
    alt: '',
    url: '',
  },
  orbit: {
    title: 'ORBIT / SSRL',
    aliases: ['ssrl'],
    summary: 'Ground station software work.',
    details: '',
    image: '',
    alt: '',
    url: '',
  },
  nutrislice_meal_prepper: {
    title: 'Nutrislice Meal Prepper',
    aliases: ['nutrislice'],
    summary: '',
    details: '',
    image: '',
    alt: '',
    url: '',
  },
  dormOS: {
    title: 'dormOS',
    summary: '',
    details: '',
    image: '',
    alt: '',
    url: '',
  },
}
