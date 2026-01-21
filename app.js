// ============ GLOBAL VARIABLES ============
let usernameCheckTimeout = null;
let currentProfileModal = null;
let currentEditingPostId = null;
let existingMediaUrls = [];
let newMediaFiles = [];
let videoRecording = false;
let mediaRecorder = null;
let recordedChunks = [];
let currentLikedPosts = new Set(); // ট্র্যাক লাইক করা পোস্ট
let commentObservers = new Map(); // কমেন্ট রিয়েল-টাইম আপডেট

// ============ REELS GLOBAL VARIABLES ============
let currentReel = null;
let reelRecording = false;
let reelRecorder = null;
let reelChunks = [];
let reelTimerInterval = null;
let reelSeconds = 0;
let selectedAudio = null;
let currentEffect = null;
let reelVideoBlob = null;
let userReels = [];
let trendingReels = [];
let followingReels = [];
let currentReelIndex = 0;
let reelAutoPlay = true;
let reelComments = new Map();

// ===================
// MOBILE FUNCTIONS
// ===================

// Detect mobile device
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Handle touch events
function setupMobileTouchEvents() {
    if (!isMobileDevice()) return;
    
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;
    
    document.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, false);
    
    document.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, false);
    
    function handleSwipe() {
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // Minimum swipe distance
        if (Math.abs(deltaX) < 50 && Math.abs(deltaY) < 50) return;
        
        // Horizontal swipe
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 0) {
                // Swipe right - open menu
                openMobileMenu();
            } else {
                // Swipe left - close menu
                closeMobileMenu();
            }
        }
    }
}

// Mobile menu functions
function openMobileMenu() {
    document.getElementById('mobileMenuDrawer').classList.add('open');
    document.getElementById('mobileMenuOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    document.getElementById('mobileMenuDrawer').classList.remove('open');
    document.getElementById('mobileMenuOverlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Create mobile navigation
function createMobileNavigation() {
    if (!isMobileDevice()) return;
    
    // Create mobile bottom nav
    const mobileNav = document.createElement('div');
    mobileNav.className = 'mobile-tab-bar';
    mobileNav.innerHTML = `
        <a href="#" class="mobile-tab-item active" data-page="home" onclick="navigateMobile('home')">
            <div class="mobile-tab-icon">
                <i class="fas fa-home"></i>
            </div>
            <div class="mobile-tab-label">Home</div>
        </a>
        
        <a href="#" class="mobile-tab-item" data-page="explore" onclick="navigateMobile('explore')">
            <div class="mobile-tab-icon">
                <i class="fas fa-hashtag"></i>
            </div>
            <div class="mobile-tab-label">Explore</div>
        </a>
        
        <a href="#" class="mobile-tab-item" data-page="notifications" onclick="navigateMobile('notifications')">
            <div class="mobile-tab-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="mobile-tab-label">
                <span class="mobile-tab-badge">3</span>
                Alerts
            </div>
        </a>
        
        <a href="#" class="mobile-tab-item" data-page="messages" onclick="navigateMobile('messages')">
            <div class="mobile-tab-icon">
                <i class="fas fa-envelope"></i>
            </div>
            <div class="mobile-tab-label">
                <span class="mobile-tab-badge">5</span>
                Messages
            </div>
        </a>
        
        <a href="#" class="mobile-tab-item" data-page="profile" onclick="navigateMobile('profile')">
            <div class="mobile-tab-icon">
                <i class="fas fa-user"></i>
            </div>
            <div class="mobile-tab-label">Profile</div>
        </a>
    `;
    
    // Create mobile menu drawer
    const menuDrawer = document.createElement('div');
    menuDrawer.id = 'mobileMenuDrawer';
    menuDrawer.className = 'mobile-menu-drawer';
    menuDrawer.innerHTML = `
        <div class="mobile-menu-header">
            <div class="mobile-profile-info">
                <img src="https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff" 
                     alt="Profile" class="mobile-profile-avatar">
                <div>
                    <h4>Your Name</h4>
                    <p>@username</p>
                </div>
            </div>
        </div>
        
        <div class="mobile-menu-items">
            <a href="#" class="mobile-menu-item" onclick="navigateMobile('groups')">
                <i class="fas fa-users"></i>
                <span>Groups</span>
            </a>
            
            <a href="#" class="mobile-menu-item" onclick="navigateMobile('saved')">
                <i class="fas fa-bookmark"></i>
                <span>Saved</span>
            </a>
            
            <a href="#" class="mobile-menu-item" onclick="navigateMobile('settings')">
                <i class="fas fa-cog"></i>
                <span>Settings</span>
            </a>
            
            <a href="#" class="mobile-menu-item" onclick="navigateMobile('creator-tools')">
                <i class="fas fa-chart-line"></i>
                <span>Creator Tools</span>
            </a>
            
            <div class="mobile-menu-divider"></div>
            
            <a href="#" class="mobile-menu-item" onclick="logout()">
                <i class="fas fa-sign-out-alt"></i>
                <span>Logout</span>
            </a>
        </div>
    `;
    
    // Create menu overlay
    const menuOverlay = document.createElement('div');
    menuOverlay.id = 'mobileMenuOverlay';
    menuOverlay.className = 'mobile-menu-overlay';
    menuOverlay.onclick = closeMobileMenu;
    
    // Create FAB
    const fab = document.createElement('button');
    fab.className = 'mobile-fab';
    fab.innerHTML = '<i class="fas fa-plus"></i>';
    fab.onclick = function() {
        document.getElementById('createPostModal').classList.add('active');
        document.body.classList.add('modal-open');
    };
    
    // Add to body
    document.body.appendChild(mobileNav);
    document.body.appendChild(menuDrawer);
    document.body.appendChild(menuOverlay);
    document.body.appendChild(fab);
    
    // Setup mobile navigation events
    setupMobileNavigation();
}

// Mobile navigation
function navigateMobile(page) {
    // Update active tab
    document.querySelectorAll('.mobile-tab-item').forEach(item => {
        item.classList.remove('active');
    });
    
    event.target.closest('.mobile-tab-item').classList.add('active');
    
    // Navigate to page
    navigateTo(page);
    
    // Close menu if open
    closeMobileMenu();
}

function setupMobileNavigation() {
    // Hamburger menu
    const navLeft = document.querySelector('.nav-left');
    if (navLeft) {
        const hamburger = document.createElement('button');
        hamburger.className = 'mobile-menu-toggle';
        hamburger.innerHTML = '<i class="fas fa-bars"></i>';
        hamburger.onclick = openMobileMenu;
        navLeft.appendChild(hamburger);
    }
}

// Handle mobile orientation changes
function setupOrientationChange() {
    if (!isMobileDevice()) return;
    
    window.addEventListener('orientationchange', function() {
        setTimeout(() => {
            window.scrollTo(0, 0);
            // Adjust layout based on orientation
            if (window.innerHeight > window.innerWidth) {
                // Portrait mode
                document.body.classList.add('portrait');
                document.body.classList.remove('landscape');
            } else {
                // Landscape mode
                document.body.classList.add('landscape');
                document.body.classList.remove('portrait');
            }
        }, 300);
    });
}

// Mobile keyboard handling
function setupMobileKeyboard() {
    if (!isMobileDevice()) return;
    
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            document.body.classList.add('keyboard-open');
            // Scroll input into view
            setTimeout(() => {
                this.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        });
        
        input.addEventListener('blur', function() {
            setTimeout(() => {
                document.body.classList.remove('keyboard-open');
            }, 300);
        });
    });
}

// Mobile pull to refresh
function setupPullToRefresh() {
    if (!isMobileDevice()) return;
    
    let startY = 0;
    let currentY = 0;
    let refreshTriggered = false;
    
    document.addEventListener('touchstart', function(e) {
        startY = e.touches[0].pageY;
    }, { passive: true });
    
    document.addEventListener('touchmove', function(e) {
        currentY = e.touches[0].pageY;
        
        // Only trigger if at top of page
        if (window.scrollY === 0) {
            const distance = currentY - startY;
            
            if (distance > 100 && !refreshTriggered) {
                refreshTriggered = true;
                showPullToRefresh();
            }
        }
    }, { passive: true });
    
    document.addEventListener('touchend', function() {
        if (refreshTriggered) {
            refreshTriggered = false;
            hidePullToRefresh();
            refreshFeed();
        }
    }, { passive: true });
}

function showPullToRefresh() {
    const refreshElement = document.createElement('div');
    refreshElement.id = 'pullToRefresh';
    refreshElement.className = 'pull-to-refresh';
    refreshElement.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    
    const feed = document.querySelector('.posts-feed');
    if (feed) {
        feed.insertBefore(refreshElement, feed.firstChild);
    }
}

function hidePullToRefresh() {
    const refreshElement = document.getElementById('pullToRefresh');
    if (refreshElement) {
        refreshElement.remove();
    }
}

function refreshFeed() {
    loadHomePage();
}

// Mobile optimized image loading
function setupMobileImageLoading() {
    if (!isMobileDevice()) return;
    
    // Lazy load images
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
    
    // Low quality image placeholders for mobile
    document.querySelectorAll('.post-media img').forEach(img => {
        if (!img.src.includes('placeholder')) {
            img.style.backgroundColor = '#f0f2f5';
        }
    });
}

// Mobile video handling
function setupMobileVideo() {
    if (!isMobileDevice()) return;
    
    // Play videos inline on iOS
    document.querySelectorAll('video').forEach(video => {
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('controls', '');
    });
    
    // Handle video fullscreen on mobile
    document.querySelectorAll('.btn-video-fullscreen').forEach(btn => {
        btn.onclick = function() {
            const video = this.closest('.video-wrapper').querySelector('video');
            if (video.requestFullscreen) {
                video.requestFullscreen();
            } else if (video.webkitRequestFullscreen) {
                video.webkitRequestFullscreen();
            } else if (video.mozRequestFullScreen) {
                video.mozRequestFullScreen();
            }
        };
    });
}

// Mobile specific initialization
function initMobileFeatures() {
    if (!isMobileDevice()) return;
    
    console.log('Initializing mobile features...');
    
    // Add mobile specific classes
    document.body.classList.add('mobile-device');
    
    // Create mobile navigation
    createMobileNavigation();
    
    // Setup touch events
    setupMobileTouchEvents();
    
    // Setup orientation handling
    setupOrientationChange();
    
    // Setup keyboard handling
    setupMobileKeyboard();
    
    // Setup pull to refresh
    setupPullToRefresh();
    
    // Setup mobile image loading
    setupMobileImageLoading();
    
    // Setup mobile video
    setupMobileVideo();
    
    // Adjust modals for mobile
    setupMobileModals();
    
    // Optimize performance for mobile
    optimizeMobilePerformance();
}

// Mobile modal adjustments
function setupMobileModals() {
    if (!isMobileDevice()) return;
    
    // Make modals fullscreen on mobile
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.padding = '10px';
    });
    
    // Add close button to all modals
    document.querySelectorAll('.modal-content').forEach(content => {
        if (!content.querySelector('.mobile-modal-close')) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'mobile-modal-close';
            closeBtn.innerHTML = '<i class="fas fa-times"></i>';
            closeBtn.style.cssText = `
                position: absolute;
                top: 10px;
                right: 10px;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                background: rgba(0,0,0,0.5);
                color: white;
                border: none;
                font-size: 18px;
                z-index: 1001;
            `;
            closeBtn.onclick = function() {
                this.closest('.modal').classList.remove('active');
                document.body.classList.remove('modal-open');
            };
            content.style.position = 'relative';
            content.appendChild(closeBtn);
        }
    });
}

// Mobile performance optimization
function optimizeMobilePerformance() {
    if (!isMobileDevice()) return;
    
    // Reduce animations
    const style = document.createElement('style');
    style.textContent = `
        @media (prefers-reduced-motion: reduce) {
            * {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
        
        /* Mobile performance optimizations */
        .post-card {
            will-change: transform;
            contain: content;
        }
        
        .post-media {
            contain: paint;
        }
    `;
    document.head.appendChild(style);
    
    // Debounce scroll events
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            // Pause videos when not visible
            document.querySelectorAll('video').forEach(video => {
                const rect = video.getBoundingClientRect();
                if (rect.top > window.innerHeight || rect.bottom < 0) {
                    video.pause();
                }
            });
        }, 100);
    }, { passive: true });
}

// ============ REELS INITIALIZATION ============

/**
 * রিলস সিস্টেম ইনিশিয়ালাইজ
 */
function initReelsSystem() {
    console.log('Initializing Reels system...');
    
    // Create mobile navigation for reels
    createMobileReelsNavigation();
    
    // Load trending reels in sidebar
    loadTrendingReelsSidebar();
    
    // Set up event listeners
    setupReelsEventListeners();
    
    // Load user's reels if logged in
    if (window.firebaseApp && window.firebaseApp.currentUser()) {
        loadUserReels();
    }
    
    // Initialize audio library
    initAudioLibrary();
    
    // Initialize effects library
    initEffectsLibrary();
}

/**
 * রিলস ইভেন্ট লিসেনার সেটআপ
 */
function setupReelsEventListeners() {
    // Create Reel button
    const createReelBtn = document.getElementById('createReelBtn');
    if (createReelBtn) {
        createReelBtn.addEventListener('click', openReelCreator);
    }
    
    // Reel video input
    const reelVideoInput = document.getElementById('reelVideoInput');
    if (reelVideoInput) {
        reelVideoInput.addEventListener('change', handleReelVideoSelect);
    }
    
    // Reel caption character counter
    const reelCaption = document.getElementById('reelCaption');
    if (reelCaption) {
        reelCaption.addEventListener('input', updateCaptionCounter);
    }
    
    // Hashtag input
    const reelHashtags = document.getElementById('reelHashtags');
    if (reelHashtags) {
        reelHashtags.addEventListener('input', suggestHashtags);
    }
    
    // Audio search
    const audioSearch = document.getElementById('audioSearch');
    if (audioSearch) {
        audioSearch.addEventListener('input', searchAudio);
    }
}

// ============ REELS NAVIGATION ============

/**
 * রিলস পেজে নেভিগেট
 */
window.navigateToReels = function() {
    navigateTo('reels');
};

/**
 * রিলস পেজ লোড
 */
function loadReelsPage() {
    console.log('Loading Reels page...');
    
    // Show reels section, hide main feed
    const mainFeed = document.getElementById('mainFeedSection');
    const reelsSection = document.getElementById('reelsSection');
    
    if (mainFeed) mainFeed.style.display = 'none';
    if (reelsSection) reelsSection.style.display = 'block';
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === 'reels') {
            item.classList.add('active');
        }
    });
    
    // Load reels
    loadReels();
    
    // Update mobile navigation
    updateMobileReelsNavigation();
}

/**
 * হোম পেজে ফিরে যাও
 */
function loadHomePageFromReels() {
    const mainFeed = document.getElementById('mainFeedSection');
    const reelsSection = document.getElementById('reelsSection');
    
    if (mainFeed) mainFeed.style.display = 'block';
    if (reelsSection) reelsSection.style.display = 'none';
    
    navigateTo('home');
}

// ============ REELS CREATOR ============

/**
 * রিল ক্রিয়েটর ওপেন
 */
window.openReelCreator = function() {
    const modal = document.getElementById('reelCreatorModal');
    if (modal) {
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        
        // Reset form
        resetReelCreator();
    }
};

/**
 * রিল ক্রিয়েটর ক্লোজ
 */
window.closeReelCreator = function() {
    const modal = document.getElementById('reelCreatorModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
    
    // Stop recording if active
    if (reelRecording) {
        stopReelRecording();
    }
    
    // Reset variables
    resetReelCreator();
};

/**
 * রিল ক্রিয়েটর রিসেট
 */
function resetReelCreator() {
    reelVideoBlob = null;
    selectedAudio = null;
    currentEffect = null;
    reelSeconds = 0;
    
    // Reset UI
    const videoPreview = document.getElementById('reelVideoPreview');
    const videoPlayer = document.getElementById('reelVideoPlayer');
    const placeholder = videoPreview.querySelector('.video-placeholder');
    const timer = document.getElementById('reelRecordingTimer');
    
    if (videoPlayer) {
        videoPlayer.src = '';
        videoPlayer.style.display = 'none';
    }
    
    if (placeholder) {
        placeholder.style.display = 'flex';
    }
    
    if (timer) {
        timer.style.display = 'none';
    }
    
    // Reset form
    document.getElementById('reelCaption').value = '';
    document.getElementById('reelHashtags').value = '';
    document.getElementById('reelPrivacy').value = 'public';
    document.getElementById('reelCategory').value = 'funny';
    document.getElementById('allowComments').checked = true;
    document.getElementById('allowDuet').checked = true;
    
    updateCaptionCounter();
};

/**
 * রিল ভিডিও সিলেক্ট
 */
window.selectReelVideo = function() {
    const input = document.getElementById('reelVideoInput');
    if (input) {
        input.click();
    }
};

/**
 * রিল ভিডিও সিলেক্ট হ্যান্ডলার
 */
function handleReelVideoSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file type
    if (!file.type.startsWith('video/')) {
        showNotification('Please select a video file', 'error');
        return;
    }
    
    // Check file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
        showNotification('Video file too large (max 100MB)', 'error');
        return;
    }
    
    // Check duration (max 60 seconds)
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        
        if (video.duration > 60) {
            showNotification('Video must be 60 seconds or less', 'error');
            return;
        }
        
        // Load video preview
        const videoURL = URL.createObjectURL(file);
        const videoPlayer = document.getElementById('reelVideoPlayer');
        const placeholder = document.querySelector('.video-placeholder');
        
        if (videoPlayer) {
            videoPlayer.src = videoURL;
            videoPlayer.style.display = 'block';
            videoPlayer.load();
        }
        
        if (placeholder) {
            placeholder.style.display = 'none';
        }
        
        // Store blob
        reelVideoBlob = file;
        
        showNotification('Video loaded successfully', 'success');
    };
    
    video.src = URL.createObjectURL(file);
};

/**
 * রিল রেকর্ডিং শুরু
 */
window.startReelRecording = async function() {
    try {
        // Check if camera access is available
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' }, 
            audio: true 
        });
        
        // Start recording
        reelRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9,opus'
        });
        
        reelChunks = [];
        
        reelRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                reelChunks.push(event.data);
            }
        };
        
        reelRecorder.onstop = () => {
            const blob = new Blob(reelChunks, { type: 'video/webm' });
            const videoURL = URL.createObjectURL(blob);
            
            // Show video preview
            const videoPlayer = document.getElementById('reelVideoPlayer');
            const placeholder = document.querySelector('.video-placeholder');
            
            if (videoPlayer) {
                videoPlayer.src = videoURL;
                videoPlayer.style.display = 'block';
                videoPlayer.controls = true;
            }
            
            if (placeholder) {
                placeholder.style.display = 'none';
            }
            
            // Store blob
            reelVideoBlob = blob;
            
            // Stop camera stream
            stream.getTracks().forEach(track => track.stop());
            
            // Hide timer
            const timer = document.getElementById('reelRecordingTimer');
            if (timer) timer.style.display = 'none';
            
            // Reset timer
            stopReelTimer();
            
            showNotification('Recording complete!', 'success');
        };
        
        // Start recording
        reelRecorder.start();
        reelRecording = true;
        
        // Show timer
        const timer = document.getElementById('reelRecordingTimer');
        if (timer) timer.style.display = 'flex';
        
        // Start timer
        startReelTimer();
        
        // Auto stop after 60 seconds
        setTimeout(() => {
            if (reelRecording) {
                stopReelRecording();
            }
        }, 60000);
        
        showNotification('Recording started...', 'info');
        
    } catch (error) {
        console.error('Camera access failed:', error);
        showNotification('Camera access failed: ' + error.message, 'error');
        
        // Fallback to upload
        selectReelVideo();
    }
};

/**
 * রিল রেকর্ডিং বন্ধ
 */
function stopReelRecording() {
    if (!reelRecorder || reelRecorder.state === 'inactive') return;
    
    reelRecorder.stop();
    reelRecording = false;
    stopReelTimer();
};

/**
 * রিল টাইমার শুরু
 */
function startReelTimer() {
    reelSeconds = 0;
    updateReelTimer();
    
    reelTimerInterval = setInterval(() => {
        reelSeconds++;
        updateReelTimer();
        
        // Max 60 seconds
        if (reelSeconds >= 60) {
            stopReelRecording();
        }
    }, 1000);
};

/**
 * রিল টাইমার বন্ধ
 */
function stopReelTimer() {
    if (reelTimerInterval) {
        clearInterval(reelTimerInterval);
        reelTimerInterval = null;
    }
};

/**
 * রিল টাইমার আপডেট
 */
function updateReelTimer() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        const minutes = Math.floor(reelSeconds / 60);
        const seconds = reelSeconds % 60;
        timerDisplay.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
};

/**
 * অডিও লাইব্রেরি ওপেন
 */
window.openAudioLibrary = function() {
    const modal = document.getElementById('audioLibraryModal');
    if (modal) {
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        
        // Load trending audio
        filterAudio('trending');
    }
};

/**
 * ইফেক্টস লাইব্রেরি ওপেন
 */
window.openEffectsLibrary = function() {
    const modal = document.getElementById('effectsLibraryModal');
    if (modal) {
        modal.classList.add('active');
        document.body.classList.add('modal-open');
        
        // Load trending effects
        filterEffects('trending');
    }
};

// ============ REELS EDITING TOOLS ============

/**
 * রিল ভিডিও ক্রপ
 */
window.cropReelVideo = function() {
    showNotification('Crop tool - Coming soon', 'info');
};

/**
 * রিল ভিডিও ট্রিম
 */
window.trimReelVideo = function() {
    showNotification('Trim tool - Coming soon', 'info');
};

/**
 * রিলে টেক্সট যোগ
 */
window.addTextToReel = function() {
    const text = prompt('Enter text to add to your reel:', '');
    if (text) {
        showNotification(`Text added: "${text}"`, 'success');
        // Note: In a real app, this would add text overlay to video
    }
};

/**
 * রিলে ফিল্টার যোগ
 */
window.addFiltersToReel = function() {
    showNotification('Filter tool - Coming soon', 'info');
};

/**
 * রিল স্পিড এডজাস্ট
 */
window.adjustReelSpeed = function() {
    const speed = prompt('Enter speed (0.5x, 1x, 2x, 3x):', '1x');
    if (speed) {
        showNotification(`Speed set to ${speed}`, 'success');
    }
};

/**
 * রিলে স্টিকার যোগ
 */
window.addStickersToReel = function() {
    showNotification('Sticker tool - Coming soon', 'info');
};

// ============ REELS PUBLISHING ============

/**
 * রিল প্রিভিউ
 */
window.previewReel = function() {
    if (!reelVideoBlob) {
        showNotification('Please add a video first', 'error');
        return;
    }
    
    const caption = document.getElementById('reelCaption').value;
    const hashtags = document.getElementById('reelHashtags').value;
    
    // Show preview modal
    const modal = document.getElementById('reelPreviewModal');
    const previewVideo = document.getElementById('previewReelVideo');
    const previewCaption = document.getElementById('previewReelCaption');
    const previewHashtags = document.getElementById('previewReelHashtags');
    
    if (modal && previewVideo && previewCaption && previewHashtags) {
        // Set video source
        const videoURL = URL.createObjectURL(reelVideoBlob);
        previewVideo.src = videoURL;
        previewVideo.load();
        
        // Set caption and hashtags
        previewCaption.textContent = caption || 'No caption';
        previewHashtags.textContent = hashtags || 'No hashtags';
        
        modal.classList.add('active');
        document.body.classList.add('modal-open');
    }
};

/**
 * রিল এডিট (প্রিভিউ থেকে)
 */
window.editReelFromPreview = function() {
    closeModal('reelPreviewModal');
    // Return to creator - form data is already there
};

/**
 * রিল পাবলিশ (ফাইনাল)
 */
window.publishReelFinal = async function() {
    await publishReel();
    closeModal('reelPreviewModal');
};

/**
 * রিল পাবলিশ
 */
window.publishReel = async function() {
    // Validate
    if (!reelVideoBlob) {
        showNotification('Please add a video first', 'error');
        return;
    }
    
    const caption = document.getElementById('reelCaption').value.trim();
    const hashtags = document.getElementById('reelHashtags').value;
    const privacy = document.getElementById('reelPrivacy').value;
    const category = document.getElementById('reelCategory').value;
    const allowComments = document.getElementById('allowComments').checked;
    const allowDuet = document.getElementById('allowDuet').checked;
    
    if (!caption && !hashtags) {
        showNotification('Please add a caption or hashtags', 'error');
        return;
    }
    
    try {
        showNotification('Publishing reel...', 'info');
        
        // Upload video to Telegram
        let videoUrl = '';
        let telegramMessageId = '';
        
        if (window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
            const uploadResult = await window.telegramStorage.uploadMediaToTelegram(reelVideoBlob, 'reel');
            
            if (uploadResult.mediaUrls && uploadResult.mediaUrls.length > 0) {
                videoUrl = uploadResult.mediaUrls[0].url;
                telegramMessageId = uploadResult.mediaUrls[0].telegramMessageId;
            }
        }
        
        if (!videoUrl) {
            // Fallback: Create object URL
            videoUrl = URL.createObjectURL(reelVideoBlob);
        }
        
        // Extract hashtags from caption and hashtags field
        const allText = caption + ' ' + hashtags;
        const extractedHashtags = extractHashtags(allText);
        
        // Create reel data
        const reelData = {
            id: 'reel_' + Date.now(),
            videoUrl: videoUrl,
            thumbnailUrl: await generateVideoThumbnail(reelVideoBlob),
            caption: caption,
            hashtags: extractedHashtags,
            privacy: privacy,
            category: category,
            allowComments: allowComments,
            allowDuet: allowDuet,
            audio: selectedAudio,
            effect: currentEffect,
            duration: await getVideoDuration(reelVideoBlob),
            views: 0,
            likes: 0,
            comments: 0,
            shares: 0,
            saves: 0,
            createdAt: new Date().toISOString(),
            authorId: window.firebaseApp?.currentUser()?.uid,
            authorName: window.firebaseApp?.userData()?.name || 'User',
            authorUsername: window.firebaseApp?.userData()?.username || 'user',
            authorAvatar: window.firebaseApp?.userData()?.avatarUrl || 
                         'https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff'
        };
        
        // Save to Firebase
        if (window.firebaseApp && window.firebaseApp.createReel) {
            await window.firebaseApp.createReel(reelData);
            
            // Add to user's reels
            userReels.unshift(reelData);
            
            showNotification('Reel published successfully!', 'success');
            
            // Close creator
            closeReelCreator();
            
            // If on reels page, refresh
            const reelsSection = document.getElementById('reelsSection');
            if (reelsSection && reelsSection.style.display !== 'none') {
                loadReels();
            }
            
        } else {
            // Local storage fallback
            saveReelToLocalStorage(reelData);
            showNotification('Reel saved locally', 'success');
            closeReelCreator();
        }
        
    } catch (error) {
        console.error('Error publishing reel:', error);
        showNotification('Failed to publish reel: ' + error.message, 'error');
    }
};

/**
 * ভিডিও থাম্বনেইল জেনারেট
 */
async function generateVideoThumbnail(videoBlob) {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadeddata = () => {
            // Seek to 25% of duration
            video.currentTime = video.duration * 0.25;
        };
        
        video.onseeked = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7);
            resolve(thumbnailUrl);
            
            URL.revokeObjectURL(video.src);
        };
        
        video.onerror = () => {
            resolve('https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80');
        };
        
        video.src = URL.createObjectURL(videoBlob);
    });
};

/**
 * ভিডিও ডিউরেশন গেট
 */
async function getVideoDuration(videoBlob) {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = () => {
            resolve(Math.round(video.duration));
            URL.revokeObjectURL(video.src);
        };
        
        video.onerror = () => {
            resolve(15); // Default 15 seconds
            URL.revokeObjectURL(video.src);
        };
        
        video.src = URL.createObjectURL(videoBlob);
    });
};

/**
 * হ্যাশট্যাগ এক্সট্র্যাক্ট
 */
function extractHashtags(text) {
    const hashtagRegex = /#[\w\u0980-\u09FF]+/g;
    const matches = text.match(hashtagRegex) || [];
    return matches.slice(0, 10); // Max 10 hashtags
};

/**
 * রিল লোকাল স্টোরেজে সেভ
 */
function saveReelToLocalStorage(reelData) {
    try {
        const savedReels = JSON.parse(localStorage.getItem('maTX_reels') || '[]');
        savedReels.unshift(reelData);
        localStorage.setItem('maTX_reels', JSON.stringify(savedReels.slice(0, 100))); // Max 100 reels
    } catch (error) {
        console.error('Error saving reel to local storage:', error);
    }
};

// ============ REELS DISPLAY ============

/**
 * রিলস লোড
 */
window.loadReels = async function(filter = 'all') {
    try {
        const reelsGrid = document.getElementById('reelsGrid');
        if (!reelsGrid) return;
        
        reelsGrid.innerHTML = `
            <div class="reels-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading reels...</p>
            </div>
        `;
        
        let reels = [];
        
        if (window.firebaseApp && window.firebaseApp.getReels) {
            reels = await window.firebaseApp.getReels(filter);
        } else {
            // Load from local storage
            reels = JSON.parse(localStorage.getItem('maTX_reels') || '[]');
        }
        
        if (reels.length === 0) {
            reelsGrid.innerHTML = `
                <div class="no-reels">
                    <i class="fas fa-video-slash"></i>
                    <h3>No reels yet</h3>
                    <p>Be the first to create a reel!</p>
                    <button class="btn-create-first-reel" onclick="openReelCreator()">
                        <i class="fas fa-plus"></i> Create Your First Reel
                    </button>
                </div>
            `;
            return;
        }
        
        // Display reels
        displayReels(reels, reelsGrid);
        
    } catch (error) {
        console.error('Error loading reels:', error);
        const reelsGrid = document.getElementById('reelsGrid');
        if (reelsGrid) {
            reelsGrid.innerHTML = `
                <div class="reels-error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Failed to load reels</h3>
                    <p>Please try again later</p>
                </div>
            `;
        }
    }
};

/**
 * রিলস ডিসপ্লে
 */
function displayReels(reels, container) {
    container.innerHTML = '';
    
    // Create masonry grid
    const grid = document.createElement('div');
    grid.className = 'reels-masonry-grid';
    
    reels.forEach((reel, index) => {
        const reelCard = createReelCard(reel, index);
        grid.appendChild(reelCard);
    });
    
    container.appendChild(grid);
};

/**
 * রিল কার্ড তৈরি
 */
function createReelCard(reel, index) {
    const card = document.createElement('div');
    card.className = 'reel-card';
    card.dataset.id = reel.id;
    card.dataset.index = index;
    
    const duration = reel.duration || 15;
    const views = reel.views || 0;
    const likes = reel.likes || 0;
    
    card.innerHTML = `
        <div class="reel-card-thumbnail" onclick="openReelViewer('${reel.id}', ${index})">
            <img src="${reel.thumbnailUrl}" 
                 alt="${reel.caption || 'Reel'}" 
                 class="reel-thumbnail"
                 loading="lazy">
            <div class="reel-overlay">
                <div class="reel-duration">
                    <i class="fas fa-play"></i>
                    <span>${duration}s</span>
                </div>
                <div class="reel-stats">
                    <span><i class="fas fa-eye"></i> ${formatNumber(views)}</span>
                    <span><i class="fas fa-heart"></i> ${formatNumber(likes)}</span>
                </div>
            </div>
        </div>
        
        <div class="reel-card-info">
            <div class="reel-author" onclick="event.stopPropagation(); viewUserProfile('${reel.authorId}')">
                <img src="${reel.authorAvatar}" 
                     alt="${reel.authorName}" 
                     class="reel-author-avatar">
                <div class="reel-author-details">
                    <h4>${reel.authorName}</h4>
                    <p>@${reel.authorUsername}</p>
                </div>
            </div>
            
            <div class="reel-caption-preview">
                ${reel.caption ? `<p>${truncateText(reel.caption, 60)}</p>` : ''}
                ${reel.hashtags && reel.hashtags.length > 0 ? 
                    `<div class="reel-hashtags">${reel.hashtags.slice(0, 3).map(tag => 
                        `<span class="hashtag" onclick="event.stopPropagation(); searchHashtag('${tag.replace('#', '')}')">${tag}</span>`
                    ).join('')}</div>` : ''}
            </div>
            
            <div class="reel-card-actions">
                <button class="reel-action-btn like-btn" onclick="event.stopPropagation(); likeReel('${reel.id}')">
                    <i class="fas fa-heart"></i>
                    <span>${formatNumber(likes)}</span>
                </button>
                <button class="reel-action-btn comment-btn" onclick="event.stopPropagation(); commentOnReel('${reel.id}')">
                    <i class="fas fa-comment"></i>
                    <span>${formatNumber(reel.comments || 0)}</span>
                </button>
                <button class="reel-action-btn share-btn" onclick="event.stopPropagation(); shareReel('${reel.id}')">
                    <i class="fas fa-share"></i>
                </button>
                <button class="reel-action-btn save-btn" onclick="event.stopPropagation(); saveReel('${reel.id}')">
                    <i class="fas fa-bookmark"></i>
                </button>
            </div>
        </div>
    `;
    
    return card;
};

/**
 * রিল ভিউয়ার ওপেন
 */
window.openReelViewer = function(reelId, index = 0) {
    currentReelIndex = index;
    
    // Find reel
    const reel = findReelById(reelId);
    if (!reel) {
        showNotification('Reel not found', 'error');
        return;
    }
    
    currentReel = reel;
    
    // Open fullscreen viewer on mobile, modal on desktop
    if (isMobileDevice()) {
        openMobileReelViewer(reel);
    } else {
        openReelPlayerModal(reel);
    }
};

/**
 * রিল খুঁজে বের করো
 */
function findReelById(reelId) {
    // Try to get from Firebase
    if (window.firebaseApp && window.firebaseApp.getReel) {
        // This would be async in real implementation
        return null;
    }
    
    // Check local storage
    const savedReels = JSON.parse(localStorage.getItem('maTX_reels') || '[]');
    return savedReels.find(r => r.id === reelId) || 
           trendingReels.find(r => r.id === reelId) || 
           followingReels.find(r => r.id === reelId);
};

/**
 * রিল প্লেয়ার মডাল ওপেন
 */
function openReelPlayerModal(reel) {
    const modal = document.getElementById('reelPlayerModal');
    const container = document.getElementById('reelPlayerContainer');
    
    if (!modal || !container) return;
    
    container.innerHTML = createReelPlayerHTML(reel);
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    
    // Auto-play video
    setTimeout(() => {
        const video = container.querySelector('video');
        if (video) {
            video.play().catch(e => console.log('Auto-play prevented:', e));
        }
    }, 100);
};

/**
 * রিল প্লেয়ার ক্লোজ
 */
window.closeReelPlayer = function() {
    const modal = document.getElementById('reelPlayerModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
    
    // Pause video
    const video = document.querySelector('#reelPlayerContainer video');
    if (video) {
        video.pause();
    }
    
    currentReel = null;
};

/**
 * রিল প্লেয়ার HTML তৈরি
 */
function createReelPlayerHTML(reel) {
    const isLiked = checkIfReelLiked(reel.id);
    
    return `
        <div class="reel-player">
            <video src="${reel.videoUrl}" 
                   controls 
                   autoplay 
                   playsinline 
                   class="reel-player-video"
                   onended="playNextReel()">
            </video>
            
            <div class="reel-player-sidebar">
                <div class="reel-author-info" onclick="viewUserProfile('${reel.authorId}')">
                    <img src="${reel.authorAvatar}" 
                         alt="${reel.authorName}" 
                         class="reel-player-avatar">
                    <div>
                        <h4>${reel.authorName}</h4>
                        <p>@${reel.authorUsername}</p>
                    </div>
                    <button class="btn-follow-reel-author">
                        Follow
                    </button>
                </div>
                
                <div class="reel-player-caption">
                    <p>${reel.caption || ''}</p>
                    ${reel.hashtags && reel.hashtags.length > 0 ? 
                        `<div class="reel-player-hashtags">
                            ${reel.hashtags.map(tag => 
                                `<span class="hashtag">${tag}</span>`
                            ).join(' ')}
                        </div>` : ''}
                </div>
                
                <div class="reel-player-audio">
                    ${reel.audio ? `
                        <div class="audio-info">
                            <i class="fas fa-music"></i>
                            <span>${reel.audio.title || 'Original audio'}</span>
                        </div>
                    ` : ''}
                    <button class="btn-use-audio" onclick="useThisAudio()">
                        <i class="fas fa-music"></i> Use audio
                    </button>
                </div>
                
                <div class="reel-player-stats">
                    <div class="stat-item">
                        <i class="fas fa-eye"></i>
                        <span>${formatNumber(reel.views || 0)} views</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-calendar"></i>
                        <span>${formatTimeAgo(reel.createdAt)}</span>
                    </div>
                </div>
            </div>
            
            <div class="reel-player-actions">
                <button class="reel-player-action-btn like-btn ${isLiked ? 'liked' : ''}" 
                        onclick="likeReelInPlayer('${reel.id}')">
                    <i class="fas fa-heart"></i>
                    <span>${formatNumber(reel.likes || 0)}</span>
                </button>
                
                <button class="reel-player-action-btn comment-btn" 
                        onclick="toggleReelComments('${reel.id}')">
                    <i class="fas fa-comment"></i>
                    <span>${formatNumber(reel.comments || 0)}</span>
                </button>
                
                <button class="reel-player-action-btn share-btn" 
                        onclick="shareReelInPlayer('${reel.id}')">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </button>
                
                <button class="reel-player-action-btn save-btn" 
                        onclick="saveReelInPlayer('${reel.id}')">
                    <i class="fas fa-bookmark"></i>
                    <span>Save</span>
                </button>
                
                <button class="reel-player-action-btn more-btn" 
                        onclick="showReelMoreOptions('${reel.id}')">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            </div>
            
            <div class="reel-comments-section" id="reelComments-${reel.id}" style="display: none;">
                <div class="comments-header">
                    <h4>Comments (${reel.comments || 0})</h4>
                    <button class="btn-close-comments" onclick="toggleReelComments('${reel.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="comments-list" id="reelCommentsList-${reel.id}">
                    <!-- Comments will load here -->
                </div>
                <div class="comment-input-area">
                    <input type="text" 
                           placeholder="Add a comment..." 
                           id="reelCommentInput-${reel.id}">
                    <button onclick="submitReelComment('${reel.id}')">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
};

/**
 * পরের রিল প্লে
 */
function playNextReel() {
    // Get all reels
    const reels = getAllReels();
    if (reels.length === 0) return;
    
    // Get next index
    currentReelIndex = (currentReelIndex + 1) % reels.length;
    const nextReel = reels[currentReelIndex];
    
    // Update player
    if (isMobileDevice()) {
        updateMobileReelViewer(nextReel);
    } else {
        updateReelPlayer(nextReel);
    }
};

/**
 * আগের রিল প্লে
 */
function playPreviousReel() {
    const reels = getAllReels();
    if (reels.length === 0) return;
    
    currentReelIndex = (currentReelIndex - 1 + reels.length) % reels.length;
    const prevReel = reels[currentReelIndex];
    
    if (isMobileDevice()) {
        updateMobileReelViewer(prevReel);
    } else {
        updateReelPlayer(prevReel);
    }
};

/**
 * সব রিল গেট
 */
function getAllReels() {
    // Combine all reel sources
    return [...userReels, ...trendingReels, ...followingReels];
};

// ============ REELS INTERACTIONS ============

/**
 * রিল লাইক
 */
window.likeReel = async function(reelId) {
    try {
        if (!window.firebaseApp) {
            // Local like
            const reel = findReelById(reelId);
            if (reel) {
                reel.likes = (reel.likes || 0) + 1;
                updateReelLikeUI(reelId, reel.likes, true);
                
                // Save to local storage
                const likedReels = JSON.parse(localStorage.getItem('maTX_liked_reels') || '[]');
                if (!likedReels.includes(reelId)) {
                    likedReels.push(reelId);
                    localStorage.setItem('maTX_liked_reels', JSON.stringify(likedReels));
                }
                
                showNotification('Liked!', 'success');
            }
            return;
        }
        
        // Firebase like
        const result = await window.firebaseApp.likeReel(reelId);
        updateReelLikeUI(reelId, result.likeCount, result.liked);
        
        showNotification(result.liked ? 'Liked!' : 'Unliked', 'success');
        
    } catch (error) {
        console.error('Error liking reel:', error);
        showNotification('Failed to like reel', 'error');
    }
};

/**
 * রিল লাইক (প্লেয়ারে)
 */
window.likeReelInPlayer = function(reelId) {
    window.likeReel(reelId);
    
    // Update player UI immediately
    const likeBtn = document.querySelector(`.reel-player-actions .like-btn`);
    if (likeBtn) {
        likeBtn.classList.toggle('liked');
    }
};

/**
 * রিল লাইক UI আপডেট
 */
function updateReelLikeUI(reelId, likeCount, isLiked) {
    // Update grid view
    const reelCard = document.querySelector(`.reel-card[data-id="${reelId}"]`);
    if (reelCard) {
        const likeBtn = reelCard.querySelector('.like-btn');
        const likeCountSpan = likeBtn.querySelector('span');
        
        if (likeBtn) {
            if (isLiked) {
                likeBtn.classList.add('liked');
            } else {
                likeBtn.classList.remove('liked');
            }
        }
        
        if (likeCountSpan) {
            likeCountSpan.textContent = formatNumber(likeCount);
        }
    }
    
    // Update player view
    const playerLikeBtn = document.querySelector('.reel-player-actions .like-btn');
    if (playerLikeBtn) {
        const playerLikeCount = playerLikeBtn.querySelector('span');
        
        if (isLiked) {
            playerLikeBtn.classList.add('liked');
        } else {
            playerLikeBtn.classList.remove('liked');
        }
        
        if (playerLikeCount) {
            playerLikeCount.textContent = formatNumber(likeCount);
        }
    }
};

/**
 * রিল লাইক করা আছে কিনা চেক
 */
function checkIfReelLiked(reelId) {
    if (!window.firebaseApp) {
        const likedReels = JSON.parse(localStorage.getItem('maTX_liked_reels') || '[]');
        return likedReels.includes(reelId);
    }
    
    // Firebase check would be async
    return false;
};

/**
 * রিলে কমেন্ট
 */
window.commentOnReel = function(reelId) {
    // Open player with comments section
    openReelViewer(reelId);
    
    // Show comments section
    setTimeout(() => {
        toggleReelComments(reelId);
    }, 500);
};

/**
 * রিল কমেন্টস টগল
 */
window.toggleReelComments = function(reelId) {
    const commentsSection = document.getElementById(`reelComments-${reelId}`);
    if (!commentsSection) return;
    
    const isVisible = commentsSection.style.display !== 'none';
    commentsSection.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        loadReelComments(reelId);
    }
};

/**
 * রিল কমেন্টস লোড
 */
async function loadReelComments(reelId) {
    const commentsList = document.getElementById(`reelCommentsList-${reelId}`);
    if (!commentsList) return;
    
    commentsList.innerHTML = `
        <div class="comments-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading comments...</p>
        </div>
    `;
    
    try {
        let comments = [];
        
        if (window.firebaseApp && window.firebaseApp.getReelComments) {
            comments = await window.firebaseApp.getReelComments(reelId);
        } else {
            // Local comments
            comments = reelComments.get(reelId) || [];
        }
        
        displayReelComments(comments, reelId);
        
    } catch (error) {
        console.error('Error loading comments:', error);
        commentsList.innerHTML = `
            <div class="comments-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to load comments</p>
            </div>
        `;
    }
};

/**
 * রিল কমেন্টস ডিসপ্লে
 */
function displayReelComments(comments, reelId) {
    const commentsList = document.getElementById(`reelCommentsList-${reelId}`);
    if (!commentsList) return;
    
    if (comments.length === 0) {
        commentsList.innerHTML = `
            <div class="no-comments">
                <i class="fas fa-comment-slash"></i>
                <p>No comments yet</p>
                <p>Be the first to comment!</p>
            </div>
        `;
        return;
    }
    
    commentsList.innerHTML = comments.map(comment => `
        <div class="comment-item">
            <img src="${comment.userAvatar}" 
                 alt="${comment.userName}" 
                 class="comment-avatar">
            <div class="comment-content">
                <div class="comment-header">
                    <span class="comment-user">${comment.userName}</span>
                    <span class="comment-time">${formatTimeAgo(comment.createdAt)}</span>
                </div>
                <p class="comment-text">${comment.text}</p>
                <div class="comment-actions">
                    <button class="btn-like-comment" onclick="likeReelComment('${comment.id}')">
                        <i class="fas fa-heart"></i> ${comment.likes || 0}
                    </button>
                    <button class="btn-reply-comment" onclick="replyToComment('${comment.id}')">
                        Reply
                    </button>
                </div>
            </div>
        </div>
    `).join('');
};

/**
 * রিল কমেন্ট সাবমিট
 */
window.submitReelComment = async function(reelId) {
    const input = document.getElementById(`reelCommentInput-${reelId}`);
    if (!input) return;
    
    const text = input.value.trim();
    if (!text) {
        showNotification('Please enter a comment', 'error');
        return;
    }
    
    const currentUser = window.firebaseApp?.currentUser();
    if (!currentUser) {
        showNotification('Please login to comment', 'error');
        return;
    }
    
    try {
        const commentData = {
            text: text,
            userId: currentUser.uid,
            userName: window.firebaseApp?.userData()?.name || 'User',
            userAvatar: window.firebaseApp?.userData()?.avatarUrl || 
                       'https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff',
            likes: 0,
            createdAt: new Date().toISOString()
        };
        
        if (window.firebaseApp && window.firebaseApp.addReelComment) {
            const comment = await window.firebaseApp.addReelComment(reelId, commentData);
            
            // Add to local cache
            if (!reelComments.has(reelId)) {
                reelComments.set(reelId, []);
            }
            reelComments.get(reelId).unshift(comment);
            
        } else {
            // Local comment
            commentData.id = 'comment_' + Date.now() + Math.random();
            
            if (!reelComments.has(reelId)) {
                reelComments.set(reelId, []);
            }
            reelComments.get(reelId).unshift(commentData);
        }
        
        // Clear input
        input.value = '';
        
        // Update UI
        loadReelComments(reelId);
        
        // Update comment count
        updateReelCommentCount(reelId);
        
        showNotification('Comment added!', 'success');
        
    } catch (error) {
        console.error('Error adding comment:', error);
        showNotification('Failed to add comment', 'error');
    }
};

/**
 * রিল কমেন্ট কাউন্ট আপডেট
 */
function updateReelCommentCount(reelId) {
    // Update grid view
    const reelCard = document.querySelector(`.reel-card[data-id="${reelId}"]`);
    if (reelCard) {
        const commentBtn = reelCard.querySelector('.comment-btn span');
        if (commentBtn) {
            const currentCount = parseInt(commentBtn.textContent) || 0;
            commentBtn.textContent = formatNumber(currentCount + 1);
        }
    }
    
    // Update player view
    const playerCommentBtn = document.querySelector('.reel-player-actions .comment-btn span');
    if (playerCommentBtn) {
        const currentCount = parseInt(playerCommentBtn.textContent) || 0;
        playerCommentBtn.textContent = formatNumber(currentCount + 1);
    }
};

/**
 * রিল শেয়ার
 */
window.shareReel = function(reelId) {
    const reel = findReelById(reelId);
    if (!reel) return;
    
    const shareUrl = `${window.location.origin}/reel/${reelId}`;
    const shareText = `Check out this reel on MaTX+! ${reel.caption || ''}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'MaTX+ Reel',
            text: shareText,
            url: shareUrl
        }).then(() => {
            // Update share count
            incrementReelShareCount(reelId);
        });
    } else {
        navigator.clipboard.writeText(shareUrl).then(() => {
            showNotification('Link copied to clipboard!', 'success');
            incrementReelShareCount(reelId);
        });
    }
};

/**
 * রিল শেয়ার (প্লেয়ারে)
 */
window.shareReelInPlayer = function(reelId) {
    window.shareReel(reelId);
};

/**
 * রিল শেয়ার কাউন্ট ইনক্রিমেন্ট
 */
function incrementReelShareCount(reelId) {
    const reel = findReelById(reelId);
    if (reel) {
        reel.shares = (reel.shares || 0) + 1;
        
        // Update in Firebase if available
        if (window.firebaseApp && window.firebaseApp.incrementReelShares) {
            window.firebaseApp.incrementReelShares(reelId);
        }
    }
};

/**
 * রিল সেভ
 */
window.saveReel = async function(reelId) {
    try {
        const reel = findReelById(reelId);
        if (!reel) return;
        
        // Save to local storage
        const savedReels = JSON.parse(localStorage.getItem('maTX_saved_reels') || '[]');
        if (!savedReels.includes(reelId)) {
            savedReels.push(reelId);
            localStorage.setItem('maTX_saved_reels', JSON.stringify(savedReels));
            
            // Update reel save count
            reel.saves = (reel.saves || 0) + 1;
            
            showNotification('Reel saved!', 'success');
            
            // Update UI
            updateReelSaveUI(reelId, true);
            
        } else {
            // Remove from saved
            const index = savedReels.indexOf(reelId);
            if (index > -1) {
                savedReels.splice(index, 1);
                localStorage.setItem('maTX_saved_reels', JSON.stringify(savedReels));
                
                reel.saves = Math.max(0, (reel.saves || 1) - 1);
                
                showNotification('Reel removed from saved', 'info');
                
                updateReelSaveUI(reelId, false);
            }
        }
        
    } catch (error) {
        console.error('Error saving reel:', error);
        showNotification('Failed to save reel', 'error');
    }
};

/**
 * রিল সেভ (প্লেয়ারে)
 */
window.saveReelInPlayer = function(reelId) {
    window.saveReel(reelId);
};

/**
 * রিল সেভ UI আপডেট
 */
function updateReelSaveUI(reelId, isSaved) {
    // Update grid view
    const reelCard = document.querySelector(`.reel-card[data-id="${reelId}"]`);
    if (reelCard) {
        const saveBtn = reelCard.querySelector('.save-btn');
        if (saveBtn) {
            if (isSaved) {
                saveBtn.classList.add('saved');
                saveBtn.innerHTML = '<i class="fas fa-bookmark"></i>';
            } else {
                saveBtn.classList.remove('saved');
                saveBtn.innerHTML = '<i class="fas fa-bookmark"></i>';
            }
        }
    }
    
    // Update player view
    const playerSaveBtn = document.querySelector('.reel-player-actions .save-btn');
    if (playerSaveBtn) {
        if (isSaved) {
            playerSaveBtn.classList.add('saved');
            playerSaveBtn.innerHTML = '<i class="fas fa-bookmark"></i><span>Saved</span>';
        } else {
            playerSaveBtn.classList.remove('saved');
            playerSaveBtn.innerHTML = '<i class="fas fa-bookmark"></i><span>Save</span>';
        }
    }
};

/**
 * রিল মোর অপশনস
 */
window.showReelMoreOptions = function(reelId) {
    const reel = findReelById(reelId);
    if (!reel) return;
    
    const currentUserId = window.firebaseApp?.currentUser()?.uid;
    const isOwnReel = reel.authorId === currentUserId;
    
    const options = isOwnReel ? [
        { icon: 'fas fa-edit', text: 'Edit Reel', action: `editReel('${reelId}')` },
        { icon: 'fas fa-trash', text: 'Delete Reel', action: `deleteReel('${reelId}')` },
        { icon: 'fas fa-chart-bar', text: 'View Analytics', action: `viewReelAnalytics('${reelId}')` },
        { icon: 'fas fa-ban', text: 'Turn Off Comments', action: `toggleReelComments('${reelId}', false)` }
    ] : [
        { icon: 'fas fa-flag', text: 'Report Reel', action: `reportReel('${reelId}')` },
        { icon: 'fas fa-ban', text: 'Block User', action: `blockUser('${reel.authorId}')` },
        { icon: 'fas fa-eye-slash', text: 'Not Interested', action: `hideReel('${reelId}')` },
        { icon: 'fas fa-link', text: 'Copy Link', action: `copyReelLink('${reelId}')` }
    ];
    
    const dropdownHTML = `
        <div class="reel-options-dropdown">
            ${options.map(option => `
                <button onclick="${option.action}">
                    <i class="${option.icon}"></i> ${option.text}
                </button>
            `).join('')}
        </div>
    `;
    
    showModal('Reel Options', dropdownHTML, 'center-modal');
};

// ============ REELS FILTERING ============

/**
 * রিলস ফিল্টার
 */
window.filterReels = function(filter) {
    // Update category buttons
    document.querySelectorAll('.reel-category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === filter.toLowerCase()) {
            btn.classList.add('active');
        }
    });
    
    // Load reels with filter
    loadReels(filter);
};

/**
 * হ্যাশট্যাগ সার্চ
 */
window.searchHashtag = function(hashtag) {
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
        searchInput.value = `#${hashtag}`;
        searchInput.dispatchEvent(new Event('input'));
    }
};

// ============ AUDIO LIBRARY ============

/**
 * অডিও লাইব্রেরি ইনিশিয়ালাইজ
 */
function initAudioLibrary() {
    // Load demo audio
    loadDemoAudio();
};

/**
 * ডেমো অডিও লোড
 */
function loadDemoAudio() {
    const audioList = document.getElementById('audioList');
    if (!audioList) return;
    
    const demoAudio = [
        { id: 1, title: 'Trending Sound 1', artist: 'Creator', duration: '0:30', uses: '125.4k' },
        { id: 2, title: 'Popular Song Clip', artist: 'Artist Name', duration: '0:15', uses: '89.2k' },
        { id: 3, title: 'Funny Audio', artist: 'Comedian', duration: '0:45', uses: '67.8k' },
        { id: 4, title: 'Dance Track', artist: 'DJ Producer', duration: '0:20', uses: '45.3k' },
        { id: 5, title: 'Viral Sound', artist: 'Internet', duration: '0:10', uses: '1.2M' }
    ];
    
    audioList.innerHTML = demoAudio.map(audio => `
        <div class="audio-item" data-id="${audio.id}">
            <div class="audio-info">
                <i class="fas fa-music"></i>
                <div>
                    <h5>${audio.title}</h5>
                    <p>${audio.artist} • ${audio.uses} uses</p>
                </div>
            </div>
            <div class="audio-actions">
                <span class="audio-duration">${audio.duration}</span>
                <button class="btn-preview-audio" onclick="previewAudio(${audio.id})">
                    <i class="fas fa-play"></i>
                </button>
                <button class="btn-use-audio" onclick="selectAudio(${audio.id})">
                    Use
                </button>
            </div>
        </div>
    `).join('');
};

/**
 * অডিও ফিল্টার
 */
window.filterAudio = function(category) {
    // Update category buttons
    document.querySelectorAll('.audio-category').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === category.toLowerCase()) {
            btn.classList.add('active');
        }
    });
    
    // In a real app, this would filter the audio list
    loadDemoAudio(); // Reload demo for now
};

/**
 * অডিও সার্চ
 */
window.searchAudio = function() {
    const searchInput = document.getElementById('audioSearch');
    const query = searchInput.value.trim();
    
    if (!query) {
        loadDemoAudio();
        return;
    }
    
    // Filter demo audio based on search
    const audioList = document.getElementById('audioList');
    if (!audioList) return;
    
    audioList.innerHTML = `
        <div class="audio-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Searching for "${query}"...</p>
        </div>
    `;
    
    setTimeout(() => {
        loadDemoAudio(); // In real app, show search results
    }, 1000);
};

/**
 * অডিও প্রিভিউ
 */
window.previewAudio = function(audioId) {
    // Show preview player
    const previewSection = document.getElementById('audioPreview');
    const previewAudio = document.getElementById('previewAudio');
    
    if (previewSection && previewAudio) {
        // In a real app, this would load actual audio
        previewSection.style.display = 'block';
        previewAudio.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
        previewAudio.load();
    }
};

/**
 * অডিও সিলেক্ট
 */
window.selectAudio = function(audioId) {
    // Set selected audio
    selectedAudio = {
        id: audioId,
        title: `Audio ${audioId}`,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    };
    
    showNotification(`Audio "${selectedAudio.title}" selected`, 'success');
    closeModal('audioLibraryModal');
};

/**
 * সিলেক্টেড অডিও ইউজ
 */
window.useThisAudio = function() {
    if (!currentReel || !selectedAudio) {
        showNotification('No audio selected', 'error');
        return;
    }
    
    showNotification(`Using audio: ${selectedAudio.title}`, 'success');
};

// ============ EFFECTS LIBRARY ============

/**
 * ইফেক্টস লাইব্রেরি ইনিশিয়ালাইজ
 */
function initEffectsLibrary() {
    loadDemoEffects();
};

/**
 * ডেমো ইফেক্টস লোড
 */
function loadDemoEffects() {
    const effectsGrid = document.getElementById('effectsGrid');
    if (!effectsGrid) return;
    
    const demoEffects = [
        { id: 1, name: 'Beauty Filter', icon: 'fas fa-star', type: 'filter' },
        { id: 2, name: 'Time Warp', icon: 'fas fa-hourglass-half', type: 'effect' },
        { id: 3, name: 'Green Screen', icon: 'fas fa-film', type: 'effect' },
        { id: 4, name: 'Face Morph', icon: 'fas fa-smile', type: 'face' },
        { id: 5, name: 'VHS Effect', icon: 'fas fa-tv', type: 'filter' },
        { id: 6, name: 'Augmented Reality', icon: 'fas fa-vr-cardboard', type: 'interactive' }
    ];
    
    effectsGrid.innerHTML = demoEffects.map(effect => `
        <div class="effect-item" data-id="${effect.id}" data-type="${effect.type}">
            <div class="effect-icon">
                <i class="${effect.icon}"></i>
            </div>
            <h5>${effect.name}</h5>
            <button class="btn-apply-effect" onclick="applyEffect(${effect.id})">
                Apply
            </button>
        </div>
    `).join('');
};

/**
 * ইফেক্টস ফিল্টার
 */
window.filterEffects = function(category) {
    // Update category buttons
    document.querySelectorAll('.effect-category').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === category.toLowerCase()) {
            btn.classList.add('active');
        }
    });
    
    // Filter effects
    const effectsGrid = document.getElementById('effectsGrid');
    if (!effectsGrid) return;
    
    const effectItems = effectsGrid.querySelectorAll('.effect-item');
    effectItems.forEach(item => {
        if (category === 'trending' || item.dataset.type === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
};

/**
 * ইফেক্ট অ্যাপ্লাই
 */
window.applyEffect = function(effectId) {
    currentEffect = {
        id: effectId,
        name: `Effect ${effectId}`
    };
    
    showNotification(`Effect "${currentEffect.name}" applied`, 'success');
    closeModal('effectsLibraryModal');
};

// ============ USER REELS ============

/**
 * ইউজারের রিলস লোড
 */
async function loadUserReels() {
    try {
        if (window.firebaseApp && window.firebaseApp.getUserReels) {
            const currentUser = window.firebaseApp.currentUser();
            if (currentUser) {
                userReels = await window.firebaseApp.getUserReels(currentUser.uid);
            }
        } else {
            // Load from local storage
            userReels = JSON.parse(localStorage.getItem('maTX_reels') || '[]')
                .filter(reel => reel.authorId === 'current_user');
        }
    } catch (error) {
        console.error('Error loading user reels:', error);
    }
};

/**
 * আমার রিলস ওপেন
 */
window.openMyReels = function() {
    const currentUser = window.firebaseApp?.currentUser();
    if (!currentUser) {
        showNotification('Please login to view your reels', 'error');
        return;
    }
    
    // Navigate to profile reels tab
    navigateTo('profile');
    
    // In a full implementation, this would switch to reels tab in profile
    showNotification('My Reels - Coming soon in profile page', 'info');
};

// ============ TRENDING REELS ============

/**
 * ট্রেন্ডিং রিলস (সাইডবার) লোড
 */
function loadTrendingReelsSidebar() {
    const trendingReelsContainer = document.getElementById('trendingReels');
    if (!trendingReelsContainer) return;
    
    // Demo trending reels
    trendingReels = [
        {
            id: 'trending_1',
            thumbnailUrl: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            duration: 15,
            views: 125000,
            likes: 25000,
            authorName: 'Trending Creator'
        },
        {
            id: 'trending_2',
            thumbnailUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            duration: 30,
            views: 89000,
            likes: 18000,
            authorName: 'Viral Video'
        },
        {
            id: 'trending_3',
            thumbnailUrl: 'https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            duration: 25,
            views: 75000,
            likes: 15000,
            authorName: 'Funny Clip'
        }
    ];
    
    trendingReelsContainer.innerHTML = trendingReels.map(reel => `
        <div class="trending-reel-item" onclick="openReelViewer('${reel.id}')">
            <div class="trending-reel-thumbnail">
                <img src="${reel.thumbnailUrl}" alt="${reel.authorName}">
                <div class="trending-reel-overlay">
                    <i class="fas fa-play"></i>
                    <span>${reel.duration}s</span>
                </div>
            </div>
            <div class="trending-reel-info">
                <p class="trending-reel-author">${reel.authorName}</p>
                <div class="trending-reel-stats">
                    <span><i class="fas fa-eye"></i> ${formatNumber(reel.views)}</span>
                    <span><i class="fas fa-heart"></i> ${formatNumber(reel.likes)}</span>
                </div>
            </div>
        </div>
    `).join('');
};

// ============ MOBILE REELS ============

/**
 * মোবাইল রিলস নেভিগেশন তৈরি
 */
function createMobileReelsNavigation() {
    if (!isMobileDevice()) return;
    
    // Check if mobile nav already exists
    if (document.querySelector('.mobile-tab-bar [data-page="reels"]')) {
        return;
    }
    
    // Add reels to mobile navigation
    const mobileNav = document.querySelector('.mobile-tab-bar');
    if (mobileNav) {
        const reelsTab = document.createElement('a');
        reelsTab.href = '#';
        reelsTab.className = 'mobile-tab-item';
        reelsTab.dataset.page = 'reels';
        reelsTab.innerHTML = `
            <div class="mobile-tab-icon">
                <i class="fas fa-video"></i>
            </div>
            <div class="mobile-tab-label">Reels</div>
        `;
        reelsTab.onclick = (e) => {
            e.preventDefault();
            navigateMobile('reels');
        };
        
        // Insert before notifications tab
        const notificationsTab = mobileNav.querySelector('[data-page="notifications"]');
        if (notificationsTab) {
            mobileNav.insertBefore(reelsTab, notificationsTab);
        } else {
            mobileNav.appendChild(reelsTab);
        }
    }
};

/**
 * মোবাইল রিলস নেভিগেশন আপডেট
 */
function updateMobileReelsNavigation() {
    if (!isMobileDevice()) return;
    
    const reelsTab = document.querySelector('.mobile-tab-item[data-page="reels"]');
    const activePage = document.querySelector('.nav-item.active')?.dataset.page || 'home';
    
    if (reelsTab) {
        reelsTab.classList.toggle('active', activePage === 'reels');
    }
};

/**
 * মোবাইল রিল ভিউয়ার ওপেন
 */
function openMobileReelViewer(reel) {
    // Create mobile reel viewer if it doesn't exist
    let viewer = document.getElementById('mobileReelViewer');
    
    if (!viewer) {
        viewer = document.createElement('div');
        viewer.id = 'mobileReelViewer';
        viewer.className = 'mobile-reel-viewer';
        document.body.appendChild(viewer);
    }
    
    viewer.innerHTML = createMobileReelViewerHTML(reel);
    viewer.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Auto-play video
    setTimeout(() => {
        const video = viewer.querySelector('video');
        if (video) {
            video.play().catch(e => console.log('Auto-play prevented:', e));
        }
    }, 100);
};

/**
 * মোবাইল রিল ভিউয়ার আপডেট
 */
function updateMobileReelViewer(reel) {
    const viewer = document.getElementById('mobileReelViewer');
    if (!viewer) return;
    
    viewer.innerHTML = createMobileReelViewerHTML(reel);
    
    // Auto-play new video
    setTimeout(() => {
        const video = viewer.querySelector('video');
        if (video) {
            video.play().catch(e => console.log('Auto-play prevented:', e));
        }
    }, 100);
};

/**
 * মোবাইল রিল ভিউয়ার HTML তৈরি
 */
function createMobileReelViewerHTML(reel) {
    const isLiked = checkIfReelLiked(reel.id);
    
    return `
        <div class="mobile-reel-container">
            <div class="mobile-reel-header">
                <button class="btn-close-mobile-reel" onclick="closeMobileReelViewer()">
                    <i class="fas fa-chevron-down"></i>
                </button>
                <h3>Reels</h3>
                <button class="btn-share-mobile-reel" onclick="shareReel('${reel.id}')">
                    <i class="fas fa-share"></i>
                </button>
            </div>
            
            <div class="mobile-reel-video-container">
                <video src="${reel.videoUrl}" 
                       controls 
                       autoplay 
                       playsinline 
                       class="mobile-reel-video"
                       onended="playNextReel()">
                </video>
                
                <div class="mobile-reel-side-controls">
                    <button class="mobile-reel-side-btn like-btn ${isLiked ? 'liked' : ''}" 
                            onclick="likeReel('${reel.id}')">
                        <i class="fas fa-heart"></i>
                        <span>${formatNumber(reel.likes || 0)}</span>
                    </button>
                    
                    <button class="mobile-reel-side-btn comment-btn" 
                            onclick="commentOnReel('${reel.id}')">
                        <i class="fas fa-comment"></i>
                        <span>${formatNumber(reel.comments || 0)}</span>
                    </button>
                    
                    <button class="mobile-reel-side-btn save-btn" 
                            onclick="saveReel('${reel.id}')">
                        <i class="fas fa-bookmark"></i>
                    </button>
                    
                    <button class="mobile-reel-side-btn more-btn" 
                            onclick="showReelMoreOptions('${reel.id}')">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
                
                <div class="mobile-reel-info">
                    <div class="mobile-reel-author" onclick="viewUserProfile('${reel.authorId}')">
                        <img src="${reel.authorAvatar}" 
                             alt="${reel.authorName}" 
                             class="mobile-reel-avatar">
                        <span>${reel.authorName}</span>
                        <button class="btn-follow-mobile">Follow</button>
                    </div>
                    
                    <div class="mobile-reel-caption">
                        <p>${reel.caption || ''}</p>
                        ${reel.hashtags && reel.hashtags.length > 0 ? 
                            `<div class="mobile-reel-hashtags">
                                ${reel.hashtags.slice(0, 3).map(tag => 
                                    `<span class="hashtag">${tag}</span>`
                                ).join(' ')}
                            </div>` : ''}
                    </div>
                    
                    ${reel.audio ? `
                        <div class="mobile-reel-audio">
                            <i class="fas fa-music"></i>
                            <span>${reel.audio.title || 'Original audio'}</span>
                            <button class="btn-use-audio-mobile" onclick="useThisAudio()">
                                Use audio
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="mobile-reel-comments" id="mobileReelComments-${reel.id}" style="display: none;">
                <div class="mobile-comments-header">
                    <h4>Comments</h4>
                    <button class="btn-close-mobile-comments" onclick="toggleMobileReelComments('${reel.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="mobile-comments-list" id="mobileReelCommentsList-${reel.id}">
                    <!-- Comments will load here -->
                </div>
                <div class="mobile-comment-input">
                    <input type="text" 
                           placeholder="Add a comment..." 
                           id="mobileReelCommentInput-${reel.id}">
                    <button onclick="submitMobileReelComment('${reel.id}')">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
};

/**
 * মোবাইল রিল ভিউয়ার ক্লোজ
 */
function closeMobileReelViewer() {
    const viewer = document.getElementById('mobileReelViewer');
    if (viewer) {
        viewer.style.display = 'none';
        
        // Pause video
        const video = viewer.querySelector('video');
        if (video) {
            video.pause();
        }
    }
    
    document.body.style.overflow = 'auto';
    currentReel = null;
};

/**
 * মোবাইল রিল কমেন্টস টগল
 */
function toggleMobileReelComments(reelId) {
    const commentsSection = document.getElementById(`mobileReelComments-${reelId}`);
    if (!commentsSection) return;
    
    const isVisible = commentsSection.style.display !== 'none';
    commentsSection.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        loadMobileReelComments(reelId);
    }
};

/**
 * মোবাইল রিল কমেন্টস লোড
 */
function loadMobileReelComments(reelId) {
    // Similar to loadReelComments but for mobile
    const commentsList = document.getElementById(`mobileReelCommentsList-${reelId}`);
    if (!commentsList) return;
    
    // Use same comments data
    const comments = reelComments.get(reelId) || [];
    
    if (comments.length === 0) {
        commentsList.innerHTML = `
            <div class="mobile-no-comments">
                <i class="fas fa-comment-slash"></i>
                <p>No comments yet</p>
            </div>
        `;
        return;
    }
    
    commentsList.innerHTML = comments.map(comment => `
        <div class="mobile-comment-item">
            <img src="${comment.userAvatar}" 
                 alt="${comment.userName}" 
                 class="mobile-comment-avatar">
            <div class="mobile-comment-content">
                <div class="mobile-comment-header">
                    <span class="mobile-comment-user">${comment.userName}</span>
                    <span class="mobile-comment-time">${formatTimeAgo(comment.createdAt)}</span>
                </div>
                <p class="mobile-comment-text">${comment.text}</p>
            </div>
        </div>
    `).join('');
};

/**
 * মোবাইল রিল কমেন্ট সাবমিট
 */
function submitMobileReelComment(reelId) {
    const input = document.getElementById(`mobileReelCommentInput-${reelId}`);
    if (!input) return;
    
    const text = input.value.trim();
    if (!text) return;
    
    // Same as submitReelComment but for mobile
    submitReelComment(reelId);
    
    // Clear input
    input.value = '';
};

// ============ VIDEO RECORDING FUNCTIONS ============

/**
 * ক্যামেরা এক্সেস চেক এবং ভিডিও রেকর্ডিং শুরু
 */
window.startVideoRecording = async function() {
    try {
        // ক্যামেরা এক্সেস অনুমতি
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: true, 
            audio: true 
        });
        
        // ভিডিও এলিমেন্ট তৈরি
        const videoPreview = document.getElementById('videoPreview');
        if (!videoPreview) {
            const previewDiv = document.createElement('div');
            previewDiv.id = 'videoPreview';
            previewDiv.className = 'video-preview-container';
            previewDiv.innerHTML = `
                <video id="recordedVideo" autoplay muted></video>
                <div class="video-controls">
                    <button class="btn-record-start" onclick="startRecordingHandler()">
                        <i class="fas fa-circle"></i> রেকর্ড শুরু
                    </button>
                    <button class="btn-record-stop" onclick="stopRecordingHandler()" style="display: none;">
                        <i class="fas fa-stop"></i> রেকর্ড বন্ধ
                    </button>
                    <button class="btn-record-cancel" onclick="cancelRecording()">
                        <i class="fas fa-times"></i> বাতিল
                    </button>
                </div>
                <div class="recording-timer" id="recordingTimer">00:00</div>
            `;
            document.querySelector('.create-post-content').appendChild(previewDiv);
        }
        
        const videoElement = document.getElementById('recordedVideo');
        videoElement.srcObject = stream;
        
        // মিডিয়া রেকর্ডার সেটআপ
        mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9,opus'
        });
        
        recordedChunks = [];
        
        mediaRecorder.ondataavailable = function(event) {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = function() {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            
            // ভিডিও প্রিভিউ শো
            videoElement.srcObject = null;
            videoElement.src = url;
            videoElement.controls = true;
            
            // ডাউনলোড বাটন যোগ
            const controlsDiv = document.querySelector('.video-controls');
            const downloadBtn = document.createElement('button');
            downloadBtn.className = 'btn-download-video';
            downloadBtn.innerHTML = '<i class="fas fa-download"></i> ভিডিও সেভ করুন';
            downloadBtn.onclick = () => saveRecordedVideo(blob);
            controlsDiv.appendChild(downloadBtn);
            
            // স্ট্রীম স্টপ
            stream.getTracks().forEach(track => track.stop());
        };
        
        videoRecording = true;
        showNotification('ক্যামেরা প্রস্তুত! রেকর্ড শুরু করতে বাটনে ক্লিক করুন', 'success');
        
    } catch (error) {
        console.error('ক্যামেরা এক্সেস ব্যর্থ:', error);
        showNotification('ক্যামেরা এক্সেস ব্যর্থ: ' + error.message, 'error');
        
        // বিকল্প হিসেবে ফাইল আপলোড অপশন দাও
        addMedia('video');
    }
};

/**
 * রেকর্ডিং শুরু
 */
function startRecordingHandler() {
    if (!mediaRecorder) return;
    
    mediaRecorder.start();
    videoRecording = true;
    
    // বাটন ভিজিবিলিটি
    document.querySelector('.btn-record-start').style.display = 'none';
    document.querySelector('.btn-record-stop').style.display = 'inline-block';
    
    // টাইমার শুরু
    startRecordingTimer();
    
    showNotification('রেকর্ডিং শুরু হয়েছে!', 'info');
}

/**
 * রেকর্ডিং বন্ধ
 */
function stopRecordingHandler() {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
    
    mediaRecorder.stop();
    videoRecording = false;
    
    // বাটন ভিজিবিলিটি
    document.querySelector('.btn-record-stop').style.display = 'none';
    
    // টাইমার বন্ধ
    stopRecordingTimer();
    
    showNotification('রেকর্ডিং সম্পন্ন হয়েছে!', 'success');
}

/**
 * রেকর্ডিং বাতিল
 */
function cancelRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
    }
    
    // স্ট্রীম বন্ধ
    const videoElement = document.getElementById('recordedVideo');
    if (videoElement && videoElement.srcObject) {
        videoElement.srcObject.getTracks().forEach(track => track.stop());
    }
    
    // প্রিভিও ক্লিয়ার
    const previewDiv = document.getElementById('videoPreview');
    if (previewDiv) {
        previewDiv.remove();
    }
    
    videoRecording = false;
    mediaRecorder = null;
    recordedChunks = [];
    
    showNotification('রেকর্ডিং বাতিল করা হয়েছে', 'info');
}

/**
 * রেকর্ডিং টাইমার
 */
let recordingTimer = null;
let recordingSeconds = 0;

function startRecordingTimer() {
    recordingSeconds = 0;
    updateTimerDisplay();
    
    recordingTimer = setInterval(() => {
        recordingSeconds++;
        updateTimerDisplay();
        
        // সর্বোচ্চ ৫ মিনিট
        if (recordingSeconds >= 300) {
            stopRecordingHandler();
        }
    }, 1000);
}

function stopRecordingTimer() {
    if (recordingTimer) {
        clearInterval(recordingTimer);
        recordingTimer = null;
    }
}

function updateTimerDisplay() {
    const timerElement = document.getElementById('recordingTimer');
    if (timerElement) {
        const minutes = Math.floor(recordingSeconds / 60);
        const seconds = recordingSeconds % 60;
        timerElement.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

/**
 * রেকর্ড করা ভিডিও সেভ
 */
async function saveRecordedVideo(blob) {
    try {
        showNotification('ভিডিও প্রসেসিং হচ্ছে...', 'info');
        
        // ভিডিও ফাইল তৈরি
        const timestamp = Date.now();
        const videoFile = new File([blob], `recorded_video_${timestamp}.webm`, {
            type: 'video/webm'
        });
        
        // ফাইল ইনপুট আপডেট
        const mediaInput = document.getElementById('mediaFiles');
        if (mediaInput) {
            const dataTransfer = new DataTransfer();
            
            // বিদ্যমান ফাইল যোগ
            const existingFiles = Array.from(mediaInput.files);
            existingFiles.forEach(file => dataTransfer.items.add(file));
            
            // নতুন ভিডিও ফাইল যোগ
            dataTransfer.items.add(videoFile);
            
            mediaInput.files = dataTransfer.files;
            
            // প্রিভিউ আপডেট
            handleMediaSelect({ target: mediaInput });
            
            showNotification('ভিডিও পোস্টে যোগ করা হয়েছে!', 'success');
        }
        
        // প্রিভিও ক্লিয়ার
        const previewDiv = document.getElementById('videoPreview');
        if (previewDiv) {
            previewDiv.remove();
        }
        
    } catch (error) {
        console.error('ভিডিও সেভ ব্যর্থ:', error);
        showNotification('ভিডিও সেভ করতে সমস্যা: ' + error.message, 'error');
    }
}

// ============ VIDEO UPLOAD AND DISPLAY ENHANCEMENTS ============

/**
 * FIXED: Enhanced media select handler with video support
 */
function handleMediaSelect(e) {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('mediaPreview');
    
    if (!preview) return;
    
    preview.innerHTML = '';
    
    if (files.length === 0) {
        return;
    }
    
    // Check total file size (max 100MB)
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const maxSize = 1024 * 1024 * 1024; // 100MB
    
    if (totalSize > maxSize) {
        showNotification('মোট ফাইল সাইজ 100MB এর বেশি হতে পারবে না', 'error');
        e.target.value = '';
        return;
    }
    
    // Show max 4 files preview for performance
    const filesToShow = files.slice(0, 4);
    
    filesToShow.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const mediaItem = document.createElement('div');
            mediaItem.className = 'media-preview-item';
            mediaItem.dataset.index = index;
            mediaItem.dataset.filename = file.name;
            mediaItem.dataset.type = file.type;
            
            if (file.type.startsWith('image/')) {
                mediaItem.innerHTML = `
                    <div class="media-preview-content">
                        <img src="${event.target.result}" alt="Preview" class="media-preview-img">
                        <div class="media-overlay">
                            <span class="media-type-badge">
                                <i class="fas fa-image"></i>
                            </span>
                        </div>
                    </div>
                    <div class="media-info">
                        <span class="media-filename">${file.name}</span>
                        <div class="media-details">
                            <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
                            <small>${file.type.split('/')[1].toUpperCase()}</small>
                        </div>
                    </div>
                    <button class="remove-media" onclick="removeMedia(${index})" title="Remove">
                        <i class="fas fa-times"></i>
                    </button>
                `;
            } else if (file.type.startsWith('video/')) {
                // ভিডিও প্রিভিও
                const videoUrl = URL.createObjectURL(file);
                
                mediaItem.innerHTML = `
                    <div class="media-preview-content">
                        <video class="media-preview-video" controls preload="metadata">
                            <source src="${videoUrl}" type="${file.type}">
                            আপনার ব্রাউজার ভিডিও সাপোর্ট করে না।
                        </video>
                        <div class="media-overlay">
                            <span class="media-type-badge video">
                                <i class="fas fa-video"></i>
                            </span>
                        </div>
                    </div>
                    <div class="media-info">
                        <span class="media-filename">${file.name}</span>
                        <div class="media-details">
                            <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
                            <small>${file.type.split('/')[1].toUpperCase()}</small>
                        </div>
                    </div>
                    <button class="remove-media" onclick="removeMedia(${index})" title="Remove">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                
                // Clean up URL when done
                mediaItem.querySelector('video').onload = () => {
                    URL.revokeObjectURL(videoUrl);
                };
            } else {
                // অন্য ফাইল টাইপ
                mediaItem.innerHTML = `
                    <div class="media-preview-content unknown">
                        <i class="fas fa-file"></i>
                        <span>${file.type}</span>
                    </div>
                    <div class="media-info">
                        <span class="media-filename">${file.name}</span>
                        <div class="media-details">
                            <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
                        </div>
                    </div>
                    <button class="remove-media" onclick="removeMedia(${index})" title="Remove">
                        <i class="fas fa-times"></i>
                    </button>
                `;
            }
            
            preview.appendChild(mediaItem);
        };
        reader.readAsDataURL(file);
    });
    
    // ফাইল কাউন্ট শো
    if (files.length > 4) {
        const extraCount = document.createElement('div');
        extraCount.className = 'file-count extra';
        extraCount.innerHTML = `
            <i class="fas fa-plus-circle"></i>
            <span>+ ${files.length - 4} টি ফাইল আরও</span>
        `;
        preview.appendChild(extraCount);
    }
    
    const fileCount = document.createElement('div');
    fileCount.className = 'file-count total';
    fileCount.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${files.length} টি ফাইল নির্বাচিত</span>
        <small>মোট: ${(totalSize / 1024 / 1024).toFixed(2)} MB</small>
    `;
    preview.appendChild(fileCount);
}

/**
 * Enhanced video display in posts
 */
function renderPostMedia(post) {
    const mediaUrls = Array.isArray(post.mediaUrls) ? post.mediaUrls : [];
    
    if (mediaUrls.length === 0) {
        return '';
    }
    
    // প্রথম মিডিয়া আইটেম
    const firstMedia = mediaUrls[0];
    const mediaUrl = typeof firstMedia === 'object' ? firstMedia.url : firstMedia;
    const mediaType = typeof firstMedia === 'object' ? firstMedia.type : 'image';
    
    if (!mediaUrl) return '';
    
    // ডিটারমাইন মিডিয়া টাইপ
    const isVideo = mediaType === 'video' || 
                   mediaUrl.toLowerCase().match(/\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|3gp|m4v)$/);
    
    if (isVideo) {
        return `
            <div class="post-media video-container">
                <div class="video-wrapper">
                    <video 
                        controls 
                        preload="metadata"
                        playsinline
                        poster="${getVideoThumbnail(mediaUrl)}"
                        onerror="handleVideoError(this)"
                        class="post-video-player"
                    >
                        <source src="${mediaUrl}" type="video/mp4">
                        <source src="${mediaUrl}" type="video/webm">
                        আপনার ব্রাউজার ভিডিও সাপোর্ট করে না।
                        <a href="${mediaUrl}" download>ভিডিও ডাউনলোড করুন</a>
                    </video>
                    <div class="video-controls-overlay">
                        <button class="btn-video-fullscreen" onclick="toggleFullscreen(this)">
                            <i class="fas fa-expand"></i>
                        </button>
                        <button class="btn-video-download" onclick="downloadVideo('${mediaUrl}', '${post.id}')">
                            <i class="fas fa-download"></i>
                        </button>
                    </div>
                </div>
                ${mediaUrls.length > 1 ? `
                    <div class="media-count-badge" onclick="viewMediaGallery('${post.id}')">
                        <i class="fas fa-video"></i> +${mediaUrls.length - 1} আরও
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        // ইমেজ ডিসপ্লে
        return `
            <div class="post-media image-container">
                <img 
                    src="${mediaUrl}" 
                    alt="Post image" 
                    loading="lazy"
                    class="post-image"
                    onclick="viewMediaGallery('${post.id}')"
                    onerror="handleImageError(this)"
                >
                ${mediaUrls.length > 1 ? `
                    <div class="media-count-badge" onclick="viewMediaGallery('${post.id}')">
                        <i class="fas fa-images"></i> +${mediaUrls.length - 1} আরও
                    </div>
                ` : ''}
            </div>
        `;
    }
}

/**
 * ভিডিও থাম্বনেইল জেনারেটর
 */
function getVideoThumbnail(videoUrl) {
    // ডিফল্ট থাম্বনেইল
    return 'https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
}

/**
 * ভিডিও এরর হ্যান্ডলার
 */
function handleVideoError(videoElement) {
    console.error('ভিডিও লোড ব্যর্থ:', videoElement.src);
    videoElement.innerHTML = `
        <div class="video-error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <p>ভিডিও লোড করতে সমস্যা</p>
            <a href="${videoElement.querySelector('source')?.src || videoElement.src}" 
               download class="btn-download-alt">
               <i class="fas fa-download"></i> ডাউনলোড করুন
            </a>
        </div>
    `;
}

/**
 * ইমেজ এরর হ্যান্ডলার
 */
function handleImageError(imgElement) {
    console.error('ইমেজ লোড ব্যর্থ:', imgElement.src);
    imgElement.src = 'https://via.placeholder.com/400x300/4A90E2/FFFFFF?text=Image+Not+Available';
    imgElement.onerror = null; // Infinite loop prevent
}

/**
 * ভিডিও ডাউনলোড
 */
function downloadVideo(videoUrl, postId) {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `video_${postId}_${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('ভিডিও ডাউনলোড শুরু হয়েছে!', 'success');
}

/**
 * ফুলস্ক্রিন টগল
 */
function toggleFullscreen(element) {
    const videoWrapper = element.closest('.video-wrapper');
    const video = videoWrapper.querySelector('video');
    
    if (!document.fullscreenElement) {
        if (videoWrapper.requestFullscreen) {
            videoWrapper.requestFullscreen();
        } else if (videoWrapper.webkitRequestFullscreen) {
            videoWrapper.webkitRequestFullscreen();
        } else if (videoWrapper.msRequestFullscreen) {
            videoWrapper.msRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

// ============ ENHANCED SUBMIT POST WITH VIDEO SUPPORT ============

/**
 * Enhanced submitPost with better video handling
 */
window.submitPost = async function() {
    const content = document.getElementById('postContent').value;
    const privacy = document.getElementById('postPrivacy').value;
    const mediaInput = document.getElementById('mediaFiles');
    const mediaFiles = mediaInput ? Array.from(mediaInput.files) : [];
    
    if (!content.trim() && mediaFiles.length === 0) {
        showNotification('পোস্ট কন্টেন্ট বা মিডিয়া প্রয়োজন!', 'error');
        return;
    }
    
    try {
        let mediaUrls = [];
        
        // Upload media to Telegram if files exist
        if (mediaFiles.length > 0 && window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
            showNotification('মিডিয়া আপলোড হচ্ছে...', 'info');
            
            // Progress bar create
            const progressModal = showProgressModal(mediaFiles.length);
            
            // Upload each file
            for (let i = 0; i < mediaFiles.length; i++) {
                const file = mediaFiles[i];
                
                try {
                    // Progress update
                    updateProgress(progressModal, i + 1, mediaFiles.length, file.name);
                    
                    // Use the unified upload function
                    const uploadResult = await window.telegramStorage.uploadMediaToTelegram(file);
                    
                    // Add to mediaUrls array
                    if (uploadResult.mediaUrls && uploadResult.mediaUrls.length > 0) {
                        mediaUrls.push({
                            url: uploadResult.mediaUrls[0].url,
                            telegramMessageId: uploadResult.mediaUrls[0].telegramMessageId,
                            type: uploadResult.type || (file.type.startsWith('video/') ? 'video' : 'image'),
                            filename: file.name,
                            size: file.size,
                            duration: file.type.startsWith('video/') ? await getVideoDuration(file) : null
                        });
                    }
                    
                } catch (uploadError) {
                    console.error(`ফাইল ${i + 1} আপলোড ব্যর্থ:`, uploadError);
                    showNotification(`ফাইল ${i + 1} আপলোড ব্যর্থ, বাকিগুলো চালিয়ে যাচ্ছি...`, 'warning');
                }
            }
            
            // Close progress modal
            closeProgressModal(progressModal);
            
            if (mediaUrls.length > 0) {
                showNotification(`${mediaUrls.length} টি মিডিয়া আপলোড সফল!`, 'success');
            } else {
                showNotification('মিডিয়া আপলোড ব্যর্থ, শুধু টেক্সট পোস্ট করা হচ্ছে...', 'warning');
            }
        }
        
        // Create post in Firebase
        if (window.firebaseApp && window.firebaseApp.createPost) {
            // Determine post type based on media
            let postType = 'text';
            if (mediaUrls.length > 0) {
                const hasVideo = mediaUrls.some(media => media.type === 'video');
                const hasImage = mediaUrls.some(media => media.type === 'image');
                
                if (hasVideo) {
                    postType = 'video';
                } else if (hasImage) {
                    postType = 'photo';
                }
            }
            
            const postData = {
                content: content,
                privacy: privacy,
                mediaUrls: mediaUrls,
                type: postType,
                mediaCount: mediaUrls.length,
                hasVideo: mediaUrls.some(media => media.type === 'video')
            };
            
            await window.firebaseApp.createPost(postData);
            
            showNotification('পোস্ট তৈরি সফল!', 'success');
            
            // Reset form
            document.getElementById('postContent').value = '';
            document.getElementById('postPrivacy').value = 'public';
            if (mediaInput) mediaInput.value = '';
            
            const mediaPreview = document.getElementById('mediaPreview');
            if (mediaPreview) mediaPreview.innerHTML = '';
            
            // Close modal
            closeModal('createPostModal');
            
            // Refresh feed after delay
            setTimeout(() => {
                if (window.firebaseApp && window.firebaseApp.getPosts) {
                    window.firebaseApp.getPosts('latest', 20)
                        .then(posts => displayPosts(posts))
                        .catch(err => {
                            console.error('Feed refresh error:', err);
                            showNotification('ফিড রিফ্রেশ ব্যর্থ', 'error');
                        });
                }
            }, 1000);
            
        } else {
            showNotification('Firebase সিস্টেম লোড হয়নি', 'error');
        }
        
    } catch (error) {
        console.error('Post submission error:', error);
        showNotification('পোস্ট তৈরি ব্যর্থ: ' + error.message, 'error');
    }
};

/**
 * ভিডিও ডিউরেশন গেট
 */
async function getVideoDuration(videoFile) {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = function() {
            window.URL.revokeObjectURL(video.src);
            resolve(Math.round(video.duration));
        };
        
        video.onerror = function() {
            window.URL.revokeObjectURL(video.src);
            resolve(null);
        };
        
        video.src = URL.createObjectURL(videoFile);
    });
}

/**
 * প্রোগ্রেস মডাল ফাংশন
 */
function showProgressModal(totalFiles) {
    const modalId = 'uploadProgressModal';
    
    const modalHTML = `
        <div class="upload-progress-modal">
            <h4>মিডিয়া আপলোড হচ্ছে...</h4>
            <div class="progress-container">
                <div class="progress-bar">
                    <div class="progress-fill" id="progressFill" style="width: 0%"></div>
                </div>
                <div class="progress-info">
                    <span id="progressText">0/${totalFiles} ফাইল</span>
                    <span id="progressPercent">0%</span>
                </div>
                <div class="current-file" id="currentFile">
                    প্রস্তুত...
                </div>
            </div>
            <button class="btn-cancel-upload" onclick="cancelUpload()">
                <i class="fas fa-times"></i> বাতিল
            </button>
        </div>
    `;
    
    showModal('আপলোড প্রগ্রেস', modalHTML, 'center-modal progress-modal');
    
    return modalId;
}

function updateProgress(modalId, current, total, filename) {
    const percent = Math.round((current / total) * 100);
    
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressPercent = document.getElementById('progressPercent');
    const currentFile = document.getElementById('currentFile');
    
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressText) progressText.textContent = `${current}/${total} ফাইল`;
    if (progressPercent) progressPercent.textContent = `${percent}%`;
    if (currentFile) currentFile.textContent = `বর্তমান: ${filename}`;
}

function closeProgressModal(modalId) {
    const modal = document.querySelector('.custom-modal.center-modal.progress-modal');
    if (modal) {
        modal.remove();
        document.body.classList.remove('modal-open');
    }
}

function cancelUpload() {
    // Cancel logic here (would need to implement abort functionality)
    showNotification('আপলোড বাতিল করা হয়েছে', 'info');
    closeProgressModal();
}

// ============ VIDEO GALLERY ENHANCEMENTS ============

/**
 * Enhanced media gallery for videos
 */
window.viewMediaGallery = function(postId) {
    // Get post from DOM
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    // Extract media data
    const mediaElements = postElement.querySelectorAll('.post-media');
    if (mediaElements.length === 0) {
        showNotification('এই পোস্টে কোন মিডিয়া নেই', 'info');
        return;
    }
    
    // Collect media info
    const mediaItems = [];
    mediaElements.forEach((mediaElement, index) => {
        const videoElement = mediaElement.querySelector('video');
        const imgElement = mediaElement.querySelector('img');
        
        if (videoElement) {
            const sources = videoElement.querySelectorAll('source');
            const videoUrl = sources.length > 0 ? sources[0].src : videoElement.src;
            
            mediaItems.push({
                type: 'video',
                url: videoUrl,
                thumbnail: videoElement.poster,
                index: index
            });
        } else if (imgElement) {
            mediaItems.push({
                type: 'image',
                url: imgElement.src,
                index: index
            });
        }
    });
    
    if (mediaItems.length === 0) {
        showNotification('মিডিয়া লোড করতে সমস্যা হয়েছে', 'error');
        return;
    }
    
    // Create gallery
    const galleryHTML = `
        <div class="enhanced-media-gallery">
            <div class="gallery-header">
                <h4>মিডিয়া গ্যালারি</h4>
                <div class="gallery-controls">
                    <button class="btn-gallery-prev" onclick="prevGalleryItem()">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span class="gallery-counter" id="galleryCounter">1/${mediaItems.length}</span>
                    <button class="btn-gallery-next" onclick="nextGalleryItem()">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
            
            <div class="gallery-main" id="galleryMain">
                ${mediaItems.map((item, index) => `
                    <div class="gallery-item ${index === 0 ? 'active' : ''}" data-index="${index}">
                        ${item.type === 'video' ? `
                            <div class="gallery-video-container">
                                <video controls autoplay playsinline class="gallery-video">
                                    <source src="${item.url}" type="video/mp4">
                                    আপনার ব্রাউজার ভিডিও সাপোর্ট করে না।
                                </video>
                                <div class="video-gallery-controls">
                                    <button class="btn-video-fullscreen" onclick="toggleGalleryFullscreen(${index})">
                                        <i class="fas fa-expand"></i>
                                    </button>
                                    <button class="btn-video-download" onclick="downloadFromGallery('${item.url}')">
                                        <i class="fas fa-download"></i>
                                    </button>
                                </div>
                            </div>
                        ` : `
                            <img src="${item.url}" alt="Gallery image ${index + 1}" class="gallery-image">
                        `}
                    </div>
                `).join('')}
            </div>
            
            <div class="gallery-thumbnails" id="galleryThumbnails">
                ${mediaItems.map((item, index) => `
                    <div class="thumbnail-item ${index === 0 ? 'active' : ''}" onclick="goToGalleryItem(${index})">
                        ${item.type === 'video' ? `
                            <div class="thumbnail-video">
                                <i class="fas fa-play"></i>
                                <img src="${item.thumbnail || getVideoThumbnail(item.url)}" alt="Video thumbnail">
                            </div>
                        ` : `
                            <img src="${item.url}" alt="Thumbnail ${index + 1}">
                        `}
                    </div>
                `).join('')}
            </div>
            
            <div class="gallery-actions">
                <button class="btn-download-all" onclick="downloadAllGalleryMedia(${postId})">
                    <i class="fas fa-download"></i> সব ডাউনলোড
                </button>
                <button class="btn-close-gallery" onclick="closeModal()">
                    <i class="fas fa-times"></i> বন্ধ করুন
                </button>
            </div>
        </div>
    `;
    
    showModal('মিডিয়া গ্যালারি', galleryHTML, 'center-modal gallery-modal');
    
    // Initialize gallery
    initEnhancedGallery(mediaItems);
};

let currentGalleryIndex = 0;
let galleryItems = [];

function initEnhancedGallery(items) {
    galleryItems = items;
    currentGalleryIndex = 0;
    updateGalleryView();
}

function updateGalleryView() {
    // Update active item
    document.querySelectorAll('.gallery-item').forEach((item, index) => {
        item.classList.toggle('active', index === currentGalleryIndex);
    });
    
    // Update thumbnails
    document.querySelectorAll('.thumbnail-item').forEach((thumb, index) => {
        thumb.classList.toggle('active', index === currentGalleryIndex);
    });
    
    // Update counter
    const counter = document.getElementById('galleryCounter');
    if (counter) {
        counter.textContent = `${currentGalleryIndex + 1}/${galleryItems.length}`;
    }
    
    // Auto-play video if current item is video
    const currentItem = document.querySelector(`.gallery-item[data-index="${currentGalleryIndex}"]`);
    if (currentItem) {
        const video = currentItem.querySelector('video');
        if (video) {
            video.play().catch(e => console.log('Auto-play prevented:', e));
        }
    }
}

window.goToGalleryItem = function(index) {
    if (index >= 0 && index < galleryItems.length) {
        currentGalleryIndex = index;
        updateGalleryView();
    }
};

window.prevGalleryItem = function() {
    if (currentGalleryIndex > 0) {
        currentGalleryIndex--;
        updateGalleryView();
    }
};

window.nextGalleryItem = function() {
    if (currentGalleryIndex < galleryItems.length - 1) {
        currentGalleryIndex++;
        updateGalleryView();
    }
};

function toggleGalleryFullscreen(index) {
    const galleryItem = document.querySelector(`.gallery-item[data-index="${index}"]`);
    const videoContainer = galleryItem.querySelector('.gallery-video-container') || galleryItem;
    
    if (!document.fullscreenElement) {
        if (videoContainer.requestFullscreen) {
            videoContainer.requestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

function downloadFromGallery(url) {
    const link = document.createElement('a');
    link.href = url;
    link.download = `media_${Date.now()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('মিডিয়া ডাউনলোড শুরু হয়েছে!', 'success');
}

function downloadAllGalleryMedia(postId) {
    // Download all media from post
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    const mediaElements = postElement.querySelectorAll('.post-media');
    let downloadCount = 0;
    
    mediaElements.forEach((media, index) => {
        setTimeout(() => {
            const videoElement = media.querySelector('video source');
            const imgElement = media.querySelector('img');
            
            if (videoElement) {
                downloadFromGallery(videoElement.src);
                downloadCount++;
            } else if (imgElement) {
                downloadFromGallery(imgElement.src);
                downloadCount++;
            }
        }, index * 500); // Stagger downloads
    });
    
    showNotification(`${downloadCount} টি মিডিয়া ডাউনলোড শুরু হয়েছে`, 'success');
}

// ============ CREATE POST MODAL ENHANCEMENTS ============

/**
 * Create post modal with video recording option
 */
function setupCreatePostModal() {
    const createPostBtn = document.getElementById('createPostBtn');
    const createPostModal = document.getElementById('createPostModal');
    
    if (createPostBtn && createPostModal) {
        createPostBtn.addEventListener('click', () => {
            createPostModal.classList.add('active');
            document.body.classList.add('modal-open');
            
            // Reset media preview
            const mediaPreview = document.getElementById('mediaPreview');
            if (mediaPreview) mediaPreview.innerHTML = '';
            
            // Clear file input
            const mediaInput = document.getElementById('mediaFiles');
            if (mediaInput) mediaInput.value = '';
            
            // Add video recording option
            addVideoRecordingOption();
        });
    }
}

function addVideoRecordingOption() {
    const postOptions = document.querySelector('.create-post-options');
    if (!postOptions) return;
    
    // Check if video recording option already exists
    if (!document.querySelector('.create-post-option.video-record')) {
        const videoRecordOption = document.createElement('button');
        videoRecordOption.className = 'create-post-option video-record';
        videoRecordOption.innerHTML = `
            <i class="fas fa-video" style="color: #f02849;"></i>
            <span>Record Video</span>
        `;
        videoRecordOption.onclick = startVideoRecording;
        
        // Insert after photo/video option
        const photoVideoOption = postOptions.querySelector('.photo-video');
        if (photoVideoOption) {
            photoVideoOption.parentNode.insertBefore(videoRecordOption, photoVideoOption.nextSibling);
        } else {
            postOptions.appendChild(videoRecordOption);
        }
    }
}

// ============ PROFILE VIEW FUNCTIONS ============

// বর্তমান ইউজারের প্রোফাইল ভিউ লোড
function loadCurrentUserProfileView() {
    const currentUser = window.firebaseApp?.currentUser();
    
    if (!currentUser) {
        showNotification('প্রোফাইল দেখানোর জন্য লগইন করুন', 'error');
        // লগইন মোডে নিয়ে যান
        if (typeof showLoginSection === 'function') {
            showLoginSection();
        }
        return;
    }
    
    openProfileViewModal(currentUser.uid);
}

// প্রোফাইল ভিউ লোড ফাংশন (রিয়েল ইউজার ডাটা দিয়ে)
function loadProfileView(userData = null, userId = null) {
    const profileViewContainer = document.getElementById('profileViewContainer');
    if (!profileViewContainer) return;
    
    // লোডিং স্টেট দেখান
    profileViewContainer.innerHTML = `
        <div class="profile-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>প্রোফাইল লোড হচ্ছে...</p>
        </div>
    `;
    
    // যদি ইউজার আইডি দেওয়া থাকে কিন্তু ডাটা না থাকে, ফায়ারবেস থেকে লোড করুন
    if (userId && !userData && window.firebaseApp) {
        window.firebaseApp.getUserData(userId)
            .then(data => {
                // ফোলো স্ট্যাটাস চেক (অন্য ইউজারের জন্য)
                const currentUserId = window.firebaseApp?.currentUser()?.uid;
                if (userId !== currentUserId) {
                    return window.firebaseApp.isFollowing(userId)
                        .then(isFollowing => {
                            data.isFollowing = isFollowing;
                            renderProfileView(data, userId);
                        });
                } else {
                    data.isFollowing = false; // নিজের প্রোফাইলে ফোলো বাটন দেখাবে না
                    renderProfileView(data, userId);
                }
            })
            .catch(error => {
                console.error('User data load failed:', error);
                showNotification('প্রোফাইল লোড করতে সমস্যা হয়েছে', 'error');
                profileViewContainer.innerHTML = `
                    <div class="profile-error">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>প্রোফাইল লোড করতে সমস্যা হয়েছে</p>
                        <button onclick="openProfileViewModal('${userId}')">পুনরায় চেষ্টা করুন</button>
                    </div>
                `;
            });
        return;
    }
    
    // যদি ডাটা সরাসরি দেওয়া থাকে
    renderProfileView(userData, userId);
}

// প্রোফাইল ভিউ রেন্ডার ফাংশন
function renderProfileView(profileData, userId) {
    const profileViewContainer = document.getElementById('profileViewContainer');
    if (!profileViewContainer) return;
    
    const currentUserId = window.firebaseApp?.currentUser()?.uid;
    const isOwnProfile = userId === currentUserId;
    
    // ইউজার ডাটা ভ্যালিডেশন
    if (!profileData || !profileData.name) {
        profileViewContainer.innerHTML = `
            <div class="profile-error">
                <i class="fas fa-user-slash"></i>
                <p>প্রোফাইল তথ্য পাওয়া যায়নি</p>
                <button onclick="openProfileViewModal('${userId}')">পুনরায় চেষ্টা করুন</button>
            </div>
        `;
        return;
    }
    
    // প্রোফাইল ভিউ HTML
    const profileViewHTML = `
        <div class="profile-view-content">
            <!-- কভার ইমেজ -->
            <div class="profile-view-cover">
                <div class="cover-photo-view" 
                     style="background-image: url('${profileData.coverUrl || getDefaultCoverPhoto()}');">
                    <div class="cover-overlay"></div>
                </div>
                
                <!-- প্রোফাইল একশন বাটন -->
                <div class="profile-view-actions">
                    ${isOwnProfile ? `
                        <button class="profile-action-btn add-to-story" onclick="openAddStoryModal()">
                            <i class="fas fa-plus-circle"></i>
                            Add to Story
                        </button>
                        <button class="profile-action-btn view-as-btn" onclick="toggleProfileViewMode()">
                            <i class="fas fa-eye"></i>
                            View As
                        </button>
                        <button class="profile-action-btn edit-profile-btn" onclick="openProfileEditModal()">
                            <i class="fas fa-edit"></i>
                            Edit Profile
                        </button>
                    ` : `
                        <button class="profile-action-btn message-btn" onclick="messageUser('${userId}')">
                            <i class="fas fa-envelope"></i>
                            Message
                        </button>
                        <button class="profile-action-btn follow-btn" 
                                onclick="toggleFollow('${userId}', ${profileData.isFollowing || false})"
                                style="${profileData.isFollowing ? 'background: #e4e6eb; color: #050505;' : 'background: #1877f2; color: white;'}">
                            <i class="fas fa-${profileData.isFollowing ? 'user-check' : 'user-plus'}"></i>
                            ${profileData.isFollowing ? 'Following' : 'Follow'}
                        </button>
                    `}
                    <button class="profile-action-btn more-btn" onclick="showProfileMoreOptions('${userId}')">
                        <i class="fas fa-ellipsis-h"></i>
                        More
                    </button>
                </div>
            </div>
            
            <!-- প্রোফাইল ইনফো -->
            <div class="profile-view-info">
                <!-- প্রোফাইল পিকচার -->
                <div class="profile-view-avatar">
                    <img src="${profileData.avatarUrl || getDefaultAvatar(profileData.name)}" 
                         alt="${profileData.name}" 
                         class="profile-view-avatar-img"
                         onclick="${isOwnProfile ? 'uploadProfilePicture()' : ''}">
                    ${profileData.isVerified ? `
                        <div class="profile-verified-badge">
                            <i class="fas fa-check-circle"></i>
                        </div>
                    ` : ''}
                </div>
                
                <!-- প্রোফাইল ডিটেইলস -->
                <div class="profile-view-details">
                    <h1 class="profile-view-name">${profileData.name || 'User'}</h1>
                    <p class="profile-view-username">@${profileData.username || 'user'}</p>
                    ${profileData.bio ? `<p class="profile-view-bio">${profileData.bio}</p>` : ''}
                    
                    <!-- প্রোফাইল স্ট্যাটস -->
                    <div class="profile-view-stats">
                        <div class="profile-stat-item" onclick="showFollowersList('${userId}')">
                            <span class="stat-number">${(profileData.followers || 0).toLocaleString()}</span>
                            <span class="stat-label">Friends</span>
                        </div>
                        <div class="profile-stat-item" onclick="showFollowingList('${userId}')">
                            <span class="stat-number">${(profileData.following || 0).toLocaleString()}</span>
                            <span class="stat-label">Following</span>
                        </div>
                        <div class="profile-stat-item" onclick="showUserPosts('${userId}')">
                            <span class="stat-number">${(profileData.posts || 0).toLocaleString()}</span>
                            <span class="stat-label">Posts</span>
                        </div>
                    </div>
                    
                    <!-- বেসিক ইনফো -->
                    <div class="profile-basic-info">
                        ${profileData.work ? `
                            <div class="info-item">
                                <i class="fas fa-briefcase"></i>
                                <span>${profileData.work}</span>
                            </div>
                        ` : ''}
                        ${profileData.location ? `
                            <div class="info-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${profileData.location}</span>
                            </div>
                        ` : ''}
                        ${profileData.relationship ? `
                            <div class="info-item">
                                <i class="fas fa-heart"></i>
                                <span>${profileData.relationship}</span>
                            </div>
                        ` : ''}
                        ${profileData.education ? `
                            <div class="info-item">
                                <i class="fas fa-graduation-cap"></i>
                                <span>${profileData.education}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <!-- প্রোফাইল নেভিগেশন ট্যাব -->
            <div class="profile-view-nav">
                <button class="profile-nav-btn active" data-tab="timeline" onclick="switchProfileTab('timeline', '${userId}')">
                    Timeline
                </button>
                <button class="profile-nav-btn" data-tab="about" onclick="switchProfileTab('about', '${userId}')">
                    About
                </button>
                <button class="profile-nav-btn" data-tab="friends" onclick="switchProfileTab('friends', '${userId}')">
                    Friends <span class="nav-badge">${profileData.followers || 0}</span>
                </button>
                <button class="profile-nav-btn" data-tab="photos" onclick="switchProfileTab('photos', '${userId}')">
                    Photos
                </button>
                ${isOwnProfile ? `
                    <button class="profile-nav-btn" data-tab="archive" onclick="switchProfileTab('archive', '${userId}')">
                        Archive
                    </button>
                ` : ''}
                <button class="profile-nav-btn" data-tab="more" onclick="switchProfileTab('more', '${userId}')">
                    More <i class="fas fa-chevron-down"></i>
                </button>
                <div class="profile-nav-right">
                    ${isOwnProfile ? `
                        <button class="profile-edit-btn" onclick="openProfileEditModal()">
                            <i class="fas fa-edit"></i> Edit Profile
                        </button>
                    ` : ''}
                    <button class="profile-search-btn" onclick="searchInProfile('${userId}')">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
            </div>
            
            <!-- প্রোফাইল কন্টেন্ট এরিয়া -->
            <div class="profile-view-content-area">
                <!-- বাম কলাম -->
                <div class="profile-left-column">
                    <!-- ইন্ট্রো সেকশন -->
                    <div class="profile-intro-card">
                        <h3 class="intro-title">Intro</h3>
                        <div class="intro-items">
                            ${profileData.location ? `
                                <div class="intro-item">
                                    <i class="fas fa-map-marker-alt"></i>
                                    <span>${profileData.location}</span>
                                </div>
                            ` : ''}
                            ${profileData.relationship ? `
                                <div class="intro-item">
                                    <i class="fas fa-heart"></i>
                                    <span>${profileData.relationship}</span>
                                </div>
                            ` : ''}
                            ${profileData.work ? `
                                <div class="intro-item">
                                    <i class="fas fa-briefcase"></i>
                                    <span>${profileData.work}</span>
                                </div>
                            ` : ''}
                            ${profileData.education ? `
                                <div class="intro-item">
                                    <i class="fas fa-graduation-cap"></i>
                                    <span>${profileData.education}</span>
                                </div>
                            ` : ''}
                            ${isOwnProfile ? `
                                <button class="btn-edit-intro" onclick="editIntro()">
                                    <i class="fas fa-pencil-alt"></i> Edit Details
                                </button>
                                <button class="btn-add-hobbies" onclick="addHobbies()">
                                    <i class="fas fa-plus"></i> Add Hobbies
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    
                    <!-- ফটো এলবাম -->
                    <div class="profile-photos-card">
                        <div class="photos-header">
                            <h3>Photos</h3>
                            <a href="#" class="see-all-photos" onclick="viewAllPhotos('${userId}')">See All Photos</a>
                        </div>
                        <div class="photo-grid" id="profilePhotoGrid${userId}">
                            <!-- ফটোগুলো ডায়নামিকভাবে লোড হবে -->
                        </div>
                    </div>
                    
                    <!-- ফ্রেন্ডস সেকশন -->
                    <div class="profile-friends-mini">
                        <div class="friends-mini-header">
                            <h3>Friends</h3>
                            <span class="friends-count">${profileData.followers || 0}</span>
                        </div>
                        <div class="friends-mini-grid" id="friendsMiniGrid${userId}">
                            <!-- ফ্রেন্ডস লোড হবে -->
                        </div>
                    </div>
                </div>
                
                <!-- ডান কলাম (পোস্ট ক্রিয়েট + টাইমলাইন) -->
                <div class="profile-right-column">
                    ${isOwnProfile ? `
                        <!-- শুধু নিজের প্রোফাইলে পোস্ট ক্রিয়েট সেকশন -->
                        <div class="profile-create-post">
                            <div class="create-post-header">
                                <div class="post-user-avatar">
                                    <img src="${profileData.avatarUrl || getDefaultAvatar(profileData.name)}" 
                                         alt="${profileData.name}" 
                                         class="create-post-avatar">
                                </div>
                                <div class="create-post-input" onclick="openCreatePostInProfile()">
                                    <span>What's on your mind, ${profileData.name.split(' ')[0]}?</span>
                                </div>
                            </div>
                            <div class="create-post-options">
                                <button class="create-post-option live-video" onclick="goLive()">
                                    <i class="fas fa-video" style="color: #f02849;"></i>
                                    <span>Live Video</span>
                                </button>
                                <button class="create-post-option photo-video" onclick="addMedia('photo')">
                                    <i class="fas fa-photo-video" style="color: #45bd62;"></i>
                                    <span>Photo/Video</span>
                                </button>
                                <button class="create-post-option life-event" onclick="createLifeEvent()">
                                    <i class="fas fa-calendar-star" style="color: #f7b928;"></i>
                                    <span>Life Event</span>
                                </button>
                            </div>
                        </div>
                    ` : ''}
                    
                    <!-- টাইমলাইন পোস্ট -->
                    <div class="profile-timeline" id="profileTimeline${userId}">
                        <!-- ইউজারের পোস্টগুলি এখানে লোড হবে -->
                        <div class="timeline-placeholder">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p>পোস্ট লোড হচ্ছে...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    profileViewContainer.innerHTML = profileViewHTML;
    
    // প্রোফাইল ফটো লোড
    loadProfilePhotos(userId);
    
    // মিনি ফ্রেন্ডস লোড
    loadMiniFriends(userId);
    
    // টাইমলাইন লোড
    loadProfileTimeline(userId);
}

// ডিফল্ট কভার ফটো
function getDefaultCoverPhoto() {
    return 'https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
}

// ডিফল্ট অ্যাভাটার (নামের প্রথম অক্ষর দিয়ে)
function getDefaultAvatar(name) {
    const initials = name ? name.charAt(0).toUpperCase() : 'U';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=4A90E2&color=fff&size=200`;
}

// প্রোফাইল টাইমলাইন লোড
function loadProfileTimeline(userId) {
    const timelineContainer = document.getElementById(`profileTimeline${userId}`);
    if (!timelineContainer) return;
    
    // Firebase থেকে ইউজারের পোস্ট লোড
    if (window.firebaseApp && window.firebaseApp.getUserPosts) {
        window.firebaseApp.getUserPosts(userId)
            .then(posts => {
                if (posts && posts.length > 0) {
                    // পোস্টগুলো টাইমলাইনে ডিসপ্লে
                    displayPostsInTimeline(posts, timelineContainer, userId);
                } else {
                    const currentUserId = window.firebaseApp?.currentUser()?.uid;
                    timelineContainer.innerHTML = `
                        <div class="timeline-placeholder">
                            <i class="fas fa-newspaper"></i>
                            <h3>কোন পোস্ট নেই</h3>
                            <p>${userId === currentUserId ? 'প্রথম পোস্টটি আপনি শুরু করুন!' : 'এই ইউজার এখনও পোস্ট করেনি'}</p>
                            ${userId === currentUserId ? `
                                <button class="btn-create-first-post" onclick="openCreatePostInProfile()">
                                    প্রথম পোস্ট তৈরি করুন
                                </button>
                            ` : ''}
                        </div>
                    `;
                }
            })
            .catch(error => {
                console.error('Timeline load failed:', error);
                timelineContainer.innerHTML = `
                    <div class="timeline-placeholder">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>পোস্ট লোড করতে সমস্যা</h3>
                        <p>দয়া করে আবার চেষ্টা করুন</p>
                    </div>
                `;
            });
    }
}

// টাইমলাইনে পোস্ট ডিসপ্লে
function displayPostsInTimeline(posts, container, userId) {
    container.innerHTML = '';
    
    // নিউএস্ট ফার্স্ট সর্ট
    const sortedPosts = [...posts].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    if (sortedPosts.length === 0) {
        container.innerHTML = `
            <div class="timeline-placeholder">
                <i class="fas fa-newspaper"></i>
                <h3>কোন পোস্ট নেই</h3>
                <p>এই ইউজারের এখনও পোস্ট নেই</p>
            </div>
        `;
        return;
    }
    
    // প্রতিটি পোস্টের জন্য কার্ড তৈরি
    sortedPosts.forEach(post => {
        const postElement = createPostElement(post, userId === window.firebaseApp?.currentUser()?.uid);
        container.appendChild(postElement);
    });
}

// মিনি ফ্রেন্ডস লোড
function loadMiniFriends(userId) {
    const friendsGrid = document.getElementById(`friendsMiniGrid${userId}`);
    if (!friendsGrid) return;
    
    // ডেমো ফ্রেন্ডস (রিয়েল ইমপ্লিমেন্টেশনের জন্য API কল করতে হবে)
    const demoFriends = [
        { name: 'আহমেদ', avatar: getDefaultAvatar('আহমেদ') },
        { name: 'সুমাইয়া', avatar: getDefaultAvatar('সুমাইয়া') },
        { name: 'রাকিব', avatar: getDefaultAvatar('রাকিব') },
        { name: 'তানিয়া', avatar: getDefaultAvatar('তানিয়া') },
        { name: 'সজীব', avatar: getDefaultAvatar('সজীব') },
        { name: 'ফারিয়া', avatar: getDefaultAvatar('ফারিয়া') }
    ];
    
    friendsGrid.innerHTML = demoFriends.map(friend => `
        <div class="friend-mini-item" onclick="openProfileViewModal()">
            <img src="${friend.avatar}" alt="${friend.name}">
            <span>${friend.name}</span>
        </div>
    `).join('');
}

// ============ USERNAME VALIDATION UI FUNCTIONS ============

/**
 * ইউজারনেম ইনপুট ফিল্ডের জন্য রিয়েল-টাইম ভ্যালিডেশন
 */
function setupUsernameValidation() {
    const usernameInput = document.getElementById('signupUsername');
    if (!usernameInput) return;
    
    const validationFeedback = document.createElement('div');
    validationFeedback.className = 'username-feedback';
    validationFeedback.style.cssText = `
        margin-top: 4px;
        font-size: 12px;
        display: none;
    `;
    
    usernameInput.parentNode.insertBefore(validationFeedback, usernameInput.nextSibling);
    
    usernameInput.addEventListener('input', function() {
        clearTimeout(usernameCheckTimeout);
        const username = this.value.trim();
        
        // ফিডব্যাক এলিমেন্ট
        const feedback = this.nextElementSibling;
        
        if (username.length === 0) {
            feedback.style.display = 'none';
            return;
        }
        
        // প্রথমে ক্লায়েন্ট-সাইড ভ্যালিডেশন
        const validation = window.firebaseApp?.validateUsername(username);
        
        if (!validation.valid) {
            showUsernameFeedback(feedback, validation.message, 'error');
            return;
        }
        
        // লোডিং স্টেট
        showUsernameFeedback(feedback, 'চেক করা হচ্ছে...', 'checking');
        
        // Debounce সার্ভার চেক
        usernameCheckTimeout = setTimeout(async () => {
            try {
                const isUnique = await window.firebaseApp?.isUsernameUnique(username);
                if (isUnique) {
                    showUsernameFeedback(feedback, 'ইউজারনেম ব্যবহারযোগ্য', 'success');
                } else {
                    showUsernameFeedback(feedback, 'এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হচ্ছে', 'error');
                }
            } catch (error) {
                showUsernameFeedback(feedback, 'চেক করতে সমস্যা হয়েছে', 'error');
            }
        }, 500);
    });
    
    // ব্লার হলে চেক
    usernameInput.addEventListener('blur', function() {
        if (usernameCheckTimeout) {
            clearTimeout(usernameCheckTimeout);
        }
        validateUsernameField();
    });
}

/**
 * ইউজারনেম ফিডব্যাক প্রদর্শন
 */
function showUsernameFeedback(element, message, type) {
    if (!element) return;
    
    element.textContent = message;
    element.style.display = 'block';
    
    // রঙ সেট করা
    switch(type) {
        case 'success':
            element.style.color = '#4CAF50';
            break;
        case 'error':
            element.style.color = '#F44336';
            break;
        case 'checking':
            element.style.color = '#FF9800';
            break;
        default:
            element.style.color = '#666';
    }
}

/**
 * ফর্ম জমা দেওয়ার আগে ইউজারনেম ভ্যালিডেশন
 */
function validateUsernameField() {
    const usernameInput = document.getElementById('signupUsername');
    if (!usernameInput) return true;
    
    const username = usernameInput.value.trim();
    const feedback = usernameInput.nextElementSibling;
    
    if (username.length === 0) {
        showUsernameFeedback(feedback, 'ইউজারনেম প্রয়োজন', 'error');
        return false;
    }
    
    const validation = window.firebaseApp?.validateUsername(username);
    if (!validation.valid) {
        showUsernameFeedback(feedback, validation.message, 'error');
        return false;
    }
    
    return true;
}

/**
 * সাইনআপ ফর্মের জন্য সম্পূর্ণ ভ্যালিডেশন
 */
function validateSignupForm() {
    const name = document.getElementById('signupName')?.value.trim();
    const username = document.getElementById('signupUsername')?.value.trim();
    const email = document.getElementById('signupEmail')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    
    let isValid = true;
    
    // নাম ভ্যালিডেশন
    if (!name || name.length < 2) {
        showNotification('নাম কমপক্ষে ২ ক্যারেক্টার হতে হবে', 'error');
        isValid = false;
    }
    
    // ইউজারনেম ভ্যালিডেশন
    if (!validateUsernameField()) {
        isValid = false;
    }
    
    // ইমেইল ভ্যালিডেশন
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('বৈধ ইমেইল এড্রেস লিখুন', 'error');
        isValid = false;
    }
    
    // পাসওয়ার্ড ভ্যালিডেশন
    if (!password || password.length < 6) {
        showNotification('পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে', 'error');
        isValid = false;
    }
    
    // পাসওয়ার্ড কনফার্মেশন
    if (password !== confirmPassword) {
        showNotification('পাসওয়ার্ড মিলছে না', 'error');
        isValid = false;
    }
    
    return isValid;
}

// ============ MAIN NAVIGATION FUNCTION ============

function navigateTo(page) {
    console.log('Navigate to: ', page);
    
    // পেজ ভিত্তিক কন্টেন্ট লোড
    switch(page) {
        case 'home':
            loadHomePage();
            break;
        case 'explore':
            loadExplorePage();
            break;
        case 'reels':
            loadReelsPage();
            break;
        case 'profile':
            // এখানে বর্তমান ইউজারের প্রোফাইল দেখানো হবে
            loadCurrentUserProfileView();
            break;
        case 'settings':
            loadSettingsPage();
            break;
        case 'creator-tools':
            loadCreatorTools();
            break;
        case 'groups':
            loadGroupsPage();
            break;
        case 'messages':
            loadMessages();
            break;
        case 'saved':
            loadSavedPosts();
            break;
    }
}

// ============ PROFILE VIEW MODAL FUNCTIONS ============

// প্রোফাইল ভিউ মডাল ওপেন (একীভূত সংস্করণ)
function openProfileViewModal(userId = null) {
    const modal = document.getElementById('profileViewModal');
    if (!modal) return;
    
    currentProfileModal = modal;
    
    // যদি ইউজার আইডি না দেওয়া থাকে, বর্তমান ইউজারের প্রোফাইল দেখাও
    if (!userId) {
        const currentUser = window.firebaseApp?.currentUser();
        if (currentUser) {
            userId = currentUser.uid;
        } else {
            showNotification('প্রোফাইল দেখানোর জন্য লগইন করুন', 'error');
            modal.classList.remove('active');
            return;
        }
    }
    
    // মডাল শো
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    
    // প্রোফাইল লোড (নতুন একীভূত ফাংশন ব্যবহার)
    loadProfileView(null, userId);
}

// প্রোফাইল ভিউ মডাল ক্লোজ
function closeProfileViewModal() {
    const modal = document.getElementById('profileViewModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
}

// ============ PROFILE VIEW TAB FUNCTIONS (LEGACY COMPATIBLE) ============

// প্রোফাইল ভিউ ট্যাব সুইচ ফাংশন (একীভূত সংস্করণ)
function switchProfileTab(tabName, userId = null) {
    // সক্রিয় ট্যাব আপডেট
    document.querySelectorAll('.profile-nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    // যদি ইউজার আইডি না থাকে, বর্তমান ইউজার ব্যবহার করুন
    if (!userId) {
        const currentUser = window.firebaseApp?.currentUser();
        userId = currentUser?.uid;
    }
    
    // ট্যাব কন্টেন্ট লোড
    switch(tabName) {
        case 'timeline':
            loadProfileTimeline(userId);
            break;
        case 'about':
            loadProfileAbout(userId);
            break;
        case 'friends':
            loadProfileFriends(userId);
            break;
        case 'photos':
            loadProfilePhotos(userId);
            break;
        case 'archive':
            loadProfileArchive(userId);
            break;
        case 'more':
            loadProfileMore(userId);
            break;
    }
}

// প্রোফাইল টাইমলাইন লোড (LEGACY COMPATIBLE)
function loadProfileTimeline(userId = null) {
    const timelineContainer = document.getElementById(userId ? `profileTimeline${userId}` : 'profileTimeline');
    if (!timelineContainer) return;
    
    // যদি ইউজার আইডি না থাকে, বর্তমান ইউজার ব্যবহার করুন
    if (!userId) {
        const currentUser = window.firebaseApp?.currentUser();
        userId = currentUser?.uid;
    }
    
    if (!userId) return;
    
    // Firebase থেকে ইউজারের পোস্ট লোড
    if (window.firebaseApp && window.firebaseApp.getUserPosts) {
        window.firebaseApp.getUserPosts(userId)
            .then(posts => {
                if (posts && posts.length > 0) {
                    displayPosts(posts, true, userId ? `profileTimeline${userId}` : 'profileTimeline');
                } else {
                    const currentUserId = window.firebaseApp?.currentUser()?.uid;
                    timelineContainer.innerHTML = `
                        <div class="timeline-placeholder">
                            <i class="fas fa-newspaper"></i>
                            <h3>No posts yet</h3>
                            <p>${userId === currentUserId ? 'Share your first post!' : 'This user has not posted anything yet.'}</p>
                        </div>
                    `;
                }
            })
            .catch(error => {
                console.error('Timeline load failed:', error);
                timelineContainer.innerHTML = `
                    <div class="timeline-placeholder">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>Failed to load posts</h3>
                        <p>Please try again later</p>
                    </div>
                `;
            });
    }
}

// প্রোফাইল অ্যাবাউট লোড (LEGACY COMPATIBLE)
function loadProfileAbout(userId = null) {
    const contentArea = document.querySelector('.profile-view-content-area');
    if (!contentArea) return;
    
    const aboutHTML = `
        <div class="profile-about-content">
            <div class="about-section">
                <h3>Overview</h3>
                <div class="about-item">
                    <h4>Work</h4>
                    <p>Editor at AdvertiseMint</p>
                    <p class="about-subtext">2021 - Present</p>
                </div>
                <div class="about-item">
                    <h4>Previous Work</h4>
                    <p>Former PAD Events Manager at SACC</p>
                    <p>Former Writing and Editing Intern</p>
                </div>
                <div class="about-item">
                    <h4>Education</h4>
                    <p>University of California, Los Angeles</p>
                    <p class="about-subtext">Bachelor of Arts in English Literature</p>
                </div>
            </div>
            
            <div class="about-section">
                <h3>Places Lived</h3>
                <div class="about-item">
                    <h4>Current City</h4>
                    <p>Los Angeles, California</p>
                </div>
                <div class="about-item">
                    <h4>Hometown</h4>
                    <p>San Francisco, California</p>
                </div>
            </div>
            
            <div class="about-section">
                <h3>Contact Information</h3>
                <div class="about-item">
                    <h4>Email</h4>
                    <p>anne@advertisemint.com</p>
                </div>
                <div class="about-item">
                    <h4>Website</h4>
                    <p><a href="https://annefelicitas.com" target="_blank">https://annefelicitas.com</a></p>
                </div>
            </div>
            
            <div class="about-section">
                <h3>Basic Information</h3>
                <div class="about-item">
                    <h4>Birthday</h4>
                    <p>March 15, 1992</p>
                </div>
                <div class="about-item">
                    <h4>Gender</h4>
                    <p>Female</p>
                </div>
                <div class="about-item">
                    <h4>Interested In</h4>
                    <p>Men</p>
                </div>
                <div class="about-item">
                    <h4>Relationship</h4>
                    <p>In a relationship with Michael Briggs</p>
                </div>
            </div>
        </div>
    `;
    
    contentArea.innerHTML = aboutHTML;
}

// প্রোফাইল ফ্রেন্ডস লোড (LEGACY COMPATIBLE)
function loadProfileFriends(userId = null) {
    const contentArea = document.querySelector('.profile-view-content-area');
    if (!contentArea) return;
    
    const friendsHTML = `
        <div class="profile-friends-content">
            <div class="friends-header">
                <h3>Friends (501)</h3>
                <div class="friends-search">
                    <input type="text" placeholder="Search friends...">
                </div>
            </div>
            
            <div class="friends-grid">
                ${Array.from({length: 12}).map((_, i) => `
                    <div class="friend-card">
                        <div class="friend-avatar" 
                             style="background-image: url('https://randomuser.me/api/portraits/${i % 2 === 0 ? 'men' : 'women'}/${i}.jpg');">
                        </div>
                        <div class="friend-info">
                            <h4>Friend ${i+1}</h4>
                            <p>${Math.floor(Math.random() * 50) + 1} mutual friends</p>
                        </div>
                        <div class="friend-actions">
                            <button class="btn-friend-action message">
                                <i class="fas fa-envelope"></i>
                            </button>
                            <button class="btn-friend-action unfriend">
                                <i class="fas fa-user-times"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    contentArea.innerHTML = friendsHTML;
}

// প্রোফাইল ফটো লোড (LEGACY COMPATIBLE)
function loadProfilePhotos(userId = null) {
    const contentArea = document.querySelector('.profile-view-content-area');
    const photoGrid = document.getElementById(userId ? `profilePhotoGrid${userId}` : 'photo-grid');
    
    if (contentArea && !photoGrid) {
        contentArea.innerHTML = `
            <div class="profile-photos-content">
                <h3>Photos</h3>
                <div class="photos-grid">
                    <!-- Photos will be loaded here -->
                </div>
            </div>
        `;
    } else if (photoGrid) {
        // ডেমো ফটো
        const demoPhotos = [
            'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
        ];
        
        photoGrid.innerHTML = demoPhotos.map(photo => `
            <div class="photo-item" style="background-image: url('${photo}');" 
                 onclick="viewPhoto('${photo}')"></div>
        `).join('');
    }
}

// প্রোফাইল আর্কাইভ লোড (LEGACY COMPATIBLE)
function loadProfileArchive(userId = null) {
    const contentArea = document.querySelector('.profile-view-content-area');
    if (!contentArea) return;
    
    contentArea.innerHTML = `
        <div class="profile-archive-content">
            <h3>Archive</h3>
            <p>Archived content will appear here</p>
        </div>
    `;
}

// প্রোফাইল মোর লোড (LEGACY COMPATIBLE)
function loadProfileMore(userId = null) {
    const contentArea = document.querySelector('.profile-view-content-area');
    if (!contentArea) return;
    
    contentArea.innerHTML = `
        <div class="profile-more-content">
            <h3>More Options</h3>
            <div class="more-options">
                <button class="more-option-btn">Activity Log</button>
                <button class="more-option-btn">News Feed Preferences</button>
                <button class="more-option-btn">Language</button>
                <button class="more-option-btn">Settings</button>
            </div>
        </div>
    `;
}

// ============ HELPER FUNCTIONS ============

// ফোলো টগল ফাংশন
async function toggleFollow(userId, isCurrentlyFollowing) {
    try {
        if (!window.firebaseApp) {
            showNotification('ফোলো সিস্টেম লোড হয়নি', 'error');
            return;
        }
        
        const currentUser = window.firebaseApp?.currentUser();
        if (!currentUser) {
            showNotification('ফোলো করার জন্য লগইন করুন', 'error');
            return;
        }
        
        if (isCurrentlyFollowing) {
            // আনফোলো
            const success = await window.firebaseApp.unfollowUser(userId);
            if (success) {
                showNotification('আনফোলো করা হয়েছে', 'success');
                // বাটন আপডেট
                updateFollowButton(userId, false);
            }
        } else {
            // ফোলো
            const success = await window.firebaseApp.followUser(userId);
            if (success) {
                showNotification('ফোলো করা হয়েছে', 'success');
                // বাটন আপডেট
                updateFollowButton(userId, true);
            }
        }
    } catch (error) {
        console.error('Follow/unfollow error:', error);
        showNotification('অপারেশন ব্যর্থ: ' + error.message, 'error');
    }
}

// ফোলো বাটন আপডেট
function updateFollowButton(userId, isFollowing) {
    const followBtn = document.querySelector(`button[onclick*="toggleFollow('${userId}'"]`);
    if (followBtn) {
        followBtn.innerHTML = `
            <i class="fas fa-${isFollowing ? 'user-check' : 'user-plus'}"></i>
            ${isFollowing ? 'Following' : 'Follow'}
        `;
        followBtn.style.cssText = isFollowing ? 
            'background: #e4e6eb; color: #050505;' : 
            'background: #1877f2; color: white;';
        followBtn.onclick = () => toggleFollow(userId, isFollowing);
    }
}

// প্রোফাইল মোর অপশনস
function showProfileMoreOptions(userId) {
    const currentUserId = window.firebaseApp?.currentUser()?.uid;
    const isOwnProfile = userId === currentUserId;
    
    const options = isOwnProfile ? [
        { icon: 'fas fa-share', text: 'Share Profile', action: `shareProfile('${userId}')` },
        { icon: 'fas fa-qrcode', text: 'QR Code', action: `showQRCode('${userId}')` },
        { icon: 'fas fa-archive', text: 'Archive', action: `switchProfileTab('archive', '${userId}')` },
        { icon: 'fas fa-cog', text: 'Settings', action: 'loadSettingsPage()' }
    ] : [
        { icon: 'fas fa-flag', text: 'Report', action: `reportUser('${userId}')` },
        { icon: 'fas fa-ban', text: 'Block', action: `blockUser('${userId}')` },
        { icon: 'fas fa-share', text: 'Share Profile', action: `shareProfile('${userId}')` }
    ];
    
    const dropdownHTML = `
        <div class="profile-more-dropdown">
            ${options.map(option => `
                <button onclick="${option.action}">
                    <i class="${option.icon}"></i> ${option.text}
                </button>
            `).join('')}
        </div>
    `;
    
    showModal('More Options', dropdownHTML, 'center-modal');
}

// প্রোফাইল শেয়ার
function shareProfile(userId) {
    const profileName = document.querySelector('.profile-view-name')?.textContent || 'User';
    const shareText = `Check out ${profileName}'s profile on MaTX!`;
    
    if (navigator.share) {
        navigator.share({
            title: `${profileName}'s Profile`,
            text: shareText,
            url: window.location.href + '?profile=' + userId
        });
    } else {
        navigator.clipboard.writeText(shareText);
        showNotification('Profile link copied to clipboard!', 'success');
    }
}

// ============ FORM HANDLERS ============

async function handleSignup() {
    if (!validateSignupForm()) {
        return;
    }
    
    const name = document.getElementById('signupName').value;
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    try {
        // শেষবার ইউজারনেম চেক
        const finalValidation = await window.firebaseApp?.validateAndCheckUsername(username);
        if (!finalValidation.valid) {
            showNotification(finalValidation.message, 'error');
            return;
        }
        
        if (window.firebaseApp && window.firebaseApp.registerUser) {
            await window.firebaseApp.registerUser(name, username, email, password);
            showNotification('অ্যাকাউন্ট তৈরি সফল হয়েছে!', 'success');
            
            // Telegram স্টোরেজ
            if (window.telegramStorage) {
                try {
                    await window.telegramStorage.saveUser({
                        name: name,
                        username: username,
                        email: email,
                        bio: '',
                        location: '',
                        followers: 0,
                        following: 0,
                        posts: 0
                    });
                } catch (error) {
                    console.error('Telegram user save error:', error);
                }
            }
        } else {
            showNotification('Firebase লোড হয়নি', 'error');
        }
    } catch (error) {
        showNotification('রেজিস্ট্রেশন ব্যর্থ: ' + error.message, 'error');
    }
}

async function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('ইমেইল এবং পাসওয়ার্ড প্রয়োজন', 'error');
        return;
    }
    
    try {
        if (window.firebaseApp && window.firebaseApp.loginWithEmail) {
            await window.firebaseApp.loginWithEmail(email, password);
            showNotification('লগইন সফল!', 'success');
            
            if (window.telegramStorage) {
                const userData = window.firebaseApp.userData();
                if (userData) {
                    try {
                        await window.telegramStorage.saveUser({
                            name: userData.name,
                            username: userData.username,
                            email: userData.email,
                            bio: userData.bio || '',
                            location: userData.location || '',
                            followers: userData.followers || 0,
                            following: userData.following || 0,
                            posts: userData.posts || 0
                        });
                    } catch (error) {
                        console.error('Telegram user save error:', error);
                    }
                }
            }
        } else {
            showNotification('Firebase লোড হয়নি', 'error');
        }
    } catch (error) {
        showNotification('লগইন ব্যর্থ: ' + error.message, 'error');
    }
}

async function handleForgotPassword() {
    const email = document.getElementById('resetEmail').value;
    
    if (!email) {
        showNotification('ইমেইল প্রয়োজন', 'error');
        return;
    }
    
    try {
        if (window.firebaseApp && window.firebaseApp.resetPassword) {
            await window.firebaseApp.resetPassword(email);
            showNotification('পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে!', 'success');
            showLoginSection();
        } else {
            showNotification('Firebase লোড হয়নি', 'error');
        }
    } catch (error) {
        showNotification('পাসওয়ার্ড রিসেট ব্যর্থ: ' + error.message, 'error');
    }
}

// ============ PROFILE EDIT FUNCTION ============

async function updateProfileWithValidation() {
    const name = document.getElementById('editName')?.value.trim();
    const username = document.getElementById('editUsername')?.value.trim();
    const bio = document.getElementById('editBio')?.value.trim();
    
    if (!name || name.length < 2) {
        showNotification('নাম কমপক্ষে ২ ক্যারেক্টার হতে হবে', 'error');
        return;
    }
    
    // যদি ইউজারনেম পরিবর্তন করা হয়
    const currentUserData = window.firebaseApp?.userData();
    if (username && currentUserData && username !== currentUserData.username) {
        try {
            const validation = await window.firebaseApp?.validateAndCheckUsername(username);
            if (!validation.valid) {
                showNotification(validation.message, 'error');
                return;
            }
        } catch (error) {
            showNotification('ইউজারনেম চেক করতে সমস্যা: ' + error.message, 'error');
            return;
        }
    }
    
    const updates = {
        name: name,
        bio: bio || ''
    };
    
    if (username && currentUserData && username !== currentUserData.username) {
        updates.username = username;
    }
    
    try {
        const currentUser = window.firebaseApp?.currentUser();
        if (currentUser) {
            await window.firebaseApp?.updateUserProfile(currentUser.uid, updates);
            showNotification('প্রোফাইল আপডেট সফল!', 'success');
            closeModal('profileEditModal');
            loadCurrentUserProfileView();
        }
    } catch (error) {
        showNotification('প্রোফাইল আপডেট ব্যর্থ: ' + error.message, 'error');
    }
}

// ============ POST EDITING FUNCTIONS ============

/**
 * পোস্ট এডিট মডাল ওপেন
 */
window.openEditPostModal = async function(postId) {
    currentEditingPostId = postId;
    existingMediaUrls = [];
    newMediaFiles = [];
    
    try {
        // পোস্ট ডাটা লোড
        const postData = await window.firebaseApp.getPost(postId);
        if (!postData) {
            showNotification('Post not found', 'error');
            return;
        }
        
        // মডাল শো
        const modal = document.getElementById('editPostModal');
        if (modal) {
            modal.classList.add('active');
            document.body.classList.add('modal-open');
        }
        
        // ফর্ম পপুলেট
        await populateEditForm(postData);
        
    } catch (error) {
        console.error('Error loading post for edit:', error);
        showNotification('Failed to load post for editing', 'error');
    }
};

/**
 * এডিট ফর্ম পপুলেট
 */
async function populateEditForm(postData) {
    try {
        // কন্টেন্ট সেট
        document.getElementById('editPostContent').value = postData.content || '';
        
        // প্রাইভেসি সেট
        const privacySelect = document.getElementById('editPostPrivacy');
        if (privacySelect) {
            privacySelect.value = postData.privacy || 'public';
        }
        
        // অথর ইনফো লোড
        const authorData = await window.firebaseApp.getUserData(postData.authorId);
        if (authorData) {
            document.getElementById('editPostAuthorName').textContent = authorData.name || 'User';
            document.getElementById('editPostAuthorAvatar').src = 
                authorData.avatarUrl || getDefaultAvatar(authorData.name);
        }
        
        // এক্সিস্টিং মিডিয়া ডিসপ্লে
        displayExistingMedia(postData.mediaUrls || []);
        
    } catch (error) {
        console.error('Error populating edit form:', error);
        showNotification('Failed to load post data', 'error');
    }
}

/**
 * এক্সিস্টিং মিডিয়া ডিসপ্লে
 */
function displayExistingMedia(mediaArray) {
    const container = document.getElementById('existingMediaContainer');
    if (!container) return;
    
    container.innerHTML = '';
    existingMediaUrls = [];
    
    if (!mediaArray || mediaArray.length === 0) {
        container.innerHTML = '<p class="no-media">No media in this post</p>';
        return;
    }
    
    // হেডার
    const header = document.createElement('div');
    header.className = 'existing-media-header';
    header.innerHTML = '<h4>Current Media in Post</h4>';
    container.appendChild(header);
    
    // মিডিয়া গ্রিড
    const grid = document.createElement('div');
    grid.className = 'existing-media-grid';
    
    mediaArray.forEach((media, index) => {
        const mediaUrl = typeof media === 'object' ? media.url : media;
        const mediaId = typeof media === 'object' ? media.id : `media-${index}`;
        
        // স্টোর URL
        existingMediaUrls.push({
            id: mediaId,
            url: mediaUrl,
            type: typeof media === 'object' ? media.type : 'image'
        });
        
        const mediaItem = document.createElement('div');
        mediaItem.className = 'existing-media-item';
        mediaItem.dataset.id = mediaId;
        mediaItem.dataset.index = index;
        
        // চেক যদি ভিডিও হয়
        const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)$/i;
        const isVideo = videoRegex.test(mediaUrl.split('?')[0].toLowerCase());
        
        if (isVideo) {
            mediaItem.innerHTML = `
                <div class="media-thumbnail video-thumbnail">
                    <i class="fas fa-video"></i>
                    <span>Video</span>
                </div>
                <div class="media-controls">
                    <button class="btn-remove-media" onclick="removeExistingMedia('${mediaId}')">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                    <a href="${mediaUrl}" target="_blank" class="btn-view-media">
                        <i class="fas fa-eye"></i> View
                    </a>
                </div>
            `;
        } else {
            mediaItem.innerHTML = `
                <div class="media-thumbnail">
                    <img src="${mediaUrl}" alt="Media ${index + 1}" 
                         onerror="this.onerror=null; this.src='https://via.placeholder.com/150/4A90E2/FFFFFF?text=Image';">
                </div>
                <div class="media-controls">
                    <button class="btn-remove-media" onclick="removeExistingMedia('${mediaId}')">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                    <a href="${mediaUrl}" target="_blank" class="btn-view-media">
                        <i class="fas fa-eye"></i> View
                    </a>
                </div>
            `;
        }
        
        grid.appendChild(mediaItem);
    });
    
    container.appendChild(grid);
}

/**
 * মিডিয়া এডিট করার জন্য এড
 */
window.addMediaToEdit = function() {
    const input = document.getElementById('editMediaFiles');
    if (!input) return;
    
    input.accept = 'image/*,video/*';
    input.onchange = handleEditMediaSelect;
    input.click();
};

/**
 * এডিট মিডিয়া সিলেক্ট হ্যান্ডলার
 */
function handleEditMediaSelect(e) {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('editMediaPreview');
    
    if (!preview) return;
    
    preview.innerHTML = '';
    newMediaFiles = [];
    
    if (files.length === 0) {
        return;
    }
    
    // হেডার
    const header = document.createElement('div');
    header.className = 'new-media-header';
    header.innerHTML = '<h4>New Media to Add</h4>';
    preview.appendChild(header);
    
    // ফাইল প্রিভিউ
    files.forEach((file, index) => {
        newMediaFiles.push(file);
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const mediaItem = document.createElement('div');
            mediaItem.className = 'new-media-item';
            mediaItem.dataset.index = index;
            
            if (file.type.startsWith('image/')) {
                mediaItem.innerHTML = `
                    <div class="media-preview-img">
                        <img src="${event.target.result}" alt="New media">
                        <button class="remove-new-media" onclick="removeNewMedia(${index})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="media-info">
                        <span>${file.name}</span>
                        <small>${(file.size / 1024).toFixed(2)} KB</small>
                    </div>
                `;
            } else if (file.type.startsWith('video/')) {
                mediaItem.innerHTML = `
                    <div class="media-preview-video">
                        <i class="fas fa-video"></i>
                        <span>New Video</span>
                        <button class="remove-new-media" onclick="removeNewMedia(${index})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="media-info">
                        <span>${file.name}</span>
                        <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
                    </div>
                `;
            }
            
            preview.appendChild(mediaItem);
        };
        reader.readAsDataURL(file);
    });
}

/**
 * এক্সিস্টিং মিডিয়া রিমুভ
 */
window.removeExistingMedia = function(mediaId) {
    // Remove from array
    existingMediaUrls = existingMediaUrls.filter(media => media.id !== mediaId);
    
    // Remove from UI
    const mediaItem = document.querySelector(`.existing-media-item[data-id="${mediaId}"]`);
    if (mediaItem) {
        mediaItem.style.opacity = '0.5';
        mediaItem.style.pointerEvents = 'none';
        mediaItem.innerHTML = '<div class="media-removed">Removed</div>';
        
        setTimeout(() => {
            if (mediaItem.parentElement) {
                mediaItem.remove();
            }
            
            // If no media left, show message
            const grid = document.querySelector('.existing-media-grid');
            if (grid && grid.children.length === 0) {
                const container = document.getElementById('existingMediaContainer');
                container.innerHTML = '<p class="no-media">No media in this post</p>';
            }
        }, 300);
    }
    
    showNotification('Media removed from post', 'info');
};

/**
 * নিউ মিডিয়া রিমুভ
 */
window.removeNewMedia = function(index) {
    // Remove from array
    newMediaFiles.splice(index, 1);
    
    // Remove from UI
    const mediaItem = document.querySelector(`.new-media-item[data-index="${index}"]`);
    if (mediaItem) {
        mediaItem.style.opacity = '0.5';
        mediaItem.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            if (mediaItem.parentElement) {
                mediaItem.remove();
            }
            
            // If no media left, remove header
            const preview = document.getElementById('editMediaPreview');
            if (preview && preview.children.length === 1) { // Only header left
                preview.innerHTML = '';
            }
        }, 300);
    }
    
    showNotification('New media removed', 'info');
};

/**
 * এডিট পোস্ট মডাল ক্লোজ
 */
window.closeEditPostModal = function() {
    const modal = document.getElementById('editPostModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
    
    currentEditingPostId = null;
    existingMediaUrls = [];
    newMediaFiles = [];
    
    // ফর্ম রিসেট
    const form = document.getElementById('editPostForm');
    if (form) form.reset();
    
    const preview = document.getElementById('editMediaPreview');
    if (preview) preview.innerHTML = '';
    
    const existingContainer = document.getElementById('existingMediaContainer');
    if (existingContainer) existingContainer.innerHTML = '';
    
    const fileInput = document.getElementById('editMediaFiles');
    if (fileInput) fileInput.value = '';
};

/**
 * পোস্ট আপডেট হ্যান্ডলার
 */
window.updatePostHandler = async function(e) {
    e.preventDefault();
    
    if (!currentEditingPostId) {
        showNotification('No post selected for editing', 'error');
        return;
    }
    
    const content = document.getElementById('editPostContent').value.trim();
    const privacy = document.getElementById('editPostPrivacy').value;
    
    // ভ্যালিডেশন
    if (!content && existingMediaUrls.length === 0 && newMediaFiles.length === 0) {
        showNotification('Post must have content or media', 'error');
        return;
    }
    
    try {
        showNotification('Updating post...', 'info');
        
        // বাটন ডিসেবল
        const updateBtn = document.getElementById('updatePostBtn');
        const originalText = updateBtn.innerHTML;
        updateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
        updateBtn.disabled = true;
        
        // সমস্ত মিডিয়া URLs (পুরাতন + নতুন)
        let allMediaUrls = [...existingMediaUrls];
        
        // নতুন মিডিয়া আপলোড (যদি থাকে)
        if (newMediaFiles.length > 0 && window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
            for (let i = 0; i < newMediaFiles.length; i++) {
                const file = newMediaFiles[i];
                
                try {
                    const uploadResult = await window.telegramStorage.uploadMediaToTelegram(file);
                    if (uploadResult.mediaUrls && uploadResult.mediaUrls.length > 0) {
                        const newMedia = uploadResult.mediaUrls[0];
                        allMediaUrls.push({
                            id: `new-${Date.now()}-${i}`,
                            url: newMedia.url,
                            type: uploadResult.type,
                            telegramMessageId: newMedia.telegramMessageId
                        });
                    }
                    
                    // প্রোগ্রেস শো
                    const progress = Math.round(((i + 1) / newMediaFiles.length) * 100);
                    showNotification(`Uploading media ${i + 1}/${newMediaFiles.length} (${progress}%)`, 'info');
                    
                } catch (uploadError) {
                    console.error('New media upload failed:', uploadError);
                    showNotification(`Failed to upload media ${i + 1}, continuing...`, 'warning');
                }
            }
        }
        
        // Firebase-এ আপডেট
        if (window.firebaseApp && window.firebaseApp.updatePost) {
            const updateData = {
                content: content,
                privacy: privacy,
                mediaUrls: allMediaUrls,
                updatedAt: new Date().toISOString(),
                edited: true
            };
            
            await window.firebaseApp.updatePost(currentEditingPostId, updateData);
            
            showNotification('Post updated successfully!', 'success');
            
            // মডাল ক্লোজ
            closeEditPostModal();
            
            // ফিড রিফ্রেশ
            setTimeout(() => {
                refreshPostInFeed(currentEditingPostId);
            }, 1000);
            
        } else {
            showNotification('Update function not available', 'error');
        }
        
    } catch (error) {
        console.error('Post update error:', error);
        showNotification('Failed to update post: ' + error.message, 'error');
    } finally {
        // বাটন এনেবল
        const updateBtn = document.getElementById('updatePostBtn');
        if (updateBtn) {
            updateBtn.innerHTML = originalText || '<i class="fas fa-save"></i> Update Post';
            updateBtn.disabled = false;
        }
    }
};

/**
 * ফিডে পোস্ট রিফ্রেশ
 */
async function refreshPostInFeed(postId) {
    try {
        const updatedPost = await window.firebaseApp.getPost(postId);
        if (!updatedPost) return;
        
        // DOM এ পোস্ট খুঁজুন
        const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
        if (postElement) {
            // নতুন পোস্ট এলিমেন্ট তৈরি
            const newPostElement = await createPostElement(updatedPost, true);
            
            // পুরানো পোস্ট রিপ্লেস
            postElement.parentNode.replaceChild(newPostElement, postElement);
            
            // Edited ব্যাজ যোগ
            if (updatedPost.edited) {
                const postHeader = newPostElement.querySelector('.post-user-info p');
                if (postHeader) {
                    postHeader.innerHTML += ' <span class="edited-badge">(edited)</span>';
                }
            }
        }
        
        // টাইমলাইন রিফ্রেশ (প্রোফাইল পেজের জন্য)
        const timelineContainer = document.getElementById('profileTimeline');
        if (timelineContainer) {
            const userId = window.firebaseApp?.currentUser()?.uid;
            if (userId) {
                loadProfileTimeline(userId);
            }
        }
        
    } catch (error) {
        console.error('Error refreshing post in feed:', error);
    }
}

/**
 * GIF এডিট করার জন্য এড
 */
window.addGIFToEdit = function() {
    showModal('Add GIF to Post', `
        <div class="gif-search-modal">
            <div class="gif-search-box">
                <input type="text" id="editGifSearch" placeholder="Search for GIFs..." 
                       class="gif-search-input">
                <button onclick="searchGIFsForEdit()" class="btn-search-gif">
                    <i class="fas fa-search"></i>
                </button>
            </div>
            <div id="editGifResults" class="gif-results-grid">
                <!-- GIFs will load here -->
                <div class="gif-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading GIFs...</p>
                </div>
            </div>
            <div class="gif-modal-actions">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" onclick="selectGIFForEdit()" disabled id="selectGIFBtn">
                    Select GIF
                </button>
            </div>
        </div>
    `, 'center-modal gif-modal');
    
    // ডেমো GIFs লোড
    loadDemoGIFsForEdit();
};

/**
 * ফিলিংস এডিট করার জন্য এড
 */
window.addFeelingToEdit = function() {
    const feelings = [
        "😊 Happy", "😢 Sad", "😡 Angry", "😲 Surprised", "😍 In Love",
        "😂 Laughing", "😴 Tired", "🤒 Sick", "😎 Cool", "🤔 Thinking"
    ];
    
    const feelingHTML = `
        <div class="feelings-grid">
            ${feelings.map(feeling => `
                <button class="feeling-option" onclick="addFeelingToPost('${feeling}')">
                    ${feeling}
                </button>
            `).join('')}
        </div>
    `;
    
    showModal('Add Feeling', feelingHTML, 'center-modal feelings-modal');
};

// এডিট পোস্ট ফর্ম সেটআপ
function setupEditPostForm() {
    const editPostForm = document.getElementById('editPostForm');
    if (editPostForm) {
        editPostForm.addEventListener('submit', window.updatePostHandler);
    }
}

// ডেমো GIFs লোড ফাংশন
function loadDemoGIFsForEdit() {
    const demoGIFs = [
        'https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif',
        'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
        'https://media.giphy.com/media/26tknCqiJrBQG6DrC/giphy.gif',
        'https://media.giphy.com/media/xT5LMHxhOfscxPfIfm/giphy.gif',
        'https://media.giphy.com/media/11sBLVxNs7v6WA/giphy.gif',
        'https://media.giphy.com/media/jUwpNzg9IcyrK/giphy.gif',
        'https://media.giphy.com/media/l3q2K5jinAlChoCLS/giphy.gif',
        'https://media.giphy.com/media/yoJC2GnSClbPOkV0eA/giphy.gif',
        'https://media.giphy.com/media/3o6Zt6ML6BklcajjsA/giphy.gif',
        'https://media.giphy.com/media/l0HlN7t7DTegOAs2Y/giphy.gif'
    ];
    
    const resultsContainer = document.getElementById('editGifResults');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = demoGIFs.map((gif, index) => `
        <div class="gif-item" data-gif="${gif}" onclick="selectGIFItem(this)">
            <img src="${gif}" alt="GIF ${index + 1}" loading="lazy">
        </div>
    `).join('');
}

function selectGIFItem(element) {
    // সব সিলেকশন রিমুভ
    document.querySelectorAll('.gif-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    // বর্তমান আইটেম সিলেক্ট
    element.classList.add('selected');
    
    // বাটন এনেবল
    const selectBtn = document.getElementById('selectGIFBtn');
    if (selectBtn) {
        selectBtn.disabled = false;
    }
}

function searchGIFsForEdit() {
    const searchInput = document.getElementById('editGifSearch');
    const query = searchInput.value.trim();
    
    if (!query) {
        loadDemoGIFsForEdit();
        return;
    }
    
    const resultsContainer = document.getElementById('editGifResults');
    resultsContainer.innerHTML = `
        <div class="gif-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Searching for "${query}"...</p>
        </div>
    `;
    
    // ডেমো সার্চ রেজাল্টস
    setTimeout(() => {
        const demoResults = [
            `https://media.giphy.com/media/search?q=${encodeURIComponent(query)}&limit=10`,
            'https://media.giphy.com/media/3o7abAHdYvZdBNnGZq/giphy.gif',
            'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
            'https://media.giphy.com/media/26tknCqiJrBQG6DrC/giphy.gif'
        ];
        
        resultsContainer.innerHTML = demoResults.map((gif, index) => `
            <div class="gif-item" data-gif="${gif}" onclick="selectGIFItem(this)">
                <img src="${gif}" alt="${query} GIF ${index + 1}" loading="lazy">
            </div>
        `).join('');
    }, 1000);
}

function selectGIFForEdit() {
    const selectedGIF = document.querySelector('.gif-item.selected');
    if (!selectedGIF) return;
    
    const gifUrl = selectedGIF.dataset.gif;
    const textarea = document.getElementById('editPostContent');
    
    if (textarea) {
        textarea.value += `\n![GIF](${gifUrl})`;
    }
    
    closeModal();
    showNotification('GIF added to post', 'success');
}

function addFeelingToPost(feeling) {
    const textarea = document.getElementById('editPostContent');
    if (textarea) {
        textarea.value += `\n${feeling}`;
    }
    
    closeModal();
    showNotification('Feeling added to post', 'success');
}

// ============ ENHANCED LIKE SYSTEM ============

/**
 * IMPROVED: লাইক সিস্টেম - ইউজার একবারই লাইক করতে পারবে
 */
window.likePostHandler = async function(postId) {
    try {
        if (!window.firebaseApp) {
            showNotification('সিস্টেম লোড হয়নি', 'error');
            return;
        }
        
        const currentUser = window.firebaseApp.currentUser();
        if (!currentUser) {
            showNotification('লাইক করার জন্য লগইন করুন', 'error');
            return;
        }
        
        // লাইক/আনলাইক টগল
        const result = await window.firebaseApp.toggleLike(postId);
        
        // UI আপডেট
        updateLikeUI(postId, result.liked, result.likeCount);
        
        // নোটিফিকেশন
        showNotification(result.liked ? 'লাইক করা হয়েছে!' : 'লাইক সরানো হয়েছে', 'success');
        
    } catch (error) {
        console.error('Like error:', error);
        showNotification('লাইক করতে সমস্যা হয়েছে', 'error');
    }
};

/**
 * লাইক UI আপডেট
 */
function updateLikeUI(postId, isLiked, likeCount) {
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    // লাইক বাটন আপডেট
    const likeBtn = postElement.querySelector('.like-btn');
    if (likeBtn) {
        if (isLiked) {
            likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> Liked';
            likeBtn.style.color = '#1877f2';
            likeBtn.style.fontWeight = '600';
        } else {
            likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> Like';
            likeBtn.style.color = '';
            likeBtn.style.fontWeight = '';
        }
    }
    
    // লাইক কাউন্ট আপডেট
    const statsElement = postElement.querySelector('.post-stats');
    if (statsElement) {
        const likeSpan = statsElement.querySelector('span:nth-child(1)');
        if (likeSpan) {
            likeSpan.textContent = `${likeCount || 0} লাইক`;
        }
    }
}

/**
 * ইউজারের লাইক করা পোস্ট লোড
 */
async function loadUserLikedPosts() {
    try {
        if (!window.firebaseApp) return;
        
        const currentUser = window.firebaseApp.currentUser();
        if (!currentUser) return;
        
        // ফায়ারবেস থেকে ইউজারের লাইক করা পোস্ট লোড
        const likedPosts = await window.firebaseApp.getUserLikedPosts(currentUser.uid);
        
        // ট্র্যাক রাখার জন্য সেটে স্টোর
        likedPosts.forEach(post => {
            currentLikedPosts.add(post.id);
        });
        
    } catch (error) {
        console.error('Error loading liked posts:', error);
    }
}

// ============ ENHANCED COMMENT SYSTEM ============

/**
 * IMPROVED: কমেন্ট বক্স ওপেন এবং লোড
 */
window.commentOnPost = async function(postId) {
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    // যদি আগে থেকে কমেন্ট সেকশন থাকে, টগল করুন
    const existingSection = postElement.querySelector('.comment-section');
    if (existingSection) {
        existingSection.remove();
        return;
    }
    
    // কমেন্ট সেকশন তৈরি
    const commentSection = createCommentSection(postId);
    
    // পোস্টে যোগ
    postElement.appendChild(commentSection);
    
    // কমেন্ট লোড
    await loadComments(postId);
};

/**
 * কমেন্ট সেকশন তৈরি
 */
function createCommentSection(postId) {
    const currentUser = window.firebaseApp?.currentUser();
    const userAvatar = currentUser?.photoURL || 'https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff';
    
    const commentSection = document.createElement('div');
    commentSection.className = 'comment-section';
    commentSection.innerHTML = `
        <div class="comment-input-area">
            <img src="${userAvatar}" alt="Profile" class="comment-avatar">
            <input type="text" class="comment-input" placeholder="মতামত লিখুন..." 
                   id="commentInput-${postId}">
            <button class="btn-comment-submit" onclick="submitComment('${postId}')">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
        <div class="comments-list" id="commentsList-${postId}">
            <div class="loading-comments">
                <i class="fas fa-spinner fa-spin"></i>
                <span>কমেন্ট লোড হচ্ছে...</span>
            </div>
        </div>
        <div class="comment-actions">
            <button class="btn-view-all-comments" onclick="viewAllComments('${postId}')">
                সব কমেন্ট দেখুন
            </button>
        </div>
    `;
    
    // Enter কী প্রেস করলে কমেন্ট সাবমিট
    const commentInput = commentSection.querySelector('.comment-input');
    commentInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitComment(postId);
        }
    });
    
    return commentSection;
}

/**
 * কমেন্ট লোড
 */
async function loadComments(postId, showAll = false) {
    try {
        if (!window.firebaseApp) return;
        
        const commentsList = document.getElementById(`commentsList-${postId}`);
        if (!commentsList) return;
        
        // কমেন্টস লোড
        const comments = await window.firebaseApp.getComments(postId);
        
        // কমেন্টস ডিসপ্লে
        displayComments(comments, postId, showAll);
        
    } catch (error) {
        console.error('Error loading comments:', error);
        const commentsList = document.getElementById(`commentsList-${postId}`);
        if (commentsList) {
            commentsList.innerHTML = `
                <div class="no-comments">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>কমেন্ট লোড করতে সমস্যা</span>
                </div>
            `;
        }
    }
}

/**
 * কমেন্টস ডিসপ্লে
 */
function displayComments(comments, postId, showAll = false) {
    const commentsList = document.getElementById(`commentsList-${postId}`);
    if (!commentsList) return;
    
    // নিউএস্ট ফার্স্ট সর্ট
    const sortedComments = [...comments].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // যদি কমেন্ট না থাকে
    if (sortedComments.length === 0) {
        commentsList.innerHTML = `
            <div class="no-comments">
                <i class="fas fa-comment-slash"></i>
                <span>কোন কমেন্ট নেই</span>
            </div>
        `;
        return;
    }
    
    // শো করার জন্য কমেন্ট (ম্যাক্স ৩ টি যদি showAll false হয়)
    const commentsToShow = showAll ? sortedComments : sortedComments.slice(0, 3);
    
    commentsList.innerHTML = commentsToShow.map(comment => {
        const timeAgo = window.firebaseApp ? window.firebaseApp.getTimeAgo(comment.createdAt) : 'সম্প্রতি';
        const isCurrentUserComment = comment.userId === window.firebaseApp?.currentUser()?.uid;
        
        return `
            <div class="comment-item" data-comment-id="${comment.id}">
                <img src="${comment.userAvatar || getDefaultAvatar(comment.userName)}" 
                     alt="${comment.userName}" class="comment-user-avatar">
                <div class="comment-content">
                    <div class="comment-header">
                        <span class="comment-user-name">${comment.userName}</span>
                        <span class="comment-time">${timeAgo}</span>
                    </div>
                    <p class="comment-text">${comment.text}</p>
                    <div class="comment-actions">
                        <button class="btn-comment-like" onclick="likeComment('${comment.id}', '${postId}')">
                            <i class="fas fa-thumbs-up"></i> ${comment.likes || 0}
                        </button>
                        ${isCurrentUserComment ? `
                            <button class="btn-comment-delete" onclick="deleteComment('${comment.id}', '${postId}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // যদি সব কমেন্ট শো না করা থাকে, কাউন্ট দেখাও
    if (!showAll && sortedComments.length > 3) {
        const moreComments = document.createElement('div');
        moreComments.className = 'more-comments';
        moreComments.innerHTML = `
            <button onclick="viewAllComments('${postId}')">
                + ${sortedComments.length - 3} আরও কমেন্ট দেখুন
            </button>
        `;
        commentsList.appendChild(moreComments);
    }
}

/**
 * কমেন্ট সাবমিট
 */
window.submitComment = async function(postId) {
    const commentInput = document.getElementById(`commentInput-${postId}`);
    if (!commentInput) return;
    
    const commentText = commentInput.value.trim();
    
    if (!commentText) {
        showNotification('কমেন্ট লেখা প্রয়োজন!', 'error');
        return;
    }
    
    if (!window.firebaseApp) {
        showNotification('সিস্টেম লোড হয়নি', 'error');
        return;
    }
    
    try {
        // কমেন্ট সাবমিট
        const comment = await window.firebaseApp.addComment(postId, commentText);
        
        // ইনপুট ক্লিয়ার
        commentInput.value = '';
        
        // নোটিফিকেশন
        showNotification('কমেন্ট পোস্ট করা হয়েছে!', 'success');
        
        // কমেন্ট লিস্ট রিফ্রেশ
        await loadComments(postId);
        
        // কমেন্ট কাউন্ট আপডেট
        updateCommentCount(postId);
        
    } catch (error) {
        console.error('Comment error:', error);
        showNotification('কমেন্ট পোস্ট করতে সমস্যা হয়েছে', 'error');
    }
};

/**
 * সব কমেন্ট দেখুন
 */
window.viewAllComments = function(postId) {
    loadComments(postId, true);
};

/**
 * কমেন্ট লাইক
 */
window.likeComment = async function(commentId, postId) {
    try {
        if (!window.firebaseApp) return;
        
        await window.firebaseApp.likeComment(commentId);
        
        // কমেন্ট লিস্ট রিফ্রেশ
        await loadComments(postId);
        
    } catch (error) {
        console.error('Like comment error:', error);
    }
};

/**
 * কমেন্ট ডিলিট
 */
window.deleteComment = async function(commentId, postId) {
    if (!confirm('আপনি কি এই কমেন্ট ডিলিট করতে চান?')) {
        return;
    }
    
    try {
        if (!window.firebaseApp) return;
        
        await window.firebaseApp.deleteComment(commentId);
        
        showNotification('কমেন্ট ডিলিট করা হয়েছে', 'success');
        
        // কমেন্ট লিস্ট রিফ্রেশ
        await loadComments(postId);
        
        // কমেন্ট কাউন্ট আপডেট
        updateCommentCount(postId);
        
    } catch (error) {
        console.error('Delete comment error:', error);
        showNotification('কমেন্ট ডিলিট করতে সমস্যা', 'error');
    }
};

/**
 * কমেন্ট কাউন্ট আপডেট
 */
function updateCommentCount(postId) {
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    const statsElement = postElement.querySelector('.post-stats');
    if (statsElement) {
        const commentSpan = statsElement.querySelector('span:nth-child(2)');
        if (commentSpan) {
            // নতুন কাউন্ট পেতে Firebase কল করা উচিত
            // এখন ডেমো হিসেবে +1 করা হলো
            const currentText = commentSpan.textContent;
            const currentCount = parseInt(currentText) || 0;
            commentSpan.textContent = `${currentCount + 1} কমেন্ট`;
        }
    }
}

// ============ TELEGRAM STORAGE INITIALIZATION ============

document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile features
    if (isMobileDevice()) {
        initMobileFeatures();
    }
    
    // লোডিং লুকানো
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }, 1500);
    
    // ইউজারনেম ভ্যালিডেশন সেটআপ
    setupUsernameValidation();
    
    // ইভেন্ট লিসেনার সেটআপ
    setupEventListeners();
    setupProfileViewEventListeners();
    setupFormHandlers();
    
    // ডেমো ডাটা ইনিশিয়ালাইজ
    initDemoData();
    
    // মিডিয়া আপলোড ফিচার ইনিশিয়ালাইজ
    initMediaUpload();
    
    // এডিট পোস্ট ফর্ম সেটআপ
    setupEditPostForm();
    
    // Create post modal enhancement
    setupCreatePostModal();
    
    // Fullscreen change event
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    
    // রিলস সিস্টেম ইনিশিয়ালাইজ
    initReelsSystem();
    
    // লাইক করা পোস্ট লোড
    loadUserLikedPosts();
});

function handleFullscreenChange() {
    const videoWrappers = document.querySelectorAll('.video-wrapper, .gallery-video-container');
    videoWrappers.forEach(wrapper => {
        if (document.fullscreenElement === wrapper) {
            wrapper.classList.add('fullscreen');
        } else {
            wrapper.classList.remove('fullscreen');
        }
    });
}

function setupProfileViewEventListeners() {
    // প্রোফাইল লিংক ক্লিক
    const profileLinks = document.querySelectorAll('[data-page="profile"]');
    profileLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            // My Profile এ ক্লিক করলে বর্তমান ইউজারের প্রোফাইল দেখাবে
            loadCurrentUserProfileView();
        });
    });
    
    // প্রোফাইল ভিউ মডাল ক্লোজ
    const profileModal = document.getElementById('profileViewModal');
    if (profileModal) {
        const closeBtn = profileModal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeProfileViewModal);
        }
        
        // বাইরে ক্লিক করলে ক্লোজ
        profileModal.addEventListener('click', function(e) {
            if (e.target === profileModal) {
                closeProfileViewModal();
            }
        });
    }
}

function setupEventListeners() {
    // নেভিগেশন
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            navigateTo(page);
            
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // ড্রপডাউন মেনু
    const userProfileBtn = document.getElementById('userProfileBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userProfileBtn && userDropdown) {
        userProfileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // বাইরে ক্লিক করলে বন্ধ
        document.addEventListener('click', () => {
            userDropdown.style.display = 'none';
        });
        
        // ড্রপডাউনে ক্লিক করলে বন্ধ না
        userDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // সার্চ
    const searchInput = document.getElementById('globalSearch');
    const searchResults = document.getElementById('searchResults');
    const clearSearch = document.getElementById('clearSearch');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            debounce(searchContent(this.value), 300);
        });
        
        searchInput.addEventListener('focus', () => {
            if (searchResults) {
                searchResults.style.display = 'block';
            }
        });
        
        document.addEventListener('click', (e) => {
            if (searchResults && searchInput && !searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.style.display = 'none';
            }
        });
    }
    
    if (clearSearch) {
        clearSearch.addEventListener('click', () => {
            searchInput.value = '';
            if (searchResults) {
                searchResults.style.display = 'none';
            }
            searchInput.focus();
        });
    }
    
    // পোস্ট তৈরি বাটন
    const createPostBtn = document.getElementById('createPostBtn');
    const createPostModal = document.getElementById('createPostModal');
    
    if (createPostBtn && createPostModal) {
        createPostBtn.addEventListener('click', () => {
            createPostModal.classList.add('active');
            document.body.classList.add('modal-open');
            // মিডিয়া প্রিভিউ ক্লিয়ার
            const mediaPreview = document.getElementById('mediaPreview');
            if (mediaPreview) mediaPreview.innerHTML = '';
            // ফাইল ইনপুট ক্লিয়ার
            const mediaInput = document.getElementById('mediaFiles');
            if (mediaInput) mediaInput.value = '';
        });
    }
    
    // নোটিফিকেশন প্যানেল
    const notificationItem = document.querySelector('.nav-item[data-page="notifications"]');
    const notificationPanel = document.getElementById('notificationPanel');
    
    if (notificationItem && notificationPanel) {
        notificationItem.addEventListener('click', (e) => {
            e.preventDefault();
            notificationPanel.classList.toggle('active');
            
            // অন্য প্যানেল বন্ধ
            const messagePanel = document.getElementById('messagePanel');
            if (messagePanel) {
                messagePanel.classList.remove('active');
            }
        });
    }
    
    // মেসেজ প্যানেল
    const messageItem = document.querySelector('.nav-item[data-page="messages"]');
    const messagePanel = document.getElementById('messagePanel');
    
    if (messageItem && messagePanel) {
        messageItem.addEventListener('click', (e) => {
            e.preventDefault();
            messagePanel.classList.toggle('active');
            
            // অন্য প্যানেল বন্ধ
            if (notificationPanel) {
                notificationPanel.classList.remove('active');
            }
        });
    }
    
    // ইমোজি পিকার
    setupEmojiPicker();
    
    // মডাল ক্লোজ
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                document.body.classList.remove('modal-open');
            });
        }
        
        // বাইরে ক্লিক করলে ক্লোজ
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.classList.remove('modal-open');
            }
        });
    });
}

function initMediaUpload() {
    // মিডিয়া ফাইল ইনপুট তৈরি
    const createPostModal = document.getElementById('createPostModal');
    if (createPostModal && !document.getElementById('mediaFiles')) {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = 'mediaFiles';
        fileInput.name = 'mediaFiles';
        fileInput.accept = 'image/*,video/*,audio/*,.mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.3gp';
        fileInput.multiple = true;
        fileInput.style.display = 'none';
        createPostModal.appendChild(fileInput);
        
        fileInput.addEventListener('change', handleMediaSelect);
    }
    
    // মিডিয়া প্রিভিউ কন্টেইনার তৈরি
    const postForm = document.querySelector('.post-form');
    if (postForm && !document.getElementById('mediaPreview')) {
        const previewContainer = document.createElement('div');
        previewContainer.id = 'mediaPreview';
        previewContainer.className = 'media-preview';
        postForm.appendChild(previewContainer);
    }
}

function setupFormHandlers() {
    // সাইনআপ ফর্ম
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSignup();
        });
    }
    
    // লগইন ফর্ম
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
    
    // ফরগট পাসওয়ার্ড ফর্ম
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleForgotPassword();
        });
    }
    
    // প্রোফাইল এডিট ফর্ম
    const profileEditForm = document.getElementById('profileEditForm');
    if (profileEditForm) {
        profileEditForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateProfileWithValidation();
        });
    }
    
    // পোস্ট ফর্ম
    const postForm = document.getElementById('createPostForm');
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitPost();
        });
    }
}

function loadHomePage() {
    // হোম পেজ লোড
    console.log('Loading home page...');
    
    // ফিড রিফ্রেশ
    if (window.firebaseApp) {
        window.firebaseApp.getPosts('latest', 20)
            .then(posts => {
                displayPosts(posts);
            })
            .catch(error => {
                console.error('Feed load failed:', error);
            });
    }
}

function loadExplorePage() {
    // এক্সপ্লোর পেজ লোড
    console.log('Loading EXplore page...');
    
    // ট্রেন্ডিং পোস্ট লোড
    if (window.firebaseApp) {
        window.firebaseApp.getPosts('trending', 20)
            .then(posts => {
                displayPosts(posts);
            })
            .catch(error => {
                console.error('Trending post load failed:', error);
            });
    }
}

// প্রোফাইল পেজ লোড ফাংশন
async function loadProfilePage(userId = null) {
    console.log('Loading profile page...');
    
    const currentUser = window.firebaseApp?.currentUser();
    const targetUserId = userId || currentUser?.uid;
    
    if (!targetUserId) {
        showNotification('প্রোফাইল লোড করতে সমস্যা হয়েছে', 'error');
        return;
    }
    
    try {
        // প্রোফাইল হেডার আপডেট
        await updateProfileHeader(targetUserId);
        
        // ইউজারের পোস্ট লোড
        if (window.firebaseApp.getUserPosts) {
            const posts = await window.firebaseApp.getUserPosts(targetUserId);
            const isOwnProfile = targetUserId === currentUser?.uid;
            displayPosts(posts, isOwnProfile);
        }
    } catch (error) {
        console.error('ইউজার পোস্ট লোড ব্যর্থ:', error);
        showNotification('পোস্ট লোড করতে সমস্যা হয়েছে', 'error');
    }
}

// প্রোফাইল হেডার আপডেট ফাংশন
async function updateProfileHeader(userId) {
    try {
        const userData = await window.firebaseApp.getUserData(userId);
        const currentUser = window.firebaseApp?.currentUser();
        const isOwnProfile = userId === currentUser?.uid;
        
        // প্রোফাইল তথ্য আপডেট
        document.getElementById('profileNameDisplay').textContent = userData.name || 'User';
        document.getElementById('profileUsernameDisplay').textContent = `@${userData.username || 'user'}`;
        document.getElementById('profileBioDisplay').textContent = userData.bio || 'Write your bio here...';
        document.getElementById('followersCount').textContent = userData.followers || 0;
        document.getElementById('followingCount').textContent = userData.following || 0;
        document.getElementById('postsCount').textContent = userData.posts || 0;
        
        // প্রোফাইল ইমেজ আপডেট
        const profileAvatar = document.getElementById('profileAvatarImg');
        if (userData.avatarUrl) {
            profileAvatar.src = userData.avatarUrl;
        }
        
        // Follow/Edit বাটন আপডেট
        const editProfileBtn = document.querySelector('.btn-edit-profile');
        if (editProfileBtn) {
            if (isOwnProfile) {
                editProfileBtn.innerHTML = '<i class="fas fa-edit"></i> Edit Profile';
                editProfileBtn.className = 'btn-edit-profile';
                editProfileBtn.onclick = () => openProfileEditModal();
            } else {
                // Follow/Unfollow বাটন তৈরি
                const isFollowing = await window.firebaseApp.isFollowing(userId);
                editProfileBtn.innerHTML = isFollowing ? 
                    '<i class="fas fa-user-check"></i> Following' : 
                    '<i class="fas fa-user-plus"></i> Follow';
                editProfileBtn.className = isFollowing ? 'btn-following' : 'btn-follow';
                editProfileBtn.onclick = () => handleFollow(userId, isFollowing);
            }
        }
        
    } catch (error) {
        console.error('প্রোফাইল হেডার আপডেট ব্যর্থ:', error);
    }
}

// Follow/Unfollow হ্যান্ডলার
async function handleFollow(userId, isCurrentlyFollowing) {
    try {
        if (!window.firebaseApp) {
            showNotification('Follow system is not available', 'error');
            return;
        }
        
        if (isCurrentlyFollowing) {
            // Unfollow
            const success = await window.firebaseApp.unfollowUser(userId);
            if (success) {
                showNotification('Unfollowed successfully!', 'success');
                const followBtn = document.querySelector('.btn-edit-profile');
                if (followBtn) {
                    followBtn.innerHTML = '<i class="fas fa-user-plus"></i> Follow';
                    followBtn.className = 'btn-follow';
                    followBtn.onclick = () => handleFollow(userId, false);
                }
            }
        } else {
            // Follow
            const success = await window.firebaseApp.followUser(userId);
            if (success) {
                showNotification('Followed successfully!', 'success');
                const followBtn = document.querySelector('.btn-edit-profile');
                if (followBtn) {
                    followBtn.innerHTML = '<i class="fas fa-user-check"></i> Following';
                    followBtn.className = 'btn-following';
                    followBtn.onclick = () => handleFollow(userId, true);
                }
            }
        }
        
        // প্রোফাইল হেডার রিফ্রেশ
        await updateProfileHeader(userId);
        
    } catch (error) {
        console.error('Follow/unfollow error:', error);
        showNotification('Operation failed: ' + error.message, 'error');
    }
}

function loadSettingsPage() {
    // সেটিংস পেজ লোড
    console.log('সেটিংস পেজ লোড হচ্ছে...');
}

function loadCreatorTools() {
    // ক্রিয়েটর টুলস লোড
    console.log('ক্রিয়েটর টুলস লোড হচ্ছে...');
}

function loadGroupsPage() {
    // গ্রুপ পেজ লোড
    console.log('গ্রুপ পেজ লোড হচ্ছে...');
}

function loadMessages() {
    // মেসেজ লোড
    console.log('মেসেজ লোড হচ্ছে...');
}

function loadSavedPosts() {
    // সেভ করা পোস্ট লোড
    console.log('সেভ করা পোস্ট লোড হচ্ছে...');
}

function searchContent(query) {
    if (!query || query.length < 2) {
        const resultsContainer = document.getElementById('searchResults');
        if (resultsContainer) resultsContainer.innerHTML = '';
        return;
    }
    
    // সার্চ রেজাল্টস শো
    const resultsContainer = document.getElementById('searchResults');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = `
        <div class="search-result-section">
            <h4>ইউজার</h4>
            <div class="search-users" id="searchUsers"></div>
        </div>
        <div class="search-result-section">
            <h4>পোস্ট</h4>
            <div class="search-posts" id="searchPosts"></div>
        </div>
        <div class="search-result-section">
            <h4>হ্যাশট্যাগ</h4>
            <div class="search-hashtags" id="searchHashtags"></div>
        </div>
    `;
    
    // ডেমো সার্চ রেজাল্টস
    displayDemoSearchResults(query);
}

function displayDemoSearchResults(query) {
    const searchUsers = document.getElementById('searchUsers');
    const searchPosts = document.getElementById('searchPosts');
    const searchHashtags = document.getElementById('searchHashtags');
    
    if (!searchUsers || !searchPosts || !searchHashtags) return;
    
    // ডেমো ইউজার
    searchUsers.innerHTML = `
        <div class="search-user-item">
            <img src="https://ui-avatars.com/api/?name=Ahmed&background=4A90E2&color=fff" 
                 alt="Ahmed" class="search-user-avatar">
            <div class="search-user-info">
                <h5>আহমেদ করিম</h5>
                <p>@ahmedkarim</p>
            </div>
            <button class="btn-follow">ফলো করুন</button>
        </div>
    `;
    
    // ডেমো পোস্ট
    searchPosts.innerHTML = `
        <div class="search-post-item">
            <div class="search-post-header">
                <img src="https://ui-avatars.com/api/?name=Sumaiya&background=E24A90&color=fff" 
                     alt="Sumaiya" class="search-post-avatar">
                <div>
                    <h5>সুমাইয়া আক্তার</h5>
                    <p>@sumaiya · ২ ঘণ্টা আগে</p>
                </div>
            </div>
            <p class="search-post-content">${query} সম্পর্কে আমি এই পোস্ট লিখেছি...</p>
        </div>
    `;
    
    // ডেমো হ্যাশট্যাগ
    searchHashtags.innerHTML = `
        <div class="search-hashtag-item">
            <span class="hashtag">#${query}</span>
            <p>২৫০ পোস্ট</p>
        </div>
        <div class="search-hashtag-item">
            <span class="hashtag">#${query}বাংলাদেশ</span>
            <p>১২০ পোস্ট</p>
        </div>
    `;
}

/**
 * FIXED: Display posts with new renderPostMedia function
 */
function displayPosts(posts, showDeleteButton = false, targetContainer = 'postsFeed') {
    const feed = document.getElementById(targetContainer);
    if (!feed) return;
    
    feed.innerHTML = '';
    
    if (!posts || posts.length === 0) {
        feed.innerHTML = `
            <div class="empty-feed">
                <i class="fas fa-newspaper"></i>
                <h3>There are no posts</h3>
                <p>You start the first post!</p>
            </div>
        `;
        return;
    }
    
    // FIXED: Sort by date (newest first)
    const sortedPosts = [...posts].sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // Process each post asynchronously
    sortedPosts.forEach(async post => {
        const postElement = await createPostElement(post, showDeleteButton);
        feed.appendChild(postElement);
    });
}

/**
 * FIXED: Reusable function to render post media
 * @param {Object} post - Post object with type and mediaUrls
 * @returns {string} HTML string for media
 */
function renderPostMedia(post) {
    // FIXED: Ensure mediaUrls is always an array
    const mediaUrls = Array.isArray(post.mediaUrls) ? post.mediaUrls : [];
    
    if (mediaUrls.length === 0) {
        return ''; // No media to render
    }
    
    // FIXED: Use post.type from Firestore (now always "text", "photo", or "video")
    const postType = post.type || 'text';
    
    // Get first media item
    const firstMedia = mediaUrls[0];
    const mediaUrl = typeof firstMedia === 'object' ? firstMedia.url : firstMedia;
    
    if (!mediaUrl) return '';
    
    // FIXED: Determine if it's video based on type or URL
    let isVideo = false;
    
    if (postType === 'video') {
        isVideo = true;
    } else if (postType === 'photo') {
        isVideo = false;
    } else {
        // Fallback: Check URL pattern
        const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|3gp|m4v)$/i;
        isVideo = typeof mediaUrl === 'string' && 
                  videoRegex.test(mediaUrl.split('?')[0].toLowerCase());
    }
    
    if (isVideo) {
        // FIXED: Video rendering with proper attributes
        return `
            <div class="post-media video-container">
                <video 
                    controls 
                    preload="metadata"
                    playsinline
                    style="width: 100%; max-height: 400px; border-radius: 8px; background: #000;"
                    onerror="this.onerror=null; this.innerHTML='<p style=\\'padding:20px;color:white;\\'>ভিডিও লোড করতে সমস্যা।</p>';"
                >
                    <source src="${mediaUrl}" type="video/mp4">
                    <source src="${mediaUrl}" type="video/webm">
                    আপনার ব্রাউজার ভিডিও সাপোর্ট করে না।
                </video>
                ${mediaUrls.length > 1 ? `
                    <div class="media-count-badge" onclick="viewMediaGallery('${post.id}')">
                        <i class="fas fa-video"></i> +${mediaUrls.length - 1} আরও
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        // FIXED: Image rendering with lazy loading
        return `
            <div class="post-media image-container">
                <img 
                    src="${mediaUrl}" 
                    alt="Post image" 
                    loading="lazy"
                    style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 8px; cursor: pointer;"
                    onclick="viewMediaGallery('${post.id}')"
                    onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300/4A90E2/FFFFFF?text=Image+Not+Available';"
                >
                ${mediaUrls.length > 1 ? `
                    <div class="media-count-badge" onclick="viewMediaGallery('${post.id}')">
                        <i class="fas fa-images"></i> +${mediaUrls.length - 1} আরও
                    </div>
                ` : ''}
            </div>
        `;
    }
}

/**
 * FIXED: Create post element using renderPostMedia
 */
async function createPostElement(post, showDeleteButton = false) {
    const div = document.createElement('div');
    div.className = 'post-card';
    div.dataset.id = post.id;
    div.dataset.type = post.type || 'text';
    div.dataset.authorId = post.authorId;
    
    const timeAgo = window.firebaseApp ? window.firebaseApp.getTimeAgo(post.createdAt) : 'সম্প্রতি';
    const content = window.firebaseApp ? window.firebaseApp.formatPostContent(post.content || '') : post.content || '';
    const currentUserId = window.firebaseApp?.currentUser()?.uid;
    const isOwnPost = post.authorId === currentUserId;
    
    // Check if current user has liked this post
    const isLiked = currentLikedPosts.has(post.id) || post.likedBy?.includes(currentUserId);
    
    // Check if current user is following post author
    let isFollowingAuthor = false;
    if (!isOwnPost && currentUserId && window.firebaseApp && window.firebaseApp.isFollowing) {
        try {
            isFollowingAuthor = await window.firebaseApp.isFollowing(post.authorId);
        } catch (error) {
            console.error('Error checking follow status:', error);
        }
    }
    
    // FIXED: Use the new renderPostMedia function
    const mediaContent = renderPostMedia(post);
    
    // Privacy icon
    let statusIcon = 'Public';
    if (post.privacy === 'private') {
        statusIcon = 'Private';
    } else if (post.privacy === 'friends') {
        statusIcon = 'Friends';
    }
    
    // Media type icon
    let mediaIcon = '';
    if (post.type === 'photo') {
        mediaIcon = ' 📷';
    } else if (post.type === 'video') {
        mediaIcon = ' 🎬';
    }
    
    // Media count
    const mediaCount = post.mediaCount || (post.mediaUrls ? post.mediaUrls.length : 0);
    
    // NEW: Profile click handler
    const profileClickHandler = `viewUserProfile('${post.authorId}')`;
    
    // NEW: Follow button in header (for other users' posts)
    const followButtonInHeader = !isOwnPost ? `
        <button class="post-header-follow-btn ${isFollowingAuthor ? 'following' : ''}" 
                onclick="toggleFollowFromPost('${post.authorId}', '${post.authorName}', ${isFollowingAuthor})">
            ${isFollowingAuthor ? 
                '<i class="fas fa-user-check"></i> Following' : 
                '<i class="fas fa-user-plus"></i> Follow'}
        </button>
    ` : '';
    
    // NEW: Delete button (only show if it's user's own post and showDeleteButton is true)
    const deleteButtonHTML = (showDeleteButton && isOwnPost) ? `
        <div class="post-options-menu">
            <button class="post-options-btn" onclick="togglePostOptions('${post.id}')">
                <i class="fas fa-ellipsis-h"></i>
            </button>
            <div class="post-options-dropdown" id="options-${post.id}">
                <button onclick="deletePost('${post.id}')">
                    <i class="fas fa-trash"></i> Delete Post
                </button>
                <button onclick="editPost('${post.id}')">
                    <i class="fas fa-edit"></i> Edit Post
                </button>
            </div>
        </div>
    ` : '';
    
    div.innerHTML = `
        <div class="post-header">
            <div class="post-user" style="cursor: pointer;" onclick="${profileClickHandler}">
                <img src="${post.authorAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(post.authorName || 'User') + '&background=4A90E2&color=fff'}" 
                     alt="${post.authorName}" 
                     class="post-user-avatar"
                     onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff';">
                <div class="post-user-info">
                    <h4>${post.authorName || 'Unknown User'}</h4>
                    <p>@${post.authorUsername || 'user'} · ${timeAgo}</p>
                </div>
            </div>
            <div class="post-header-right">
                ${followButtonInHeader}
                <div class="post-time">
                    ${statusIcon}${mediaIcon}
                </div>
                ${deleteButtonHTML}
            </div>
        </div>
        <div class="post-content">
            ${post.content ? `<p class="post-text">${content}</p>` : ''}
            ${mediaContent}
        </div>
        <div class="post-stats">
            <span>${post.likeCount || 0} লাইক</span>
            <span>${post.commentCount || 0} কমেন্ট</span>
            <span>${post.shares || 0} শেয়ার</span>
            ${mediaCount > 0 ? `<span>${mediaCount} মিডিয়া</span>` : ''}
        </div>
        <div class="post-actions-buttons">
            <button class="post-action-btn like-btn ${isLiked ? 'liked' : ''}" 
                    onclick="likePostHandler('${post.id}')">
                <i class="fas fa-thumbs-up"></i> ${isLiked ? 'Liked' : 'Like'}
            </button>
            <button class="post-action-btn comment-btn" onclick="commentOnPost('${post.id}')">
                <i class="fas fa-comment"></i> Comment
            </button>
            <button class="post-action-btn share-btn" onclick="sharePostHandler('${post.id}')">
                <i class="fas fa-share"></i> Share
            </button>
            <button class="post-action-btn save-btn" onclick="savePost('${post.id}')">
                <i class="fas fa-bookmark"></i> Save
            </button>
            ${mediaCount > 0 ? `
                <button class="post-action-btn download-btn" onclick="downloadMedia('${post.id}')">
                    <i class="fas fa-download"></i> Download
                </button>
            ` : ''}
        </div>
    `;
    
    return div;
}

function handleMediaSelect(e) {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('mediaPreview');
    
    if (!preview) return;
    
    preview.innerHTML = '';
    
    if (files.length === 0) {
        return;
    }
    
    // FIXED: Show max 4 files preview for performance
    const filesToShow = files.slice(0, 4);
    
    filesToShow.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const mediaItem = document.createElement('div');
            mediaItem.className = 'media-preview-item';
            mediaItem.dataset.index = index;
            mediaItem.dataset.filename = file.name;
            
            if (file.type.startsWith('image/')) {
                mediaItem.innerHTML = `
                    <img src="${event.target.result}" alt="Preview" class="media-preview-img">
                    <div class="media-info">
                        <span>${file.name}</span>
                        <small>${(file.size / 1024).toFixed(2)} KB</small>
                    </div>
                    <button class="remove-media" onclick="removeMedia(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                `;
            } else if (file.type.startsWith('video/')) {
                mediaItem.innerHTML = `
                    <div class="video-preview">
                        <i class="fas fa-video"></i>
                        <span>ভিডিও</span>
                    </div>
                    <div class="media-info">
                        <span>${file.name}</span>
                        <small>${(file.size / 1024 / 1024).toFixed(2)} MB</small>
                    </div>
                    <button class="remove-media" onclick="removeMedia(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                `;
            }
            
            preview.appendChild(mediaItem);
        };
        reader.readAsDataURL(file);
    });
    
    // ফাইল কাউন্ট শো
    if (files.length > 4) {
        const extraCount = document.createElement('div');
        extraCount.className = 'file-count extra';
        extraCount.textContent = `+ ${files.length - 4} টি ফাইল আরও`;
        preview.appendChild(extraCount);
    }
    
    const fileCount = document.createElement('div');
    fileCount.className = 'file-count';
    fileCount.textContent = `${files.length} টি ফাইল নির্বাচিত`;
    preview.appendChild(fileCount);
}

// ইউটিলিটি ফাংশন
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showNotification(message, type = 'info') {
    // ফিক্সড নোটিফিকেশন (উপরে দেখাবে)
    const notification = document.createElement('div');
    notification.className = 'fixed-notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#F44336' : '#2196F3'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideDown 0.3s ease;
        max-width: 90%;
        text-align: center;
    `;
    
    document.body.appendChild(notification);
    
    // অ্যানিমেশন স্টাইল
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideDown {
                from {
                    transform: translateX(-50%) translateY(-100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(-50%) translateY(0);
                    opacity: 1;
                }
            }
            @keyframes slideUp {
                from {
                    transform: translateX(-50%) translateY(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(-50%) translateY(-100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideUp 0.3s ease forwards';
            
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, 3000);
}

function showModal(title, content, modalClass = '') {
    const modal = document.createElement('div');
    modal.className = 'custom-modal ' + modalClass;
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.classList.add('modal-open');
    
    // Overlay ক্লিক করলে বন্ধ
    const overlay = modal.querySelector('.modal-overlay');
    if (overlay) {
        overlay.addEventListener('click', function() {
            modal.remove();
            document.body.classList.remove('modal-open');
        });
    }
    
    // ESC কী প্রেস করলে বন্ধ
    const closeOnEsc = function(e) {
        if (e.key === 'Escape') {
            modal.remove();
            document.body.classList.remove('modal-open');
            document.removeEventListener('keydown', closeOnEsc);
        }
    };
    
    document.addEventListener('keydown', closeOnEsc);
}

function setupEmojiPicker() {
    const pickerContainer = document.getElementById('emojiPicker');
    if (pickerContainer) {
        const picker = document.createElement('emoji-picker');
        picker.id = 'emojiPickerElement';
        picker.classList.add('hidden');
        pickerContainer.appendChild(picker);
        
        picker.addEventListener('emoji-click', event => {
            const textarea = document.getElementById('postContent');
            if (textarea) {
                textarea.value += event.detail.unicode;
                textarea.focus();
            }
        });
    }
}

function initDemoData() {
    // ডেমো স্টোরি
    const storiesList = document.getElementById('storiesList');
    if (storiesList) {
        const demoStories = [
            { name: 'আহমেদ', color: '#4A90E2' },
            { name: 'সুমাইয়া', color: '#E24A90' },
            { name: 'রাফি', color: '#90E24A' },
            { name: 'তানিয়া', color: '#E2904A' },
            { name: 'সজীব', color: '#904AE2' }
        ];
        
        demoStories.forEach(story => {
            const storyItem = document.createElement('div');
            storyItem.className = 'story-item';
            storyItem.innerHTML = `
                <div class="story-circle" style="background: linear-gradient(135deg, ${story.color} 0%, #${Math.floor(Math.random()*16777215).toString(16)} 100%);">
                    <span>${story.name.charAt(0)}</span>
                </div>
                <p>${story.name}</p>
            `;
            storiesList.appendChild(storyItem);
        });
    }
    
    // ডেমো ট্রেন্ডিং
    const trendingList = document.getElementById('trendingList');
    if (trendingList) {
        const trendingTags = [
            { tag: 'বাংলাদেশ', posts: 2500 },
            { tag: 'টেকনোলজি', posts: 1800 },
            { tag: 'ক্রিকেট', posts: 1200 },
            { tag: 'শিক্ষা', posts: 950 },
            { tag: 'বিনোদন', posts: 850 }
        ];
        
        trendingTags.forEach((item, index) => {
            const tagItem = document.createElement('div');
            tagItem.className = 'trending-tag-item';
            tagItem.innerHTML = `
                <div class="trending-tag-rank">#${index + 1}</div>
                <div class="trending-tag-info">
                    <h5>#${item.tag}</h5>
                    <p>${item.posts.toLocaleString()} পোস্ট</p>
                </div>
            `;
            trendingList.appendChild(tagItem);
        });
    }
    
    // ডেমো অনলাইন ফ্রেন্ডস
    const onlineFriends = document.getElementById('onlineFriends');
    if (onlineFriends) {
        const friends = [
            { name: 'আহমেদ', status: 'online' },
            { name: 'সুমাইয়া', status: 'online' },
            { name: 'রাফি', status: 'away' },
            { name: 'তানিয়া', status: 'online' },
            { name: 'সজীব', status: 'busy' }
        ];
        
        friends.forEach(friend => {
            const friendItem = document.createElement('div');
            friendItem.className = 'online-friend-item';
            friendItem.innerHTML = `
                <div class="online-status ${friend.status}"></div>
                <img src="https://ui-avatars.com/api/?name=${friend.name}&background=4A90E2&color=fff" 
                     alt="${friend.name}" class="online-friend-avatar">
                <span>${friend.name}</span>
            `;
            onlineFriends.appendChild(friendItem);
        });
    }
}

// গ্লোবাল ফাংশন
window.showLoginSection = function() {
    const sections = document.querySelectorAll('.form-section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById('loginSection').classList.add('active');
};

window.showSignupSection = function() {
    const sections = document.querySelectorAll('.form-section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById('signupSection').classList.add('active');
};

window.showForgotPassword = function() {
    const sections = document.querySelectorAll('.form-section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById('forgotPasswordSection').classList.add('active');
};

window.togglePassword = function(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        button.innerHTML = '<i class="fas fa-eye"></i>';
    }
};

window.filterFeed = function(filter) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (window.firebaseApp) {
        window.firebaseApp.getPosts(filter, 20)
            .then(posts => {
                displayPosts(posts);
            })
            .catch(error => {
                console.error('ফিড ফিল্টার ব্যর্থ:', error);
                showNotification('ফিড লোড করতে সমস্যা হয়েছে', 'error');
            });
    }
};

window.addMedia = function(type) {
    const input = document.getElementById('mediaFiles');
    if (!input) return;
    
    if (type === 'photo') {
        input.accept = 'image/*';
    } else if (type === 'video') {
        input.accept = 'video/*,audio/*,.mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.3gp';
    } else {
        input.accept = 'image/*,video/*,audio/*,.mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.3gp';
    }
    
    input.click();
};

window.addGIF = function() {
    showModal('GIF খুঁজুন', `
        <div class="gif-search">
            <input type="text" placeholder="GIF খুঁজুন..." id="gifSearchInput">
            <div class="gif-results" id="gifResults">
                <!-- GIF রেজাল্টস -->
            </div>
        </div>
    `, 'center-modal');
};

window.createPoll = function() {
    const pollForm = `
        <div class="poll-form">
            <input type="text" placeholder="প্রশ্ন লিখুন..." class="poll-question">
            <div class="poll-options">
                <input type="text" placeholder="অপশন ১">
                <input type="text" placeholder="অপশন ২">
            </div>
            <button class="btn-add-option" onclick="addPollOption()">
                <i class="fas fa-plus"></i> আরও অপশন
            </button>
            <div class="poll-settings">
                <label>
                    <input type="checkbox"> একাধিক উত্তর
                </label>
                <label>
                    <input type="number" placeholder="দিন" min="1" max="30"> দিন চলবে
                </label>
            </div>
        </div>
    `;
    
    showModal('পোল তৈরি করুন', pollForm, 'center-modal');
};

window.addFeeling = function() {
    const emojiPicker = document.getElementById('emojiPickerElement');
    if (emojiPicker) {
        emojiPicker.classList.toggle('hidden');
    }
};

/**
 * FIXED: Updated submitPost function with new Telegram upload
 */
window.submitPost = async function() {
    const content = document.getElementById('postContent').value;
    const privacy = document.getElementById('postPrivacy').value;
    const mediaInput = document.getElementById('mediaFiles');
    const mediaFiles = mediaInput ? Array.from(mediaInput.files) : [];
    
    if (!content.trim() && mediaFiles.length === 0) {
        showNotification('পোস্ট কন্টেন্ট বা মিডিয়া প্রয়োজন!', 'error');
        return;
    }
    
    try {
        let mediaUrls = [];
        
        // Upload media to Telegram if files exist
        if (mediaFiles.length > 0 && window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
            showNotification('মিডিয়া আপলোড হচ্ছে...', 'info');
            
            // Upload each file
            for (let i = 0; i < mediaFiles.length; i++) {
                const file = mediaFiles[i];
                
                try {
                    // Use the new unified upload function
                    const uploadResult = await window.telegramStorage.uploadMediaToTelegram(file);
                    
                    // Add to mediaUrls array
                    if (uploadResult.mediaUrls && uploadResult.mediaUrls.length > 0) {
                        mediaUrls.push({
                            url: uploadResult.mediaUrls[0].url,
                            telegramMessageId: uploadResult.mediaUrls[0].telegramMessageId,
                            type: uploadResult.type
                        });
                    }
                    
                    // Show progress
                    const progress = Math.round(((i + 1) / mediaFiles.length) * 100);
                    if (mediaFiles.length > 1) {
                        showNotification(`${i + 1}/${mediaFiles.length} মিডিয়া আপলোড হয়েছে`, 'info');
                    }
                    
                } catch (uploadError) {
                    console.error(`ফাইল ${i + 1} আপলোড ব্যর্থ:`, uploadError);
                    showNotification(`ফাইল ${i + 1} আপলোড ব্যর্থ, বাকিগুলো চালিয়ে যাচ্ছি...`, 'warning');
                }
            }
            
            if (mediaUrls.length > 0) {
                showNotification(`${mediaUrls.length} টি মিডিয়া আপলোড সফল!`, 'success');
            } else {
                showNotification('মিডিয়া আপলোড ব্যর্থ, শুধু টেক্সট পোস্ট করা হচ্ছে...', 'warning');
            }
        }
        
        // Create post in Firebase
        if (window.firebaseApp && window.firebaseApp.createPost) {
            const postData = {
                content: content,
                privacy: privacy,
                mediaUrls: mediaUrls,
                // Note: createPost will automatically determine type from mediaUrls
            };
            
            await window.firebaseApp.createPost(postData);
            
            showNotification('পোস্ট তৈরি সফল!', 'success');
            
            // Reset form
            document.getElementById('postContent').value = '';
            document.getElementById('postPrivacy').value = 'public';
            if (mediaInput) mediaInput.value = '';
            
            const mediaPreview = document.getElementById('mediaPreview');
            if (mediaPreview) mediaPreview.innerHTML = '';
            
            // Close modal
            closeModal('createPostModal');
            
            // Refresh feed after delay
            setTimeout(() => {
                if (window.firebaseApp && window.firebaseApp.getPosts) {
                    window.firebaseApp.getPosts('latest', 20)
                        .then(posts => displayPosts(posts))
                        .catch(err => {
                            console.error('Feed refresh error:', err);
                            showNotification('ফিড রিফ্রেশ ব্যর্থ', 'error');
                        });
                }
            }, 1000);
            
        } else {
            showNotification('Firebase সিস্টেম লোড হয়নি', 'error');
        }
        
    } catch (error) {
        console.error('Post submission error:', error);
        showNotification('পোস্ট তৈরি ব্যর্থ: ' + error.message, 'error');
    }
};

window.removeMedia = function(index) {
    const input = document.getElementById('mediaFiles');
    if (!input) return;
    
    const files = Array.from(input.files);
    
    // নির্দিষ্ট ইনডেক্সের ফাইল রিমুভ
    const updatedFiles = files.filter((_, i) => i !== index);
    
    // নতুন FileList তৈরি
    const dataTransfer = new DataTransfer();
    updatedFiles.forEach(file => dataTransfer.items.add(file));
    input.files = dataTransfer.files;
    
    // প্রিভিউ আপডেট
    handleMediaSelect({ target: input });
};

window.sharePostHandler = function(postId) {
    // FIXED: শেয়ার মডাল এখন উপরে দেখাবে
    const shareOptions = `
        <div class="share-modal center-share">
            <h4>শেয়ার করুন</h4>
            <button onclick="shareToFacebook('${postId}')">
                <i class="fab fa-facebook"></i> Facebook
            </button>
            <button onclick="shareToTwitter('${postId}')">
                <i class="fab fa-twitter"></i> Twitter
            </button>
            <button onclick="copyLink('${postId}')">
                <i class="fas fa-link"></i> লিংক কপি
            </button>
            <button onclick="quoteRepost('${postId}')">
                <i class="fas fa-quote-right"></i> কোট করে শেয়ার
            </button>
        </div>
    `;
    
    showModal('শেয়ার করুন', shareOptions, 'center-modal share-center-modal');
};

window.savePost = function(postId) {
    showNotification('পোস্ট সেভ করা হয়েছে!', 'success');
};

window.shareToFacebook = function(postId) {
    showNotification('Facebook-এ শেয়ার করা হচ্ছে...', 'info');
};

window.shareToTwitter = function(postId) {
    showNotification('Twitter-এ শেয়ার করা হচ্ছে...', 'info');
};

window.copyLink = function(postId) {
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
    showNotification('লিংক কপি করা হয়েছে!', 'success');
};

window.quoteRepost = function(postId) {
    showModal('কোট করে শেয়ার', `
        <textarea placeholder="আপনার মতামত যোগ করুন..." rows="4"></textarea>
        <button class="btn-primary" onclick="submitQuoteRepost('${postId}')">
            শেয়ার করুন
        </button>
    `, 'center-modal');
};

window.submitQuoteRepost = function(postId) {
    showNotification('কোট শেয়ার করা হয়েছে!', 'success');
};

window.addPollOption = function() {
    const pollOptions = document.querySelector('.poll-options');
    if (pollOptions) {
        const optionCount = pollOptions.children.length + 1;
        const newOption = document.createElement('input');
        newOption.type = 'text';
        newOption.placeholder = `অপশন ${optionCount}`;
        pollOptions.appendChild(newOption);
    }
};

window.logout = async function() {
    if (window.firebaseApp) {
        try {
            await window.firebaseApp.logout();
            showNotification('লগআউট সফল!', 'success');
        } catch (error) {
            showNotification('লগআউট ব্যর্থ', 'error');
        }
    } else {
        showNotification('Firebase লোড হয়নি', 'error');
    }
};

window.searchTag = function(tag) {
    showNotification(`#${tag} সার্চ করা হচ্ছে...`, 'info');
};

window.viewProfile = function(username) {
    showNotification(`@${username} এর প্রোফাইল দেখানো হচ্ছে...`, 'info');
};

window.acceptFriendRequest = function(username) {
    showNotification(`${username} এর ফ্রেন্ড রিকোয়েস্ট গ্রহণ করা হয়েছে!`, 'success');
};

window.declineFriendRequest = function(username) {
    showNotification(`${username} এর ফ্রেন্ড রিকোয়েস্ট বাতিল করা হয়েছে`, 'info');
};

window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
};

window.openProfileEditModal = function() {
    const modal = document.getElementById('profileEditModal');
    if (modal) {
        modal.classList.add('active');
        document.body.classList.add('modal-open');
    }
};

/**
 * FIXED: View media gallery with proper rendering
 */
window.viewMediaGallery = function(postId) {
    // Get post from DOM
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    // Extract media URLs from data attributes or inline
    const postType = postElement.dataset.type;
    const mediaElements = postElement.querySelectorAll('.post-media img, .post-media video source');
    
    if (mediaElements.length === 0) {
        showNotification('এই পোস্টে কোন মিডিয়া নেই', 'info');
        return;
    }
    
    const mediaUrls = [];
    mediaElements.forEach(el => {
        if (el.tagName === 'IMG') {
            mediaUrls.push(el.src);
        } else if (el.tagName === 'SOURCE') {
            mediaUrls.push(el.src);
        }
    });
    
    if (mediaUrls.length === 0) {
        showNotification('মিডিয়া লোড করতে সমস্যা হয়েছে', 'error');
        return;
    }
    
    const galleryHTML = mediaUrls.map((url, index) => {
        // Check if it's video
        const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|3gp|m4v)$/i;
        const isVideo = videoRegex.test(url.split('?')[0].toLowerCase()) || postType === 'video';
        
        if (isVideo) {
            return `
                <div class="gallery-item" data-index="${index}">
                    <video controls style="width: 100%; max-height: 70vh;">
                        <source src="${url}" type="video/mp4">
                    </video>
                </div>
            `;
        } else {
            return `
                <div class="gallery-item" data-index="${index}">
                    <img src="${url}" alt="Gallery image ${index + 1}" 
                         style="width: 100%; max-height: 70vh; object-fit: contain;">
                </div>
            `;
        }
    }).join('');
    
    showModal('মিডিয়া গ্যালারি', `
        <div class="media-gallery">
            <div class="gallery-controls">
                <button onclick="prevGalleryItem()"><i class="fas fa-chevron-left"></i></button>
                <span id="galleryCounter">1/${mediaUrls.length}</span>
                <button onclick="nextGalleryItem()"><i class="fas fa-chevron-right"></i></button>
            </div>
            <div class="gallery-content" id="galleryContent">
                ${galleryHTML}
            </div>
            <div class="gallery-actions">
                <button class="btn-primary" onclick="downloadAllMedia('${postId}')">
                    <i class="fas fa-download"></i> সব ডাউনলোড
                </button>
                <button class="btn-secondary" onclick="closeModal()">
                    <i class="fas fa-times"></i> বন্ধ করুন
                </button>
            </div>
        </div>
    `, 'center-modal');
    
    // গ্যালারি স্লাইডার ইনিশিয়ালাইজ
    initGallerySlider(mediaUrls.length);
};

window.downloadMedia = function(postId) {
    // Get post from DOM
    const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
    if (!postElement) return;
    
    const mediaElements = postElement.querySelectorAll('.post-media img, .post-media video source');
    
    if (mediaElements.length === 0) {
        showNotification('ডাউনলোড করার জন্য কোন মিডিয়া নেই', 'info');
        return;
    }
    
    mediaElements.forEach((el, index) => {
        const url = el.src || (el.tagName === 'SOURCE' ? el.src : '');
        if (!url) return;
        
        const link = document.createElement('a');
        link.href = url;
        
        // Determine file extension
        const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|3gp|m4v)$/i;
        const isVideo = videoRegex.test(url.split('?')[0].toLowerCase());
        const extension = isVideo ? '.mp4' : '.jpg';
        
        link.download = `media_${postId}_${index + 1}${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
    
    showNotification(`${mediaElements.length} টি ফাইল ডাউনলোড শুরু হয়েছে`, 'success');
};

window.downloadAllMedia = function(postId) {
    window.downloadMedia(postId);
};

// গ্যালারি স্লাইডার ফাংশন
let currentGalleryItem = 0;
let totalGalleryItems = 0;

function initGallerySlider(total) {
    currentGalleryIndex = 0;
    totalGalleryItems = total;
    updateGalleryCounter();
    showGalleryItem(currentGalleryIndex);
}

function showGalleryItem(index) {
    const items = document.querySelectorAll('.gallery-item');
    items.forEach((item, i) => {
        item.style.display = i === index ? 'block' : 'none';
    });
    updateGalleryCounter();
}

function updateGalleryCounter() {
    const counter = document.getElementById('galleryCounter');
    if (counter) {
        counter.textContent = `${currentGalleryIndex + 1}/${totalGalleryItems}`;
    }
}

window.prevGalleryItem = function() {
    if (currentGalleryIndex > 0) {
        currentGalleryIndex--;
        showGalleryItem(currentGalleryIndex);
    }
};

window.nextGalleryItem = function() {
    if (currentGalleryIndex < totalGalleryItems - 1) {
        currentGalleryIndex++;
        showGalleryItem(currentGalleryIndex);
    }
};

// প্রোফাইল পিকচার আপলোড
window.uploadProfilePicture = function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            showNotification('শুধুমাত্র ইমেজ ফাইল সাপোর্টেড', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('ফাইল সাইজ খুব বড় (ম্যাক্স 5MB)', 'error');
            return;
        }
        
        try {
            showNotification('প্রোফাইল পিকচার আপলোড হচ্ছে...', 'info');
            
            if (window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
                // Telegram-এ আপলোড
                const userData = window.firebaseApp?.userData() || {};
                
                const uploadResult = await window.telegramStorage.uploadMediaToTelegram(file);
                const mediaUrl = uploadResult.mediaUrls[0]?.url;
                
                if (mediaUrl && window.firebaseApp) {
                    // Firebase-এ আপডেট
                    await window.firebaseApp.updateUserProfile({
                        avatarUrl: mediaUrl
                    });
                    
                    // প্রোফাইল ইমেজ আপডেট
                    const profileImgs = document.querySelectorAll('.user-profile-img, .post-user-avatar, .comment-avatar');
                    profileImgs.forEach(img => {
                        if (img.classList.contains('user-profile-img') || 
                            img.classList.contains('post-user-avatar') || 
                            img.classList.contains('comment-avatar')) {
                            img.src = mediaUrl;
                        }
                    });
                    
                    showNotification('প্রোফাইল পিকচার আপডেট সফল!', 'success');
                }
            }
        } catch (error) {
            showNotification('আপলোড ব্যর্থ: ' + error.message, 'error');
        }
    };
    
    input.click();
};

window.uploadCoverPhoto = function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            showNotification('শুধুমাত্র ইমেজ ফাইল সাপোর্টেড', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('ফাইল সাইজ খুব বড় (ম্যাক্স 5MB)', 'error');
            return;
        }
        
        try {
            showNotification('কভার ফটো আপলোড হচ্ছে...', 'info');
            
            if (window.telegramStorage && window.telegramStorage.uploadMediaToTelegram) {
                // Telegram-এ আপলোড
                const uploadResult = await window.telegramStorage.uploadMediaToTelegram(file);
                const mediaUrl = uploadResult.mediaUrls[0]?.url;
                
                if (mediaUrl && window.firebaseApp) {
                    // Firebase-এ আপডেট
                    await window.firebaseApp.updateUserProfile({
                        coverUrl: mediaUrl
                    });
                    
                    // কভার ইমেজ আপডেট
                    const coverImg = document.querySelector('.profile-cover-img');
                    if (coverImg) {
                        coverImg.style.backgroundImage = `url(${mediaUrl})`;
                    }
                    
                    showNotification('কভার ফটো আপডেট সফল!', 'success');
                }
            }
        } catch (error) {
            showNotification('আপলোড ব্যর্থ: ' + error.message, 'error');
        }
    };
    
    input.click();
};

// ============ NEW FUNCTIONS ============

// Delete Post Function
window.deletePost = async function(postId) {
    if (!confirm('Are you sure you want to delete this post?')) {
        return;
    }
    
    try {
        if (window.firebaseApp && window.firebaseApp.deletePost) {
            await window.firebaseApp.deletePost(postId);
            showNotification('Post deleted successfully!', 'success');
            
            // Remove post from DOM
            const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
            if (postElement) {
                postElement.remove();
            }
            
            // Refresh feed
            setTimeout(() => {
                const currentPage = document.querySelector('.nav-item.active').dataset.page;
                if (currentPage === 'profile') {
                    loadProfilePage();
                } else {
                    loadHomePage();
                }
            }, 500);
        } else {
            showNotification('Delete function not available', 'error');
        }
    } catch (error) {
        showNotification('Delete failed: ' + error.message, 'error');
    }
};

// Toggle post options menu
window.togglePostOptions = function(postId) {
    const dropdown = document.getElementById(`options-${postId}`);
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
    
    // Close other dropdowns
    document.querySelectorAll('.post-options-dropdown').forEach(d => {
        if (d.id !== `options-${postId}`) {
            d.style.display = 'none';
        }
    });
};

// View user profile
window.viewUserProfile = function(userId) {
    if (!userId) return;
    
    const currentUserId = window.firebaseApp?.currentUser()?.uid;
    if (userId === currentUserId) {
        // Navigate to own profile
        openProfileViewModal();
    } else {
        // Load other user's profile in modal
        openProfileViewModal(userId);
    }
};

// Toggle follow from post header
window.toggleFollowFromPost = async function(userId, userName, isCurrentlyFollowing) {
    try {
        if (!window.firebaseApp) {
            showNotification('Follow system is not available', 'error');
            return;
        }
        
        if (isCurrentlyFollowing) {
            // Unfollow
            const success = await window.firebaseApp.unfollowUser(userId);
            if (success) {
                showNotification(`Unfollowed ${userName}!`, 'success');
                // Update follow button in this post
                updateFollowButtonInPost(userId, false);
            }
        } else {
            // Follow
            const success = await window.firebaseApp.followUser(userId);
            if (success) {
                showNotification(`You are now following ${userName}!`, 'success');
                // Update follow button in this post
                updateFollowButtonInPost(userId, true);
            }
        }
    } catch (error) {
        console.error('Follow/unfollow error:', error);
        showNotification('Operation failed: ' + error.message, 'error');
    }
};

// Helper function to update follow button in post
function updateFollowButtonInPost(userId, isFollowing) {
    const postElement = document.querySelector(`.post-card[data-author-id="${userId}"]`);
    if (!postElement) return;
    
    const followBtn = postElement.querySelector('.post-header-follow-btn');
    if (followBtn) {
        followBtn.innerHTML = isFollowing ? 
            '<i class="fas fa-user-check"></i> Following' : 
            '<i class="fas fa-user-plus"></i> Follow';
        followBtn.className = isFollowing ? 'post-header-follow-btn following' : 'post-header-follow-btn';
        followBtn.onclick = () => window.toggleFollowFromPost(userId, '', isFollowing);
    }
}

// Edit post function
window.editPost = function(postId) {
    window.openEditPostModal(postId);
};

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.post-options-menu')) {
        document.querySelectorAll('.post-options-dropdown').forEach(dropdown => {
            dropdown.style.display = 'none';
        });
    }
});

// ============ CSS STYLES ============

const videoStyles = `
<style>
    /* Video Recording Styles */
    .video-preview-container {
        position: relative;
        margin: 20px 0;
        border-radius: 12px;
        overflow: hidden;
        background: #000;
    }
    
    #recordedVideo {
        width: 100%;
        max-height: 400px;
        display: block;
    }
    
    .video-controls {
        position: absolute;
        bottom: 20px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        gap: 10px;
        padding: 15px;
        background: linear-gradient(transparent, rgba(0,0,0,0.7));
    }
    
    .btn-record-start,
    .btn-record-stop,
    .btn-record-cancel,
    .btn-download-video {
        padding: 10px 20px;
        border: none;
        border-radius: 50px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.3s ease;
    }
    
    .btn-record-start {
        background: #f02849;
        color: white;
    }
    
    .btn-record-stop {
        background: #4CAF50;
        color: white;
    }
    
    .btn-record-cancel {
        background: #666;
        color: white;
    }
    
    .btn-download-video {
        background: #1877f2;
        color: white;
    }
    
    .btn-record-start:hover { background: #d91c3b; }
    .btn-record-stop:hover { background: #3d8b40; }
    .btn-record-cancel:hover { background: #555; }
    .btn-download-video:hover { background: #166fe5; }
    
    .recording-timer {
        position: absolute;
        top: 20px;
        right: 20px;
        background: rgba(0,0,0,0.7);
        color: white;
        padding: 8px 15px;
        border-radius: 20px;
        font-family: monospace;
        font-size: 18px;
        font-weight: bold;
    }
    
    /* Media Preview Styles */
    .media-preview {
        margin: 20px 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 10px;
    }
    
    .media-preview-item {
        border: 1px solid #ddd;
        border-radius: 8px;
        overflow: hidden;
        position: relative;
        background: white;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .media-preview-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    
    .media-preview-content {
        height: 150px;
        position: relative;
        overflow: hidden;
    }
    
    .media-preview-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .media-preview-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        background: #000;
    }
    
    .media-overlay {
        position: absolute;
        top: 8px;
        right: 8px;
    }
    
    .media-type-badge {
        display: inline-block;
        padding: 4px 8px;
        background: rgba(0,0,0,0.7);
        color: white;
        border-radius: 4px;
        font-size: 12px;
    }
    
    .media-type-badge.video {
        background: #f02849;
    }
    
    .media-info {
        padding: 8px;
    }
    
    .media-filename {
        display: block;
        font-size: 12px;
        font-weight: 600;
        color: #333;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    
    .media-details {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
    }
    
    .media-details small {
        font-size: 11px;
        color: #666;
    }
    
    .remove-media {
        position: absolute;
        top: 8px;
        left: 8px;
        width: 24px;
        height: 24px;
        background: rgba(255,0,0,0.8);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }
    
    .remove-media:hover {
        background: rgba(200,0,0,1);
        transform: scale(1.1);
    }
    
    .file-count {
        grid-column: 1 / -1;
        padding: 12px;
        text-align: center;
        background: #f8f9fa;
        border-radius: 8px;
        margin-top: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }
    
    .file-count.total {
        background: #e8f5e9;
        color: #2e7d32;
        border: 1px solid #4CAF50;
    }
    
    .file-count.extra {
        background: #fff3e0;
        color: #ef6c00;
        border: 1px dashed #FF9800;
    }
    
    /* Post Video Player */
    .video-container {
        position: relative;
        margin: 15px 0;
    }
    
    .video-wrapper {
        position: relative;
        border-radius: 8px;
        overflow: hidden;
        background: #000;
    }
    
    .post-video-player {
        width: 100%;
        max-height: 500px;
        display: block;
    }
    
    .video-controls-overlay {
        position: absolute;
        bottom: 10px;
        right: 10px;
        display: flex;
        gap: 5px;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .video-wrapper:hover .video-controls-overlay {
        opacity: 1;
    }
    
    .btn-video-fullscreen,
    .btn-video-download {
        width: 36px;
        height: 36px;
        background: rgba(0,0,0,0.7);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }
    
    .btn-video-fullscreen:hover,
    .btn-video-download:hover {
        background: rgba(0,0,0,0.9);
        transform: scale(1.1);
    }
    
    .video-error-message {
        padding: 40px;
        text-align: center;
        color: white;
        background: #333;
        border-radius: 8px;
    }
    
    .video-error-message i {
        font-size: 48px;
        color: #f02849;
        margin-bottom: 15px;
    }
    
    .btn-download-alt {
        display: inline-block;
        margin-top: 15px;
        padding: 8px 16px;
        background: #1877f2;
        color: white;
        border-radius: 4px;
        text-decoration: none;
        transition: background 0.3s ease;
    }
    
    .btn-download-alt:hover {
        background: #166fe5;
    }
    
    /* Progress Modal */
    .progress-modal .modal-content {
        max-width: 400px;
    }
    
    .upload-progress-modal {
        padding: 20px;
    }
    
    .progress-container {
        margin: 20px 0;
    }
    
    .progress-bar {
        height: 10px;
        background: #f0f2f5;
        border-radius: 5px;
        overflow: hidden;
        margin-bottom: 10px;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #1877f2, #4CAF50);
        transition: width 0.3s ease;
    }
    
    .progress-info {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
        color: #666;
        margin-bottom: 10px;
    }
    
    .current-file {
        font-size: 12px;
        color: #999;
        font-style: italic;
    }
    
    .btn-cancel-upload {
        margin-top: 20px;
        padding: 10px 20px;
        background: #f8f9fa;
        border: 1px solid #ddd;
        border-radius: 6px;
        color: #666;
        cursor: pointer;
        width: 100%;
        transition: all 0.3s ease;
    }
    
    .btn-cancel-upload:hover {
        background: #e4e6eb;
    }
    
    /* Enhanced Gallery */
    .gallery-modal .modal-content {
        max-width: 900px;
        max-height: 90vh;
        padding: 0;
    }
    
    .enhanced-media-gallery {
        display: flex;
        flex-direction: column;
        height: 100%;
    }
    
    .gallery-header {
        padding: 15px 20px;
        background: #1877f2;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .gallery-header h4 {
        margin: 0;
    }
    
    .gallery-controls {
        display: flex;
        align-items: center;
        gap: 15px;
    }
    
    .btn-gallery-prev,
    .btn-gallery-next {
        width: 36px;
        height: 36px;
        background: rgba(255,255,255,0.2);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }
    
    .btn-gallery-prev:hover,
    .btn-gallery-next:hover {
        background: rgba(255,255,255,0.3);
    }
    
    .gallery-counter {
        font-weight: 600;
    }
    
    .gallery-main {
        flex: 1;
        overflow: hidden;
        position: relative;
        background: #000;
    }
    
    .gallery-item {
        display: none;
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
    }
    
    .gallery-item.active {
        display: block;
    }
    
    .gallery-video-container {
        width: 100%;
        height: 100%;
        position: relative;
    }
    
    .gallery-video {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
    
    .gallery-image {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
    
    .video-gallery-controls {
        position: absolute;
        bottom: 20px;
        right: 20px;
        display: flex;
        gap: 10px;
    }
    
    .gallery-thumbnails {
        padding: 15px;
        background: #f8f9fa;
        display: flex;
        gap: 10px;
        overflow-x: auto;
    }
    
    .thumbnail-item {
        width: 80px;
        height: 80px;
        border-radius: 4px;
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
        border: 3px solid transparent;
        transition: all 0.3s ease;
    }
    
    .thumbnail-item.active {
        border-color: #1877f2;
    }
    
    .thumbnail-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .thumbnail-video {
        position: relative;
        width: 100%;
        height: 100%;
    }
    
    .thumbnail-video i {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: white;
        font-size: 20px;
        text-shadow: 0 2px 4px rgba(0,0,0,0.5);
    }
    
    .gallery-actions {
        padding: 15px 20px;
        background: white;
        border-top: 1px solid #ddd;
        display: flex;
        gap: 10px;
    }
    
    .btn-download-all,
    .btn-close-gallery {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: all 0.3s ease;
    }
    
    .btn-download-all {
        background: #1877f2;
        color: white;
    }
    
    .btn-close-gallery {
        background: #f0f2f5;
        color: #666;
    }
    
    .btn-download-all:hover {
        background: #166fe5;
    }
    
    .btn-close-gallery:hover {
        background: #e4e6eb;
    }
    
    /* Comment Section Styles */
    .comment-section {
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #e4e6eb;
    }
    
    .comment-input-area {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 15px;
    }
    
    .comment-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
    }
    
    .comment-input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #ddd;
        border-radius: 20px;
        font-size: 14px;
        outline: none;
        transition: all 0.3s ease;
    }
    
    .comment-input:focus {
        border-color: #1877f2;
        box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.1);
    }
    
    .btn-comment-submit {
        padding: 8px 16px;
        background: #1877f2;
        color: white;
        border: none;
        border-radius: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .btn-comment-submit:hover {
        background: #166fe5;
    }
    
    .comments-list {
        max-height: 300px;
        overflow-y: auto;
        margin-bottom: 10px;
    }
    
    .comment-item {
        display: flex;
        gap: 10px;
        margin-bottom: 10px;
        padding: 8px;
        border-radius: 8px;
        transition: background 0.3s ease;
    }
    
    .comment-item:hover {
        background: #f5f5f5;
    }
    
    .comment-user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
    }
    
    .comment-content {
        flex: 1;
    }
    
    .comment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
    }
    
    .comment-user-name {
        font-weight: 600;
        font-size: 14px;
    }
    
    .comment-time {
        font-size: 12px;
        color: #65676b;
    }
    
    .comment-text {
        font-size: 14px;
        color: #050505;
        line-height: 1.4;
    }
    
    .comment-actions {
        display: flex;
        gap: 10px;
        margin-top: 5px;
    }
    
    .btn-comment-like,
    .btn-comment-delete {
        padding: 4px 8px;
        border: none;
        background: none;
        color: #65676b;
        cursor: pointer;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: all 0.3s ease;
    }
    
    .btn-comment-like:hover {
        color: #1877f2;
    }
    
    .btn-comment-delete:hover {
        color: #f02849;
    }
    
    .more-comments {
        text-align: center;
        padding: 10px;
    }
    
    .more-comments button {
        background: none;
        border: none;
        color: #1877f2;
        cursor: pointer;
        font-size: 14px;
    }
    
    .no-comments,
    .loading-comments {
        text-align: center;
        padding: 20px;
        color: #65676b;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
    }
    
    /* Like Button Styles */
    .like-btn.liked {
        color: #1877f2 !important;
        font-weight: 600 !important;
    }
    
    .like-btn.liked i {
        color: #1877f2 !important;
    }
    
    /* Media Queries */
    @media (max-width: 768px) {
        .video-controls {
            flex-wrap: wrap;
        }
        
        .media-preview {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .gallery-modal .modal-content {
            width: 95%;
            height: 95vh;
        }
        
        .thumbnail-item {
            width: 60px;
            height: 60px;
        }
        
        .comment-input-area {
            flex-wrap: wrap;
        }
        
        .comment-input {
            width: 100%;
            order: 2;
        }
        
        .btn-comment-submit {
            order: 3;
            margin-left: auto;
        }
    }
</style>
`;

const validationStyles = `
<style>
    /* ইউজারনেম ভ্যালিডেশন স্টাইল */
    .username-feedback {
        margin-top: 4px;
        font-size: 12px;
        padding: 4px 8px;
        border-radius: 4px;
        display: none;
    }
    
    .username-feedback.success {
        background-color: #e8f5e9;
        color: #2e7d32;
        border-left: 3px solid #4CAF50;
    }
    
    .username-feedback.error {
        background-color: #ffebee;
        color: #c62828;
        border-left: 3px solid #F44336;
    }
    
    .username-feedback.checking {
        background-color: #fff3e0;
        color: #ef6c00;
        border-left: 3px solid #FF9800;
    }
    
    /* ইনপুট ভ্যালিডেশন স্টাইল */
    input.valid {
        border-color: #4CAF50 !important;
        box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1) !important;
    }
    
    input.invalid {
        border-color: #F44336 !important;
        box-shadow: 0 0 0 2px rgba(244, 67, 54, 0.1) !important;
    }
    
    /* ফর্ম গ্রুপ স্টাইল */
    .form-group {
        position: relative;
        margin-bottom: 1rem;
    }
    
    .form-hint {
        font-size: 11px;
        color: #666;
        margin-top: 2px;
        display: block;
    }
    
    /* প্রোফাইল ভিউ মডাল */
    .profile-modal .modal-content {
        width: 100%;
        max-width: 1200px;
        height: 90vh;
        max-height: 800px;
        overflow-y: auto;
        padding: 0;
        background: #f0f2f5;
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .profile-loading, .profile-error {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 400px;
        color: #65676b;
    }
    
    .profile-loading i {
        font-size: 48px;
        margin-bottom: 20px;
        color: #1877f2;
    }
    
    .profile-error i {
        font-size: 48px;
        margin-bottom: 20px;
        color: #f02849;
    }
    
    .profile-error button {
        margin-top: 20px;
        padding: 10px 20px;
        background: #1877f2;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
    }
    
    /* ফিক্সড নোটিফিকেশন */
    .fixed-notification {
        position: fixed !important;
        top: 20px !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        z-index: 10000 !important;
    }
    
    /* সেন্টার মডাল */
    .center-modal .modal-content {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .share-center-modal .modal-content {
        max-width: 400px;
    }
    
    /* মডাল ওভারলে */
    .modal-open {
        overflow: hidden;
    }
    
    .modal-open::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 999;
    }
    
    .custom-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .custom-modal .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
    }
    
    .custom-modal .modal-content {
        position: relative;
        background: white;
        border-radius: 12px;
        z-index: 1001;
        animation: modalSlideIn 0.3s ease;
    }
    
    @keyframes modalSlideIn {
        from {
            opacity: 0;
            transform: translate(-50%, -60%);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%);
        }
    }
    
    /* শেয়ার মডাল স্টাইল */
    .share-modal {
        padding: 20px;
    }
    
    .share-modal button {
        display: flex;
        align-items: center;
        width: 100%;
        padding: 12px;
        margin: 8px 0;
        border: 1px solid #ddd;
        border-radius: 8px;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .share-modal button:hover {
        background: #f5f5f5;
    }
    
    .share-modal button i {
        margin-right: 10px;
        font-size: 18px;
    }
    
    .center-share {
        text-align: center;
    }
</style>
`;

const profileViewStyles = `
<style>
    /* প্রোফাইল ফ্রেন্ডস মিনি */
    .profile-friends-mini {
        background: white;
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 16px;
        box-shadow: 0 1px 2px rgba(0,0,0,0.1);
    }
    
    .friends-mini-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }
    
    .friends-count {
        background: #e4e6eb;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 0.9em;
    }
    
    .friends-mini-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
    }
    
    .friend-mini-item {
        text-align: center;
        cursor: pointer;
    }
    
    .friend-mini-item img {
        width: 70px;
        height: 70px;
        border-radius: 50%;
        object-fit: cover;
        margin-bottom: 4px;
    }
    
    .friend-mini-item span {
        font-size: 0.8em;
        color: #65676b;
        display: block;
    }
</style>
`;

const editPostStyles = `
<style>
    /* Edit Post Modal Styles */
    #editPostModal .modal-content {
        max-height: 90vh;
        overflow-y: auto;
    }
    
    .post-author-info {
        display: flex;
        align-items: center;
        padding: 16px;
        background: #f8f9fa;
        border-radius: 8px;
        margin-bottom: 20px;
    }
    
    .post-author-avatar {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        margin-right: 12px;
        object-fit: cover;
    }
    
    .post-author-details h4 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
    }
    
    .post-content-input {
        width: 100%;
        padding: 16px;
        border: 1px solid #ddd;
        border-radius: 8px;
        font-size: 16px;
        font-family: inherit;
        resize: vertical;
        min-height: 150px;
        margin-bottom: 20px;
    }
    
    .post-content-input:focus {
        outline: none;
        border-color: #1877f2;
        box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.1);
    }
    
    .existing-media-container,
    #editMediaPreview {
        margin-bottom: 20px;
    }
    
    .existing-media-header,
    .new-media-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }
    
    .existing-media-header h4,
    .new-media-header h4 {
        margin: 0;
        font-size: 14px;
        color: #65676b;
        font-weight: 600;
    }
    
    .existing-media-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 20px;
    }
    
    .existing-media-item {
        border: 1px solid #ddd;
        border-radius: 8px;
        overflow: hidden;
        transition: all 0.3s ease;
    }
    
    .existing-media-item:hover {
        border-color: #1877f2;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .media-thumbnail {
        height: 120px;
        overflow: hidden;
    }
    
    .media-thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .video-thumbnail {
        background: #333;
        color: white;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    }
    
    .video-thumbnail i {
        font-size: 24px;
        margin-bottom: 8px;
    }
    
    .media-controls {
        padding: 12px;
        background: #f8f9fa;
        display: flex;
        gap: 8px;
    }
    
    .btn-remove-media,
    .btn-view-media {
        padding: 6px 12px;
        border: none;
        border-radius: 4px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        text-decoration: none;
    }
    
    .btn-remove-media {
        background: #ff4444;
        color: white;
        flex: 1;
    }
    
    .btn-remove-media:hover {
        background: #cc0000;
    }
    
    .btn-view-media {
        background: #4A90E2;
        color: white;
        flex: 1;
    }
    
    .btn-view-media:hover {
        background: #3a7bc8;
    }
    
    .media-removed {
        padding: 40px 20px;
        text-align: center;
        color: #666;
        font-style: italic;
    }
    
    .no-media {
        text-align: center;
        padding: 40px;
        color: #666;
        font-style: italic;
        background: #f8f9fa;
        border-radius: 8px;
        margin: 20px 0;
    }
    
    .edit-media-actions {
        display: flex;
        gap: 12px;
        margin-bottom: 20px;
        flex-wrap: wrap;
    }
    
    .btn-add-media {
        padding: 10px 16px;
        background: #f0f2f5;
        border: 1px solid #ddd;
        border-radius: 20px;
        color: #65676b;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.2s ease;
    }
    
    .btn-add-media:hover {
        background: #e4e6eb;
    }
    
    .new-media-item {
        border: 2px dashed #ddd;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 12px;
        transition: all 0.3s ease;
    }
    
    .new-media-item:hover {
        border-color: #4A90E2;
        background: #f8f9fa;
    }
    
    .media-preview-img {
        position: relative;
        height: 120px;
        overflow: hidden;
        border-radius: 6px;
        margin-bottom: 8px;
    }
    
    .media-preview-img img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .media-preview-video {
        position: relative;
        height: 120px;
        background: #333;
        color: white;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        margin-bottom: 8px;
    }
    
    .media-preview-video i {
        font-size: 24px;
        margin-bottom: 8px;
    }
    
    .remove-new-media {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 28px;
        height: 28px;
        background: rgba(255, 0, 0, 0.8);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }
    
    .remove-new-media:hover {
        background: rgba(200, 0, 0, 1);
        transform: scale(1.1);
    }
    
    .media-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .media-info span {
        font-size: 12px;
        color: #333;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 70%;
    }
    
    .media-info small {
        font-size: 11px;
        color: #666;
    }
    
    .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding-top: 20px;
        border-top: 1px solid #eee;
    }
    
    .btn-secondary {
        padding: 10px 20px;
        background: #f0f2f5;
        border: 1px solid #ddd;
        border-radius: 6px;
        color: #65676b;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .btn-secondary:hover {
        background: #e4e6eb;
    }
    
    .btn-primary {
        padding: 10px 20px;
        background: #1877f2;
        border: none;
        border-radius: 6px;
        color: white;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .btn-primary:hover:not(:disabled) {
        background: #166fe5;
    }
    
    .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    .edited-badge {
        color: #65676b;
        font-size: 12px;
        font-style: italic;
    }
    
    /* GIF Modal Styles */
    .gif-modal .modal-content {
        max-width: 800px;
    }
    
    .gif-search-modal {
        padding: 20px;
    }
    
    .gif-search-box {
        display: flex;
        gap: 8px;
        margin-bottom: 20px;
    }
    
    .gif-search-input {
        flex: 1;
        padding: 12px 16px;
        border: 1px solid #ddd;
        border-radius: 8px;
        font-size: 14px;
    }
    
    .btn-search-gif {
        padding: 12px 20px;
        background: #1877f2;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
    }
    
    .gif-results-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 12px;
        max-height: 400px;
        overflow-y: auto;
        margin-bottom: 20px;
    }
    
    .gif-item {
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        overflow: hidden;
        transition: all 0.2s ease;
    }
    
    .gif-item:hover {
        border-color: #1877f2;
        transform: scale(1.02);
    }
    
    .gif-item.selected {
        border-color: #1877f2;
        box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.3);
    }
    
    .gif-item img {
        width: 100%;
        height: 120px;
        object-fit: cover;
    }
    
    .gif-loading {
        grid-column: 1 / -1;
        text-align: center;
        padding: 40px;
        color: #666;
    }
    
    .gif-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding-top: 20px;
        border-top: 1px solid #eee;
    }
    
    /* Feelings Modal */
    .feelings-modal .modal-content {
        max-width: 500px;
    }
    
    .feelings-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
        max-height: 400px;
        overflow-y: auto;
        padding: 20px;
    }
    
    .feeling-option {
        padding: 12px;
        background: #f8f9fa;
        border: 1px solid #ddd;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        text-align: left;
        transition: all 0.2s ease;
    }
    
    .feeling-option:hover {
        background: #e4e6eb;
        border-color: #1877f2;
    }
    
    /* Responsive Styles */
    @media (max-width: 768px) {
        .existing-media-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .gif-results-grid {
            grid-template-columns: repeat(2, 1fr);
        }
        
        .feelings-grid {
            grid-template-columns: 1fr;
        }
        
        .edit-media-actions {
            flex-direction: column;
        }
        
        .btn-add-media {
            width: 100%;
            justify-content: center;
        }
        
        #editPostModal .modal-content {
            width: 95%;
            margin: 10px auto;
            max-height: 85vh;
        }
    }
</style>
`;

// স্টাইলস যোগ করুন
document.head.insertAdjacentHTML('beforeend', videoStyles + validationStyles + profileViewStyles + editPostStyles);

// Initialize mobile features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (isMobileDevice()) {
        initMobileFeatures();
    }
});

// Handle app install prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e;
    
    // Show install button on mobile
    if (isMobileDevice()) {
        showInstallPrompt();
    }
});

function showInstallPrompt() {
    const installBtn = document.createElement('button');
    installBtn.id = 'installAppBtn';
    installBtn.innerHTML = '<i class="fas fa-download"></i> Install App';
    installBtn.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #4A90E2 0%, #9013FE 100%);
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 25px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 8px;
    `;
    
    installBtn.onclick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                console.log('User accepted the install prompt');
            }
            deferredPrompt = null;
            installBtn.remove();
        }
    };
    
    document.body.appendChild(installBtn);
    
    // Auto hide after 10 seconds
    setTimeout(() => {
        if (installBtn.parentElement) {
            installBtn.remove();
        }
    }, 10000);
}

// Handle online/offline status
window.addEventListener('online', function() {
    showNotification('You are back online', 'success');
    // Refresh data
    loadHomePage();
});

window.addEventListener('offline', function() {
    showNotification('You are offline. Some features may not work.', 'warning');
});

// Mobile back button handling (Android)
if (isMobileDevice() && window.history) {
    let backButtonPressed = false;
    
    window.addEventListener('popstate', function(e) {
        if (backButtonPressed) {
            // Handle back button press
            if (window.confirm('Are you sure you want to exit?')) {
                navigator.app.exitApp();
            } else {
                // Push state back
                history.pushState(null, null, window.location.href);
            }
        }
        backButtonPressed = true;
        setTimeout(() => { backButtonPressed = false; }, 1000);
    });
    
    // Push initial state
    history.pushState(null, null, window.location.href);
}