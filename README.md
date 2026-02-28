# Bill Generator App

A fast, offline-first billing system for Indian small shop owners (halwai, farsan, snack counters) with visual product buttons, token generation and bill download.

## Features

- 📱 **Visual Product Grid** - Large, tappable product buttons with emoji icons
- 💰 **Quick Billing** - Tap to add items, real-time total calculation
- 🎫 **Token System** - Auto-incrementing tokens that reset daily
- 📄 **PDF Bills** - Thermal receipt-style bills for download/share
- 🔒 **100% Offline** - Works without internet, all data stored locally
- ⚙️ **Easy Setup** - Add/edit products, customize shop name

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android phone with Expo Go app (for testing)

### Installation

```bash
# Navigate to project directory
cd d:\apps\bill-gen-app

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Testing on Device

1. Install **Expo Go** app on your Android phone
2. Run `npx expo start` in terminal
3. Scan the QR code with Expo Go app
4. The app will load on your device

## Project Structure

```
bill-gen-app/
├── App.js                      # Main app entry with navigation
├── src/
│   ├── components/
│   │   ├── ProductCard.js      # Visual product button
│   │   ├── BillItem.js         # Bill list item row
│   │   ├── CustomItemModal.js  # Add custom price item
│   │   └── IconPicker.js       # Icon selection component
│   ├── screens/
│   │   ├── BillingScreen.js    # Main billing screen
│   │   ├── BillPreviewScreen.js# Bill preview + download
│   │   └── SettingsScreen.js   # Shop & product management
│   ├── services/
│   │   ├── storage.js          # AsyncStorage wrapper
│   │   ├── tokenService.js     # Token generation logic
│   │   └── billService.js      # Bill generation (PDF)
│   ├── context/
│   │   └── AppContext.js       # Global state management
│   └── constants/
│       ├── colors.js           # Theme colors
│       └── icons.js            # Built-in icon mappings
```

## Usage

### Main Billing Screen

1. **Add products** - Tap product cards to add to bill
2. **Adjust quantity** - Use +/- buttons on bill items
3. **Custom items** - Tap "Custom Item" for variable pricing
4. **Generate bill** - Tap "GENERATE BILL" to create token

### Bill Preview

1. **View token** - Large token number displayed
2. **Download PDF** - Tap "Download PDF" to save/share
3. **New bill** - Tap "New Bill" to start fresh

### Settings

1. **Shop name** - Edit your shop's display name
2. **Products** - Add, edit, or delete products
3. **Icons** - Choose emoji icons for products
4. **Token reset** - Manually reset token counter

## Tech Stack

- React Native (Expo)
- React Navigation
- AsyncStorage (offline data)
- expo-print (PDF generation)
- expo-sharing (file sharing)

## License

MIT
