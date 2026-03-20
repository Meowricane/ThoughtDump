# ThoughtDump 💭

An anonymous social platform where users can share thoughts without authentication or personal information.

## Features

✨ **Anonymous Posting** - No login required, completely anonymous
- Auto-generated random usernames (e.g., "AnonBravePhoenix42")
- Session-based identity that persists per user
- Generate new identity anytime

📝 **Posting System**
- Text input with 500-character limit
- Real-time character counter
- Tag system (#rant, #advice, etc.)
- Timestamps for all posts

❤️ **Like System**
- Like posts with one click
- Like count updates in real-time
- Prevent duplicate likes per session

💬 **Comments**
- Add comments to any post
- View all comments in a modal
- Anonymous commenting with same username as post

🌙 **Dark Mode**
- Toggle dark/light mode
- Preference saved to localStorage
- Smooth transitions

🎨 **Modern UI**
- Clean, card-based design
- Responsive layout (mobile-friendly)
- Twitter/Reddit hybrid aesthetic
- Smooth animations

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Storage:** In-memory (with sample data persistence)
- **Database:** None required (perfect for simple deployments)

## Project Structure

```
ThoughtDump/
├── server.js              # Express backend server
├── package.json           # Dependencies
├── public/
│   ├── index.html        # Main HTML page
│   ├── styles.css        # Styling with dark mode
│   └── script.js         # Frontend logic
└── README.md             # This file
```

## Installation & Setup

### Requirements
- **Node.js** (v14+) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

### Step 1: Navigate to Project Directory
```bash
cd ThoughtDump
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- `express` - Web framework
- `cors` - Cross-origin resource sharing

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
🚀 ThoughtDump server running on http://localhost:3000
📝 Open your browser and go to http://localhost:3000
```

### Step 4: Open in Browser
Go to: **http://localhost:3000**

That's it! 🎉

## How to Use

### 1. **Share a Thought**
   - Type your thought in the text area (max 500 characters)
   - (Optional) Add tags like `#rant` or `#advice`
   - Click "Post" button
   - Your post appears at the top of the feed

### 2. **Like Posts**
   - Click the ❤️ button on any post to like it
   - Like count updates in real-time
   - Can only like once per session per post

### 3. **Comment on Posts**
   - Click the 💬 button on any post
   - Write your comment in the modal
   - Submit and see it appear instantly

### 4. **Change Identity**
   - Click "New Identity" button in the header
   - Get a fresh anonymous username
   - Your previous likes are cleared

### 5. **Toggle Dark Mode**
   - Click "🌙 Toggle Dark Mode" in the footer
   - Your preference is saved automatically

### 6. **Use Tags**
   - Click on any tag to add it to your next post
   - Tags help organize thoughts by category

## API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a new post
- `DELETE /api/posts/:id` - Delete a post

### Likes
- `PUT /api/posts/:id/like` - Like a post

### Comments
- `GET /api/posts/:id/comments` - Get comments for a post
- `POST /api/posts/:id/comments` - Add a comment to a post

## Features Implemented

### Core Features
- ✅ Anonymous posting without authentication
- ✅ Random username generation
- ✅ Character limit (500 chars)
- ✅ Post feed in reverse chronological order
- ✅ Like/unlike system with counts
- ✅ Real-time updates
- ✅ Responsive design
- ✅ Dark mode toggle

### Extra Features
- ✅ Comments system per post
- ✅ Tag system (#rant, #advice, etc.)
- ✅ Click tags to add to next post
- ✅ Time-since formatting (e.g., "2h ago")
- ✅ Session-persistent username
- ✅ Session-persistent likes
- ✅ XSS protection (HTML escaping)
- ✅ Keyboard shortcut (Ctrl+Enter to post)

## Sample Data

The server starts with 2 sample posts to show how the platform works:
- A humorous post about penguin knees
- A programming-related question

Feel free to delete these and start fresh!

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Customization

### Change Character Limit
Edit [script.js](public/script.js) line 298:
```javascript
if (content.length > 500) {  // Change 500 to your limit
```

### Customize Random Usernames
Edit [script.js](public/script.js) in the `generateRandomUsername()` function:
```javascript
const adjectives = ['Happy', 'Quiet', ...]; // Add your own
const nouns = ['Tiger', 'Penguin', ...];   // Add your own
```

### Change Server Port
Edit [server.js](server.js) line 10:
```javascript
const PORT = 3000;  // Change to your port
```

### Modify Colors/Styling
Edit [styles.css](public/styles.css):
```css
:root {
  --accent-color: #007bff;  /* Change primary color */
  --bg-primary: #ffffff;     /* Change background */
}
```

## Troubleshooting

### "Port 3000 already in use"
Change the port in `server.js` and update API_BASE_URL in `script.js`

### "Cannot find module 'express'"
Run: `npm install`

### Page shows "Loading posts..." forever
- Check if server is running (you should see the 🚀 message)
- Verify browser console for errors (F12)
- Check if port 3000 is correct in both files

### Dark mode doesn't persist
Check if localStorage is enabled in your browser

## Performance Notes

- Posts are stored in-memory (cleared on server restart)
- Ideal for 100-1000 posts before needing database optimization
- All timestamps are server-side (prevents manipulation)
- XSS protection via HTML escaping

## Future Enhancements

Potential features for future versions:
- Database persistence (MongoDB, PostgreSQL)
- User moderation system
- Post search/filtering
- Trending tags
- Post collections/saves
- Real notification system
- Image/media support
- Admin dashboard

## License

MIT License - Feel free to use and modify!

## Support

If you encounter issues:
1. Check the browser console (F12) for errors
2. Verify Node.js is installed: `node --version`
3. Ensure you're in the correct directory
4. Try `npm install` again
5. Restart the server with `npm start`

---

**Made with ❤️ for anonymous thinkers everywhere** 💭
