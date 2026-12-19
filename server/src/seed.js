// Creates a demo account with sample applications: demo@jobtrail.dev / demo12345
const connectDB = require('./config/db');
const User = require('./models/User');
const Application = require('./models/Application');

const day = (n) => new Date(Date.now() - n * 86400000);

const samples = [
  { company: 'Siemens', role: 'AI/ML Engineer Intern', status: 'interview', priority: 'high', location: 'Bengaluru', appliedDate: day(9),
    jobDescription: 'We are looking for an AI/ML intern to build and evaluate NLP models, work with Python, PyTorch and REST APIs, and collaborate with an agile team on production-ready chatbot features.' },
  { company: 'Razorpay', role: 'Software Engineer, Backend', status: 'applied', priority: 'medium', location: 'Bengaluru', appliedDate: day(4) },
  { company: 'Zoho', role: 'Member Technical Staff', status: 'wishlist', priority: 'medium', location: 'Chennai' },
  { company: 'Swiggy', role: 'Data Science Intern', status: 'offer', priority: 'high', location: 'Remote', appliedDate: day(21), salary: 'Rs 60,000 / month' },
  { company: 'Freshworks', role: 'Full Stack Developer', status: 'rejected', priority: 'low', location: 'Chennai', appliedDate: day(30) },
];

(async () => {
  await connectDB();
  await User.deleteOne({ email: 'demo@jobtrail.dev' });
  const user = await User.create({ name: 'Demo User', email: 'demo@jobtrail.dev', password: 'demo12345' });
  await Application.insertMany(samples.map((s) => ({ ...s, user: user.id })));
  console.log('Seeded demo user demo@jobtrail.dev / demo12345');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
