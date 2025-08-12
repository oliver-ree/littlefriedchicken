# Habit Tracker

A React Native habit tracking app built with Expo.

## Prerequisites

Before you begin, ensure you have the following installed on your development machine:

- [Node.js](https://nodejs.org/) (version 16 or later)
- [npm](https://www.npmjs.com/) or [Yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

## Installation

1. Clone this repository:
   ```bash
   git clone <your-repo-url>
   cd Habit
   ```

2. Install dependencies:
   ```bash
   npm install
   ```
   or
   ```bash
   yarn install
   ```

3. Install Expo CLI globally (if you haven't already):
   ```bash
   npm install -g @expo/cli
   ```

## Running the App

### Start the development server:
```bash
npm start
```
or
```bash
yarn start
```

This will start the Expo development server and open the Expo DevTools in your browser.

### Run on different platforms:

- **iOS Simulator**: `npm run ios` or press `i` in the terminal
- **Android Emulator**: `npm run android` or press `a` in the terminal
- **Web Browser**: `npm run web` or press `w` in the terminal

### Run on Physical Device:

1. Install the Expo Go app on your iOS or Android device
2. Scan the QR code displayed in the terminal or browser with:
   - **iOS**: Camera app or Expo Go app
   - **Android**: Expo Go app

## Project Structure

```
Habit/
├── App.js              # Main application component
├── app.json            # Expo configuration
├── babel.config.js     # Babel configuration
├── package.json        # Dependencies and scripts
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## Features

This is a starter template with:
- ✅ Expo SDK setup
- ✅ Basic React Native components
- ✅ Status bar configuration
- ✅ Git configuration
- ✅ Babel configuration

## Next Steps

1. Install additional dependencies as needed
2. Create your app's folder structure (components, screens, utils, etc.)
3. Set up navigation (React Navigation)
4. Add state management (Redux, Context API, or Zustand)
5. Implement your habit tracking features

## Troubleshooting

### Common Issues:

1. **Metro bundler issues**: Clear cache with `npx expo start --clear`
2. **Node modules issues**: Delete `node_modules` and `package-lock.json`, then run `npm install`
3. **iOS simulator not opening**: Make sure Xcode is installed and properly configured

### Getting Help:

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Community Discord](https://chat.expo.dev/)

## License

This project is open source and available under the [MIT License](LICENSE).
