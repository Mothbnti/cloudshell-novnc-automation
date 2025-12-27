# Advanced Video Player

A modern, cross-browser compatible, mobile-friendly video player with HLS and MP4 support, multiple subtitle tracks, and a minimalist design.

## Features

✨ **Video Playback**
- HLS (HTTP Live Streaming) support
- MP4 and other HTML5 video formats
- Multiple video sources/mirrors with easy switching
- Smooth source switching without losing playback position

🎬 **Playback Controls**
- Play/Pause
- Rewind 15 seconds
- Fast forward 15 seconds
- Volume control with mute toggle
- Seekable progress bar with buffering indicator
- Fullscreen mode
- Keyboard shortcuts support

📝 **Subtitle Features**
- Multiple subtitle tracks support
- User-uploadable subtitles (.vtt format)
- Enable/disable subtitles
- Multiple language support
- Remote subtitle loading

🎨 **Design**
- Minimalist flat design
- Clean, modern aesthetic
- Responsive and mobile-friendly
- Touch-friendly controls
- Auto-hiding controls on inactivity
- Loading animation
- Error handling with retry option

⚡ **Performance**
- Lightweight and fast
- Cross-browser compatible
- No heavy dependencies (uses native Video.js for HLS)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Installation

### Option 1: Direct Include

Simply include the files in your HTML:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Video Player</title>
    
    <!-- Include the CSS -->
    <link rel="stylesheet" href="player.css">
</head>
<body>
    <!-- Player Container -->
    <div id="myPlayer"></div>

    <!-- Include Video.js for HLS support -->
    <script src="https://vjs.zencdn.net/8.10.0/video.min.js"></script>
    
    <!-- Include the player script -->
    <script src="player.js"></script>
    
    <!-- Initialize the player -->
    <script>
        const player = new AdvancedVideoPlayer('myPlayer', {
            sources: [
                {
                    src: 'https://example.com/video.m3u8',
                    type: 'application/x-mpegURL',
                    label: 'HLS 1080p'
                },
                {
                    src: 'https://example.com/video.mp4',
                    type: 'video/mp4',
                    label: 'MP4 720p'
                }
            ],
            subtitles: [
                {
                    src: 'https://example.com/subtitles-en.vtt',
                    srclang: 'en',
                    label: 'English'
                },
                {
                    src: 'https://example.com/subtitles-es.vtt',
                    srclang: 'es',
                    label: 'Spanish'
                }
            ],
            poster: 'https://example.com/poster.jpg',
            autoplay: false,
            muted: false
        });
    </script>
</body>
</html>
```

### Option 2: Module Import

```javascript
import AdvancedVideoPlayer from './player.js';

const player = new AdvancedVideoPlayer('playerId', options);
```

## API Reference

### Constructor

```javascript
new AdvancedVideoPlayer(containerId, options)
```

**Parameters:**

- `containerId` (string): The ID of the HTML element where the player will be rendered
- `options` (object): Configuration options

### Options Object

```javascript
{
    sources: [
        {
            src: string,        // Video URL
            type: string,       // MIME type ('video/mp4', 'application/x-mpegURL', etc.)
            label: string       // Display label for quality selector
        }
    ],
    subtitles: [
        {
            src: string,        // Subtitle file URL (.vtt format)
            srclang: string,    // Language code ('en', 'es', etc.)
            label: string       // Display label
        }
    ],
    poster: string,             // Poster image URL
    autoplay: boolean,          // Auto-play on load (default: false)
    muted: boolean              // Start muted (default: false)
}
```

### Methods

#### `loadVideo(sources, subtitles)`
Load a new video with sources and optional subtitles.

```javascript
player.loadVideo([
    {
        src: 'https://example.com/new-video.mp4',
        type: 'video/mp4',
        label: 'HD'
    }
], [
    {
        src: 'https://example.com/subs.vtt',
        srclang: 'en',
        label: 'English'
    }
]);
```

#### `switchSource(index)`
Switch to a different video source/quality.

```javascript
player.switchSource(1); // Switch to second source
```

#### `addSubtitle(subtitle)`
Add a new subtitle track programmatically.

```javascript
player.addSubtitle({
    src: 'https://example.com/new-subs.vtt',
    srclang: 'fr',
    label: 'French'
});
```

#### `togglePlay()`
Toggle play/pause state.

```javascript
player.togglePlay();
```

#### `skipTime(seconds)`
Skip forward or backward by specified seconds.

```javascript
player.skipTime(15);  // Forward 15 seconds
player.skipTime(-15); // Backward 15 seconds
```

#### `toggleMute()`
Toggle mute state.

```javascript
player.toggleMute();
```

#### `setVolume(value)`
Set volume (0 to 1).

```javascript
player.setVolume(0.5); // Set volume to 50%
```

#### `toggleFullscreen()`
Toggle fullscreen mode.

```javascript
player.toggleFullscreen();
```

## Keyboard Shortcuts

- `Space` or `K` - Play/Pause
- `←` - Rewind 5 seconds
- `→` - Forward 5 seconds
- `↑` - Increase volume
- `↓` - Decrease volume
- `M` - Mute/Unmute
- `F` - Toggle fullscreen

## Subtitle Format

Subtitles must be in WebVTT (.vtt) format:

```
WEBVTT

00:00:00.000 --> 00:00:02.000
First subtitle

00:00:02.500 --> 00:00:05.000
Second subtitle
```

## Examples

### Basic MP4 Player

```javascript
const player = new AdvancedVideoPlayer('player', {
    sources: [
        {
            src: 'video.mp4',
            type: 'video/mp4',
            label: 'HD'
        }
    ]
});
```

### HLS Stream with Multiple Qualities

```javascript
const player = new AdvancedVideoPlayer('player', {
    sources: [
        {
            src: 'https://example.com/stream-1080p.m3u8',
            type: 'application/x-mpegURL',
            label: '1080p'
        },
        {
            src: 'https://example.com/stream-720p.m3u8',
            type: 'application/x-mpegURL',
            label: '720p'
        },
        {
            src: 'https://example.com/stream-480p.m3u8',
            type: 'application/x-mpegURL',
            label: '480p'
        }
    ],
    autoplay: true,
    muted: true
});
```

### With Multiple Subtitles

```javascript
const player = new AdvancedVideoPlayer('player', {
    sources: [
        {
            src: 'video.mp4',
            type: 'video/mp4',
            label: 'HD'
        }
    ],
    subtitles: [
        {
            src: 'subtitles/english.vtt',
            srclang: 'en',
            label: 'English'
        },
        {
            src: 'subtitles/spanish.vtt',
            srclang: 'es',
            label: 'Spanish'
        },
        {
            src: 'subtitles/french.vtt',
            srclang: 'fr',
            label: 'French'
        }
    ],
    poster: 'poster.jpg'
});
```

### Mirror Sources (Fallback)

```javascript
const player = new AdvancedVideoPlayer('player', {
    sources: [
        {
            src: 'https://mirror1.com/video.mp4',
            type: 'video/mp4',
            label: 'Mirror 1'
        },
        {
            src: 'https://mirror2.com/video.mp4',
            type: 'video/mp4',
            label: 'Mirror 2'
        },
        {
            src: 'https://mirror3.com/video.mp4',
            type: 'video/mp4',
            label: 'Mirror 3'
        }
    ]
});
```

## Customization

### CSS Variables

You can customize the player's appearance by overriding CSS styles:

```css
/* Custom color scheme */
.video-player-container {
    --primary-color: #007bff;
    --background-color: #000;
    --text-color: #fff;
}

/* Custom control button size */
.control-btn svg {
    width: 24px;
    height: 24px;
}

/* Custom progress bar color */
.progress-bar {
    background: linear-gradient(90deg, #ff6b6b, #4ecdc4);
}
```

### Styling the Settings Menu

```css
.settings-panel {
    background: rgba(30, 30, 30, 0.98);
    border-radius: 8px;
}

.settings-item:hover {
    background: rgba(255, 255, 255, 0.1);
}
```

## CORS Considerations

When loading videos and subtitles from different domains, ensure CORS headers are properly configured:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD
```

## Mobile Optimization

The player is fully responsive and touch-friendly:

- Touch gestures for seeking
- Mobile-optimized controls
- Adaptive button sizes
- Fullscreen support on iOS and Android

## Troubleshooting

### HLS not working
- Ensure Video.js CDN is loaded
- Check browser compatibility
- Verify CORS headers on streaming server

### Subtitles not appearing
- Ensure .vtt files are properly formatted
- Check CORS headers
- Verify subtitle file paths

### Video not loading
- Check console for errors
- Verify video URL is accessible
- Ensure correct MIME type is specified

## License

MIT License - Feel free to use in personal and commercial projects.

## Credits

Built with:
- Native HTML5 Video API
- Video.js for HLS support
- Modern ES6+ JavaScript
- CSS3 animations

## Support

For issues, questions, or contributions, please contact the developer.

