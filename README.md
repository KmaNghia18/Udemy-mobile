# 📱 LMS Mobile App

> **Author**: Tran Xuan Nghia — Hoc Vien Ky Thuat Mat Ma (Academy of Cryptography Techniques)

Mobile application for the Learning Management System, built with **Expo (React Native) + TypeScript + React Native Paper**.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [Environment Variables](#-environment-variables)
- [Docker (Web Export)](#-docker-web-export)
- [Screens](#-screens)

---

## ✨ Features

### 🏠 Home Screen

- Featured courses carousel
- Active promotions banner with countdown timer
- Category browsing with emoji icons
- Top instructors showcase
- Pull-to-refresh

### 🔍 Search & Discovery

- Full-text course search
- Hierarchical category filtering (parent → child)
- Advanced filters: level (beginner/intermediate/advanced), price (free/paid), sort
- Infinite scroll pagination (10 items per page)
- Purchased courses automatically hidden from results

### 📚 Course Details

- Course overview with instructor info
- Benefits & prerequisites
- Lesson list with video sections
- Free preview lessons
- Price display with active promotion discounts
- Add to cart / Buy now
- Course reviews with ratings

### 📖 Lesson Player

- Video playback (Expo AV)
- Lesson materials (downloadable files)
- Personal notes per lesson
- Threaded discussions (Q&A)
- Quiz access
- Lesson progress tracking (auto mark as completed)

### 📝 Quizzes

- Interactive quiz interface
- 4-option multiple choice (text & image questions)
- Auto-grading with instant results
- Attempt history with answer review
- Unlimited retakes

### 🛒 Shopping Cart & Checkout

- Add courses to cart
- Apply coupon codes
- Order creation and payment flow
- Order history

### 💬 Real-time Chat

- One-on-one messaging with instructors
- Real-time message delivery (Socket.IO)
- Image sharing
- Emoji keyboard support
- Typing indicators

### 🤖 AI Chatbot

- Floating action button (sparkles icon) for quick access
- Powered by **Groq (Llama 3.3 70B)**
- Vietnamese-language AI learning assistant
- Quick prompt suggestions
- ChatGPT-like UI with typing indicators
- Conversation history persistence

### ❤️ Wishlists

- Bookmark favorite courses
- Bookmark favorite lessons
- Quick toggle from course cards

### 🎓 Certificates

- View earned certificates
- Certificate detail with completion date
- Share or download certificates

### 🔔 Notifications

- Push notification center
- Order updates, review replies, discussion answers
- Mark as read / bulk actions

### 👤 Profile

- View and edit personal information
- Upload avatar
- Order history access
- App settings

---

## 🛠 Tech Stack

| Component        | Technology                   |
| ---------------- | ---------------------------- |
| Framework        | Expo SDK 54 (React Native)   |
| Language         | TypeScript 5.9               |
| Navigation       | Expo Router 6 (file-based)   |
| UI Library       | React Native Paper 5         |
| State Management | Redux Toolkit (RTK Query)    |
| Real-time        | Socket.IO Client 4           |
| Forms            | React Hook Form + Zod        |
| Media            | Expo AV, Expo Image          |
| Icons            | Expo Vector Icons (Ionicons) |
| Animations       | React Native Reanimated 4    |
| Gradients        | Expo Linear Gradient         |
| Storage          | Expo Secure Store            |
| Emoji            | rn-emoji-keyboard            |
| Date Library     | Day.js                       |

---

## 📁 Project Structure

```
LMS-mobile/
├── app/                      # Expo Router file-based routing
│   ├── (auth)/               # Auth screens (login, register)
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── _layout.tsx
│   ├── (tabs)/               # Bottom tab navigation
│   │   ├── index.tsx         # Home screen
│   │   ├── search.tsx        # Search & filter
│   │   ├── my-courses.tsx    # Enrolled courses
│   │   ├── chat.tsx          # Chat list
│   │   ├── profile.tsx       # User profile
│   │   └── _layout.tsx       # Tab config + floating AI button
│   ├── chat/                 # Chat screens
│   │   └── [id].tsx          # Conversation
│   ├── course/               # Course screens
│   │   ├── [id].tsx          # Course detail
│   │   ├── lesson/[id].tsx   # Lesson player
│   │   ├── discussions.tsx   # Lesson discussions
│   │   └── reviews.tsx       # Course reviews
│   ├── quiz/                 # Quiz screens
│   │   ├── [id].tsx          # Take quiz
│   │   └── result.tsx        # Quiz results
│   ├── instructor/           # Instructor screens
│   │   └── [id].tsx          # Instructor profile
│   ├── chatbot.tsx           # AI chatbot screen
│   ├── cart.tsx              # Shopping cart
│   ├── checkout.tsx          # Checkout & payment
│   ├── orders.tsx            # Order history
│   ├── certificates.tsx      # Certificates list
│   ├── certificate-detail.tsx# Certificate detail
│   ├── wishlist.tsx          # Course wishlist
│   ├── wishlist-lessons.tsx  # Lesson wishlist
│   ├── notifications.tsx     # Notification center
│   ├── edit-profile.tsx      # Edit profile
│   ├── faq.tsx               # FAQ
│   └── _layout.tsx           # Root layout (providers)
├── src/
│   ├── features/             # Feature modules
│   │   ├── auth/             # Auth API + Redux slice
│   │   ├── courses/          # Course API
│   │   ├── cart/             # Cart API
│   │   ├── chat/             # Chat API
│   │   ├── chatbot/          # AI Chatbot API
│   │   ├── certificates/     # Certificate API
│   │   ├── discussions/      # Discussion API
│   │   ├── lessons/          # Lesson API
│   │   ├── materials/        # Material API
│   │   ├── notes/            # Note API
│   │   ├── notifications/    # Notification API
│   │   ├── orders/           # Order API
│   │   ├── progress/         # Progress tracking API
│   │   ├── promotions/       # Promotion API
│   │   ├── quiz/             # Quiz API
│   │   ├── reviews/          # Review API
│   │   ├── user/             # User profile API
│   │   └── wishlist/         # Wishlist API
│   ├── components/           # Shared components
│   │   └── CourseCard.tsx    # Reusable course card
│   ├── store/                # Redux store
│   │   ├── store.ts          # Store config
│   │   └── baseApi.ts        # RTK Query base
│   ├── constants/            # App constants
│   │   ├── theme.ts          # Colors, spacing, fonts
│   │   └── api.ts            # API URL config
│   └── utils/                # Utilities
│       └── storage.ts        # Secure token storage
├── assets/                   # Images, fonts, icons
├── Dockerfile                # Multi-stage Docker (web export)
├── nginx.conf                # Nginx config for web version
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- **Expo CLI**: `npm install -g expo-cli`
- **Expo Go** app on your phone (for development)
- Backend server running

### Installation

```bash
cd LMS-mobile
npm install
```

### Development

```bash
# Start Expo dev server
npm start

# Run on specific platform
npm run android    # Android emulator/device
npm run ios        # iOS simulator (macOS only)
npm run web        # Web browser
```

### Building for Production

```bash
# Web export
npx expo export:web

# Native builds (EAS)
npx eas-cli build --platform android
npx eas-cli build --platform ios
```

---

## 📜 Available Scripts

| Command           | Description           |
| ----------------- | --------------------- |
| `npm start`       | Start Expo dev server |
| `npm run android` | Run on Android        |
| `npm run ios`     | Run on iOS            |
| `npm run web`     | Run on web browser    |
| `npm run lint`    | Run ESLint            |

---

## 🔐 Environment Variables

API URL is configured in `src/constants/api.ts`:

```typescript
export const API_URL = "http://192.168.1.11:3000/api/v1";
```

> **Note**: Use your machine's local IP address (not `localhost`) for mobile device testing.

---

## 🐳 Docker (Web Export)

The mobile app can be exported as a web application and served via Docker:

```bash
# Standalone
docker build -t lms-mobile --build-arg VITE_API_URL=http://your-api-url/api/v1 .
docker run -p 5175:80 lms-mobile

# Or via docker-compose (from project root)
docker compose up -d mobile
```

The Docker image uses a multi-stage build:

1. **Build stage**: Expo exports the app for web
2. **Production stage**: Nginx serves the static files

---

## 📱 Screens

### Tab Navigation (Bottom Bar)

| Tab        | Screen       | Description                      |
| ---------- | ------------ | -------------------------------- |
| 🏠 Home    | `index`      | Featured courses & categories    |
| 🔍 Search  | `search`     | Search with filters & pagination |
| 📖 Courses | `my-courses` | Enrolled courses with progress   |
| 💬 Chat    | `chat`       | Conversation list                |
| 👤 Profile | `profile`    | User settings & menu             |

### Floating Action Button

- **✨ AI Chatbot**: sparkles icon at bottom-right, navigates to `/chatbot`

### Auth Screens

- Login with email/password
- Register with validation (React Hook Form + Zod)

---

## 🔌 Real-time Features

### Socket.IO Integration

```typescript
// Chat events
join_conversation   → Join a chat room
leave_conversation  → Leave a chat room
send_message        → Send a text message
new_message         → Receive new message
typing              → Typing indicator
```

### AI Chatbot

The chatbot provides:

- Context-aware conversations (last 10 messages)
- Vietnamese language support
- Quick prompt suggestions:
  - 🎯 Course recommendations
  - 📝 Study tips
  - 💻 Programming explanations
  - ❓ App usage guide

---

## 🎨 Design System

The app uses a consistent design system defined in `src/constants/theme.ts`:

| Token      | Purpose                    |
| ---------- | -------------------------- |
| `Colors`   | Color palette (dark theme) |
| `Spacing`  | Margin & padding scale     |
| `FontSize` | Typography sizes           |
| `Radius`   | Border radius values       |

Key design elements:

- **Dark theme** with purple/indigo accent colors
- **Linear gradients** for headers and buttons
- **Animated pills** for category selection
- **Course cards** with promotional badges
- **Floating action button** with gradient & shadow

---

## 📝 License

MIT
