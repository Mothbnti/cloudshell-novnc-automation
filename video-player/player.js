/**
 * Advanced Video Player
 * Features: HLS/MP4 support, multiple subtitles, user uploads, multiple sources
 */

class AdvancedVideoPlayer {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = options;
        this.currentSourceIndex = 0;
        this.userSubtitles = [];
        this.settingsOpen = false;
        this.currentView = 'main';
        
        this.init();
    }

    init() {
        this.createPlayerHTML();
        this.cacheElements();
        this.attachEventListeners();
        
        if (this.options.sources && this.options.sources.length > 0) {
            this.loadVideo(this.options.sources, this.options.subtitles || []);
        }
    }

    createPlayerHTML() {
        this.container.innerHTML = `
            <video class="video-element" playsinline></video>
            
            <!-- Loading Overlay -->
            <div class="loading-overlay">
                <div class="spinner"></div>
                <div class="loading-text">Loading video...</div>
            </div>
            
            <!-- Error Overlay -->
            <div class="error-overlay hidden">
                <div class="error-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                </div>
                <div class="error-title">Video Unavailable</div>
                <div class="error-message">The video could not be loaded. Please try again later.</div>
                <button class="error-retry">Retry</button>
            </div>
            
            <!-- Center Play Button -->
            <div class="center-play-btn">
                <svg viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            </div>
            
            <!-- Controls -->
            <div class="controls-container">
                <div class="progress-container">
                    <div class="buffered-bar"></div>
                    <div class="progress-bar"></div>
                    <div class="time-display">0:00</div>
                </div>
                
                <div class="controls-row">
                    <button class="control-btn play-pause" aria-label="Play/Pause">
                        <svg class="play-icon" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                        <svg class="pause-icon" viewBox="0 0 24 24" style="display: none;">
                            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                        </svg>
                    </button>
                    
                    <button class="control-btn rewind" aria-label="Rewind 15 seconds">
                        <svg viewBox="0 0 24 24">
                            <path d="M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z"/>
                            <text x="12" y="15" text-anchor="middle" font-size="6" fill="currentColor">15</text>
                        </svg>
                    </button>
                    
                    <button class="control-btn forward" aria-label="Forward 15 seconds">
                        <svg viewBox="0 0 24 24">
                            <path d="M12 5V1l5 5-5 5V7c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6h2c0 4.4-3.6 8-8 8s-8-3.6-8-8 3.6-8 8-8z"/>
                            <text x="12" y="15" text-anchor="middle" font-size="6" fill="currentColor">15</text>
                        </svg>
                    </button>
                    
                    <div class="time-info">
                        <span class="current-time">0:00</span> / <span class="duration">0:00</span>
                    </div>
                    
                    <div class="spacer"></div>
                    
                    <div class="volume-control">
                        <button class="control-btn volume-btn" aria-label="Mute/Unmute">
                            <svg class="volume-high-icon" viewBox="0 0 24 24">
                                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                            </svg>
                            <svg class="volume-muted-icon" viewBox="0 0 24 24" style="display: none;">
                                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                            </svg>
                        </button>
                        <div class="volume-slider">
                            <input type="range" min="0" max="100" value="100" aria-label="Volume">
                        </div>
                    </div>
                    
                    <div class="settings-menu">
                        <button class="control-btn settings-btn" aria-label="Settings">
                            <svg viewBox="0 0 24 24">
                                <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                            </svg>
                        </button>
                        
                        <div class="settings-panel">
                            <div class="settings-header">
                                <button class="settings-back" style="visibility: hidden;">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
                                    </svg>
                                </button>
                                <div class="settings-title">Settings</div>
                                <div style="width: 24px;"></div>
                            </div>
                            <ul class="settings-list"></ul>
                        </div>
                    </div>
                    
                    <button class="control-btn fullscreen-btn" aria-label="Fullscreen">
                        <svg class="fullscreen-enter-icon" viewBox="0 0 24 24">
                            <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                        </svg>
                        <svg class="fullscreen-exit-icon" viewBox="0 0 24 24" style="display: none;">
                            <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }

    cacheElements() {
        this.video = this.container.querySelector('.video-element');
        this.loadingOverlay = this.container.querySelector('.loading-overlay');
        this.errorOverlay = this.container.querySelector('.error-overlay');
        this.errorRetryBtn = this.container.querySelector('.error-retry');
        this.centerPlayBtn = this.container.querySelector('.center-play-btn');
        this.playPauseBtn = this.container.querySelector('.play-pause');
        this.playIcon = this.container.querySelector('.play-icon');
        this.pauseIcon = this.container.querySelector('.pause-icon');
        this.rewindBtn = this.container.querySelector('.rewind');
        this.forwardBtn = this.container.querySelector('.forward');
        this.volumeBtn = this.container.querySelector('.volume-btn');
        this.volumeHighIcon = this.container.querySelector('.volume-high-icon');
        this.volumeMutedIcon = this.container.querySelector('.volume-muted-icon');
        this.volumeSlider = this.container.querySelector('.volume-slider input');
        this.progressContainer = this.container.querySelector('.progress-container');
        this.progressBar = this.container.querySelector('.progress-bar');
        this.bufferedBar = this.container.querySelector('.buffered-bar');
        this.timeDisplay = this.container.querySelector('.time-display');
        this.currentTimeEl = this.container.querySelector('.current-time');
        this.durationEl = this.container.querySelector('.duration');
        this.settingsBtn = this.container.querySelector('.settings-btn');
        this.settingsPanel = this.container.querySelector('.settings-panel');
        this.settingsBack = this.container.querySelector('.settings-back');
        this.settingsList = this.container.querySelector('.settings-list');
        this.settingsTitle = this.container.querySelector('.settings-title');
        this.fullscreenBtn = this.container.querySelector('.fullscreen-btn');
        this.fullscreenEnterIcon = this.container.querySelector('.fullscreen-enter-icon');
        this.fullscreenExitIcon = this.container.querySelector('.fullscreen-exit-icon');
    }

    attachEventListeners() {
        // Video events
        this.video.addEventListener('loadstart', () => this.showLoading());
        this.video.addEventListener('canplay', () => this.hideLoading());
        this.video.addEventListener('error', () => this.showError());
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('progress', () => this.updateBuffered());
        this.video.addEventListener('loadedmetadata', () => this.updateDuration());
        this.video.addEventListener('volumechange', () => this.updateVolumeIcon());
        this.video.addEventListener('play', () => this.updatePlayState());
        this.video.addEventListener('pause', () => this.updatePlayState());
        this.video.addEventListener('ended', () => this.updatePlayState());

        // Control events
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.centerPlayBtn.addEventListener('click', () => this.togglePlay());
        this.rewindBtn.addEventListener('click', () => this.skipTime(-15));
        this.forwardBtn.addEventListener('click', () => this.skipTime(15));
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value / 100));
        this.progressContainer.addEventListener('click', (e) => this.seek(e));
        this.progressContainer.addEventListener('mousemove', (e) => this.showTimePreview(e));
        this.settingsBtn.addEventListener('click', () => this.toggleSettings());
        this.settingsBack.addEventListener('click', () => this.goBackSettings());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.errorRetryBtn.addEventListener('click', () => this.retryLoad());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Hide controls on inactivity
        let controlsTimer;
        this.container.addEventListener('mousemove', () => {
            this.container.classList.add('show-controls');
            clearTimeout(controlsTimer);
            controlsTimer = setTimeout(() => {
                if (!this.video.paused) {
                    this.container.classList.remove('show-controls');
                }
            }, 3000);
        });

        // Close settings when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.settingsPanel.contains(e.target) && !this.settingsBtn.contains(e.target)) {
                this.closeSettings();
            }
        });
    }

    loadVideo(sources, subtitles = []) {
        this.showLoading();
        this.hideError();
        
        // Remove old sources and tracks
        while (this.video.firstChild) {
            this.video.removeChild(this.video.firstChild);
        }

        this.options.sources = sources;
        this.currentSourceIndex = 0;

        // Add sources
        sources.forEach(source => {
            const sourceEl = document.createElement('source');
            sourceEl.src = source.src;
            sourceEl.type = source.type;
            this.video.appendChild(sourceEl);
        });

        // Add subtitle tracks
        this.addSubtitleTracks(subtitles);

        // Set poster if provided
        if (this.options.poster) {
            this.video.poster = this.options.poster;
        }

        // Load and play
        this.video.load();
        
        if (this.options.autoplay) {
            this.video.play().catch(e => console.log('Autoplay prevented:', e));
        }

        if (this.options.muted) {
            this.video.muted = true;
        }

        this.buildSettingsMenu();
    }

    addSubtitleTracks(subtitles) {
        subtitles.forEach((subtitle, index) => {
            const track = document.createElement('track');
            track.kind = 'subtitles';
            track.src = subtitle.src;
            track.srclang = subtitle.srclang;
            track.label = subtitle.label;
            if (index === 0) {
                track.default = true;
            }
            this.video.appendChild(track);
        });
    }

    addSubtitle(subtitle) {
        const track = document.createElement('track');
        track.kind = 'subtitles';
        track.src = subtitle.src;
        track.srclang = subtitle.srclang;
        track.label = subtitle.label;
        this.video.appendChild(track);
        this.buildSettingsMenu();
    }

    handleUserSubtitleUpload(file) {
        if (file && file.name.endsWith('.vtt')) {
            const url = URL.createObjectURL(file);
            const subtitle = {
                src: url,
                srclang: 'custom',
                label: file.name.replace('.vtt', '')
            };
            this.userSubtitles.push(subtitle);
            this.addSubtitle(subtitle);
        } else {
            alert('Please upload a valid .vtt subtitle file');
        }
    }

    switchSource(index) {
        if (index >= 0 && index < this.options.sources.length) {
            const currentTime = this.video.currentTime;
            const wasPlaying = !this.video.paused;
            
            this.currentSourceIndex = index;
            this.video.src = this.options.sources[index].src;
            this.video.load();
            
            this.video.addEventListener('loadedmetadata', () => {
                this.video.currentTime = currentTime;
                if (wasPlaying) {
                    this.video.play();
                }
            }, { once: true });
        }
    }

    togglePlay() {
        if (this.video.paused) {
            this.video.play();
        } else {
            this.video.pause();
        }
    }

    skipTime(seconds) {
        this.video.currentTime = Math.max(0, Math.min(this.video.duration, this.video.currentTime + seconds));
    }

    toggleMute() {
        this.video.muted = !this.video.muted;
    }

    setVolume(value) {
        this.video.volume = value;
        this.video.muted = false;
    }

    seek(e) {
        const rect = this.progressContainer.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = percent * this.video.duration;
    }

    showTimePreview(e) {
        const rect = this.progressContainer.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        const time = percent * this.video.duration;
        this.timeDisplay.textContent = this.formatTime(time);
        this.timeDisplay.style.left = `${e.clientX - rect.left}px`;
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.container.requestFullscreen();
            this.container.classList.add('fullscreen');
            this.fullscreenEnterIcon.style.display = 'none';
            this.fullscreenExitIcon.style.display = 'block';
        } else {
            document.exitFullscreen();
            this.container.classList.remove('fullscreen');
            this.fullscreenEnterIcon.style.display = 'block';
            this.fullscreenExitIcon.style.display = 'none';
        }
    }

    toggleSettings() {
        this.settingsOpen = !this.settingsOpen;
        if (this.settingsOpen) {
            this.settingsPanel.classList.add('active');
        } else {
            this.settingsPanel.classList.remove('active');
        }
    }

    closeSettings() {
        this.settingsOpen = false;
        this.settingsPanel.classList.remove('active');
        this.currentView = 'main';
        this.buildSettingsMenu();
    }

    goBackSettings() {
        this.currentView = 'main';
        this.buildSettingsMenu();
    }

    buildSettingsMenu() {
        this.settingsList.innerHTML = '';
        
        if (this.currentView === 'main') {
            this.settingsBack.style.visibility = 'hidden';
            this.settingsTitle.textContent = 'Settings';

            // Quality/Source selector
            if (this.options.sources && this.options.sources.length > 1) {
                const qualityItem = this.createSettingsItem('Quality', this.options.sources[this.currentSourceIndex].label, () => {
                    this.currentView = 'quality';
                    this.buildSettingsMenu();
                });
                this.settingsList.appendChild(qualityItem);
            }

            // Subtitles selector
            const tracks = Array.from(this.video.textTracks);
            if (tracks.length > 0) {
                const activeTrack = tracks.find(t => t.mode === 'showing');
                const subtitleItem = this.createSettingsItem('Subtitles', activeTrack ? activeTrack.label : 'Off', () => {
                    this.currentView = 'subtitles';
                    this.buildSettingsMenu();
                });
                this.settingsList.appendChild(subtitleItem);
            }

            // User subtitle upload
            const uploadItem = document.createElement('li');
            uploadItem.className = 'settings-item subtitle-upload-section';
            uploadItem.innerHTML = `
                <label class="subtitle-upload-btn">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
                    </svg>
                    Upload Subtitles
                    <input type="file" accept=".vtt" />
                </label>
            `;
            const fileInput = uploadItem.querySelector('input[type="file"]');
            fileInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    this.handleUserSubtitleUpload(e.target.files[0]);
                    this.closeSettings();
                }
            });
            this.settingsList.appendChild(uploadItem);

        } else if (this.currentView === 'quality') {
            this.settingsBack.style.visibility = 'visible';
            this.settingsTitle.textContent = 'Quality';

            this.options.sources.forEach((source, index) => {
                const item = this.createSettingsItem(
                    source.label,
                    '',
                    () => {
                        this.switchSource(index);
                        this.closeSettings();
                    },
                    index === this.currentSourceIndex
                );
                this.settingsList.appendChild(item);
            });

        } else if (this.currentView === 'subtitles') {
            this.settingsBack.style.visibility = 'visible';
            this.settingsTitle.textContent = 'Subtitles';

            // Off option
            const offItem = this.createSettingsItem('Off', '', () => {
                Array.from(this.video.textTracks).forEach(track => track.mode = 'hidden');
                this.closeSettings();
            }, !Array.from(this.video.textTracks).some(t => t.mode === 'showing'));
            this.settingsList.appendChild(offItem);

            // Track options
            Array.from(this.video.textTracks).forEach(track => {
                const item = this.createSettingsItem(track.label, '', () => {
                    Array.from(this.video.textTracks).forEach(t => t.mode = 'hidden');
                    track.mode = 'showing';
                    this.closeSettings();
                }, track.mode === 'showing');
                this.settingsList.appendChild(item);
            });
        }
    }

    createSettingsItem(label, value, onClick, isActive = false) {
        const item = document.createElement('li');
        item.className = 'settings-item' + (isActive ? ' active' : '');
        item.innerHTML = `
            <div class="settings-item-label">
                <span>${label}</span>
            </div>
            <div class="settings-item-value">
                ${value}
                ${isActive ? '<svg class="check-icon" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>' : ''}
            </div>
        `;
        item.addEventListener('click', onClick);
        return item;
    }

    updateProgress() {
        const percent = (this.video.currentTime / this.video.duration) * 100;
        this.progressBar.style.width = `${percent}%`;
        this.currentTimeEl.textContent = this.formatTime(this.video.currentTime);
    }

    updateBuffered() {
        if (this.video.buffered.length > 0) {
            const bufferedEnd = this.video.buffered.end(this.video.buffered.length - 1);
            const percent = (bufferedEnd / this.video.duration) * 100;
            this.bufferedBar.style.width = `${percent}%`;
        }
    }

    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.video.duration);
    }

    updateVolumeIcon() {
        if (this.video.muted || this.video.volume === 0) {
            this.volumeHighIcon.style.display = 'none';
            this.volumeMutedIcon.style.display = 'block';
        } else {
            this.volumeHighIcon.style.display = 'block';
            this.volumeMutedIcon.style.display = 'none';
        }
        this.volumeSlider.value = this.video.muted ? 0 : this.video.volume * 100;
    }

    updatePlayState() {
        if (this.video.paused) {
            this.playIcon.style.display = 'block';
            this.pauseIcon.style.display = 'none';
            this.container.classList.add('paused');
        } else {
            this.playIcon.style.display = 'none';
            this.pauseIcon.style.display = 'block';
            this.container.classList.remove('paused');
        }
    }

    showLoading() {
        this.loadingOverlay.classList.remove('hidden');
    }

    hideLoading() {
        this.loadingOverlay.classList.add('hidden');
    }

    showError() {
        this.hideLoading();
        this.errorOverlay.classList.remove('hidden');
    }

    hideError() {
        this.errorOverlay.classList.add('hidden');
    }

    retryLoad() {
        this.hideError();
        this.video.load();
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    handleKeyboard(e) {
        // Only handle if video container is in focus or video is playing
        if (!this.container.contains(document.activeElement) && !this.settingsOpen) return;

        switch(e.key) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.skipTime(-5);
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.skipTime(5);
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.setVolume(Math.min(1, this.video.volume + 0.1));
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.setVolume(Math.max(0, this.video.volume - 0.1));
                break;
            case 'm':
                e.preventDefault();
                this.toggleMute();
                break;
            case 'f':
                e.preventDefault();
                this.toggleFullscreen();
                break;
        }
    }
}

