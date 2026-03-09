const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Lead = sequelize.define('Lead', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    validate: { isEmail: true }
  },
  source: {
    type: DataTypes.ENUM('whatsapp', 'telegram', 'sms', 'web'),
    defaultValue: 'web'
  },
  status: {
    type: DataTypes.ENUM('new', 'qualifying', 'qualified', 'booked', 'converted', 'lost'),
    defaultValue: 'new'
  },
  qualificationAnswers: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  notes: {
    type: DataTypes.TEXT
  },
  assignedTo: {
    type: DataTypes.STRING
  }
});

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  leadId: {
    type: DataTypes.UUID,
    references: { model: 'Leads', key: 'id' }
  },
  businessId: {
    type: DataTypes.UUID,
    references: { model: 'Businesses', key: 'id' }
  },
  serviceType: {
    type: DataTypes.STRING,
    allowNull: false
  },
  scheduledAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER, // minutes
    defaultValue: 30
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'),
    defaultValue: 'scheduled'
  },
  reminderSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  confirmationSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  notes: {
    type: DataTypes.TEXT
  },
  calendarEventId: {
    type: DataTypes.STRING
  }
});

const Business = sequelize.define('Business', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isEmail: true }
  },
  phone: {
    type: DataTypes.STRING
  },
  timezone: {
    type: DataTypes.STRING,
    defaultValue: 'Europe/London'
  },
  workingHours: {
    type: DataTypes.JSONB,
    defaultValue: {
      start: '09:00',
      end: '18:00',
      days: [1, 2, 3, 4, 5] // Monday-Friday
    }
  },
  subscription: {
    type: DataTypes.ENUM('free', 'basic', 'pro', 'enterprise'),
    defaultValue: 'free'
  },
  subscriptionExpiry: {
    type: DataTypes.DATE
  },
  leadsThisMonth: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  leadsLimit: {
    type: DataTypes.INTEGER,
    defaultValue: 10 // Free tier limit
  },
  stripeCustomerId: {
    type: DataTypes.STRING
  },
  whatsappNumber: {
    type: DataTypes.STRING
  },
  telegramBotToken: {
    type: DataTypes.STRING
  }
});

const Service = sequelize.define('Service', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  businessId: {
    type: DataTypes.UUID,
    references: { model: 'Businesses', key: 'id' }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  duration: {
    type: DataTypes.INTEGER, // minutes
    defaultValue: 30
  },
  price: {
    type: DataTypes.DECIMAL(10, 2)
  },
  availableSlots: {
    type: DataTypes.JSONB,
    defaultValue: []
  }
});

// Associations
Lead.hasMany(Appointment, { foreignKey: 'leadId' });
Appointment.belongsTo(Lead, { foreignKey: 'leadId' });

Business.hasMany(Appointment, { foreignKey: 'businessId' });
Appointment.belongsTo(Business, { foreignKey: 'businessId' });

Business.hasMany(Service, { foreignKey: 'businessId' });
Service.belongsTo(Business, { foreignKey: 'businessId' });

module.exports = {
  sequelize,
  Lead,
  Appointment,
  Business,
  Service
};
