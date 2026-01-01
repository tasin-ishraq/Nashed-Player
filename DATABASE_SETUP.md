# 🗄️ Database Setup & API Documentation

## 📊 Database Schema

### Step-by-Step Setup Instructions

#### **Step 1: Open MySQL Command Line or MySQL Workbench**

```bash
# Using MySQL CLI
mysql -u root -p
```

#### **Step 2: Execute the Following SQL Commands**

```sql
-- ============================================================
-- CREATE DATABASE
-- ============================================================
CREATE DATABASE IF NOT EXISTS media_player_db;
USE media_player_db;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  is_premium INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SONGS TABLE (CRUCIAL: includes is_premium field)
-- ============================================================
CREATE TABLE IF NOT EXISTS songs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  artist VARCHAR(255) NOT NULL,
  filename VARCHAR(255) NOT NULL UNIQUE,
  cover VARCHAR(255) DEFAULT 'default.jpg',
  is_premium INT DEFAULT 0,  -- 0 = Free, 1 = Premium
  duration INT,
  genre VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- FAVORITES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  song_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_favorite (user_id, song_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PLAYLISTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS playlists (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PLAYLIST ITEMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS playlist_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  position INT,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- CREATE INDICES FOR BETTER PERFORMANCE
-- ============================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_songs_premium ON songs(is_premium);
CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_song ON favorites(song_id);
CREATE INDEX idx_playlists_user ON playlists(user_id);
CREATE INDEX idx_playlist_items_playlist ON playlist_items(playlist_id);

-- ============================================================
-- INSERT SAMPLE SONGS (MIX OF FREE AND PREMIUM)
-- ============================================================
INSERT INTO songs (title, artist, filename, cover, is_premium, genre, description) VALUES
  ('Hasbi Rabbi', 'Maher Zain', 'hasbi-rabbi.mp3', 'Hasbi Rabbi Cover.jpg', 0, 'Nasheeds', 'A beautiful and soothing Islamic song'),
  ('Kun Faya Kun', 'A.R. Rahman', 'kun-faya-kun.mp3', 'Kun faya Kun Cover.jpg', 1, 'Nasheeds', 'Premium exclusive - Spiritual Islamic masterpiece'),
  ('Muhammad Nabina', 'Various Artists', 'muhammad-nabina.mp3', 'Muhammad Nabina Cover.jpg', 0, 'Nasheeds', 'Tribute to Prophet Muhammad'),
  ('Tasbih', 'Maher Zain', 'tasbih.mp3', 'Tasbih Cover.jpg', 1, 'Nasheeds', 'Premium exclusive - Spiritual meditation'),
  ('Forgive Me Allah', 'Dua Lipa', 'forgive-me.mp3', 'Forgive me Allah Cover.jpg', 0, 'Nasheeds', 'Repentance and spiritual awakening'),
  ('Ya Nabi Salam Alayka', 'Various Artists', 'ya-nabi.mp3', 'Ya Nabi Salam Alayka Cover.jpg', 1, 'Nasheeds', 'Premium exclusive - Peace upon the Prophet'),
  ('Rahmatun Lil Alemeen', 'Maher Zain', 'rahmatan.mp3', 'Rahmatun Lil Alemeen Cover.jpg', 0, 'Nasheeds', 'Mercy for all the worlds'),
  ('Kun Anta', 'Aminé', 'kun-anta.mp3', 'Kun Anta Cover.jpg', 1, 'Nasheeds', 'Premium exclusive - Be yourself'),
  ('Maula Ya Salli', 'Kharijah', 'maula.mp3', 'maula ya salli cover.jpg', 0, 'Nasheeds', 'Traditional Islamic devotion');

-- ============================================================
-- VERIFY SETUP
-- ============================================================
SELECT 'Tables Created Successfully!' as Status;
SELECT COUNT(*) as Total_Songs FROM songs;
SELECT COUNT(*) as Premium_Songs FROM songs WHERE is_premium = 1;
SELECT COUNT(*) as Free_Songs FROM songs WHERE is_premium = 0;
```

---

## 🔗 API ENDPOINTS

### Authentication Endpoints

#### **POST /signup**
Register a new user
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "securepass123"
}
```
**Response**: Redirect to `/login.html`

#### **POST /login**
User login
```json
{
  "identifier": "johndoe or john@example.com",
  "password": "securepass123"
}
```
**Response**: Sets session and redirects to `/main.html`

#### **GET /guest**
Login as guest user
**Response**: Redirect to `/main.html`

#### **GET /logout**
Logout current user
**Response**: Redirect to `/`

---

### User Endpoints

#### **GET /api/user**
Get current user information
**Response**:
```json
{
  "id": 1,
  "username": "johndoe",
  "is_guest": false,
  "is_premium": false
}
```

#### **POST /upgrade**
Upgrade user to premium (requires authentication)
**Response**: Updates `is_premium = 1` and redirects to `/main.html`

---

### Songs Endpoints

#### **GET /api/songs**
Get all songs (free songs for free users, all songs for premium users)
**Response**:
```json
[
  {
    "id": 1,
    "title": "Hasbi Rabbi",
    "artist": "Maher Zain",
    "filename": "hasbi-rabbi.mp3",
    "cover": "Hasbi Rabbi Cover.jpg",
    "is_premium": 0
  },
  {
    "id": 2,
    "title": "Kun Faya Kun",
    "artist": "A.R. Rahman",
    "filename": "kun-faya-kun.mp3",
    "cover": "Kun faya Kun Cover.jpg",
    "is_premium": 1
  }
]
```

#### **GET /api/premium-songs**
Get only premium songs (premium users only)
**Authentication**: Required + Premium
**Response**: Array of premium songs

---

### Favorites Endpoints

#### **POST /api/favorites**
Add song to favorites
**Authentication**: Required
```json
{
  "song_id": 1
}
```
**Response**:
```json
{
  "success": true
}
```

#### **POST /api/toggle-favorite**
Toggle favorite status (add or remove)
**Authentication**: Required
```json
{
  "song_id": 1
}
```
**Response**:
```json
{
  "success": true,
  "is_favorite": true
}
```

---

### Playlists Endpoints

#### **GET /api/playlists**
Get all playlists for current user
**Authentication**: Required
**Response**:
```json
[
  {
    "id": 1,
    "name": "My Favorites",
    "user_id": 1,
    "created_at": "2024-01-01T10:00:00Z"
  }
]
```

#### **POST /api/playlists**
Create new playlist
**Authentication**: Required
```json
{
  "name": "My Favorites"
}
```
**Response**:
```json
{
  "success": true
}
```

---

## 🛡️ Authentication Middleware

### `requireAuth(req, res, next)`
Ensures user is logged in (not guest)
- ✅ Logged-in users (free or premium)
- ❌ Guest users
- ❌ Not logged in

### `requirePremium(req, res, next)`
Ensures user is premium
- ✅ Premium users only
- ❌ Free users
- ❌ Guest users

---

## 🔍 Premium Logic Flow

```
User Requests Songs (/api/songs)
    ↓
Check User Status
    ↓
    ├─→ Premium? → Return ALL songs (free + premium)
    ├─→ Free?     → Return ONLY free songs
    └─→ Guest?    → Return ONLY free songs
    ↓
Frontend Renders
    ├─→ Premium songs: Show badge "👑 PREMIUM"
    ├─→ Free songs:    Show badge "🆓 FREE"
    ├─→ Non-premium trying to play premium: LOCKED 🔒
    └─→ Premium can play all songs: ✅ UNLOCK
```

---

## 🧪 Testing the Premium Feature

### Test Case 1: Free User
1. Sign up with a new account
2. See free songs only
3. Try to play a premium song → See lock icon
4. Click upgrade → Modal appears
5. Click upgrade → User becomes premium

### Test Case 2: Premium User
1. Login as premium user (run: `UPDATE users SET is_premium = 1 WHERE id = 1;`)
2. See all songs (free + premium)
3. Premium badge visible in sidebar
4. Can play any song
5. No upgrade button visible

### Test Case 3: Guest User
1. Click "Continue as Guest"
2. Can play free songs
3. Premium songs locked
4. No upgrade button visible
5. Can't use favorites/playlists

---

## 📈 Performance Optimization

### Indices Created:
- `idx_users_email` - Fast email lookups
- `idx_users_username` - Fast username lookups
- `idx_songs_premium` - Quick premium filtering
- `idx_favorites_user` - Fast user favorites retrieval
- `idx_playlists_user` - Quick playlist retrieval

### Query Optimization:
```sql
-- Good - Uses index
SELECT * FROM songs WHERE is_premium = 1 ORDER BY title ASC;

-- Good - Uses primary key
SELECT * FROM users WHERE id = 1;

-- Good - Uses unique index
SELECT * FROM users WHERE email = 'user@example.com';
```

---

## ⚠️ Important Notes

1. **is_premium Field**: Crucial for premium functionality
2. **Password Hashing**: Always use bcrypt for passwords
3. **Session Security**: Set strong SESSION_SECRET in .env
4. **SQL Injection**: Never concatenate user input in queries
5. **CORS**: If frontend and backend on different domains, configure CORS

---

**Database setup completed! 🎉 Your premium music player is ready to go!** 🎵
