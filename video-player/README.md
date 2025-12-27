# Modern Cross-Browser Video Player

A comprehensive, responsive video player built with vanilla JavaScript, HTML5, and CSS. Features a minimalist flat design with support for HLS/MP4 playback, multiple subtitles, user uploads, and multi-source video streaming.

## Features

### Core Functionality
- ✅ **Cross-Browser Compatible**: Works on all modern browsers
- ✅ **HLS & MP4 Support**: Plays both HLS (.m3u8) and MP4 videos
- ✅ **Multiple Video Sources**: Support for mirror/backup sources with quality switching
- ✅ **Remote Subtitles**: Load subtitles from URLs with multiple language support
- ✅ **User Subtitle Upload**: Upload .VTT or .SRT subtitle files
- ✅ **Full Playback Controls**: Play/pause, volume, seek, fullscreen
- ✅ **Skip Controls**: Rewind and fast-forward 15 seconds
- ✅ **Loading Animation**: Elegant spinner while video loads
- ✅ **Error Handling**: Graceful error messages and automatic source fallback
- ✅ **Keyboard Shortcuts**: Full keyboard control support

### Design
- 🎨 **Minimalist Flat Design**: Clean, modern aesthetic
- 🎨 **Neutral Color Palette**: Grayscale with subtle blue accents
- 🎨 **Consistent Iconography**: Simple, uniform SVG icons
- 🎨 **Grid-Based Alignment**: Organized, scalable layout
- 📱 **Fully Responsive**: Optimized for desktop, tablet, and mobile

## Installation

### Quick Start

1. **Download the files**:
   - `video-player.js`
   - `video-player.css`
   - `index.html` (example/demo)

2. **Include HLS.js** (for HLS support):
   ```html
   <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
   ```

3. **Include the player files**:
   ```html
   <link rel="stylesheet" href="video-player.css">
   <script src="video-player.js"></script>
   ```

4. **Create a container**:
   ```html
   <div id="videoPlayer"></div>
   ```

5. **Initialize the player**:
   ```javascript
   const player = new VideoPlayer('videoPlayer', {
       sources: [{
           src: 'https://example.com/video.m3u8',
           type: 'application/x-mpegURL',
           label: 'HD Quality'
       }],
       subtitles: [{
           src: 'https://example.com/subtitles-en.vtt',
           srclang: 'en',
           label: 'English'
       }],
       width: '100%',
       height: 'auto',
       autoplay: false
   });
   ```

## Usage

### Basic Example
```javascript
// Simple MP4 video
const player = new VideoPlayer('myPlayer', {
    sources: [{
        src: 'https://example.com/video.mp4',
        type: 'video/mp4',
        label: 'HD'
    }]
});
```

### Multiple Sources (Quality/Mirror Support)
```javascript
const player = new VideoPlayer('myPlayer', {
    sources: [
        {
            src: 'https://mirror1.com/video-1080p.m3u8',
            type: 'application/x-mpegURL',
            label: '1080p'
        },
        {
            src: 'https://mirror2.com/video-720p.mp4',
            type: 'video/mp4',
            label: '720p'
        },
        {
            src: 'https://mirror3.com/video-480p.mp4',
            type: 'video/mp4',
            label: '480p'
        }
    ]
});
```

### Multiple Subtitles
```javascript
const player = new VideoPlayer('myPlayer', {
    sources: [{
        src: 'https://example.com/video.m3u8',
        type: 'application/x-mpegURL',
        label: 'HD'
    }],
    subtitles: [
        {
            src: 'https://example.com/subtitles-en.vtt',
            srclang: 'en',
            label: 'English'
        },
        {
            src: 'https://example.com/subtitles-es.vtt',
            srclang: 'es',
            label: 'Español'
        },
        {
            src: 'https://example.com/subtitles-fr.vtt',
            srclang: 'fr',
            label: 'Français'
        }
    ]
});
```

### Dynamic Video Loading
```javascript
// Load a new video after initialization
player.loadVideo([{
    src: 'https://example.com/new-video.mp4',
    type: 'video/mp4',
    label: 'New Video'
}]);
```

## API Reference

### Constructor Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `sources` | Array | `[]` | Array of video source objects |
| `subtitles` | Array | `[]` | Array of subtitle objects |
| `width` | String | `'100%'` | Player width |
| `height` | String | `'auto'` | Player height |
| `autoplay` | Boolean | `false` | Auto-play video on load |
| `controls` | Boolean | `true` | Show player controls |

### Source Object

```javascript
{
    src: 'https://example.com/video.mp4',  // Video URL
    type: 'video/mp4',                      // MIME type
    label: 'HD'                             // Quality label
}
```

**Supported types:**
- `video/mp4` - MP4 videos
- `application/x-mpegURL` - HLS streams (.m3u8)
- `application/vnd.apple.mpegurl` - HLS streams (alternative)

### Subtitle Object

```javascript
{
    src: 'https://example.com/subtitles.vtt',  // Subtitle file URL
    srclang: 'en',                              // Language code
    label: 'English'                            // Display label
}
```

### Methods

| Method | Description |
|--------|-------------|
| `loadVideo(sources)` | Load new video sources |
| `togglePlay()` | Toggle play/pause |
| `skip(seconds)` | Skip forward/backward by seconds |
| `toggleMute()` | Mute/unmute audio |
| `toggleFullscreen()` | Enter/exit fullscreen |
| `destroy()` | Clean up and destroy player |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` or `K` | Play/Pause |
| `←` | Rewind 5 seconds |
| `→` | Fast forward 5 seconds |
| `J` | Rewind 10 seconds |
| `L` | Fast forward 10 seconds |
| `M` | Mute/Unmute |
| `F` | Fullscreen |
| `C` | Toggle subtitles menu |

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Opera (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

### HLS Support

- **Native HLS**: Safari (iOS/macOS)
- **HLS.js**: All other modern browsers

## Features in Detail

### User Subtitle Upload
Users can upload their own subtitle files (.VTT or .SRT) directly through the player interface:
1. Click the subtitles button
2. Select "Upload Subtitle File"
3. Choose a .vtt or .srt file
4. The subtitle will be automatically added and enabled

### Automatic Source Fallback
If a video source fails to load:
1. Player automatically tries the next source in the list
2. Shows error message if all sources fail
3. Graceful handling of network errors

### Loading States
- Smooth loading animation while video buffers
- Automatic hide when video is ready
- Visual feedback for all loading states

### Error Handling
- Clear error messages for users
- Automatic recovery attempts
- Fallback to alternative sources
- Developer-friendly console logging

## Customization

### Changing Colors
Edit `video-player.css` to customize colors:
```css
/* Primary accent color */
.vp-menu-item.vp-active {
    color: #4a9eff;  /* Change this */
}

/* Control buttons hover */
.vp-control-buttons button:hover {
    background: rgba(255, 255, 255, 0.15);  /* Change this */
}
```

### Changing Dimensions
```javascript
const player = new VideoPlayer('myPlayer', {
    sources: [...],
    width: '800px',    // Fixed width
    height: '450px'    // Fixed height
});
```

### Custom Controls
You can hide default controls and use your own:
```javascript
const player = new VideoPlayer('myPlayer', {
    sources: [...],
    controls: false    // Hide default controls
});

// Then use the API methods
document.getElementById('myPlayBtn').onclick = () => player.togglePlay();
```

## Dependencies

- **HLS.js** (optional, for HLS support in non-Safari browsers)
  - CDN: `https://cdn.jsdelivr.net/npm/hls.js@latest`
  - Only required if you want to play HLS streams in Chrome, Firefox, etc.

## File Structure

```
video-player/
├── index.html              # Demo/example page
├── video-player.js         # Main player JavaScript
├── video-player.css        # Player styles
└── README.md               # This file
```

## Integration Examples

### React
```jsx
import { useEffect, useRef } from 'react';
import './video-player.css';

function VideoPlayer() {
    const containerRef = useRef(null);
    const playerRef = useRef(null);
    
    useEffect(() => {
        playerRef.current = new window.VideoPlayer(containerRef.current.id, {
            sources: [{
                src: 'https://example.com/video.mp4',
                type: 'video/mp4',
                label: 'HD'
            }]
        });
        
        return () => {
            if (playerRef.current) {
                playerRef.current.destroy();
            }
        };
    }, []);
    
    return <div id="react-player" ref={containerRef}></div>;
}
```

### Vue
```vue
<template>
    <div id="vue-player"></div>
</template>

<script>
export default {
    mounted() {
        this.player = new VideoPlayer('vue-player', {
            sources: [{
                src: 'https://example.com/video.mp4',
                type: 'video/mp4',
                label: 'HD'
            }]
        });
    },
    beforeUnmount() {
        if (this.player) {
            this.player.destroy();
        }
    }
}
</script>

<style src="./video-player.css"></style>
```

## Performance

- **Lazy loading**: HLS.js only loads when needed
- **Efficient DOM manipulation**: Minimal reflows
- **Event delegation**: Optimized event handling
- **Memory management**: Proper cleanup of blob URLs and HLS instances

## Troubleshooting

### Video won't play
1. Check that the video URL is accessible
2. Verify the MIME type matches the video format
3. Check browser console for errors
4. Ensure HLS.js is loaded if using HLS streams

### Subtitles don't appear
1. Verify subtitle file is valid VTT format
2. Check that the subtitle URL is accessible
3. Ensure CORS headers are set on subtitle files
4. Check that subtitles are enabled in the menu

### HLS not working
1. Ensure HLS.js is included before video-player.js
2. Check that the m3u8 file is valid
3. Verify server CORS headers allow streaming

## License

MIT License - Feel free to use in any project!

## Credits

- Built with vanilla JavaScript (ES6+)
- Uses HLS.js for HLS support
- SVG icons for clean, scalable interface
- Inspired by modern video players (YouTube, Vimeo, etc.)

## Support

For issues or questions, please check:
1. This README for common solutions
2. Browser console for error messages
3. Network tab to verify resource loading

---

**Made with ❤️ for the modern web**
