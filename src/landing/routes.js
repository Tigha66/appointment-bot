const express = require('express');
const router = express.Router();

// Landing page routes
router.get('/', (req, res) => {
  res.render('index', {
    title: 'Appointment Bot - Automated Booking for Local Businesses',
    businessName: process.env.BUSINESS_NAME || 'Appointment Bot'
  });
});

router.get('/pricing', (req, res) => {
  const tiers = [
    {
      name: 'Basic',
      price: 29,
      leads: 50,
      features: [
        'Up to 50 leads/month',
        'WhatsApp Bot',
        'Basic Scheduling',
        'Email Support'
      ]
    },
    {
      name: 'Pro',
      price: 79,
      leads: 200,
      popular: true,
      features: [
        'Up to 200 leads/month',
        'Multi-channel (WhatsApp, Telegram, SMS)',
        'Calendar Integration',
        'Automated Reminders',
        'Analytics Dashboard',
        'Priority Support'
      ]
    },
    {
      name: 'Enterprise',
      price: 199,
      leads: 'Unlimited',
      features: [
        'Unlimited leads',
        'All channels',
        'Custom integrations',
        'CRM Integration',
        'Advanced Analytics',
        'Dedicated Support',
        'White-label option'
      ]
    }
  ];
  
  res.render('pricing', { title: 'Pricing - Appointment Bot', tiers });
});

router.get('/features', (req, res) => {
  res.render('features', { title: 'Features - Appointment Bot' });
});

router.get('/demo', (req, res) => {
  res.render('demo', { title: 'Book a Demo - Appointment Bot' });
});

router.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us - Appointment Bot' });
});

router.post('/contact', (req, res) => {
  // Handle contact form submission
  const { name, email, message } = req.body;
  // TODO: Save to database and send notification
  res.render('contact-success', { title: 'Thank You!', name });
});

router.post('/signup', (req, res) => {
  // Handle signup form
  const { email, businessName, phone } = req.body;
  // TODO: Create business account
  res.redirect('/dashboard');
});

module.exports = router;
