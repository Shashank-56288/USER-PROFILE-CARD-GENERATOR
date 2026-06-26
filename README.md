# ProfileForge — User Profile Card Generator

A full-stack web app that collects user details through a guided multi-step form, converts uploaded photos to data URLs locally, and generates a beautiful shareable profile card.

## Features

- ✅ 3-step guided form: Info → Social/Skills → Photo Upload
- 📸 Direct photo upload (converted to data URL — never stored on server)
- 🔗 Paste an image URL as alternative
- 🏷️ Skills chips, social links (GitHub, LinkedIn, Twitter), email, website
- 🎨 Beautiful dark purple profile card with gradient avatar ring
- 🖨️ Download / Print your card
- 📊 "Compare" section showing how ProfileForge differs from other platforms
- 📱 Fully responsive

## Project Structure

```
profile-card/
├── app.py                   # Flask backend & API
├── requirements.txt         # Python dependencies
├── templates/
│   └── index.html           # Full single-page HTML
└── static/
    ├── css/style.css        # All styles
    └── js/app.js            # Frontend logic
```

## Setup & Run

### 1. Create virtual environment
```bash
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Run
```bash
python app.py
```

### 4. Open browser
```
http://localhost:5000
```

## API

| Method | Endpoint              | Description                      |
|--------|-----------------------|----------------------------------|
| GET    | `/`                   | Serve main page                  |
| POST   | `/api/generate-card`  | Process form & return profile JSON |

The POST endpoint accepts multipart/form-data with fields: name, title, bio, location, email, website, skills, twitter, linkedin, github, image_file (file), image_url (string).

## Tech Stack

- **Backend:** Python 3.8+ / Flask / Flask-CORS
- **Frontend:** Vanilla HTML, CSS, JavaScript
- **Image handling:** FileReader API (base64 data URL) — client-side
- **Fonts:** DM Serif Display + Plus Jakarta Sans (Google Fonts)
- **Database:** None required — stateless API
