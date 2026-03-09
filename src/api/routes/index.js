const express = require('express');
const router = express.Router();
const { Lead, Appointment, Business, Service } = require('../db/models');

// Lead routes
router.get('/leads', async (req, res) => {
  try {
    const leads = await Lead.findAll({ 
      order: [['createdAt', 'DESC']] 
    });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/leads', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json(lead);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/leads/:id', async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id, {
      include: [Appointment]
    });
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/leads/:id', async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    await lead.update(req.body);
    res.json(lead);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Appointment routes
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [Lead, Business],
      order: [['scheduledAt', 'ASC']]
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/appointments', async (req, res) => {
  try {
    const appointment = await Appointment.create(req.body);
    
    // Update lead status
    await Lead.update(
      { status: 'booked' },
      { where: { id: req.body.leadId } }
    );
    
    res.status(201).json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/appointments/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    await appointment.update(req.body);
    res.json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/appointments/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    await appointment.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Business routes
router.get('/businesses', async (req, res) => {
  try {
    const businesses = await Business.findAll({
      include: [Service]
    });
    res.json(businesses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/businesses', async (req, res) => {
  try {
    const business = await Business.create(req.body);
    res.status(201).json(business);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/businesses/:id', async (req, res) => {
  try {
    const business = await Business.findByPk(req.params.id, {
      include: [Service, { model: Appointment, include: [Lead] }]
    });
    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }
    res.json(business);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Analytics
router.get('/analytics', async (req, res) => {
  try {
    const totalLeads = await Lead.count();
    const qualifiedLeads = await Lead.count({ where: { status: 'qualified' } });
    const bookedAppointments = await Appointment.count({ where: { status: 'booked' } });
    const completedAppointments = await Appointment.count({ where: { status: 'completed' } });
    
    res.json({
      totalLeads,
      qualifiedLeads,
      bookedAppointments,
      completedAppointments,
      conversionRate: totalLeads > 0 
        ? ((completedAppointments / totalLeads) * 100).toFixed(2) 
        : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
