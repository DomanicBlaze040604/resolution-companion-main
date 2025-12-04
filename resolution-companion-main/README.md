# HealthyYear 🍃

<div align="center">
  <img src="public/logo.svg" alt="HealthyYear Logo" width="300"/>
  
  **Your Wellness Companion for a Healthier Year**
  
  Transform your health journey with personalized nutrition guidance, expert consultations, and comprehensive wellness tracking.

  [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
  [![React](https://img.shields.io/badge/React-18.3-61dafb)](https://reactjs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-Powered-3ecf8e)](https://supabase.com/)
</div>

---

## 📖 About HealthyYear

HealthyYear is a comprehensive wellness platform designed to help you achieve your health goals throughout the year. Whether you're looking to improve your nutrition, track your wellness journey, or get expert guidance, HealthyYear provides all the tools you need in one beautiful, easy-to-use application.

### Why HealthyYear?

- **Personalized Experience**: Tailored nutrition tips and wellness advice based on your goals
- **Expert Guidance**: Book consultations with wellness professionals
- **Rich Content Library**: Access hundreds of articles on nutrition, recipes, and healthy living
- **Goal Tracking**: Set and monitor your wellness goals with visual progress tracking
- **Community Driven**: Join a community committed to healthier living

---

## ✨ Key Features

### 🥗 Nutrition & Wellness Hub
- **Curated Articles**: Browse expertly written content on nutrition, recipes, and wellness
- **Smart Filtering**: Multi-tag filtering to find exactly what you need
- **Reading Progress**: Track your progress with a visual reading bar
- **Bookmarks**: Save your favorite articles for later
- **Reading Time**: Know how long each article takes before you start

### 📧 Newsletter Subscription
- Stay updated with weekly wellness tips and recipes
- Exclusive content delivered to your inbox
- Easy subscription from landing or nutrition pages

### 📅 Consultation Booking
- Schedule appointments with wellness professionals
- Choose between online or in-person consultations
- Manage your booking history
- Add notes and track consultation outcomes

### 🎯 Goal Management
- Set personalized wellness goals
- Track progress with visual charts
- Multiple goal types: nutrition, hydration, exercise, and more
- Historical progress tracking

### 👤 User Profiles
- Secure authentication with Supabase
- Personalized dashboard
- Save preferences and bookmarks
- Track your wellness journey over time

### 🔒 Security & Privacy
- Enterprise-grade security with Row Level Security (RLS)
- Protected user data and medical information
- Secure authentication and authorization
- Privacy-first design

---

## 🛠️ Technology Stack

### Frontend
- **React 18.3** - Modern UI library
- **TypeScript 5.8** - Type-safe development
- **Vite** - Lightning-fast build tool
- **React Router 6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful, accessible components

### Backend & Database
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Real-time subscriptions
  - Row Level Security (RLS)
  - Authentication & Authorization

### UI Components & Libraries
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icons
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Recharts** - Data visualization
- **React Markdown** - Markdown rendering
- **Sonner** - Toast notifications

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Supabase Account** (free tier available)
- **Git** for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd resolution-companion-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up the database**
   
   Apply the database migrations:
   ```bash
   # Using Supabase CLI
   supabase db push
   
   # Or manually through Supabase Dashboard
   # Run the SQL files in supabase/migrations/ in order
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
healthyear/
├── public/                      # Static assets
│   ├── logo.svg                # HealthyYear logo
│   ├── favicon.svg             # Favicon
│   └── robots.txt              # SEO configuration
├── src/
│   ├── components/             # React components
│   │   ├── layout/            # Layout components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── NewsletterSignup.tsx
│   │   ├── ReadingProgress.tsx
│   │   └── ...
│   ├── pages/                  # Page components
│   │   ├── Index.tsx          # Landing page
│   │   ├── Nutrition.tsx      # Articles & content
│   │   ├── Dashboard.tsx      # User dashboard
│   │   ├── Consultations.tsx  # Booking management
│   │   └── ...
│   ├── lib/                    # Utilities & helpers
│   │   ├── auth.tsx           # Authentication logic
│   │   └── utils.ts           # Helper functions
│   ├── integrations/           # Third-party integrations
│   │   └── supabase/          # Supabase client & types
│   ├── hooks/                  # Custom React hooks
│   ├── App.tsx                 # Main app component
│   └── main.tsx                # Entry point
├── supabase/
│   ├── migrations/             # Database migrations
│   │   ├── 20251204131634_*.sql  # Initial schema
│   │   └── 20251204140000_*.sql  # Security & features
│   └── config.toml             # Supabase configuration
├── index.html                  # HTML entry point
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.ts          # Tailwind configuration
├── vite.config.ts              # Vite configuration
└── README.md                   # This file
```

---

## 🗄️ Database Schema

### Core Tables

**profiles**
- User profile information
- Goal focus and preferences
- Linked to Supabase auth

**articles**
- Nutrition and wellness content
- Tags, images, and metadata
- Reading time and author info

**consultations**
- Appointment bookings
- Status tracking
- Notes and outcomes

**goals**
- User wellness goals
- Goal types and targets
- Progress tracking

**newsletter_subscribers**
- Email subscriptions
- Subscription source tracking
- Active status management

**user_preferences**
- Saved filter preferences
- Bookmarked articles
- User customization

### Security

All tables use Row Level Security (RLS) policies to ensure:
- Users can only access their own data
- Anonymous users cannot access sensitive information
- Medical and personal data is protected

---

## 🎨 Features in Detail

### Newsletter System
- **Dual Integration**: Available on landing and nutrition pages
- **Smart Validation**: Email format checking and duplicate prevention
- **User Feedback**: Toast notifications for all actions
- **Privacy Focused**: Unsubscribe option and data protection

### Reading Experience
- **Progress Tracking**: Visual bar shows reading progress
- **Time Estimation**: Automatic calculation based on word count (200 WPM)
- **Bookmarking**: Save articles for later reading
- **Share Functionality**: Native share API with clipboard fallback

### Multi-Tag Filtering
- **Advanced Search**: Combine multiple tags for precise results
- **Persistent Preferences**: Filters saved across sessions
- **Visual Indicators**: Clear display of active filters
- **Quick Reset**: One-click filter clearing

### Goal Tracking
- **Visual Progress**: Charts and graphs for goal tracking
- **Multiple Types**: Support for various wellness goals
- **Historical Data**: Track progress over time
- **Flexible Targets**: Customizable goal parameters

---

## 🔐 Security Features

### Implemented Security Measures

1. **Row Level Security (RLS)**
   - All tables protected with RLS policies
   - User-specific data access
   - Anonymous access blocked for sensitive data

2. **Authentication**
   - Secure Supabase authentication
   - Protected routes for authenticated users
   - Session management

3. **Data Protection**
   - Email addresses protected from harvesting
   - Medical consultation data secured
   - Personal information encrypted

4. **Input Validation**
   - Client-side validation with Zod
   - Server-side validation via Supabase
   - SQL injection prevention

---

## 📱 Responsive Design

HealthyYear is fully responsive and optimized for:
- 📱 Mobile devices (320px+)
- 📱 Tablets (768px+)
- 💻 Desktops (1024px+)
- 🖥️ Large screens (1920px+)

---

## 🧪 Testing

### Manual Testing Checklist

**Authentication**
- [ ] User signup
- [ ] User login
- [ ] Password reset
- [ ] Protected routes

**Newsletter**
- [ ] Subscribe from landing page
- [ ] Subscribe from nutrition page
- [ ] Duplicate email handling
- [ ] Email validation

**Articles**
- [ ] Browse articles
- [ ] Search functionality
- [ ] Multi-tag filtering
- [ ] Bookmark articles
- [ ] Reading progress bar
- [ ] Share articles

**Consultations**
- [ ] Book appointment
- [ ] View bookings
- [ ] Update booking
- [ ] Cancel booking

**Goals**
- [ ] Create goal
- [ ] Track progress
- [ ] Update goal
- [ ] Delete goal

**Security**
- [ ] Anonymous access blocked
- [ ] User data isolation
- [ ] Protected API calls

---

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

### Deployment Options

**Recommended Platforms:**
- **Vercel** - Zero-config deployment
- **Netlify** - Continuous deployment
- **Cloudflare Pages** - Global CDN
- **AWS Amplify** - Full-stack deployment

### Environment Variables

Ensure these are set in your deployment platform:
```
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_anon_key
```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow the existing code style
- Add TypeScript types for all new code
- Include error handling
- Test on multiple screen sizes
- Update documentation as needed

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- **shadcn/ui** for the beautiful component library
- **Supabase** for the amazing backend platform
- **Lucide** for the icon set
- **Unsplash** for placeholder images
- The open-source community for inspiration and tools

---

## 📞 Support & Contact

- **Issues**: [GitHub Issues](https://github.com/yourusername/healthyear/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/healthyear/discussions)
- **Email**: support@healthyear.app

---

## 🗺️ Roadmap

### Upcoming Features

- [ ] Social login (Google, Facebook)
- [ ] Email notifications for bookings
- [ ] Habit tracking with streaks
- [ ] Personalized article recommendations
- [ ] Dark mode support
- [ ] Offline reading mode
- [ ] Mobile app (React Native)
- [ ] Integration with fitness trackers
- [ ] Meal planning tools
- [ ] Recipe calculator

---

## 📊 Project Stats

- **Lines of Code**: ~5,000+
- **Components**: 20+
- **Pages**: 7
- **Database Tables**: 6
- **API Endpoints**: Powered by Supabase
- **Performance Score**: 95+ (Lighthouse)

---

<div align="center">
  <p>Made with ❤️ for a healthier world</p>
  <p>
    <a href="#healthyear-">Back to Top</a>
  </p>
</div>
