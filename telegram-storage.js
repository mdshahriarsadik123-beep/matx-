// Telegram স্টোরেজ ইন্টিগ্রেশন
class TelegramStorage {
    constructor() {
        this.botToken = '8231281076:AAG-Pzd9UPv2s25STvx1paU6n9Lzi19ueVY';
        this.channelId = -1003514973432;
        this.baseUrl = 'https://api.telegram.org/bot';
        this.maxFileSize = 100 * 1024 * 1024; // 100MB টেলিগ্রাম লিমিট
    }

    // ============ ADDED: Get bot token for app.js ============
    getBotToken() {
        return this.botToken;
    }

    // টেলিগ্রাম getFile API থেকে file_path বের করে public URL তৈরি
    async getTelegramFileUrl(fileId) {
        try {
            const response = await fetch(`${this.baseUrl}${this.botToken}/getFile?file_id=${fileId}`);
            const result = await response.json();

            if (result.ok) {
                return `https://api.telegram.org/file/bot${this.botToken}/${result.result.file_path}`;
            } else {
                console.error('getFile API error:', result);
                return null;
            }
        } catch (error) {
            console.error('getTelegramFileUrl error:', error);
            return null;
        }
    }

    // ফাইল/মিডিয়া Telegram-এ আপলোড (100MB পর্যন্ত সাপোর্ট)
    async uploadMedia(file, type = 'photo', caption = '') {
        try {
            // ফাইল সাইজ চেক (MAX 100MB)
            if (file.size > this.maxFileSize) {
                throw new Error(`ফাইল সাইজ খুব বড় (ম্যাক্স: 100MB)। আপনার ফাইল: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
            }

            const formData = new FormData();
            formData.append('chat_id', this.channelId);
            formData.append(type, file);

            if (caption) {
                formData.append('caption', caption);
                formData.append('parse_mode', 'HTML');
            }

            // ভিডিও ফাইলের জন্য বিশেষ প্যারামিটারস
            if (type === 'video') {
                formData.append('supports_streaming', 'true');
                
                // ভিডিও ডিউরেশন সেট (যদি পাওয়া যায়)
                if (file.duration) {
                    formData.append('duration', file.duration);
                }
                
                // ভিডিও থাম্বনেইল (যদি থাকে)
                if (file.thumbnail) {
                    formData.append('thumb', file.thumbnail);
                }
            }

            let endpoint;
            switch (type) {
                case 'photo':
                    endpoint = 'sendPhoto';
                    break;
                case 'video':
                    endpoint = 'sendVideo';
                    break;
                case 'audio':
                    endpoint = 'sendAudio';
                    break;
                case 'document':
                    endpoint = 'sendDocument';
                    break;
                default:
                    endpoint = 'sendDocument';
            }

            const response = await fetch(`${this.baseUrl}${this.botToken}/${endpoint}`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.ok) {
                console.log(`${type} আপলোড সফল:`, result.result);

                // file_id বের করা
                let fileId = null;
                if (result.result.photo) {
                    fileId = result.result.photo[result.result.photo.length - 1].file_id;
                } else if (result.result.video) {
                    fileId = result.result.video.file_id;
                } else if (result.result.audio) {
                    fileId = result.result.audio.file_id;
                } else if (result.result.document) {
                    fileId = result.result.document.file_id;
                }

                if (!fileId) {
                    throw new Error('File ID not found in Telegram response');
                }

                // getFile API থেকে public URL বের করা
                const fileUrl = await this.getTelegramFileUrl(fileId);

                // মিডিয়া তথ্য রিটার্ন
                const mediaInfo = {
                    fileId: fileId,
                    messageId: result.result.message_id,
                    type: type,
                    url: fileUrl,
                    timestamp: new Date().toISOString(),
                    size: file.size,
                    fileName: file.name,
                    mimeType: file.type
                };

                return mediaInfo;
            } else {
                console.error('Telegram মিডিয়া আপলোড ত্রুটি:', result);
                throw new Error(result.description || 'মিডিয়া আপলোড ব্যর্থ');
            }
        } catch (error) {
            console.error('মিডিয়া আপলোড ত্রুটি:', error);
            throw error;
        }
    }

    // মাল্টিপল মিডিয়া আপলোড
    async uploadMultipleMedia(files, caption = '') {
        try {
            const uploadedFiles = [];

            // প্রতিটি ফাইল আলাদা আলাদা আপলোড করুন
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                let type = this.detectMediaType(file);

                // প্রথম ফাইলের জন্য ক্যাপশন যোগ করুন
                const fileCaption = i === 0 ? caption : '';

                try {
                    const mediaInfo = await this.uploadMedia(file, type, fileCaption);
                    uploadedFiles.push(mediaInfo);
                } catch (error) {
                    console.error(`ফাইল ${i + 1} আপলোড ব্যর্থ:`, error);
                    // অবিরত চালিয়ে যান
                }
            }

            return uploadedFiles;
        } catch (error) {
            console.error('মাল্টিপল মিডিয়া আপলোড ত্রুটি:', error);
            throw error;
        }
    }

    // ফাইল টাইপ ডিটেক্ট
    detectMediaType(file) {
        const mimeType = file.type;
        const fileName = file.name.toLowerCase();

        // ভিডিও ডিটেকশন regex ব্যবহার করে
        const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv|3gp|m4v)$/i;

        if (mimeType.startsWith('image/')) {
            return 'photo';
        } else if (mimeType.startsWith('video/') || videoRegex.test(fileName)) {
            return 'video';
        } else if (mimeType.startsWith('audio/')) {
            return 'audio';
        } else {
            return 'document';
        }
    }

    // ============ ADDED: Unified upload function for app.js ============
    async uploadMediaToTelegram(file) {
        try {
            const type = this.detectMediaType(file);
            const mediaInfo = await this.uploadMedia(file, type);
            
            // Return format compatible with app.js
            return {
                type: type,
                telegramFileId: mediaInfo.fileId,
                mediaUrls: [{
                    url: mediaInfo.url,
                    telegramMessageId: mediaInfo.messageId,
                    type: type,
                    fileName: file.name,
                    fileSize: file.size,
                    mimeType: file.type
                }]
            };
        } catch (error) {
            console.error('uploadMediaToTelegram error:', error);
            throw error;
        }
    }

    // বড় ভিডিও আপলোড (Chunk-wise upload for large files)
    async uploadLargeVideo(file, caption = '', chunkSize = 10 * 1024 * 1024) { // 10MB chunks
        if (file.size > 100 * 1024 * 1024) {
            throw new Error('ফাইল সাইজ 100MB এর বেশি হতে পারবে না');
        }

        // যদি ফাইল 50MB এর কম হয়, সরাসরি আপলোড করুন
        if (file.size <= 50 * 1024 * 1024) {
            return await this.uploadMedia(file, 'video', caption);
        }

        // বড় ফাইলের জন্য chunk-wise upload
        try {
            showNotification('বড় ভিডিও আপলোড শুরু হয়েছে...', 'info');
            
            // ফাইল রিডার ব্যবহার করে chunk তৈরি
            const totalChunks = Math.ceil(file.size / chunkSize);
            let uploadedChunks = 0;
            
            for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
                const start = chunkIndex * chunkSize;
                const end = Math.min(start + chunkSize, file.size);
                const chunk = file.slice(start, end);
                
                // প্রতিটি chunk এর জন্য একটি নতুন ফাইল তৈরি
                const chunkFile = new File([chunk], `${file.name}.part${chunkIndex}`, {
                    type: file.type
                });
                
                // Chunk আপলোড
                try {
                    const chunkInfo = await this.uploadMedia(chunkFile, 'document', 
                        `Part ${chunkIndex + 1}/${totalChunks} - ${caption}`);
                    
                    uploadedChunks++;
                    
                    // প্রোগ্রেস আপডেট
                    const progress = Math.round((uploadedChunks / totalChunks) * 100);
                    showNotification(`ভিডিও আপলোড: ${progress}% সম্পূর্ণ`, 'info');
                    
                } catch (chunkError) {
                    console.error(`Chunk ${chunkIndex} upload failed:`, chunkError);
                    showNotification(`Part ${chunkIndex + 1} আপলোড ব্যর্থ`, 'warning');
                }
            }
            
            showNotification('ভিডিও আপলোড সম্পন্ন হয়েছে!', 'success');
            
            // সমস্ত chunk আপলোড করা হয়েছে এমন নোটিফিকেশন
            return {
                type: 'video',
                message: 'বড় ভিডিও chunk-wise আপলোড সম্পন্ন',
                totalChunks: totalChunks,
                uploadedChunks: uploadedChunks
            };
            
        } catch (error) {
            console.error('Large video upload error:', error);
            throw error;
        }
    }

    // ডাটা Telegram-এ সেভ (মিডিয়া সহ)
    async saveData(data, type) {
        try {
            let text = this.formatMessage(data, type);
            let messageId = null;

            // যদি মিডিয়া থাকে
            if (data.mediaFiles && data.mediaFiles.length > 0) {
                // প্রথমে মিডিয়া আপলোড
                const mediaInfos = await this.uploadMultipleMedia(data.mediaFiles, text);

                if (mediaInfos.length > 0) {
                    messageId = mediaInfos[0].messageId;
                } else {
                    // মিডিয়া আপলোড ব্যর্থ হলে শুধু টেক্সট
                    messageId = await this.sendTextMessage(text);
                }
            } else {
                // শুধু টেক্সট মেসেজ
                messageId = await this.sendTextMessage(text);
            }

            console.log(`${type} ডাটা Telegram-এ সেভ করা হয়েছে`);
            return messageId;

        } catch (error) {
            console.error('Telegram সেভ ত্রুটি:', error);
            // মিডিয়া ফাইলস রিমুভ করে লোকাল স্টোরেজে সেভ
            if (data.mediaFiles) {
                delete data.mediaFiles;
            }
            return this.saveToLocalStorage(data, type);
        }
    }

    // টেক্সট মেসেজ পাঠানো
    async sendTextMessage(text) {
        const response = await fetch(`${this.baseUrl}${this.botToken}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: this.channelId,
                text: text,
                parse_mode: 'HTML',
                disable_web_page_preview: true
            })
        });

        const result = await response.json();

        if (result.ok) {
            return result.result.message_id;
        } else {
            throw new Error(result.description || 'মেসেজ সেন্ড ব্যর্থ');
        }
    }

    // মেসেজ ফরম্যাট
    formatMessage(data, type) {
        const timestamp = new Date().toISOString();
        let message = `<b>📊 MaTX ${type}</b>\n`;
        message += `<b>🕐 সময়:</b> ${timestamp}\n\n`;

        switch (type) {
            case 'USER':
                message += `<b>👤 ইউজার তথ্য</b>\n`;
                message += `<b>নাম:</b> ${data.name}\n`;
                message += `<b>ইউজারনেম:</b> @${data.username}\n`;
                message += `<b>ইমেইল:</b> ${data.email}\n`;
                if (data.bio) message += `<b>বায়ো:</b> ${data.bio}\n`;
                if (data.location) message += `<b>লোকেশন:</b> ${data.location}\n`;
                message += `<b>ফলোয়ার:</b> ${data.followers || 0}\n`;
                message += `<b>ফলোয়িং:</b> ${data.following || 0}\n`;
                message += `<b>পোস্ট:</b> ${data.posts || 0}\n`;
                break;

            case 'POST':
                message += `<b>📝 পোস্ট তথ্য</b>\n`;
                message += `<b>লেখক:</b> ${data.authorName} (@${data.authorUsername})\n`;
                message += `<b>কন্টেন্ট:</b>\n${data.content.substring(0, 200)}${data.content.length > 200 ? '...' : ''}\n`;
                message += `<b>প্রকার:</b> ${data.type}\n`;
                message += `<b>প্রাইভেসি:</b> ${data.privacy}\n`;
                message += `<b>লাইক:</b> ${data.likeCount || 0}\n`;
                message += `<b>কমেন্ট:</b> ${data.comments || 0}\n`;
                message += `<b>শেয়ার:</b> ${data.shares || 0}\n`;
                if (data.hashtags && data.hashtags.length > 0) {
                    message += `<b>হ্যাশট্যাগ:</b> ${data.hashtags.map(tag => `#${tag}`).join(' ')}\n`;
                }
                if (data.mediaFiles && data.mediaFiles.length > 0) {
                    message += `<b>মিডিয়া:</b> ${data.mediaFiles.length} টি ফাইল\n`;
                    message += `<b>ফাইল টাইপ:</b> ${data.mediaFiles.map(f => f.type.split('/')[0]).join(', ')}\n`;
                    message += `<b>সাইজ:</b> ${(data.mediaFiles.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(2)} MB\n`;
                }
                break;

            case 'MEDIA':
                message += `<b>🖼️ মিডিয়া তথ্য</b>\n`;
                message += `<b>আপলোডার:</b> ${data.uploaderName} (@${data.uploaderUsername})\n`;
                message += `<b>বিবরণ:</b> ${data.description || 'না'}\n`;
                message += `<b>ফাইল সংখ্যা:</b> ${data.fileCount || 1}\n`;
                message += `<b>ফাইল টাইপ:</b> ${data.fileTypes?.join(', ') || 'Unknown'}\n`;
                if (data.fileSize) {
                    message += `<b>সাইজ:</b> ${(data.fileSize / 1024 / 1024).toFixed(2)} MB\n`;
                }
                break;

            default:
                message += `<code>${JSON.stringify(data, null, 2)}</code>`;
        }

        return message;
    }

    // লোকাল স্টোরেজে সেভ (ফোলব্যাক)
    saveToLocalStorage(data, type) {
        try {
            const key = `maTX_${type}_${Date.now()}`;
            const storageData = {
                type: type,
                data: data,
                timestamp: new Date().toISOString()
            };

            localStorage.setItem(key, JSON.stringify(storageData));

            // পুরানো ডাটা ক্লিনআপ (৩০ দিনের বেশি)
            this.cleanupLocalStorage();

            return key;
        } catch (error) {
            console.error('লোকাল স্টোরেজ সেভ ত্রুটি:', error);
            return null;
        }
    }

    // ইউজার ইন্টারফেসের জন্য সহজ মিডিয়া আপলোড মেথড
    async uploadFileForUser(file, userId, description = '') {
        try {
            const mediaInfo = await this.uploadMedia(file, this.detectMediaType(file), description);

            // ইউজার তথ্যের সাথে লিঙ্ক
            const uploadData = {
                userId: userId,
                mediaInfo: mediaInfo,
                description: description,
                timestamp: new Date().toISOString()
            };

            await this.saveData(uploadData, 'MEDIA');

            return mediaInfo;
        } catch (error) {
            console.error('ইউজার মিডিয়া আপলোড ত্রুটি:', error);
            throw error;
        }
    }

    // পুরানো ডাটা ডিলিট
    cleanupLocalStorage() {
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('maTX_')) {
                try {
                    const item = JSON.parse(localStorage.getItem(key));
                    if (item && new Date(item.timestamp).getTime() < thirtyDaysAgo) {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    // পার্সিং ত্রুটি হলে ডিলিট
                    localStorage.removeItem(key);
                }
            }
        });
    }

    // ইউজার ডাটা সেভ
    async saveUser(userData) {
        return await this.saveData(userData, 'USER');
    }

    // পোস্ট ডাটা সেভ (মিডিয়া সহ)
    async savePost(postData) {
        return await this.saveData(postData, 'POST');
    }

    // শুধু মিডিয়া আপলোড
    async uploadMediaOnly(file, description = '') {
        return await this.uploadMedia(file, this.detectMediaType(file), description);
    }
}

// গ্লোবাল ইনস্ট্যান্স তৈরি
const telegramStorage = new TelegramStorage();

// HTML ফর্ম সহ ইউজার ইন্টারফেস ফাংশন
function createMediaUploadForm() {
    return `
        <div class="media-upload-container">
            <h3>📁 মিডিয়া আপলোড (MAX 100MB)</h3>
            <form id="mediaUploadForm">
                <div class="form-group">
                    <label for="mediaFiles">ফাইল নির্বাচন করুন:</label>
                    <input type="file" id="mediaFiles" multiple accept="image/*,video/*,audio/*,.mp4,.mov,.avi,.mkv,.webm,.wmv,.flv,.3gp,.m4v">
                    <small>মাল্টিপল সিলেক্ট করতে Ctrl (Windows) বা Cmd (Mac) চেপে রাখুন</small>
                    <small class="size-info">সর্বোচ্চ ফাইল সাইজ: 100MB</small>
                </div>
                
                <div class="form-group">
                    <label for="description">বিবরণ (ঐচ্ছিক):</label>
                    <textarea id="description" rows="3" placeholder="আপনার মিডিয়া সম্পর্কে বিবরণ..."></textarea>
                </div>
                
                <div class="form-group">
                    <label for="userId">ইউজার আইডি:</label>
                    <input type="text" id="userId" placeholder="ইউজার আইডি" required>
                </div>
                
                <div class="preview-container" id="previewContainer" style="display:none;">
                    <h4>প্রিভিউ:</h4>
                    <div id="filePreviews"></div>
                </div>
                
                <div class="progress-container" id="progressContainer" style="display:none;">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progressFill"></div>
                    </div>
                    <div id="progressText">0%</div>
                </div>
                
                <div class="upload-options">
                    <label>
                        <input type="checkbox" id="chunkUpload" checked>
                        বড় ফাইলের জন্য Chunk-wise আপলোড ব্যবহার করুন
                    </label>
                </div>
                
                <button type="submit" class="upload-btn">
                    <span class="btn-text">আপলোড করুন</span>
                    <span class="spinner" style="display:none;">⌛</span>
                </button>
                
                <div id="uploadResult"></div>
            </form>
        </div>
    `;
}

// গ্লোবাল ফাংশন এক্সপোর্ট
window.saveUserToTelegram = (userData) => telegramStorage.saveUser(userData);
window.savePostToTelegram = (postData) => telegramStorage.savePost(postData);
window.uploadMediaToTelegram = (file, description) => telegramStorage.uploadMediaOnly(file, description);
window.uploadMultipleMedia = (files, caption) => telegramStorage.uploadMultipleMedia(files, caption);
window.uploadFileForUser = (file, userId, description) => telegramStorage.uploadFileForUser(file, userId, description);
window.createMediaUploadForm = createMediaUploadForm;
window.telegramStorage = telegramStorage;

// ============ ADDED: New function for app.js compatibility ============
window.getTelegramFileUrl = (fileId) => telegramStorage.getTelegramFileUrl(fileId);
window.uploadLargeVideo = (file, caption) => telegramStorage.uploadLargeVideo(file, caption);

// অটো ক্লিনআপ
setInterval(() => {
    telegramStorage.cleanupLocalStorage();
}, 24 * 60 * 60 * 1000);

// পেজ লোড হলে ফর্ম হ্যান্ডলার অ্যাটাচ
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('mediaUploadForm');
    if (form) {
        form.addEventListener('submit', handleMediaUpload);

        const fileInput = document.getElementById('mediaFiles');
        if (fileInput) {
            fileInput.addEventListener('change', previewFiles);
        }
    }
});

async function handleMediaUpload(e) {
    e.preventDefault();

    const fileInput = document.getElementById('mediaFiles');
    const description = document.getElementById('description').value;
    const userId = document.getElementById('userId').value;
    const chunkUpload = document.getElementById('chunkUpload').checked;

    if (!fileInput.files.length) {
        alert('দয়া করে অন্তত একটি ফাইল নির্বাচন করুন');
        return;
    }

    const files = Array.from(fileInput.files);
    const uploadBtn = e.target.querySelector('.upload-btn');
    const btnText = uploadBtn.querySelector('.btn-text');
    const spinner = uploadBtn.querySelector('.spinner');
    const progressContainer = document.getElementById('progressContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const resultDiv = document.getElementById('uploadResult');

    // UI আপডেট
    btnText.textContent = 'আপলোড হচ্ছে...';
    spinner.style.display = 'inline-block';
    progressContainer.style.display = 'block';
    resultDiv.innerHTML = '';

    try {
        // ফাইল সাইজ চেক
        const totalSize = files.reduce((sum, file) => sum + file.size, 0);
        if (totalSize > 100 * 1024 * 1024) {
            throw new Error('মোট ফাইল সাইজ 100MB এর বেশি হতে পারবে না');
        }

        // প্রগ্রেস ট্র্যাকিং
        let uploadedCount = 0;
        const totalFiles = files.length;

        const updateProgress = () => {
            uploadedCount++;
            const percentage = Math.round((uploadedCount / totalFiles) * 100);
            progressFill.style.width = `${percentage}%`;
            progressText.textContent = `${percentage}% (${uploadedCount}/${totalFiles})`;
        };

        // ফাইল আপলোড
        const mediaInfos = [];
        for (const file of files) {
            try {
                // বড় ভিডিও ফাইলের জন্য chunk-wise আপলোড
                if (chunkUpload && file.type.startsWith('video/') && file.size > 50 * 1024 * 1024) {
                    showNotification(`বড় ভিডিও আপলোড শুরু: ${file.name}`, 'info');
                    const uploadResult = await telegramStorage.uploadLargeVideo(file, description);
                    mediaInfos.push(uploadResult);
                } else {
                    // সাধারণ আপলোড
                    const mediaInfo = await window.uploadFileForUser(file, userId, description);
                    mediaInfos.push(mediaInfo);
                }
                updateProgress();
            } catch (error) {
                console.error(`ফাইল আপলোড ব্যর্থ: ${file.name}`, error);
                // পরের ফাইলের জন্য চালিয়ে যান
            }
        }

        // সাফল্য মেসেজ
        resultDiv.innerHTML = `
            <div class="success-message">
                ✅ ${mediaInfos.length}/${totalFiles} ফাইল সফলভাবে আপলোড হয়েছে!
                ${mediaInfos.length < totalFiles ? `<br><small>${totalFiles - mediaInfos.length} ফাইল আপলোড ব্যর্থ</small>` : ''}
            </div>
            <div class="media-links">
                <strong>আপলোডেড ফাইলস:</strong>
                <ul>
                    ${mediaInfos.map(info => `<li>${info.type} - URL: <a href="${info.url}" target="_blank">View</a></li>`).join('')}
                </ul>
            </div>
        `;

    } catch (error) {
        resultDiv.innerHTML = `
            <div class="error-message">
                ❌ আপলোড ব্যর্থ: ${error.message}
            </div>
        `;
    } finally {
        // UI রিসেট
        btnText.textContent = 'আপলোড করুন';
        spinner.style.display = 'none';
        progressContainer.style.display = 'none';
    }
}

function previewFiles() {
    const fileInput = document.getElementById('mediaFiles');
    const previewContainer = document.getElementById('previewContainer');
    const previewDiv = document.getElementById('filePreviews');

    if (!fileInput.files.length) {
        previewContainer.style.display = 'none';
        return;
    }

    previewDiv.innerHTML = '';
    const files = Array.from(fileInput.files);

    files.forEach((file, index) => {
        const fileDiv = document.createElement('div');
        fileDiv.className = 'file-preview';
        const fileSize = (file.size / 1024 / 1024).toFixed(2);
        
        fileDiv.innerHTML = `
            <div class="file-info">
                <strong>${index + 1}. ${file.name}</strong>
                <small>(${fileSize} MB - ${file.type})</small>
                ${file.size > 50 * 1024 * 1024 ? '<span class="large-file-badge">বড় ফাইল</span>' : ''}
            </div>
        `;

        // ইমেজ প্রিভিউ
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.style.maxWidth = '100px';
                img.style.maxHeight = '100px';
                fileDiv.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
        
        // ভিডিও আইকন
        else if (file.type.startsWith('video/')) {
            const videoIcon = document.createElement('div');
            videoIcon.className = 'video-icon';
            videoIcon.innerHTML = '<i class="fas fa-video"></i>';
            fileDiv.appendChild(videoIcon);
        }

        previewDiv.appendChild(fileDiv);
    });

    previewContainer.style.display = 'block';
}

// CSS স্টাইল (ঐচ্ছিক)
const mediaUploadStyles = `
    .media-upload-container {
        max-width: 600px;
        margin: 20px auto;
        padding: 20px;
        border: 1px solid #ddd;
        border-radius: 10px;
        background: #f9f9f9;
    }
    
    .form-group {
        margin-bottom: 15px;
    }
    
    .form-group label {
        display: block;
        margin-bottom: 5px;
        font-weight: bold;
    }
    
    .form-group input,
    .form-group textarea {
        width: 100%;
        padding: 8px;
        border: 1px solid #ddd;
        border-radius: 5px;
    }
    
    .size-info {
        display: block;
        color: #666;
        font-size: 12px;
        margin-top: 4px;
    }
    
    .upload-btn {
        background: #0088cc;
        color: white;
        padding: 10px 20px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 16px;
    }
    
    .upload-btn:hover {
        background: #006699;
    }
    
    .progress-container {
        margin: 15px 0;
    }
    
    .progress-bar {
        width: 100%;
        height: 20px;
        background: #eee;
        border-radius: 10px;
        overflow: hidden;
    }
    
    .progress-fill {
        height: 100%;
        background: #4CAF50;
        width: 0%;
        transition: width 0.3s;
    }
    
    .file-preview {
        border: 1px solid #ddd;
        padding: 10px;
        margin: 5px 0;
        border-radius: 5px;
        background: white;
        position: relative;
    }
    
    .large-file-badge {
        background: #ff9800;
        color: white;
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 11px;
        margin-left: 10px;
    }
    
    .video-icon {
        font-size: 24px;
        color: #f02849;
        text-align: center;
        margin: 10px 0;
    }
    
    .upload-options {
        margin: 15px 0;
        padding: 10px;
        background: #f0f8ff;
        border-radius: 5px;
    }
    
    .success-message {
        color: green;
        padding: 10px;
        background: #e8f5e8;
        border-radius: 5px;
        margin-top: 10px;
    }
    
    .error-message {
        color: red;
        padding: 10px;
        background: #ffebee;
        border-radius: 5px;
        margin-top: 10px;
    }
`;

// CSS ইনজেক্ট
const styleSheet = document.createElement("style");
styleSheet.textContent = mediaUploadStyles;
document.head.appendChild(styleSheet);