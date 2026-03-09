# Sarathe International Parlour - Frontend

React frontend for Sarathe International Parlour salon website.

## Features

- Modern, responsive design
- React Router for navigation
- Home page with Hero, Gallery, Team, and Location sections
- Floating action buttons (WhatsApp & Call)
- Footer with social media links
- Ready for About, Services, and Reviews pages

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:3001`

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable components
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── FloatingButtons.jsx
│   │   ├── Hero.jsx
│   │   ├── Gallery.jsx
│   │   ├── Team.jsx
│   │   └── Location.jsx
│   ├── pages/           # Page components
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Services.jsx
│   │   └── Reviews.jsx
│   ├── App.jsx          # Main app component
│   ├── App.css
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Customization

### Update Contact Information

Edit `src/components/FloatingButtons.jsx`:
- Update `phoneNumber` and `whatsappNumber` variables

Edit `src/components/Location.jsx`:
- Update address, phone, email, and hours
- Replace Google Maps embed URL with your salon's location

### Update Social Media Links

Edit `src/components/Footer.jsx`:
- Update the `href` attributes for Instagram, Facebook, and LinkedIn links

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Technologies Used

- React 18
- React Router DOM
- Vite
- CSS3
