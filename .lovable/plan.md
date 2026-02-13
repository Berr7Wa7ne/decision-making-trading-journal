

# Trading Journal PWA — Implementation Plan

## Overview
A modern, mobile-first Progressive Web App for discretionary traders to plan, execute, journal, and analyze their trades. Built with a CRT-optimized but strategy-agnostic structure. Dark theme inspired by TradingView.

> **Note:** Lovable uses React + Vite (not Next.js), which fully supports everything in your spec — routing, PWA, Supabase integration, dark theme, and responsive design.

---

## Phase 1: Foundation & Core Trading Flow

### 1. Design System & Layout
- TradingView-inspired dark theme with neutral gray backgrounds
- Color system: green (profits/valid), red (losses/invalid), blue (info), yellow (warnings)
- Clean sans-serif typography with large metric numbers
- Bottom navigation on mobile, sidebar on desktop
- Six main sections: Dashboard, Journal, Narrative, Analytics, Risk Calculator, Settings

### 2. Authentication (Supabase)
- Email/password sign-up and login
- User profiles table storing default account size, risk %, preferred pairs
- Protected routes — all app content behind auth

### 3. Dashboard (Home Screen)
- Top metric cards: Account balance, Weekly PnL, Win rate, Average R, ECR
- Today's checklist status indicator (not started / in progress / completed)
- Quick action buttons: Start Pre-Trade Checklist, Add New Trade, Open Risk Calculator

### 4. Journal — Trade Entry & List
- **Trade list view**: Cards showing pair, session, direction, result (R), valid/invalid badge, emotion tag
- Floating "New Trade" button
- **New Trade form** (designed for <30 second entry):
  - Market Data: pair, date, time, session, auto day-of-week
  - Setup: direction, strategy type (CRT/Breakout/Reversal/Pullback/Custom), entry type, narrative strength, HTF bias respected
  - Risk: account size, risk %, stop loss, auto-calculated position size, result R & PnL
  - Execution Quality: valid setup? followed plan? (feeds ECR calculation)
  - Psychology: emotion before (calm/fearful/greedy/revenge/overconfident), emotion during (calm/anxious/impatient), notes
- Save trade to Supabase

### 5. Risk Calculator
- Simple card-style calculator
- Inputs: account size, risk %, stop loss (pips)
- Auto-calculated outputs: position size, dollar risk, R multiples
- Pre-filled with user's default settings from profile

---

## Phase 2: Narrative & Analytics

### 6. Narrative Screen (Daily & Weekly tabs)
- **Daily Narrative Builder**:
  - HTF Narrative text area ("Where is price drawing to today?")
  - Key Levels: external/internal liquidity, premium/discount zones
  - Session expectations (London, New York)
  - CRT expectations with likely purge time selection
- **Weekly Narrative**:
  - HTF Story & weekly draw on liquidity
  - Best/worst trades review
  - Psychological review & emotional patterns
  - Action plan for next week

### 7. Analytics Screen
- Core metrics display: win rate, average R, total R, ECR, profit factor
- Charts (Recharts library):
  - Equity curve (line chart)
  - R distribution (bar chart)
  - Win rate over time (line chart)
- Filterable by date range, pair, session, strategy

### 8. Settings Screen
- Default account size and risk %
- Preferred pairs management
- Theme toggle (light/dark)
- Logout

---

## Phase 3: PWA & Polish

### 9. PWA Setup
- Service worker for offline support
- App manifest with trading journal branding
- Install prompt page
- Home screen installable on iOS and Android

### 10. UX Polish
- Pre-trade checklist flow integrated into daily routine
- Smooth transitions between screens
- Toast notifications for saved trades/narratives
- Loading states and empty states

---

## Database Structure (Supabase)
- **profiles** — user settings (default account size, risk %, preferred pairs)
- **trades** — all trade log entries with setup, risk, execution, and psychology data
- **daily_narratives** — HTF narrative, key levels, session expectations, CRT expectations
- **weekly_narratives** — weekly review, best/worst trades, psychological review, action plan
- **checklists** — daily pre-trade checklist status

All tables secured with Row Level Security so each user only sees their own data.

