const { Lead, Appointment, Business } = require('../../db/models');

class LeadQualificationFlow {
  constructor(businessId) {
    this.businessId = businessId;
    this.questions = [
      { key: 'name', question: "Hi! What's your name?", validate: (a) => a.length > 1 },
      { key: 'service', question: "What service are you interested in?", validate: (a) => a.length > 1 },
      { key: 'preferredTime', question: "What time works best for you?", validate: (a) => a.length > 1 },
      { key: 'notes', question: "Any additional notes or questions?", validate: () => true }
    ];
  }

  async start(phone, bot) {
    // Create new lead
    const lead = await Lead.create({
      phone,
      source: 'whatsapp',
      status: 'qualifying',
      businessId: this.businessId,
      qualificationAnswers: { step: 0 }
    });
    
    // Send first question
    await bot.sendMessage(phone, this.questions[0].question);
    
    return lead;
  }

  async processResponse(lead, response, bot) {
    const answers = lead.qualificationAnswers;
    const step = answers.step || 0;
    
    if (step < this.questions.length) {
      // Save answer
      answers[this.questions[step].key] = response;
      answers.step = step + 1;
      
      await lead.update({ qualificationAnswers: answers });
      
      // Ask next question or finish
      if (step + 1 < this.questions.length) {
        await bot.sendMessage(lead.phone, this.questions[step + 1].question);
      } else {
        // Qualification complete
        await lead.update({ 
          status: 'qualified',
          name: answers.name
        });
        
        await bot.sendMessage(lead.phone, 
          `Thanks ${answers.name}! I've noted you're interested in ${answers.service}. ` +
          `We'll contact you shortly to confirm your appointment.`
        );
        
        // Notify business owner
        const business = await Business.findByPk(this.businessId);
        if (business && business.phone) {
          await bot.sendMessage(business.phone,
            `🔔 New qualified lead!\n\n` +
            `Name: ${answers.name}\n` +
            `Service: ${answers.service}\n` +
            `Preferred Time: ${answers.preferredTime}\n` +
            `Notes: ${answers.notes || 'None'}`
          );
        }
      }
    }
    
    return lead;
  }
}

class BookingFlow {
  constructor(businessId) {
    this.businessId = businessId;
  }

  async start(leadId, bot) {
    const lead = await Lead.findByPk(leadId);
    if (!lead) throw new Error('Lead not found');
    
    // Get available slots (placeholder)
    const slots = this.getAvailableSlots();
    
    const slotList = slots.map((s, i) => `${i + 1}. ${s.format('ddd, MMM D [at] h:mm A')}`).join('\n');
    
    await bot.sendMessage(lead.phone, 
      `📅 Available appointment slots:\n\n${slotList}\n\n` +
      `Please reply with the number of your preferred slot (1-${slots.length}).`
    );
    
    return { slots, step: 'select_slot' };
  }

  getAvailableSlots() {
    // Generate available slots for next 7 days
    const slots = [];
    const now = new Date();
    
    for (let i = 1; i <= 7; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      // Add slots at 9am, 10am, 11am, 2pm, 3pm, 4pm
      [9, 10, 11, 14, 15, 16].forEach(hour => {
        const slot = new Date(date);
        slot.setHours(hour, 0, 0, 0);
        slots.push(slot);
      });
    }
    
    return slots;
  }

  async processResponse(leadId, response, context, bot) {
    const lead = await Lead.findByPk(leadId);
    if (!lead) throw new Error('Lead not found');
    
    const slotIndex = parseInt(response) - 1;
    const { slots } = context;
    
    if (isNaN(slotIndex) || slotIndex < 0 || slotIndex >= slots.length) {
      await bot.sendMessage(lead.phone, "Invalid selection. Please try again.");
      return null;
    }
    
    const selectedSlot = slots[slotIndex];
    
    // Create appointment
    const appointment = await Appointment.create({
      leadId: lead.id,
      businessId: this.businessId,
      serviceType: lead.qualificationAnswers?.service || 'Consultation',
      scheduledAt: selectedSlot,
      status: 'confirmed'
    });
    
    // Update lead
    await lead.update({ status: 'booked' });
    
    // Confirm to customer
    await bot.sendMessage(lead.phone,
      `✅ Your appointment is confirmed!\n\n` +
      `📅 ${selectedSlot.format('dddd, MMMM D [at] h:mm A')}\n\n` +
      `We'll send you a reminder before your appointment.`
    );
    
    // Send to business
    const business = await Business.findByPk(this.businessId);
    if (business && business.phone) {
      await bot.sendMessage(business.phone,
        `📅 New Booking\n\n` +
        `Customer: ${lead.name}\n` +
        `Phone: ${lead.phone}\n` +
        `Service: ${appointment.serviceType}\n` +
        `Time: ${selectedSlot.format('ddd, MMM D [at] h:mm A')}`
      );
    }
    
    return appointment;
  }
}

module.exports = { LeadQualificationFlow, BookingFlow };
