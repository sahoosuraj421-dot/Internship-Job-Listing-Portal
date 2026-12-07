require('dotenv').config();
const mongoose = require('mongoose');
const Opportunity = require('./src/models/Opportunity');
const Application = require('./src/models/Application');

const mk = (title, companyName, domain, location, experience, description, status = 'ACTIVE') =>
  ({ title, companyName, domain, location, experience, description, status,
     applicationLink: 'https://careers.example.com/apply', metrics: { viewsCount: Math.floor(Math.random() * 300), applicationsCount: 0 } });

const data = [
  mk('Frontend Developer Intern', 'PixelForge', 'Web Development', 'Remote', 'Fresher', 'Build responsive React interfaces with a design-system team. Stack: React, Tailwind, Vite. Stipend included; mentorship from senior engineers.'),
  mk('Full-Stack MERN Developer', 'Cartwheel Labs', 'Web Development', 'Hybrid', '0-1 Years', 'Own features end-to-end across Node, Express, MongoDB and React. You will ship weekly and review PRs.'),
  mk('Machine Learning Intern', 'Neuronest AI', 'AI/ML', 'Remote', 'Fresher', 'Train and evaluate NLP models for document classification. Python, PyTorch and a strong grasp of statistics required.'),
  mk('Computer Vision Engineer', 'VisionGrid', 'AI/ML', 'On-site', '2+ Years', 'Deploy real-time detection models on edge devices. Experience with OpenCV, ONNX and model optimisation is a plus.'),
  mk('SOC Analyst Trainee', 'ShieldOps', 'Cybersecurity', 'On-site', 'Fresher', 'Monitor alerts, triage incidents and write playbooks in a 24x7 security operations centre. Training provided.'),
  mk('Penetration Tester', 'RedLatch', 'Cybersecurity', 'Hybrid', '2+ Years', 'Run web and cloud penetration tests, write clear reports, and help clients remediate findings. OSCP preferred.'),
  mk('DevOps Intern', 'CloudCrest', 'Cloud/DevOps', 'Remote', 'Fresher', 'Automate CI/CD pipelines with GitHub Actions, containerise services with Docker and learn Kubernetes basics.'),
  mk('Cloud Engineer (AWS)', 'Stratus Systems', 'Cloud/DevOps', 'Hybrid', '0-1 Years', 'Design and maintain AWS infrastructure as code using Terraform. Cost optimisation and monitoring included.'),
  mk('Data Analyst Intern', 'Insightly', 'Data Science', 'Remote', 'Fresher', 'Clean data, build dashboards and present insights to product teams using SQL, Python and Power BI.'),
  mk('Mobile App Developer', 'Tapstream', 'Mobile Development', 'On-site', '0-1 Years', 'Build cross-platform apps with React Native, integrate REST APIs and publish to both app stores.', 'DRAFT'),
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Opportunity.deleteMany({}), Application.deleteMany({})]);
  await Opportunity.syncIndexes(); await Application.syncIndexes();
  await Opportunity.insertMany(data);
  console.log(`Seeded ${data.length} opportunities`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
