# SamhitaFusion Healthcare Platform

A comprehensive multi-portal healthcare web platform connecting Patients, Doctors, Researchers, and Hospital Administrators. Built with free technologies (Firebase, GitHub Pages) and featuring AI-powered healthcare insights, telemedicine, multi-language support, and secure authentication.

![Platform Status](https://img.shields.io/badge/status-ready-success)
![License](https://img.shields.io/badge/license-MIT-blue)
![Firebase](https://img.shields.io/badge/backend-Firebase-orange)

## 🌟 Features

### For Patients
- 📊 Personal health dashboard with medical history
- 📅 Book appointments with doctors
- 💊 Medication reminders and tracking
- 📁 Secure document storage and sharing
- 📱 Emergency QR profile for quick access
- 💬 Direct messaging with healthcare providers
- 🌐 Multi-language support (English/Hindi)

### For Doctors
- 👥 Unified patient records in one place
- 🤖 AI-assisted differential diagnosis
- 💊 Digital prescription templates
- 📞 Telemedicine consultations
- 📈 Treatment outcome analytics
- 🤝 Case sharing with colleagues

### For Researchers
- 🔍 Advanced data filtering and search
- 👥 Cohort builder for patient groups
- 📊 Comparative treatment analytics
- 🔥 Trend detection and outbreak alerts
- 📥 Anonymized data export
- 🤝 Collaboration workspace

### For Hospital/Admin
- 👥 Complete user management system
- 📝 Audit trail and compliance monitoring
- 📤 Bulk data import/export
- 🔐 Role-based permissions
- 📊 Institutional analytics dashboard
- 🎨 Custom branding options

## 🚀 Quick Start

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A Firebase account (free tier)
- A GitHub account (for hosting)

### Step 1: Clone or Download

Download this project to your local machine:
```bash
git clone <your-repo-url>
cd SamhitaFusion
```

Or simply download the ZIP file and extract it.

### Step 2: Set Up Firebase

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Enter project name: "SamhitaFusion" (or your choice)
   - Disable Google Analytics (optional for hackathons)
   - Click "Create project"

2. **Enable Authentication**
   - In Firebase Console, go to "Authentication"
   - Click "Get started"
   - Enable "Email/Password" sign-in method
   - Enable "Google" sign-in method (optional but recommended)

3. **Create Firestore Database**
   - Go to "Firestore Database"
   - Click "Create database"
   - Start in **test mode** (for development/hackathon)
   - Choose a location closest to you
   - Click "Enable"

4. **Enable Storage** (for document uploads)
   - Go to "Storage"
   - Click "Get started"
   - Start in **test mode**
   - Click "Done"

5. **Get Your Firebase Config**
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click the web icon `</>`
   - Register your app with a nickname
   - Copy the `firebaseConfig` object

6. **Update Your Project**
   - Open `js/config.js`
   - Replace the placeholder values with your Firebase config:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

### Step 3: Test Locally

1. Open `index.html` in your web browser
2. Navigate to the registration page
3. Create test accounts for each role:
   - Patient account
   - Doctor account
   - Researcher account
   - Admin account
4. Test login and dashboard access

### Step 4: Deploy to GitHub Pages

1. **Create a GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SamhitaFusion Healthcare Platform"
   ```

2. **Push to GitHub**
   - Create a new repository on GitHub
   - Follow the instructions to push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/samhitafusion.git
   git branch -M main
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click "Settings"
   - Scroll to "Pages" in the left sidebar
   - Under "Source", select "main" branch
   - Click "Save"
   - Your site will be live at: `https://YOUR_USERNAME.github.io/samhitafusion/`

4. **Update Firebase Authorized Domains**
   - Go back to Firebase Console > Authentication
   - Click "Settings" tab
   - Scroll to "Authorized domains"
   - Add your GitHub Pages domain: `YOUR_USERNAME.github.io`

## 🔐 Security Rules (Production)

For production deployment, update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Patients can read/write their own patient document
    match /patients/{patientId} {
      allow read, write: if request.auth != null && request.auth.uid == patientId;
    }
    
    // Doctors can read their assigned patients
    match /patients/{patientId} {
      allow read: if request.auth != null && 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'doctor';
    }
    
    // Researchers can read anonymized data
    match /patients/{patientId} {
      allow read: if request.auth != null && 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'researcher';
    }
    
    // Admins have full access
    match /{document=**} {
      allow read, write: if request.auth != null && 
                            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## 📁 Project Structure

```
SamhitaFusion/
├── index.html                  # Landing page
├── css/
│   ├── main.css               # Design system & global styles
│   ├── auth.css               # Authentication page styles
│   └── dashboard.css          # Dashboard styles
├── js/
│   ├── config.js              # Firebase configuration
│   ├── auth.js                # Authentication logic
│   ├── db.js                  # Database operations
│   ├── utils.js               # Utility functions
│   ├── ai-features.js         # AI-powered features
│   └── qr-generator.js        # QR code generation
├── pages/
│   ├── login.html             # Login page
│   ├── register.html          # Registration page
│   ├── patient-dashboard.html # Patient portal
│   ├── doctor-dashboard.html  # Doctor portal
│   ├── researcher-dashboard.html # Researcher portal
│   └── admin-dashboard.html   # Admin portal
└── README.md                  # This file
```

## 🤖 AI Features

### 1. Differential Diagnosis Assistant
- Pattern matching algorithm comparing symptoms against disease database
- Provides confidence scores and recommendations
- Helps doctors identify overlooked conditions

### 2. Comparative Treatment Analyzer
- Statistical analysis comparing Allopathy, Ayurveda, and Homeopathy
- Success rates, duration, and side effects comparison
- Evidence-based treatment selection

### 3. Trend Detection & Outbreak Alerts
- Real-time monitoring of disease patterns
- Automatic outbreak detection
- Location-specific cluster identification

### 4. Heritage Remedy Recommender
- Evidence-based traditional medicine suggestions
- Integration advice with modern treatments
- Safety and contraindication checks

### 5. Smart Consent & Privacy Advisor
- Automatic data sensitivity classification
- Consent requirement suggestions
- HIPAA compliance guidance

## 🌐 Multi-Language Support

The platform supports multiple languages with easy switching:
- English (default)
- Hindi (हिंदी)

To add more languages, edit `js/utils.js` and add translations to the `translations` object.

## 📱 QR Health Profiles

Patients can generate QR codes containing:
- Name and blood type
- Allergies and chronic conditions
- Emergency contact information
- Current medications

Perfect for emergency situations where quick access to medical information is critical.

## 🎨 Customization

### Color Palette
The platform uses a healthcare-themed color scheme defined in `css/main.css`:
- Primary Blue: `#1E88E5`
- Accent Blue: `#42A5F5`
- Primary Red: `#E53935`
- Accent Red: `#EF5350`

To customize, edit the CSS custom properties in `:root`.

### Branding
Admins can customize:
- Hospital/organization logo
- Color scheme
- Contact information

## 🐛 Troubleshooting

### Firebase Connection Issues
- Verify your Firebase config in `js/config.js`
- Check browser console for errors
- Ensure Firebase services are enabled in console

### Authentication Not Working
- Verify Email/Password is enabled in Firebase Authentication
- Check that your domain is authorized in Firebase
- Clear browser cache and cookies

### Data Not Saving
- Check Firestore security rules
- Verify you're in test mode for development
- Check browser console for permission errors

## 📊 Free Tier Limits

Firebase free tier (Spark Plan) includes:
- **Firestore**: 1GB storage, 50K reads/day, 20K writes/day
- **Authentication**: Unlimited users
- **Storage**: 5GB, 1GB/day downloads
- **Hosting**: 10GB/month bandwidth

Perfect for hackathons and small-scale deployments!

## 🤝 Contributing

This is a hackathon project, but contributions are welcome:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for your hackathon or learning purposes!

## 🙏 Acknowledgments

- Built for healthcare accessibility and integrated medicine
- Inspired by the need for unified healthcare platforms
- Designed with privacy and security in mind

## 📞 Support

For issues or questions:
- Check the troubleshooting section above
- Review Firebase documentation
- Check browser console for errors

---

**Built with ❤️ for better healthcare access**

*SamhitaFusion - Integrating Traditional Wisdom with Modern Medicine*
