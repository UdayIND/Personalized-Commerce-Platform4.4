# Home Page Demo GIF

## Instructions for Creating Home Page GIF

1. **Start the development server:**
   ```bash
   ./scripts/dev.sh
   ```

2. **Open the dashboard:**
   - Navigate to http://localhost:3000
   - Login with admin credentials

3. **Record the following sequence:**
   - Dashboard landing page overview
   - Product listings page
   - Search functionality (type in search box)
   - Navigation between sections
   - Any key features you want to highlight

4. **Recording specifications:**
   - Duration: 15-30 seconds
   - Resolution: 1280x720 or higher
   - Frame rate: 15-30 fps
   - File size: Keep under 2MB

5. **Save as:** `docs/screenshots/home.gif`

## What to Show
- Clean, modern UI design
- Fast loading times
- Responsive navigation
- Product search functionality
- Professional dashboard layout

## Tools for Recording
- **Mac:** QuickTime Player (File → New Screen Recording)
- **Windows:** Xbox Game Bar (Win + G)
- **Online:** Loom, Screencastify
- **Command line:** `ffmpeg` for screen recording

## Optimization
After recording, optimize the GIF:
```bash
# Using gifsicle (install with: brew install gifsicle)
gifsicle -O3 --colors 256 --lossy=80 home.gif -o home-optimized.gif
```
