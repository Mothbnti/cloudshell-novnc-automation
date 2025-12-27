/**
 * Modern Cross-Browser Video Player
 * Supports HLS, MP4, multiple subtitles, and user uploads
 */

class VideoPlayer {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`Container with id "${containerId}" not found`);
        }
        
        this.options = {
            sources: options.sources || [],
            subtitles: options.subtitles || [],
            width: options.width || '100%',
            height: options.height || 'auto',
            autoplay: options.autoplay || false,
            controls: options.controls !== false
        };
        
        this.currentSourceIndex = 0;
        this.hls = null;
        this.userSubtitles = [];
        this.isLoading = false;
        this.hasError = false;
        
        this.init();
    }
    
    init() {
        this.createPlayerStructure();
        this.attachEventListeners();
        if (this.options.sources.length > 0) {
            this.loadVideo(this.options.sources);
        }
    }
    
    createPlayerStructure() {
        this.container.innerHTML = `
            <div class="vp-container">
                <div class="vp-video-wrapper">
                    <video class="vp-video"></video>
                    
                    <!-- Loading Overlay -->
                    <div class="vp-loading">
                        <div class="vp-spinner"></div>
                        <div class="vp-loading-text">Loading video...</div>
                    </div>
                    
                    <!-- Error Overlay -->
                    <div class="vp-error">
                        <div class="vp-error-icon">⚠</div>
                        <div class="vp-error-message">Video unavailable</div>
                        <div class="vp-error-details">The video could not be loaded. Please try another source.</div>
                    </div>
                    
                    <!-- Big Play Button -->
                    <button class="vp-big-play" aria-label="Play">
                        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </button>
                </div>
                
                <!-- Controls -->
                <div class="vp-controls">
                    <div class="vp-progress-bar">
                        <div class="vp-progress-filled"></div>
                        <div class="vp-progress-handle"></div>
                    </div>
                    
                    <div class="vp-control-buttons">
                        <div class="vp-left-controls">
                            <button class="vp-play-pause" aria-label="Play">
                                <svg class="vp-play-icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                                <svg class="vp-pause-icon" viewBox="0 0 24 24" style="display:none;"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                            </button>
                            
                            <button class="vp-rewind" aria-label="Rewind 15 seconds">
                                <svg viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
                                <span>15</span>
                            </button>
                            
                            <button class="vp-forward" aria-label="Forward 15 seconds">
                                <svg viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
                                <span>15</span>
                            </button>
                            
                            <div class="vp-volume-control">
                                <button class="vp-volume-btn" aria-label="Mute">
                                    <svg class="vp-volume-high" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                                    <svg class="vp-volume-muted" viewBox="0 0 24 24" style="display:none;"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
                                </button>
                                <div class="vp-volume-slider">
                                    <div class="vp-volume-filled"></div>
                                    <div class="vp-volume-handle"></div>
                                </div>
                            </div>
                            
                            <div class="vp-time">
                                <span class="vp-time-current">0:00</span>
                                <span class="vp-time-separator">/</span>
                                <span class="vp-time-duration">0:00</span>
                            </div>
                        </div>
                        
                        <div class="vp-right-controls">
                            <button class="vp-subtitles-btn" aria-label="Subtitles">
                                <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 12h4v2H4v-2zm10 6H4v-2h10v2zm6 0h-4v-2h4v2zm0-4H10v-2h10v2z"/></svg>
                            </button>
                            
                            <button class="vp-quality-btn" aria-label="Quality">
                                <svg viewBox="0 0 24 24"><path d="M19.5 3h-15c-.83 0-1.5.67-1.5 1.5v15c0 .83.67 1.5 1.5 1.5h15c.83 0 1.5-.67 1.5-1.5v-15c0-.83-.67-1.5-1.5-1.5zm-3.43 11.5h-1.12l-1.58-2.47h-.02v2.47h-1.26V9.45h1.26v2.4h.02l1.53-2.4h1.14l-1.69 2.54 1.72 2.51z"/></svg>
                            </button>
                            
                            <button class="vp-fullscreen" aria-label="Fullscreen">
                                <svg class="vp-fullscreen-enter" viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
                                <svg class="vp-fullscreen-exit" viewBox="0 0 24 24" style="display:none;"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Settings Menus -->
                <div class="vp-menu vp-subtitles-menu">
                    <div class="vp-menu-header">
                        <span>Subtitles</span>
                    </div>
                    <div class="vp-menu-content">
                        <button class="vp-menu-item" data-value="off">Off</button>
                        <div class="vp-menu-divider"></div>
                        <label class="vp-menu-item vp-upload-subtitle">
                            <svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>
                            Upload Subtitle File
                            <input type="file" accept=".vtt,.srt" style="display:none;">
                        </label>
                    </div>
                </div>
                
                <div class="vp-menu vp-quality-menu">
                    <div class="vp-menu-header">
                        <span>Quality</span>
                    </div>
                    <div class="vp-menu-content">
                        <!-- Quality options will be added dynamically -->
                    </div>
                </div>
            </div>
        `;
        
        // Get references to elements
        this.video = this.container.querySelector('.vp-video');
        this.videoWrapper = this.container.querySelector('.vp-video-wrapper');
        this.loadingOverlay = this.container.querySelector('.vp-loading');
        this.errorOverlay = this.container.querySelector('.vp-error');
        this.bigPlayBtn = this.container.querySelector('.vp-big-play');
        this.controls = this.container.querySelector('.vp-controls');
        this.progressBar = this.container.querySelector('.vp-progress-bar');
        this.progressFilled = this.container.querySelector('.vp-progress-filled');
        this.playPauseBtn = this.container.querySelector('.vp-play-pause');
        this.rewindBtn = this.container.querySelector('.vp-rewind');
        this.forwardBtn = this.container.querySelector('.vp-forward');
        this.volumeBtn = this.container.querySelector('.vp-volume-btn');
        this.volumeSlider = this.container.querySelector('.vp-volume-slider');
        this.volumeFilled = this.container.querySelector('.vp-volume-filled');
        this.timeCurrent = this.container.querySelector('.vp-time-current');
        this.timeDuration = this.container.querySelector('.vp-time-duration');
        this.subtitlesBtn = this.container.querySelector('.vp-subtitles-btn');
        this.qualityBtn = this.container.querySelector('.vp-quality-btn');
        this.fullscreenBtn = this.container.querySelector('.vp-fullscreen');
        this.subtitlesMenu = this.container.querySelector('.vp-subtitles-menu');
        this.qualityMenu = this.container.querySelector('.vp-quality-menu');
        
        // Set dimensions
        this.container.style.width = this.options.width;
        if (this.options.height !== 'auto') {
            this.container.style.height = this.options.height;
        }
    }

    attachEventListeners() {
        // Play/Pause
        this.bigPlayBtn.addEventListener('click', () => this.togglePlay());
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('click', () => this.togglePlay());
        
        // Video events
        this.video.addEventListener('loadstart', () => this.showLoading());
        this.video.addEventListener('canplay', () => this.hideLoading());
        this.video.addEventListener('playing', () => {
            this.hideLoading();
            this.hideError();
            this.updatePlayPauseIcon(true);
        });
        this.video.addEventListener('pause', () => this.updatePlayPauseIcon(false));
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('loadedmetadata', () => this.updateDuration());
        this.video.addEventListener('error', (e) => this.handleVideoError(e));
        this.video.addEventListener('volumechange', () => this.updateVolumeIcon());
        
        // Progress bar
        this.progressBar.addEventListener('click', (e) => this.seek(e));
        this.progressBar.addEventListener('mousedown', () => this.progressBar.classList.add('vp-seeking'));
        document.addEventListener('mouseup', () => this.progressBar.classList.remove('vp-seeking'));
        
        // Rewind and Forward
        this.rewindBtn.addEventListener('click', () => this.skip(-15));
        this.forwardBtn.addEventListener('click', () => this.skip(15));
        
        // Volume
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('click', (e) => this.setVolume(e));
        
        // Subtitles
        this.subtitlesBtn.addEventListener('click', () => this.toggleMenu(this.subtitlesMenu));
        
        // Quality
        this.qualityBtn.addEventListener('click', () => this.toggleMenu(this.qualityMenu));
        
        // Fullscreen
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        document.addEventListener('fullscreenchange', () => this.updateFullscreenIcon());
        
        // Close menus when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.vp-menu') && !e.target.closest('.vp-subtitles-btn') && !e.target.closest('.vp-quality-btn')) {
                this.closeAllMenus();
            }
        });
        
        // Subtitle file upload
        const uploadInput = this.container.querySelector('.vp-upload-subtitle input');
        uploadInput.addEventListener('change', (e) => this.handleSubtitleUpload(e));
        
        // Keyboard controls
        this.container.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Hide controls on mouse inactivity
        let controlsTimeout;
        const showControls = () => {
            this.controls.classList.add('vp-visible');
            clearTimeout(controlsTimeout);
            controlsTimeout = setTimeout(() => {
                if (!this.video.paused) {
                    this.controls.classList.remove('vp-visible');
                }
            }, 3000);
        };
        
        this.videoWrapper.addEventListener('mousemove', showControls);
        this.videoWrapper.addEventListener('touchstart', showControls);
        this.controls.classList.add('vp-visible');
    }
    
    loadVideo(sources) {
        this.showLoading();
        this.hideError();
        this.options.sources = sources;
        this.currentSourceIndex = 0;
        
        const source = sources[this.currentSourceIndex];
        this.loadSource(source);
        this.updateQualityMenu();
        this.loadSubtitles(this.options.subtitles);
    }
    
    loadSource(source) {
        // Clean up previous HLS instance
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }
        
        // Clear existing sources
        while (this.video.firstChild) {
            this.video.removeChild(this.video.firstChild);
        }
        
        if (source.type === 'application/x-mpegURL' || source.type === 'application/vnd.apple.mpegurl') {
            // HLS stream
            if (Hls.isSupported()) {
                this.hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: false,
                });
                
                this.hls.loadSource(source.src);
                this.hls.attachMedia(this.video);
                
                this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    if (this.options.autoplay) {
                        this.video.play().catch(e => console.log('Autoplay prevented:', e));
                    }
                });
                
                this.hls.on(Hls.Events.ERROR, (event, data) => {
                    if (data.fatal) {
                        this.handleHLSError(data);
                    }
                });
            } else if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
                // Native HLS support (Safari)
                this.video.src = source.src;
                this.video.addEventListener('loadedmetadata', () => {
                    if (this.options.autoplay) {
                        this.video.play().catch(e => console.log('Autoplay prevented:', e));
                    }
                });
            } else {
                this.showError('HLS not supported in this browser');
            }
        } else {
            // Regular MP4 or other formats
            this.video.src = source.src;
            if (this.options.autoplay) {
                this.video.play().catch(e => console.log('Autoplay prevented:', e));
            }
        }
    }
    
    handleHLSError(data) {
        switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
                console.error('Network error');
                if (this.currentSourceIndex < this.options.sources.length - 1) {
                    this.currentSourceIndex++;
                    this.loadSource(this.options.sources[this.currentSourceIndex]);
                } else {
                    this.showError('Network error: Could not load video');
                }
                break;
            case Hls.ErrorTypes.MEDIA_ERROR:
                console.error('Media error, trying to recover');
                this.hls.recoverMediaError();
                break;
            default:
                this.showError('Fatal error: Could not load video');
                break;
        }
    }
    
    loadSubtitles(subtitles) {
        // Remove existing tracks
        const tracks = this.video.querySelectorAll('track');
        tracks.forEach(track => track.remove());
        
        // Add remote subtitles
        if (subtitles && subtitles.length > 0) {
            subtitles.forEach((subtitle, index) => {
                const track = document.createElement('track');
                track.kind = 'subtitles';
                track.label = subtitle.label;
                track.srclang = subtitle.srclang;
                track.src = subtitle.src;
                track.default = index === 0;
                this.video.appendChild(track);
            });
        }
        
        this.updateSubtitlesMenu();
    }
    
    handleSubtitleUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            let vttContent = content;
            
            // Convert SRT to VTT if necessary
            if (file.name.endsWith('.srt')) {
                vttContent = this.convertSRTtoVTT(content);
            }
            
            // Create blob URL
            const blob = new Blob([vttContent], { type: 'text/vtt' });
            const url = URL.createObjectURL(blob);
            
            // Add track
            const track = document.createElement('track');
            track.kind = 'subtitles';
            track.label = file.name.replace(/\.(vtt|srt)$/, '');
            track.srclang = 'user';
            track.src = url;
            this.video.appendChild(track);
            
            this.userSubtitles.push({ url, file: file.name });
            this.updateSubtitlesMenu();
            
            // Enable the newly added track
            const textTracks = this.video.textTracks;
            for (let i = 0; i < textTracks.length; i++) {
                textTracks[i].mode = i === textTracks.length - 1 ? 'showing' : 'hidden';
            }
            
            this.closeAllMenus();
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    }
    
    convertSRTtoVTT(srt) {
        // Basic SRT to VTT conversion
        let vtt = 'WEBVTT\n\n';
        const lines = srt.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            // Replace comma with dot in timestamps
            if (line.match(/\d{2}:\d{2}:\d{2},\d{3}/)) {
                vtt += line.replace(',', '.') + '\n';
            } else if (line === '' || !isNaN(line)) {
                vtt += line + '\n';
            } else {
                vtt += line + '\n';
            }
        }
        
        return vtt;
    }

    updateSubtitlesMenu() {
        const menuContent = this.subtitlesMenu.querySelector('.vp-menu-content');
        const offButton = menuContent.querySelector('[data-value="off"]');
        const divider = menuContent.querySelector('.vp-menu-divider');
        const uploadLabel = menuContent.querySelector('.vp-upload-subtitle');
        
        // Clear existing subtitle buttons
        const existingButtons = menuContent.querySelectorAll('.vp-menu-item:not([data-value="off"]):not(.vp-upload-subtitle)');
        existingButtons.forEach(btn => btn.remove());
        
        // Add subtitle options
        const textTracks = this.video.textTracks;
        for (let i = 0; i < textTracks.length; i++) {
            const track = textTracks[i];
            const button = document.createElement('button');
            button.className = 'vp-menu-item';
            button.textContent = track.label;
            button.dataset.trackIndex = i;
            
            button.addEventListener('click', () => {
                for (let j = 0; j < textTracks.length; j++) {
                    textTracks[j].mode = j === i ? 'showing' : 'hidden';
                }
                this.updateSubtitlesMenuActive();
                this.closeAllMenus();
            });
            
            menuContent.insertBefore(button, uploadLabel);
        }
        
        // Off button handler
        offButton.onclick = () => {
            for (let i = 0; i < textTracks.length; i++) {
                textTracks[i].mode = 'hidden';
            }
            this.updateSubtitlesMenuActive();
            this.closeAllMenus();
        };
        
        this.updateSubtitlesMenuActive();
    }
    
    updateSubtitlesMenuActive() {
        const menuItems = this.subtitlesMenu.querySelectorAll('.vp-menu-item');
        const textTracks = this.video.textTracks;
        let hasActive = false;
        
        menuItems.forEach(item => {
            item.classList.remove('vp-active');
            
            if (item.dataset.value === 'off') {
                return;
            }
            
            if (item.dataset.trackIndex !== undefined) {
                const trackIndex = parseInt(item.dataset.trackIndex);
                if (textTracks[trackIndex] && textTracks[trackIndex].mode === 'showing') {
                    item.classList.add('vp-active');
                    hasActive = true;
                }
            }
        });
        
        if (!hasActive) {
            const offButton = this.subtitlesMenu.querySelector('[data-value="off"]');
            offButton.classList.add('vp-active');
        }
    }
    
    updateQualityMenu() {
        const menuContent = this.qualityMenu.querySelector('.vp-menu-content');
        menuContent.innerHTML = '';
        
        this.options.sources.forEach((source, index) => {
            const button = document.createElement('button');
            button.className = 'vp-menu-item';
            button.textContent = source.label || `Quality ${index + 1}`;
            
            if (index === this.currentSourceIndex) {
                button.classList.add('vp-active');
            }
            
            button.addEventListener('click', () => {
                if (index !== this.currentSourceIndex) {
                    const currentTime = this.video.currentTime;
                    const wasPlaying = !this.video.paused;
                    
                    this.currentSourceIndex = index;
                    this.loadSource(source);
                    
                    // Try to resume from same position
                    this.video.addEventListener('loadedmetadata', () => {
                        this.video.currentTime = currentTime;
                        if (wasPlaying) {
                            this.video.play().catch(e => console.log('Play prevented:', e));
                        }
                    }, { once: true });
                    
                    this.updateQualityMenu();
                }
                this.closeAllMenus();
            });
            
            menuContent.appendChild(button);
        });
    }
    
    togglePlay() {
        if (this.video.paused) {
            this.video.play().catch(e => console.log('Play prevented:', e));
        } else {
            this.video.pause();
        }
    }
    
    updatePlayPauseIcon(isPlaying) {
        const playIcon = this.playPauseBtn.querySelector('.vp-play-icon');
        const pauseIcon = this.playPauseBtn.querySelector('.vp-pause-icon');
        const bigPlayBtn = this.bigPlayBtn;
        
        if (isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            bigPlayBtn.style.display = 'none';
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            bigPlayBtn.style.display = 'flex';
        }
    }
    
    updateProgress() {
        const percent = (this.video.currentTime / this.video.duration) * 100;
        this.progressFilled.style.width = percent + '%';
        this.timeCurrent.textContent = this.formatTime(this.video.currentTime);
    }
    
    updateDuration() {
        this.timeDuration.textContent = this.formatTime(this.video.duration);
    }
    
    seek(e) {
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = percent * this.video.duration;
    }
    
    skip(seconds) {
        this.video.currentTime = Math.max(0, Math.min(this.video.currentTime + seconds, this.video.duration));
    }
    
    toggleMute() {
        this.video.muted = !this.video.muted;
        this.updateVolumeIcon();
    }
    
    setVolume(e) {
        const rect = this.volumeSlider.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        this.video.volume = Math.max(0, Math.min(percent, 1));
        this.video.muted = false;
        this.volumeFilled.style.width = (percent * 100) + '%';
    }
    
    updateVolumeIcon() {
        const highIcon = this.volumeBtn.querySelector('.vp-volume-high');
        const mutedIcon = this.volumeBtn.querySelector('.vp-volume-muted');
        
        if (this.video.muted || this.video.volume === 0) {
            highIcon.style.display = 'none';
            mutedIcon.style.display = 'block';
        } else {
            highIcon.style.display = 'block';
            mutedIcon.style.display = 'none';
        }
        
        this.volumeFilled.style.width = (this.video.volume * 100) + '%';
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.container.requestFullscreen().catch(err => {
                console.error('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    updateFullscreenIcon() {
        const enterIcon = this.fullscreenBtn.querySelector('.vp-fullscreen-enter');
        const exitIcon = this.fullscreenBtn.querySelector('.vp-fullscreen-exit');
        
        if (document.fullscreenElement) {
            enterIcon.style.display = 'none';
            exitIcon.style.display = 'block';
            this.container.classList.add('vp-fullscreen');
        } else {
            enterIcon.style.display = 'block';
            exitIcon.style.display = 'none';
            this.container.classList.remove('vp-fullscreen');
        }
    }
    
    toggleMenu(menu) {
        const isOpen = menu.classList.contains('vp-open');
        this.closeAllMenus();
        if (!isOpen) {
            menu.classList.add('vp-open');
        }
    }
    
    closeAllMenus() {
        const menus = this.container.querySelectorAll('.vp-menu');
        menus.forEach(menu => menu.classList.remove('vp-open'));
    }
    
    showLoading() {
        this.isLoading = true;
        this.loadingOverlay.style.display = 'flex';
    }
    
    hideLoading() {
        this.isLoading = false;
        this.loadingOverlay.style.display = 'none';
    }
    
    showError(message) {
        this.hasError = true;
        this.hideLoading();
        this.errorOverlay.style.display = 'flex';
        if (message) {
            this.errorOverlay.querySelector('.vp-error-details').textContent = message;
        }
    }
    
    hideError() {
        this.hasError = false;
        this.errorOverlay.style.display = 'none';
    }
    
    handleVideoError(e) {
        console.error('Video error:', e);
        
        // Try next source if available
        if (this.currentSourceIndex < this.options.sources.length - 1) {
            this.currentSourceIndex++;
            this.loadSource(this.options.sources[this.currentSourceIndex]);
        } else {
            this.showError('Video could not be loaded. Please check the source.');
        }
    }
    
    handleKeyboard(e) {
        switch(e.key) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.skip(-5);
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.skip(5);
                break;
            case 'j':
                e.preventDefault();
                this.skip(-10);
                break;
            case 'l':
                e.preventDefault();
                this.skip(10);
                break;
            case 'm':
                e.preventDefault();
                this.toggleMute();
                break;
            case 'f':
                e.preventDefault();
                this.toggleFullscreen();
                break;
            case 'c':
                e.preventDefault();
                this.toggleMenu(this.subtitlesMenu);
                break;
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
    
    destroy() {
        if (this.hls) {
            this.hls.destroy();
        }
        
        // Revoke blob URLs for user-uploaded subtitles
        this.userSubtitles.forEach(sub => {
            URL.revokeObjectURL(sub.url);
        });
        
        this.container.innerHTML = '';
    }
}
