# 🏦 NairaBank — Nigerian Banking Web App

A full-featured banking web app built for Nigerian users with React + Vite, Firebase, and Paystack.

## 🚀 Features
- Firebase Auth (email/password signup & login)
- Transfer money to any Nigerian bank via Paystack
- Pay electricity, cable TV, water, internet bills
- Buy airtime & data (MTN, Airtel, Glo, 9mobile)
- Savings plans (Flexi 8%, Target 12%, Fixed 18% p.a.)
- Dashboard with balance overview and transaction history

## ⚙️ Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase (src/firebase.js)
Go to Firebase Console → Create project → Enable Authentication (Email/Password) + Firestore.
Replace the config object in `src/firebase.js`.

### 3. Configure Paystack (src/hooks/usePaystack.js)
Replace `pk_test_YOUR_PAYSTACK_PUBLIC_KEY` with your actual Paystack public key from dashboard.paystack.com

### 4. Run development server
```bash
npm run dev
```

### 5. Build for production
```bash
npm run build
```

## 📁 Key Files
- `src/firebase.js` — Firebase config (update this!)
- `src/hooks/usePaystack.js` — Paystack public key (update this!)
- `src/pages/` — All pages (Home, Dashboard, Transfer, Bills, Recharge, Savings)
- `src/context/AuthContext.jsx` — Auth state management
- `src/utils/helpers.js` — Banks list, bill types, formatters

## 💳 Paystack Test Card
Card: 4084 0840 8408 4081 | Expiry: any future | CVV: 408 | PIN: 0000 | OTP: 123456

## 🔥 Firestore Security Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
