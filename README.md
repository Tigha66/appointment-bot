# Appointment Bot

Automated Appointment & Lead Nurturing Bot for service professionals and local businesses.

## Features

- 🤖 **Lead Qualification** - Automated qualification questions to gauge lead readiness
- 📅 **Appointment Booking** - Schedule appointments based on business availability
- 📱 **Multi-channel** - SMS, WhatsApp, Telegram support
- ⏰ **Reminders** - Automated appointment reminders
- 📊 **Analytics Dashboard** - Track bookings and lead performance
- 💳 **Payment Integration** - Stripe/PayPal for subscriptions
- 📆 **Calendar Sync** - Google Calendar, Outlook integration
- 🔄 **Reschedule/Cancel** - Easy appointment management

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Bot:** WhatsApp (Baileys), Telegram Bot API
- **Database:** PostgreSQL (or SQLite for dev)
- **Auth:** JWT
- **Payments:** Stripe

## Getting Started

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Run development
npm run dev

# Build for production
npm run build
```

## Project Structure

```
appointment-bot/
├── bot/                 # Bot implementation
│   ├── handlers/       # Message handlers
│   ├── flows/          # Conversation flows
│   └── services/      # Business logic
├── api/                # REST API
│   ├── routes/        # API routes
│   └── controllers/   # Route controllers
├── landing/            # Landing page
│   ├── public/        # Static assets
│   └── views/         # EJS templates
├── services/          # Shared services
│   ├── calendar/      # Calendar integration
│   ├── payments/      # Payment processing
│   └── notifications/ # SMS/WhatsApp notifications
├── db/                # Database models
└── config/            # Configuration
```

## Monetization

- **Subscription:** Monthly fees for businesses
- **Per-lead Fees:** Based on leads processed

## License

MIT
