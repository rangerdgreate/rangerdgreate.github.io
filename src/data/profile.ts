// Text in [square brackets] is a placeholder the owner fills in later (rendered visibly).

export const profile = {
  name: 'Ranger Aganon F. Wagayen',
  shortName: 'Ranger Wagayen',
  handle: 'rangerdgreate',
  tagline: 'Computer Security student · I build web systems, then attack them before anyone else can.',
  email: 'wagayenranger@gmail.com',
  github: 'https://github.com/rangerdgreate',
  linkedin: 'https://www.linkedin.com/in/ranger-aganon-wagayen-a62798430/',
  university: 'PHINMA Araullo University',
  degree: 'Bachelor of Science in Information Technology',
  major: 'Computer Security',
  year: 'Fourth Year',
  classOf: '2027',
  location: 'Rizal, Nueva Ecija',
  introduction:
    "I'm an Information Technology student passionate about cybersecurity, software development, and building practical digital solutions. I develop web applications, explore security technologies, and continuously strengthen my technical skills through hands-on projects.",
  objective:
    "Motivated fourth-year Bachelor of Science in Information Technology student majoring in Computer Security at PHINMA Araullo University, seeking an On-the-Job Training (OJT) opportunity to apply my technical knowledge in cybersecurity, networking, and software development. Eager to gain practical industry experience, strengthen my professional skills, and contribute to an organization's IT operations.",
  resumeUrl: '/resume/Ranger_Aganon_F_Wagayen_Resume.pdf',
}

export type NavId = 'about' | 'work' | 'experience' | 'proof' | 'contact'

export const nav: readonly { id: NavId; roman: string; label: string }[] = [
  { id: 'about', roman: 'I', label: 'about' },
  { id: 'work', roman: 'II', label: 'work' },
  { id: 'experience', roman: 'III', label: 'experience' },
  { id: 'proof', roman: 'IV', label: 'proof' },
  { id: 'contact', roman: 'V', label: 'contact' },
]

export const aboutFacts: readonly { label: 'Studying' | 'Based in' | 'Right now' | 'Focus'; value: string }[] = [
  {
    label: 'Studying',
    value: '4th-year BS Information Technology, major in Computer Security, PHINMA Araullo University. Class of 2027.',
  },
  { label: 'Based in', value: 'Rizal, Nueva Ecija' },
  {
    label: 'Right now',
    value: 'OJT as QA for admin accounts, and full-stack developer on a Google Apps Script + Google Sheets system.',
  },
  { label: 'Focus', value: 'Web security: building web systems, then attacking them before anyone else can.' },
]

export const timeline: readonly { when: string; title: string; detail: string }[] = [
  {
    when: '2026 – now',
    title: 'On-the-job training',
    detail: 'QA for admin accounts, and full-stack developer on a Google Apps Script + Google Sheets system.',
  },
  {
    when: '[YEAR]',
    title: 'WebGuard · Project Manager',
    detail: 'Led the group capstone built around an OpenCanary honeypot.',
  },
  {
    when: '[YEAR]',
    title: 'CyberScan · solo build',
    detail: 'Built a Python / Flask web vulnerability scanner for authorized assessments.',
  },
]

export const ojtDay: readonly { time: 'Morning' | 'Afternoon' | 'Night'; task: string }[] = [
  { time: 'Morning', task: 'QA test cases for admin accounts' },
  { time: 'Afternoon', task: 'Apps Script tasks on the Sheets system' },
  { time: 'Night', task: 'My own projects' },
]

export const currentlyLearning = '[next learning topic]'

export type ToolIconId = 'python' | 'flask' | 'react' | 'node' | 'mongodb' | 'appsscript' | 'kali' | 'burp'

export const tools: readonly { name: string; icon: ToolIconId }[] = [
  { name: 'Python', icon: 'python' },
  { name: 'Flask', icon: 'flask' },
  { name: 'React', icon: 'react' },
  { name: 'Node.js', icon: 'node' },
  { name: 'MongoDB', icon: 'mongodb' },
  { name: 'Apps Script', icon: 'appsscript' },
  { name: 'Kali Linux', icon: 'kali' },
  { name: 'Burp Suite', icon: 'burp' },
]

export const skillGroups = [
  {
    id: 'code',
    title: 'Programming & web',
    skills: ['Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'React', 'Node.js', 'Google Apps Script'],
  },
  {
    id: 'security',
    title: 'Security & networking',
    skills: ['Kali Linux', 'Linux / Ubuntu', 'Burp Suite', 'Cisco Packet Tracer'],
  },
  {
    id: 'data',
    title: 'Data',
    skills: ['MongoDB', 'Google Sheets'],
  },
  {
    id: 'virtualization',
    title: 'Virtualization',
    skills: ['VirtualBox', 'VMware'],
  },
] as const
