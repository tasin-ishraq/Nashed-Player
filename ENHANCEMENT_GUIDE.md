# 🎵 Nasheed Player Pro - Enhanced Version

A premium music streaming application with exclusive features for authenticated users. This enhanced version includes a professional UI/UX overhaul and a robust premium subscription system.

---

## 🚀 NEW FEATURES

### 1. **Premium User System** 👑
- Exclusive access to premium songs
- Premium badge display in sidebar
- Visual indicators for premium content
- Seamless upgrade experience with modal

### 2. **Modern UI/UX Design** ✨
- Glassmorphism effects
- Smooth animations and transitions
- Dark mode support with persistent storage
- Responsive grid layout
- Enhanced color scheme with CSS variables
- Professional sidebar navigation
- Gradient headers and buttons

### 3. **Enhanced Song Management** 🎶
- Premium/Free song classification
- Visual premium badges on song cards
- Locked songs with lock icon for non-premium users
- Song type indicators (Premium/Free)
- Better hover effects and transitions

### 4. **Premium Features** 💎
- Exclusive premium songs library
- Download capability for premium users
- Unlimited playlist creation
- Priority support
- Early access to new songs
- High-quality audio

### 5. **Improved Player Controls** 🎮
- Shuffle functionality
- Repeat toggle
- Time display formatting
- Volume slider with better styling
- Progress bar with smooth interaction
- Emoji icons for better UX

### 6. **User Authentication** 🔐
- Guest login (limited features)
- User registration and login
- Session management
- Premium upgrade flow
- Secure password hashing (bcrypt)

---

## 📋 DATABASE SETUP

Before running the application, you need to set up the MySQL database with the following schema:

### SQL Commands to Execute:

```sql
-- Create Database
CREATE DATABASE IF NOT EXISTS media_player_db;
USE media_player_db;

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  is_premium INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Songs Table (WITH PREMIUM FIELD)
CREATE TABLE IF NOT EXISTS songs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  artist VARCHAR(255) NOT NULL,
  filename VARCHAR(255) NOT NULL,
  cover VARCHAR(255) DEFAULT 'default.jpg',
  is_premium INT DEFAULT 0,
  duration INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Favorites Table
CREATE TABLE IF NOT EXISTS favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_favorite (user_id, song_id)
);

-- Create Playlists Table
CREATE TABLE IF NOT EXISTS playlists (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Playlist Items Table
CREATE TABLE IF NOT EXISTS playlist_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
);

-- Insert Sample Songs (Mix of Free and Premium)
INSERT INTO songs (title, artist, filename, cover, is_premium) VALUES
  ('Hasbi Rabbi', 'Maher Zain', 'hasbi-rabbi.mp3', 'Hasbi Rabbi Cover.jpg', 0),
  ('Kun Faya Kun', 'A.R. Rahman', 'kun-faya-kun.mp3', 'Kun faya Kun Cover.jpg', 1),
  ('Muhammad Nabina', 'Various Artists', 'muhammad-nabina.mp3', 'Muhammad Nabina Cover.jpg', 0),
  ('Tasbih', 'Maher Zain', 'tasbih.mp3', 'Tasbih Cover.jpg', 1),
  ('Forgive Me Allah', 'Dua Lipa', 'forgive-me.mp3', 'Forgive me Allah Cover.jpg', 0),
  ('Ya Nabi Salam', 'Various Artists', 'ya-nabi.mp3', 'Ya Nabi Salam Alayka Cover.jpg', 1),
  ('Rahmatun Lil Alemeen', 'Maher Zain', 'rahmatan.mp3', 'Rahmatun Lil Alemeen Cover.jpg', 0),
  ('Kun Anta', 'Aminé', 'kun-anta.mp3', 'Kun Anta Cover.jpg', 1),
  ('Maula Ya Salli', 'Kharijah', 'maula.mp3', 'maula ya salli cover.jpg', 0);
```

---

## ⚙️ INSTALLATION & SETUP

### 1. **Clone and Install Dependencies**
```bash
cd c:\Users\ishra\OneDrive\Desktop\media-player-project
npm install
```

### 2. **Environment Configuration**
Create a `.env` file in the project root:
```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=your_password
DB_NAME=media_player_db
SESSION_SECRET=your_secret_key_here
PORT=3000
```

### 3. **Run the Server**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The application will be available at `http://localhost:3000`

---

## 🎯 KEY ENHANCEMENTS

### Backend (`server/app.js`)
- ✅ Premium song filtering based on user status
- ✅ Toggle favorite functionality
- ✅ Premium songs API endpoint
- ✅ Enhanced user session management

### Frontend (`public/main.html`)
- ✅ Premium upgrade modal with benefits
- ✅ Modern, responsive layout
- ✅ Emoji icons for better UX
- ✅ Premium subscription details

### Styling (`public/css/style.css`)
- ✅ CSS Variables for theme management
- ✅ Smooth animations (fadeInUp, glow, bounce)
- ✅ Glassmorphism effects
- ✅ Dark mode support
- ✅ Mobile responsive design
- ✅ Professional gradient backgrounds
- ✅ Enhanced button and form styling

### JavaScript (`public/js/player.js`)
- ✅ Premium song detection and locking
- ✅ User authentication checks
- ✅ Improved error handling
- ✅ Better playlist management
- ✅ Song time formatting
- ✅ Auto-play next song with shuffle/repeat

---

## 🔒 Premium Features Flow

1. **Free User Sees**:
   - Free songs available
   - "Upgrade to Premium" button
   - Can't add favorites or create playlists without login
   - Premium songs appear locked with 🔒 icon

2. **Premium User Access**:
   - All songs unlocked
   - Premium badge in sidebar
   - Full feature access
   - Priority features enabled

3. **Guest User**:
   - Can browse and play free songs
   - No login required features
   - Prompted to login for favorites/playlists

---

## 📱 Responsive Design

The application is fully responsive:
- **Desktop**: Full sidebar + main content
- **Tablet**: Optimized grid layout
- **Mobile**: Single column, responsive controls

---

## 🎨 Color Scheme

- **Primary**: #00bcd4 (Cyan)
- **Accent**: #009688 (Teal)
- **Gold**: #ffd700 (Premium color)
- **Dark Background**: #0f172a
- **Light Background**: #f8fffe

---

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- Protected API endpoints
- CSRF protection via session
- Secure cookie handling

---

## 📊 Database Relations

```
Users (1) ──── (M) Favorites ──── (1) Songs
  │                                    │
  └──── (1) Sessions              (1) Playlist Items ──── (M) Playlists ──── (1) Users
```

---

## 🚀 Future Enhancement Ideas

1. Payment integration (Stripe/PayPal)
2. Social sharing features
3. Collaborative playlists
4. Song recommendations based on listening history
5. User ratings and reviews
6. Podcast support
7. Offline downloading for premium users
8. Social login (Google, Facebook)
9. Advanced analytics dashboard
10. Community features (friend requests, sharing)

---

## 📞 Support

For issues or questions about the implementation, check the browser console (F12) for detailed error messages.

---

## 📄 License

This project is created for educational purposes.

---

**Made with ❤️ for your music streaming needs! 🎵**

**✨ Premium Feature Status: ACTIVE ✨**
