# My Finance Tracker

A React Native (bare CLI — no Expo) iOS app for tracking income and expenses across multiple accounts.

## Features

- **Multiple Accounts** — Checking, Savings, Investments, etc., each with custom name and color
- **Transaction Entry** — Searchable account and category selectors, date picker, amount, description, location (typed or from a searchable map), repeating periods (daily/weekly/monthly/annually)
- **Split Transactions** — Split a single transaction across multiple accounts
- **Transaction List** — Filter by account, category, and period (weekly/monthly/annually); search by description or amount; sort by date or amount (ascending/descending)
- **Edit & Delete** — Tap any transaction to modify all fields or delete it
- **Summary Dashboard** — Category-based breakdown with progress bars and percentage of expenses; filter by account and period
- **Settings** — Manage accounts (name + color), manage categories (name + color + icon), Dropbox backup and restore

## Tech Stack

- React Native 0.76.6 (bare CLI, no Expo)
- TypeScript
- React Navigation 7 (bottom tabs + native stack)
- AsyncStorage for local persistence
- react-native-maps (Apple Maps / Google Maps)
- react-native-date-picker
- Dropbox HTTP API for backup/restore

## Project Structure

```
MyFinanceTracker/
├── index.js                    # App entry point
├── app.json                    # App configuration
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── babel.config.js             # Babel config
├── metro.config.js             # Metro bundler config
├── ios/                        # Xcode project
│   ├── Podfile                 # CocoaPods dependencies
│   ├── MyFinanceTracker/       # Native iOS source
│   └── MyFinanceTracker.xcodeproj/
└── src/
    ├── App.tsx                 # Root component
    ├── models/
    │   └── types.ts            # TypeScript interfaces
    ├── store/
    │   ├── AppContext.tsx       # React Context provider
    │   └── StorageService.ts   # AsyncStorage persistence
    ├── utils/
    │   ├── helpers.ts          # Formatting, filtering, constants
    │   └── DropboxService.ts   # Dropbox backup API
    ├── navigation/
    │   └── AppNavigator.tsx    # Tab + stack navigators
    ├── components/
    │   ├── SearchableList.tsx   # Vertical scrollable search list
    │   ├── ColorPicker.tsx      # Preset color picker grid
    │   ├── IconPicker.tsx       # Emoji icon picker grid
    │   ├── FilterBar.tsx        # Period filter bar
    │   ├── AccountSelector.tsx  # Horizontal account chips
    │   └── MapLocationPicker.tsx # Modal map with search
    └── screens/
        ├── TransactionListScreen.tsx
        ├── AddEditTransactionScreen.tsx
        ├── SummaryScreen.tsx
        ├── SettingsScreen.tsx
        ├── ManageAccountsScreen.tsx
        └── ManageCategoriesScreen.tsx
```

## Setup Instructions

### Prerequisites

- macOS with Xcode 15+ installed
- Node.js 18+
- Ruby (for CocoaPods)
- CocoaPods (`gem install cocoapods`)

### Install

```bash
# 1. Install JS dependencies
npm install

# 2. Install iOS native dependencies
cd ios
pod install
cd ..
```

### Run in Xcode

```bash
# Option A: Open workspace in Xcode and press Run
open ios/MyFinanceTracker.xcworkspace

# Option B: Run from terminal
npx react-native run-ios
```

> **Important:** After `pod install`, always open the `.xcworkspace` file in Xcode (not the `.xcodeproj`).

### Dropbox Backup Setup

1. Create a Dropbox App at https://www.dropbox.com/developers/apps
2. Set the redirect URI to `myfinancetracker://dropbox-auth`
3. Replace `YOUR_DROPBOX_APP_KEY` in `src/utils/DropboxService.ts` with your app key

## Screens

### Transactions Tab
- Search bar for filtering by description or amount
- Horizontal account chips to filter by account (or "All")
- Category dropdown filter
- Period filter: All / Weekly / Monthly / Annually
- Sort by Date or Amount (toggle ascending/descending)
- Summary bar showing income, expenses, and net
- Floating "+" button to add new transactions

### Summary Tab
- Account filter + Period filter
- Income and Expense overview cards
- Net balance display
- Category breakdown with progress bars
- Floating "+" button to add transactions

### Settings Tab
- Manage Accounts (add/edit/delete with name and color)
- Manage Categories (add/edit/delete with name, color, and icon)
- Dropbox connect/disconnect
- Backup to Dropbox / Restore from Dropbox

## License

MIT
