/* ================= FIREBASE IMPORTS ================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    increment,
    serverTimestamp,
    getDoc,
    setDoc,
    query,
    where,
    getDocs,
    orderBy,
    arrayUnion,
    arrayRemove,
    limit as firestoreLimit
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    sendPasswordResetEmail,
    updateProfile as firebaseUpdateProfile
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/* ================= FIREBASE CONFIG ================= */
const firebaseConfig = {
    apiKey: "AIzaSyDy8A4oZUhHpC-xEstuADz26NIiewphDqs",
    authDomain: "my-fast-app-e7f94.firebaseapp.com",
    projectId: "my-fast-app-e7f94",
    storageBucket: "my-fast-app-e7f94.firebasestorage.app",
    messagingSenderId: "826942197106",
    appId: "1:826942197106:web:d2fa8ad5ef24e23c77a1eb",
    measurementId: "G-DF0XHJDEB6"
};

/* ================= INIT ================= */
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// গ্লোবাল ভেরিয়েবল
let currentUser = null;
let userData = null;
const defaultAvatar = "https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff";

// Reels Collection Reference
const reelsCollection = collection(db, 'reels');

/* ================= USERNAME VALIDATION FUNCTIONS ================= */

/**
 * ইউজারনেম ভ্যালিডেশন
 */
function validateUsername(username) {
    if (!username || username.trim() === '') {
        return { valid: false, message: 'ইউজারনেম প্রয়োজন' };
    }
    
    if (username.length < 3 || username.length > 20) {
        return { valid: false, message: 'ইউজারনেম ৩-২০ ক্যারেক্টার হতে হবে' };
    }
    
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
        return { valid: false, message: 'ইউজারনেমে শুধুমাত্র ইংরেজি অক্ষর, সংখ্যা এবং আন্ডারস্কোর (_) ব্যবহার করা যাবে' };
    }
    
    if (/^\d/.test(username)) {
        return { valid: false, message: 'ইউজারনেম সংখ্যা দিয়ে শুরু হতে পারবে না' };
    }
    
    const reservedNames = [
        'admin', 'administrator', 'root', 'system', 'support', 
        'help', 'contact', 'info', 'null', 'undefined', 'api',
        'user', 'users', 'profile', 'profiles', 'post', 'posts'
    ];
    
    if (reservedNames.includes(username.toLowerCase())) {
        return { valid: false, message: 'এই ইউজারনেমটি ব্যবহার করা যাবে না' };
    }
    
    return { valid: true, message: 'ইউজারনেম ভ্যালিড' };
}

/**
 * ইউজারনেম ইউনিকনেস চেক
 */
async function isUsernameUnique(username) {
    try {
        const usernameLower = username.toLowerCase();
        const usersRef = collection(db, "users");
        const usernameQuery = query(usersRef, where("usernameLower", "==", usernameLower));
        const querySnapshot = await getDocs(usernameQuery);
        return querySnapshot.empty;
    } catch (error) {
        console.error("ইউজারনেম ইউনিকনেস চেক ত্রুটি:", error);
        throw error;
    }
}

/**
 * সম্পূর্ণ ইউজারনেম ভ্যালিডেশন
 */
async function validateAndCheckUsername(username) {
    const validationResult = validateUsername(username);
    if (!validationResult.valid) {
        return validationResult;
    }
    
    try {
        const isUnique = await isUsernameUnique(username);
        if (!isUnique) {
            return { 
                valid: false, 
                message: 'এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হচ্ছে' 
            };
        }
        return { valid: true, message: 'ইউজারনেম ভ্যালিড এবং ইউনিক' };
    } catch (error) {
        return { 
            valid: false, 
            message: 'ইউজারনেম চেক করতে সমস্যা হয়েছে' 
        };
    }
}

/* ================= AUTH FUNCTIONS ================= */
async function loginWithEmail(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        console.error("লগইন ত্রুটি:", error);
        
        let errorMessage = "লগইন ব্যর্থ হয়েছে";
        switch(error.code) {
            case 'auth/user-not-found':
                errorMessage = "এই ইমেইলে কোনো অ্যাকাউন্ট নেই";
                break;
            case 'auth/wrong-password':
                errorMessage = "ভুল পাসওয়ার্ড";
                break;
            case 'auth/invalid-email':
                errorMessage = "ইনভ্যালিড ইমেইল এড্রেস";
                break;
            case 'auth/user-disabled':
                errorMessage = "এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে";
                break;
            case 'auth/too-many-requests':
                errorMessage = "বহুবার চেষ্টা করার জন্য অ্যাকাউন্ট সাময়িকভাবে বন্ধ করা হয়েছে";
                break;
        }
        throw new Error(errorMessage);
    }
}

async function registerUser(name, username, email, password) {
    try {
        const usernameValidation = await validateAndCheckUsername(username);
        if (!usernameValidation.valid) {
            throw new Error(usernameValidation.message);
        }
        
        if (!name || name.trim().length < 2) {
            throw new Error("নাম কমপক্ষে ২ ক্যারেক্টার হতে হবে");
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("বৈধ ইমেইল এড্রেস লিখুন");
        }
        
        if (password.length < 6) {
            throw new Error("পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে");
        }
        
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const userData = {
            uid: user.uid,
            name: name.trim(),
            username: username.trim(),
            usernameLower: username.trim().toLowerCase(),
            email: email.toLowerCase(),
            bio: "আমি MaTX এর একজন নতুন ব্যবহারকারী!",
            followers: 0,
            following: 0,
            posts: 0,
            reelsCount: 0,
            likedPosts: [],
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4A90E2&color=fff`,
            coverUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        await setDoc(doc(db, "users", user.uid), userData);
        
        await firebaseUpdateProfile(user, {
            displayName: name,
            photoURL: userData.avatarUrl
        });
        
        if (window.telegramStorage && window.telegramStorage.saveUser) {
            try {
                await window.telegramStorage.saveUser(userData);
            } catch (telegramError) {
                console.warn("Telegram স্টোরেজ ত্রুটি:", telegramError);
            }
        }
        
        await setDoc(doc(db, "usernames", username.toLowerCase()), {
            userId: user.uid,
            username: username,
            createdAt: serverTimestamp()
        });
        
        return user;
    } catch (error) {
        console.error("রেজিস্ট্রেশন ত্রুটি:", error);
        throw error;
    }
}

async function resetPassword(email) {
    try {
        if (!email) {
            throw new Error("ইমেইল এড্রেস প্রয়োজন");
        }
        
        await sendPasswordResetEmail(auth, email);
        return true;
    } catch (error) {
        console.error("পাসওয়ার্ড রিসেট ত্রুটি:", error);
        
        let errorMessage = "পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে";
        switch(error.code) {
            case 'auth/invalid-email':
                errorMessage = "ইনভ্যালিড ইমেইল এড্রেস";
                break;
            case 'auth/user-not-found':
                errorMessage = "এই ইমেইলে কোনো অ্যাকাউন্ট নেই";
                break;
            case 'auth/too-many-requests':
                errorMessage = "বহুবার চেষ্টা করার জন্য অ্যাকাউন্ট সাময়িকভাবে বন্ধ করা হয়েছে";
                break;
        }
        throw new Error(errorMessage);
    }
}

async function logout() {
    try {
        await signOut(auth);
        currentUser = null;
        userData = null;
        return true;
    } catch (error) {
        console.error("লগআউট ত্রুটি:", error);
        throw new Error("লগআউট করতে সমস্যা হয়েছে");
    }
}

/* ================= USER DATA MANAGEMENT ================= */
async function loadUserData(userId) {
    try {
        const userDoc = await getDoc(doc(db, "users", userId));
        
        if (userDoc.exists()) {
            const data = userDoc.data();
            return { 
                id: userDoc.id, 
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            };
        } else {
            const user = auth.currentUser;
            const emailParts = user.email.split('@');
            const defaultUsername = emailParts[0] + Math.floor(Math.random() * 1000);
            
            const defaultData = {
                name: user.displayName || "নতুন ব্যবহারকারী",
                username: defaultUsername,
                usernameLower: defaultUsername.toLowerCase(),
                email: user.email,
                bio: "আমি MaTX এর একজন নতুন ব্যবহারকারী!",
                location: "",
                website: "",
                pronouns: "",
                birthday: "",
                followers: 0,
                following: 0,
                posts: 0,
                reelsCount: 0,
                likedPosts: [],
                avatarUrl: user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || "User")}&background=4A90E2&color=fff`,
                coverUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            
            await setDoc(doc(db, "users", userId), defaultData);
            
            await setDoc(doc(db, "usernames", defaultUsername.toLowerCase()), {
                userId: userId,
                username: defaultUsername,
                createdAt: serverTimestamp()
            });
            
            await firebaseUpdateProfile(user, {
                displayName: defaultData.name,
                photoURL: defaultData.avatarUrl
            });
            
            return { id: userId, ...defaultData };
        }
    } catch (error) {
        console.error("ইউজার ডাটা লোড ত্রুটি:", error);
        throw new Error("ইউজার ডাটা লোড করতে সমস্যা হয়েছে");
    }
}

async function updateUserData(userId, updates) {
    try {
        const userRef = doc(db, 'users', userId);
        
        if (updates.username) {
            const usernameValidation = await validateAndCheckUsername(updates.username);
            if (!usernameValidation.valid) {
                throw new Error(usernameValidation.message);
            }
            
            const oldUserDoc = await getDoc(userRef);
            if (oldUserDoc.exists()) {
                const oldData = oldUserDoc.data();
                if (oldData.usernameLower) {
                    await deleteDoc(doc(db, "usernames", oldData.usernameLower));
                }
            }
            
            await setDoc(doc(db, "usernames", updates.username.toLowerCase()), {
                userId: userId,
                username: updates.username,
                updatedAt: serverTimestamp()
            });
            
            updates.usernameLower = updates.username.toLowerCase();
        }
        
        await updateDoc(userRef, {
            ...updates,
            updatedAt: serverTimestamp()
        });
        
        if (window.telegramStorage && window.telegramStorage.saveUser) {
            try {
                await window.telegramStorage.saveUser({ userId, ...updates });
            } catch (telegramError) {
                console.warn("Telegram backup failed:", telegramError);
            }
        }
        
        if (userData && userData.id === userId) {
            userData = { ...userData, ...updates };
            updateUIWithUserData(userData);
        }
        
        return true;
    } catch (error) {
        console.error("ইউজার ডাটা আপডেট ত্রুটি:", error);
        throw error;
    }
}

async function updateUserProfile(userId, updates) {
    return updateUserData(userId, updates);
}

/* ================= FOLLOW SYSTEM FUNCTIONS ================= */
async function followUser(targetUserId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        if (currentUser.uid === targetUserId) throw new Error('নিজেকে ফলো করা যাবে না');
        
        const followRef = doc(db, 'follows', `${currentUser.uid}_${targetUserId}`);
        
        const followDoc = await getDoc(followRef);
        if (followDoc.exists()) {
            return true;
        }
        
        const userRef = doc(db, 'users', currentUser.uid);
        const targetUserRef = doc(db, 'users', targetUserId);
        
        await setDoc(followRef, {
            followerId: currentUser.uid,
            followingId: targetUserId,
            createdAt: serverTimestamp()
        });
        
        await updateDoc(userRef, {
            following: increment(1),
            updatedAt: serverTimestamp()
        });
        
        await updateDoc(targetUserRef, {
            followers: increment(1),
            updatedAt: serverTimestamp()
        });
        
        return true;
    } catch (error) {
        console.error('ফলো ত্রুটি:', error);
        throw error;
    }
}

async function unfollowUser(targetUserId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        
        const followRef = doc(db, 'follows', `${currentUser.uid}_${targetUserId}`);
        
        const followDoc = await getDoc(followRef);
        if (!followDoc.exists()) {
            return true;
        }
        
        await deleteDoc(followRef);
        
        const userRef = doc(db, 'users', currentUser.uid);
        const targetUserRef = doc(db, 'users', targetUserId);
        
        await updateDoc(userRef, {
            following: increment(-1),
            updatedAt: serverTimestamp()
        });
        
        await updateDoc(targetUserRef, {
            followers: increment(-1),
            updatedAt: serverTimestamp()
        });
        
        return true;
    } catch (error) {
        console.error('আনফোলো ত্রুটি:', error);
        throw error;
    }
}

async function isFollowing(targetUserId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) return false;
        
        const followRef = doc(db, 'follows', `${currentUser.uid}_${targetUserId}`);
        const followDoc = await getDoc(followRef);
        
        return followDoc.exists();
    } catch (error) {
        console.error('ফলো চেক ত্রুটি:', error);
        return false;
    }
}

async function toggleFollow(targetUserId) {
    const isCurrentlyFollowing = await isFollowing(targetUserId);
    
    if (isCurrentlyFollowing) {
        return await unfollowUser(targetUserId);
    } else {
        return await followUser(targetUserId);
    }
}

async function getFollowers(userId, limit = 50) {
    try {
        const followersQuery = query(
            collection(db, "follows"),
            where("followingId", "==", userId),
            orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(followersQuery);
        const followers = [];
        
        for (const doc of querySnapshot.docs) {
            const followData = doc.data();
            const userDoc = await getDoc(doc(db, "users", followData.followerId));
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                followers.push({
                    id: userDoc.id,
                    ...userData,
                    followedAt: followData.createdAt?.toDate?.() || new Date()
                });
            }
        }
        
        return followers.slice(0, limit);
    } catch (error) {
        console.error("ফলোয়ার লোড ত্রুটি:", error);
        throw error;
    }
}

async function getFollowing(userId, limit = 50) {
    try {
        const followingQuery = query(
            collection(db, "follows"),
            where("followerId", "==", userId),
            orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(followingQuery);
        const following = [];
        
        for (const doc of querySnapshot.docs) {
            const followData = doc.data();
            const userDoc = await getDoc(doc(db, "users", followData.followingId));
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                following.push({
                    id: userDoc.id,
                    ...userData,
                    followedAt: followData.createdAt?.toDate?.() || new Date()
                });
            }
        }
        
        return following.slice(0, limit);
    } catch (error) {
        console.error("ফলোয়িং লোড ত্রুটি:", error);
        throw error;
    }
}

/* ================= ENHANCED LIKE SYSTEM ================= */

/**
 * টগল লাইক - ইউজার একবারই লাইক করতে পারবে
 * @param {string} postId - পোস্ট আইডি
 * @returns {Promise<object>} - { liked: boolean, likeCount: number }
 */
async function toggleLike(postId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        
        const postRef = doc(db, 'posts', postId);
        const postDoc = await getDoc(postRef);
        
        if (!postDoc.exists()) {
            throw new Error('পোস্ট পাওয়া যায়নি');
        }
        
        const postData = postDoc.data();
        const userId = currentUser.uid;
        const likedBy = postData.likedBy || [];
        const currentLikes = postData.likeCount || 0;
        
        let updatedLikes, updatedLikedBy;
        
        if (likedBy.includes(userId)) {
            // আনলাইক করা
            updatedLikes = Math.max(0, currentLikes - 1);
            updatedLikedBy = likedBy.filter(id => id !== userId);
            
            // ইউজারের likedPosts থেকে সরান
            if (userData) {
                const userRef = doc(db, 'users', userId);
                await updateDoc(userRef, {
                    likedPosts: arrayRemove(postId),
                    updatedAt: serverTimestamp()
                });
                userData.likedPosts = userData.likedPosts?.filter(id => id !== postId) || [];
            }
            
        } else {
            // লাইক করা
            updatedLikes = currentLikes + 1;
            updatedLikedBy = [...likedBy, userId];
            
            // ইউজারের likedPosts এ যোগ করুন
            if (userData) {
                const userRef = doc(db, 'users', userId);
                await updateDoc(userRef, {
                    likedPosts: arrayUnion(postId),
                    updatedAt: serverTimestamp()
                });
                userData.likedPosts = [...(userData.likedPosts || []), postId];
            }
        }
        
        await updateDoc(postRef, {
            likeCount: updatedLikes,
            likedBy: updatedLikedBy,
            updatedAt: serverTimestamp()
        });
        
        return {
            liked: updatedLikedBy.includes(userId),
            likeCount: updatedLikes
        };
    } catch (error) {
        console.error('লাইক টগল ত্রুটি:', error);
        throw error;
    }
}

/**
 * ইউজার এই পোস্ট লাইক করেছে কিনা চেক করুন
 * @param {string} postId - পোস্ট আইডি
 * @returns {Promise<boolean>} - লাইক করা আছে কিনা
 */
async function hasUserLikedPost(postId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) return false;
        
        // প্রথমে ইউজার ডাটা চেক করুন
        if (userData && userData.likedPosts) {
            return userData.likedPosts.includes(postId);
        }
        
        // না থাকলে পোস্ট ডাটা চেক করুন
        const postRef = doc(db, 'posts', postId);
        const postDoc = await getDoc(postRef);
        
        if (postDoc.exists()) {
            const postData = postDoc.data();
            return (postData.likedBy || []).includes(currentUser.uid);
        }
        
        return false;
    } catch (error) {
        console.error('লাইক চেক ত্রুটি:', error);
        return false;
    }
}

/**
 * ইউজারের লাইক করা পোস্টগুলো পান
 * @param {string} userId - ইউজার আইডি
 * @returns {Promise<array>} - লাইক করা পোস্টের আইডিগুলো
 */
async function getUserLikedPosts(userId) {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            return userData.likedPosts || [];
        }
        
        return [];
    } catch (error) {
        console.error('লাইক করা পোস্ট লোড ত্রুটি:', error);
        return [];
    }
}

/* ================= ENHANCED COMMENT SYSTEM ================= */

/**
 * পোস্টে কমেন্ট যোগ করুন
 * @param {string} postId - পোস্ট আইডি
 * @param {string} commentText - কমেন্ট টেক্সট
 * @returns {Promise<object>} - কমেন্ট ডাটা
 */
async function addComment(postId, commentText) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        if (!commentText || commentText.trim() === '') {
            throw new Error('কমেন্ট খালি থাকতে পারবে না');
        }
        
        const commentData = {
            text: commentText.trim(),
            userId: currentUser.uid,
            userName: userData?.name || currentUser.displayName,
            userAvatar: userData?.avatarUrl || currentUser.photoURL || getDefaultAvatar(userData?.name),
            postId: postId,
            likes: 0,
            likedBy: [],
            replies: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        const commentRef = await addDoc(collection(db, "comments"), commentData);
        
        // পোস্টের কমেন্ট কাউন্ট আপডেট করুন
        const postRef = doc(db, "posts", postId);
        await updateDoc(postRef, {
            commentCount: increment(1),
            updatedAt: serverTimestamp()
        });
        
        return {
            id: commentRef.id,
            ...commentData,
            createdAt: new Date()
        };
    } catch (error) {
        console.error('কমেন্ট যোগ ত্রুটি:', error);
        throw error;
    }
}

/**
 * পোস্টের কমেন্টগুলো পান
 * @param {string} postId - পোস্ট আইডি
 * @param {number} limit - লিমিট
 * @returns {Promise<array>} - কমেন্টগুলোর অ্যারে
 */
async function getComments(postId, limit = 100) {
    try {
        const commentsQuery = query(
            collection(db, "comments"),
            where("postId", "==", postId),
            orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(commentsQuery);
        const comments = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            comments.push({
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            });
        });
        
        return comments.slice(0, limit);
    } catch (error) {
        console.error('কমেন্ট লোড ত্রুটি:', error);
        throw error;
    }
}

/**
 * কমেন্ট লাইক/আনলাইক টগল
 * @param {string} commentId - কমেন্ট আইডি
 * @returns {Promise<object>} - আপডেট করা ডাটা
 */
async function toggleCommentLike(commentId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        
        const commentRef = doc(db, 'comments', commentId);
        const commentDoc = await getDoc(commentRef);
        
        if (!commentDoc.exists()) {
            throw new Error('কমেন্ট পাওয়া যায়নি');
        }
        
        const commentData = commentDoc.data();
        const userId = currentUser.uid;
        const likedBy = commentData.likedBy || [];
        const currentLikes = commentData.likes || 0;
        
        let updatedLikes, updatedLikedBy;
        
        if (likedBy.includes(userId)) {
            // আনলাইক
            updatedLikes = Math.max(0, currentLikes - 1);
            updatedLikedBy = likedBy.filter(id => id !== userId);
        } else {
            // লাইক
            updatedLikes = currentLikes + 1;
            updatedLikedBy = [...likedBy, userId];
        }
        
        await updateDoc(commentRef, {
            likes: updatedLikes,
            likedBy: updatedLikedBy,
            updatedAt: serverTimestamp()
        });
        
        return {
            liked: updatedLikedBy.includes(userId),
            likes: updatedLikes
        };
    } catch (error) {
        console.error('কমেন্ট লাইক ত্রুটি:', error);
        throw error;
    }
}

/**
 * কমেন্ট ডিলিট করুন
 * @param {string} commentId - কমেন্ট আইডি
 * @returns {Promise<boolean>} - সফল কিনা
 */
async function deleteComment(commentId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        
        const commentRef = doc(db, 'comments', commentId);
        const commentDoc = await getDoc(commentRef);
        
        if (!commentDoc.exists()) {
            throw new Error('কমেন্ট পাওয়া যায়নি');
        }
        
        const commentData = commentDoc.data();
        
        // শুধুমাত্র কমেন্টার বা পোস্ট অথর ডিলিট করতে পারবে
        if (commentData.userId !== currentUser.uid) {
            // পোস্ট অথর চেক
            const postRef = doc(db, 'posts', commentData.postId);
            const postDoc = await getDoc(postRef);
            
            if (postDoc.exists()) {
                const postData = postDoc.data();
                if (postData.authorId !== currentUser.uid) {
                    throw new Error('আপনি শুধুমাত্র আপনার নিজের কমেন্ট ডিলিট করতে পারবেন');
                }
            } else {
                throw new Error('পোস্ট পাওয়া যায়নি');
            }
        }
        
        // কমেন্ট ডিলিট
        await deleteDoc(commentRef);
        
        // পোস্টের কমেন্ট কাউন্ট আপডেট
        const postRef = doc(db, 'posts', commentData.postId);
        await updateDoc(postRef, {
            commentCount: increment(-1),
            updatedAt: serverTimestamp()
        });
        
        return true;
    } catch (error) {
        console.error('কমেন্ট ডিলিট ত্রুটি:', error);
        throw error;
    }
}

/**
 * কমেন্ট রিপ্লাই যোগ করুন
 * @param {string} commentId - প্যারেন্ট কমেন্ট আইডি
 * @param {string} replyText - রিপ্লাই টেক্সট
 * @returns {Promise<object>} - রিপ্লাই ডাটা
 */
async function addReply(commentId, replyText) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        if (!replyText || replyText.trim() === '') {
            throw new Error('রিপ্লাই খালি থাকতে পারবে না');
        }
        
        const replyData = {
            text: replyText.trim(),
            userId: currentUser.uid,
            userName: userData?.name || currentUser.displayName,
            userAvatar: userData?.avatarUrl || currentUser.photoURL || getDefaultAvatar(userData?.name),
            commentId: commentId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        const replyRef = await addDoc(collection(db, "replies"), replyData);
        
        // কমেন্টের রিপ্লাই কাউন্ট আপডেট
        const commentRef = doc(db, 'comments', commentId);
        await updateDoc(commentRef, {
            replies: increment(1),
            updatedAt: serverTimestamp()
        });
        
        return {
            id: replyRef.id,
            ...replyData,
            createdAt: new Date()
        };
    } catch (error) {
        console.error('রিপ্লাই যোগ ত্রুটি:', error);
        throw error;
    }
}

/* ================= POST MANAGEMENT ================= */
async function createPost(postData) {
    try {
        if (!currentUser) throw new Error("অথেন্টিকেশন প্রয়োজন");
        if (!userData) throw new Error("ইউজার ডাটা লোড হয়নি");
        
        let mediaUrls = [];
        if (postData.mediaUrls) {
            if (Array.isArray(postData.mediaUrls)) {
                mediaUrls = postData.mediaUrls;
            } else {
                mediaUrls = [postData.mediaUrls];
            }
        }
        
        let postType = "text";
        if (mediaUrls.length > 0) {
            const firstMedia = mediaUrls[0];
            const mediaUrl = typeof firstMedia === 'object' ? firstMedia.url : firstMedia;
            
            if (mediaUrl) {
                const videoRegex = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)$/i;
                const isVideo = typeof mediaUrl === 'string' && 
                              videoRegex.test(mediaUrl.split('?')[0].toLowerCase());
                
                postType = isVideo ? "video" : "photo";
            }
        }
        
        const post = {
            authorId: currentUser.uid,
            authorName: userData.name,
            authorUsername: userData.username,
            authorAvatar: userData.avatarUrl,
            content: postData.content || "",
            type: postType,
            mediaUrls: mediaUrls,
            mediaCount: mediaUrls.length,
            hashtags: extractHashtags(postData.content),
            mentions: extractMentions(postData.content),
            privacy: postData.privacy || 'public',
            likeCount: 0,
            likedBy: [],
            commentCount: 0,
            shares: 0,
            views: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        const docRef = await addDoc(collection(db, "posts"), post);
        
        await updateDoc(doc(db, "users", currentUser.uid), {
            posts: increment(1),
            updatedAt: serverTimestamp()
        });
        
        if (window.telegramStorage && window.telegramStorage.savePost) {
            try {
                await window.telegramStorage.savePost({
                    id: docRef.id,
                    ...post,
                    createdAt: new Date().toISOString()
                });
            } catch (telegramError) {
                console.warn('Telegram backup failed:', telegramError);
            }
        }
        
        return { 
            id: docRef.id, 
            ...post,
            createdAt: new Date()
        };
        
    } catch (error) {
        console.error("পোস্ট তৈরি ত্রুটি:", error);
        throw error;
    }
}

async function getUserPosts(userId, limit = 20) {
    try {
        const postsQuery = query(
            collection(db, "posts"),
            where("authorId", "==", userId),
            orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(postsQuery);
        const posts = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            
            let mediaUrls = [];
            if (data.mediaUrls) {
                if (Array.isArray(data.mediaUrls)) {
                    mediaUrls = data.mediaUrls;
                } else {
                    mediaUrls = [data.mediaUrls];
                }
            }
            
            posts.push({ 
                id: doc.id, 
                ...data,
                mediaUrls: mediaUrls,
                mediaCount: mediaUrls.length,
                type: data.type || 'text',
                createdAt: data.createdAt?.toDate?.() || new Date()
            });
        });
        
        return posts.slice(0, limit);
    } catch (error) {
        console.error("ইউজার পোস্ট লোড ত্রুটি:", error);
        throw error;
    }
}

async function getPost(postId) {
    try {
        const postDoc = await getDoc(doc(db, "posts", postId));
        
        if (postDoc.exists()) {
            const data = postDoc.data();
            
            let mediaUrls = [];
            if (data.mediaUrls) {
                if (Array.isArray(data.mediaUrls)) {
                    mediaUrls = data.mediaUrls;
                } else {
                    mediaUrls = [data.mediaUrls];
                }
            }
            
            return { 
                id: postDoc.id, 
                ...data,
                mediaUrls: mediaUrls,
                mediaCount: mediaUrls.length,
                type: data.type || 'text',
                createdAt: data.createdAt?.toDate?.() || new Date()
            };
        }
        
        throw new Error("পোস্ট পাওয়া যায়নি");
    } catch (error) {
        console.error("পোস্ট লোড ত্রুটি:", error);
        throw error;
    }
}

async function updatePost(postId, updateData) {
    try {
        const postRef = doc(db, 'posts', postId);
        
        const postSnap = await getDoc(postRef);
        const postData = postSnap.data();
        
        const currentUser = auth.currentUser;
        if (postData.authorId !== currentUser.uid) {
            throw new Error('আপনি শুধুমাত্র আপনার নিজের পোস্ট এডিট করতে পারবেন');
        }
        
        const updates = {
            ...updateData,
            updatedAt: serverTimestamp()
        };
        
        if (updateData.content !== undefined) {
            updates.hashtags = extractHashtags(updateData.content);
            updates.mentions = extractMentions(updateData.content);
        }
        
        await updateDoc(postRef, updates);
        
        const updatedSnap = await getDoc(postRef);
        const updatedData = updatedSnap.data();
        
        let mediaUrls = [];
        if (updatedData.mediaUrls) {
            if (Array.isArray(updatedData.mediaUrls)) {
                mediaUrls = updatedData.mediaUrls;
            } else {
                mediaUrls = [updatedData.mediaUrls];
            }
        }
        
        return {
            id: updatedSnap.id,
            ...updatedData,
            mediaUrls: mediaUrls,
            mediaCount: mediaUrls.length,
            type: updatedData.type || 'text',
            createdAt: updatedData.createdAt?.toDate?.() || new Date(),
            updatedAt: updatedData.updatedAt?.toDate?.() || new Date()
        };
        
    } catch (error) {
        console.error('পোস্ট আপডেট ত্রুটি:', error);
        throw error;
    }
}

async function getPostWithDetails(postId) {
    try {
        const postRef = doc(db, 'posts', postId);
        const postSnap = await getDoc(postRef);
        
        if (postSnap.exists()) {
            const postData = postSnap.data();
            
            let authorData = null;
            try {
                authorData = await getUserData(postData.authorId);
            } catch (error) {
                console.warn('অথর ডাটা লোড করতে সমস্যা:', error);
            }
            
            let mediaUrls = [];
            if (postData.mediaUrls) {
                if (Array.isArray(postData.mediaUrls)) {
                    mediaUrls = postData.mediaUrls;
                } else {
                    mediaUrls = [postData.mediaUrls];
                }
            }
            
            // চেক করুন ইউজার লাইক করেছে কিনা
            let isLiked = false;
            if (currentUser) {
                isLiked = await hasUserLikedPost(postId);
            }
            
            return {
                id: postSnap.id,
                ...postData,
                authorName: authorData?.name || postData.authorName || 'User',
                authorUsername: authorData?.username || postData.authorUsername || 'user',
                authorAvatar: authorData?.avatarUrl || postData.authorAvatar || getDefaultAvatar(authorData?.name),
                authorBio: authorData?.bio || '',
                isLiked: isLiked,
                mediaUrls: mediaUrls,
                mediaCount: mediaUrls.length,
                type: postData.type || 'text',
                createdAt: postData.createdAt?.toDate?.() || new Date(),
                updatedAt: postData.updatedAt?.toDate?.() || new Date()
            };
        }
        return null;
    } catch (error) {
        console.error('পোস্ট ডিটেইল লোড ত্রুটি:', error);
        throw error;
    }
}

async function getPosts(filter = 'latest', limit = 20) {
    try {
        let postsQuery;
        const postsRef = collection(db, "posts");
        
        switch(filter) {
            case 'latest':
                postsQuery = query(postsRef, orderBy("createdAt", "desc"));
                break;
            case 'trending':
                postsQuery = query(postsRef, orderBy("likeCount", "desc"));
                break;
            case 'friends':
                postsQuery = query(postsRef, 
                    where("privacy", "!=", "private"), 
                    orderBy("createdAt", "desc")
                );
                break;
            case 'following':
                if (currentUser) {
                    const followingIds = await getFollowingIds(currentUser.uid);
                    if (followingIds.length > 0) {
                        postsQuery = query(postsRef, 
                            where("authorId", "in", followingIds),
                            orderBy("createdAt", "desc")
                        );
                    } else {
                        return [];
                    }
                } else {
                    postsQuery = query(postsRef, orderBy("createdAt", "desc"));
                }
                break;
            case 'media':
                postsQuery = query(postsRef, 
                    where("type", "in", ["photo", "video"]), 
                    orderBy("createdAt", "desc")
                );
                break;
            case 'photos':
                postsQuery = query(postsRef, 
                    where("type", "==", "photo"), 
                    orderBy("createdAt", "desc")
                );
                break;
            case 'videos':
                postsQuery = query(postsRef, 
                    where("type", "==", "video"), 
                    orderBy("createdAt", "desc")
                );
                break;
            default:
                postsQuery = query(postsRef, orderBy("createdAt", "desc"));
        }
        
        const querySnapshot = await getDocs(postsQuery);
        const posts = [];
        
        for (const doc of querySnapshot.docs) {
            const data = doc.data();
            
            let mediaUrls = [];
            if (data.mediaUrls) {
                if (Array.isArray(data.mediaUrls)) {
                    mediaUrls = data.mediaUrls;
                } else {
                    mediaUrls = [{
                        url: data.mediaUrls,
                        telegramMessageId: data.telegramMessageId
                    }];
                }
            }
            
            // চেক করুন ইউজার লাইক করেছে কিনা
            let isLiked = false;
            if (currentUser) {
                isLiked = await hasUserLikedPost(doc.id);
            }
            
            posts.push({ 
                id: doc.id, 
                ...data,
                isLiked: isLiked,
                mediaUrls: mediaUrls,
                mediaCount: mediaUrls.length,
                type: data.type || 'text',
                createdAt: data.createdAt?.toDate?.() || new Date()
            });
        }
        
        return posts.slice(0, limit);
    } catch (error) {
        console.error("পোস্ট লোড ত্রুটি:", error);
        throw error;
    }
}

async function getFollowingIds(userId) {
    try {
        const followingQuery = query(
            collection(db, "follows"),
            where("followerId", "==", userId)
        );
        
        const querySnapshot = await getDocs(followingQuery);
        const followingIds = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            followingIds.push(data.followingId);
        });
        
        return followingIds;
    } catch (error) {
        console.error("ফলোয়িং আইডি লোড ত্রুটি:", error);
        return [];
    }
}

async function deletePost(postId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('অথেন্টিকেশন প্রয়োজন');
        
        const postRef = doc(db, "posts", postId);
        const postDoc = await getDoc(postRef);
        
        if (!postDoc.exists()) {
            throw new Error('পোস্ট পাওয়া যায়নি');
        }
        
        const postData = postDoc.data();
        if (postData.authorId !== currentUser.uid) {
            throw new Error('আপনি শুধুমাত্র আপনার নিজের পোস্ট ডিলিট করতে পারবেন');
        }
        
        // প্রথমে সব কমেন্ট ডিলিট করুন
        const commentsQuery = query(collection(db, "comments"), where("postId", "==", postId));
        const commentsSnapshot = await getDocs(commentsQuery);
        
        const deletePromises = commentsSnapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        
        // তারপর পোস্ট ডিলিট করুন
        await deleteDoc(postRef);
        
        // ইউজারের পোস্ট কাউন্ট আপডেট
        const userRef = doc(db, "users", currentUser.uid);
        await updateDoc(userRef, {
            posts: increment(-1),
            updatedAt: serverTimestamp()
        });
        
        return true;
    } catch (error) {
        console.error('পোস্ট ডিলিট ত্রুটি:', error);
        throw error;
    }
}

function loadPosts() {
    try {
        const postsContainer = document.getElementById('postsFeed');
        if (!postsContainer) return;
        
        const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"));
        
        onSnapshot(postsQuery, async (snapshot) => {
            const posts = [];
            
            for (const doc of snapshot.docs) {
                const data = doc.data();
                
                let mediaUrls = [];
                if (data.mediaUrls) {
                    if (Array.isArray(data.mediaUrls)) {
                        mediaUrls = data.mediaUrls;
                    } else {
                        mediaUrls = [data.mediaUrls];
                    }
                }
                
                let isLiked = false;
                if (currentUser) {
                    isLiked = await hasUserLikedPost(doc.id);
                }
                
                posts.push({
                    id: doc.id,
                    ...data,
                    isLiked: isLiked,
                    mediaUrls: mediaUrls,
                    mediaCount: mediaUrls.length,
                    type: data.type || 'text',
                    createdAt: data.createdAt?.toDate?.() || new Date()
                });
            }
            
            if (window.displayPosts) {
                window.displayPosts(posts);
            }
        });
    } catch (error) {
        console.error("পোস্ট লোড ত্রুটি:", error);
        showNotification("পোস্ট লোড করতে সমস্যা হয়েছে", "error");
    }
}

/* ================= REELS FUNCTIONS ================= */

/**
 * Create a new reel
 * @param {object} reelData - Reel data
 * @returns {Promise<object>} - Created reel with ID
 */
async function createReel(reelData) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('User not logged in');
        if (!userData) throw new Error('User data not loaded');
        
        const reelWithUser = {
            ...reelData,
            authorId: currentUser.uid,
            authorName: userData.name,
            authorUsername: userData.username,
            authorAvatar: userData.avatarUrl || defaultAvatar,
            likes: 0,
            likedBy: [],
            comments: 0,
            shares: 0,
            views: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        const docRef = await addDoc(reelsCollection, reelWithUser);
        
        // Update user's reel count
        await updateUserData(currentUser.uid, {
            reelsCount: increment(1)
        });
        
        return { 
            id: docRef.id, 
            ...reelWithUser,
            createdAt: new Date()
        };
    } catch (error) {
        console.error('Error creating reel:', error);
        throw error;
    }
}

/**
 * Get reels with filtering
 * @param {string} filter - Filter type ('all', 'trending', 'following', or category)
 * @param {number} limit - Limit number of reels
 * @returns {Promise<array>} - Array of reels
 */
async function getReels(filter = 'all', limit = 20) {
    try {
        let q;
        
        switch(filter) {
            case 'trending':
                // Get reels with most likes in last 7 days
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                q = query(
                    reelsCollection,
                    where('createdAt', '>=', weekAgo),
                    orderBy('likes', 'desc'),
                    firestoreLimit(limit)
                );
                break;
                
            case 'following':
                // Get reels from followed users
                const currentUser = auth.currentUser;
                if (currentUser) {
                    const followingIds = await getFollowingIds(currentUser.uid);
                    if (followingIds.length > 0) {
                        q = query(
                            reelsCollection,
                            where('authorId', 'in', followingIds.slice(0, 10)),
                            orderBy('createdAt', 'desc'),
                            firestoreLimit(limit)
                        );
                    } else {
                        return [];
                    }
                } else {
                    q = query(
                        reelsCollection,
                        orderBy('createdAt', 'desc'),
                        firestoreLimit(limit)
                    );
                }
                break;
                
            case 'funny':
            case 'educational':
            case 'music':
            case 'dance':
            case 'comedy':
            case 'tutorial':
            case 'sports':
            case 'food':
                q = query(
                    reelsCollection,
                    where('category', '==', filter),
                    orderBy('createdAt', 'desc'),
                    firestoreLimit(limit)
                );
                break;
                
            default: // 'all'
                q = query(
                    reelsCollection,
                    orderBy('createdAt', 'desc'),
                    firestoreLimit(limit)
                );
        }
        
        const snapshot = await getDocs(q);
        const reels = [];
        
        snapshot.forEach((doc) => {
            const data = doc.data();
            reels.push({ 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            });
        });
        
        return reels;
    } catch (error) {
        console.error('Error getting reels:', error);
        return [];
    }
}

/**
 * Get a single reel
 * @param {string} reelId - Reel ID
 * @returns {Promise<object|null>} - Reel data or null
 */
async function getReel(reelId) {
    try {
        const docRef = doc(db, 'reels', reelId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const data = docSnap.data();
            return { 
                id: docSnap.id, 
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            };
        }
        return null;
    } catch (error) {
        console.error('Error getting reel:', error);
        throw error;
    }
}

/**
 * Like/unlike a reel
 * @param {string} reelId - Reel ID
 * @returns {Promise<object>} - { liked: boolean, likeCount: number }
 */
async function likeReel(reelId) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('User not logged in');
        
        const reelRef = doc(db, 'reels', reelId);
        const reelSnap = await getDoc(reelRef);
        
        if (!reelSnap.exists()) throw new Error('Reel not found');
        
        const reelData = reelSnap.data();
        const likedBy = reelData.likedBy || [];
        const isLiked = likedBy.includes(currentUser.uid);
        
        if (isLiked) {
            // Unlike
            await updateDoc(reelRef, {
                likes: increment(-1),
                likedBy: arrayRemove(currentUser.uid)
            });
            return { 
                liked: false, 
                likeCount: Math.max(0, (reelData.likes || 1) - 1) 
            };
        } else {
            // Like
            await updateDoc(reelRef, {
                likes: increment(1),
                likedBy: arrayUnion(currentUser.uid)
            });
            return { 
                liked: true, 
                likeCount: (reelData.likes || 0) + 1 
            };
        }
    } catch (error) {
        console.error('Error liking reel:', error);
        throw error;
    }
}

/**
 * Get user's reels
 * @param {string} userId - User ID
 * @param {number} limit - Limit number of reels
 * @returns {Promise<array>} - Array of reels
 */
async function getUserReels(userId, limit = 20) {
    try {
        const q = query(
            reelsCollection,
            where('authorId', '==', userId),
            orderBy('createdAt', 'desc'),
            firestoreLimit(limit)
        );
        
        const snapshot = await getDocs(q);
        const reels = [];
        
        snapshot.forEach((doc) => {
            const data = doc.data();
            reels.push({ 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            });
        });
        
        return reels;
    } catch (error) {
        console.error('Error getting user reels:', error);
        return [];
    }
}

/**
 * Add comment to reel
 * @param {string} reelId - Reel ID
 * @param {object} commentData - Comment data
 * @returns {Promise<object>} - Comment with ID
 */
async function addReelComment(reelId, commentData) {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) throw new Error('User not logged in');
        if (!userData) throw new Error('User data not loaded');
        
        const commentWithUser = {
            ...commentData,
            userId: currentUser.uid,
            userName: userData.name,
            userAvatar: userData.avatarUrl || defaultAvatar,
            reelId: reelId,
            likes: 0,
            likedBy: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        const commentsCollection = collection(db, `reels/${reelId}/comments`);
        const docRef = await addDoc(commentsCollection, commentWithUser);
        
        // Update reel comment count
        const reelRef = doc(db, 'reels', reelId);
        await updateDoc(reelRef, {
            comments: increment(1)
        });
        
        return { 
            id: docRef.id, 
            ...commentWithUser,
            createdAt: new Date()
        };
    } catch (error) {
        console.error('Error adding reel comment:', error);
        throw error;
    }
}

/**
 * Get reel comments
 * @param {string} reelId - Reel ID
 * @param {number} limit - Limit number of comments
 * @returns {Promise<array>} - Array of comments
 */
async function getReelComments(reelId, limit = 50) {
    try {
        const commentsCollection = collection(db, `reels/${reelId}/comments`);
        const q = query(
            commentsCollection,
            orderBy('createdAt', 'desc'),
            firestoreLimit(limit)
        );
        
        const snapshot = await getDocs(q);
        const comments = [];
        
        snapshot.forEach((doc) => {
            const data = doc.data();
            comments.push({ 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate?.() || new Date(),
                updatedAt: data.updatedAt?.toDate?.() || new Date()
            });
        });
        
        return comments;
    } catch (error) {
        console.error('Error getting reel comments:', error);
        return [];
    }
}

/**
 * Increment reel shares
 * @param {string} reelId - Reel ID
 * @returns {Promise<void>}
 */
async function incrementReelShares(reelId) {
    try {
        const reelRef = doc(db, 'reels', reelId);
        await updateDoc(reelRef, {
            shares: increment(1)
        });
    } catch (error) {
        console.error('Error incrementing reel shares:', error);
        throw error;
    }
}

/* ================= UTILITY FUNCTIONS ================= */
async function getUserData(userId) {
    try {
        const userDoc = await getDoc(doc(db, "users", userId));
        if (userDoc.exists()) {
            return {
                id: userDoc.id,
                ...userDoc.data()
            };
        }
        return null;
    } catch (error) {
        console.error('ইউজার ডাটা লোড ত্রুটি:', error);
        return null;
    }
}

function getDefaultAvatar(name) {
    const userName = name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4A90E2&color=fff`;
}

function extractHashtags(text) {
    if (!text) return [];
    const hashtags = text.match(/#\w+/g) || [];
    return hashtags.map(tag => tag.substring(1).toLowerCase());
}

function extractMentions(text) {
    if (!text) return [];
    const mentions = text.match(/@\w+/g) || [];
    return mentions.map(mention => mention.substring(1).toLowerCase());
}

function formatPostContent(content) {
    if (!content) return '';
    
    let formatted = content.replace(/#(\w+)/g, '<span style="color: #4A90E2; cursor: pointer;" onclick="searchTag(\'$1\')">#$1</span>');
    formatted = formatted.replace(/@(\w+)/g, '<span style="color: #9013FE; cursor: pointer;" onclick="viewProfile(\'$1\')">@$1</span>');
    formatted = formatted.replace(/\n/g, '<br>');
    formatted = formatted.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: #4A90E2;">$1</a>');
    
    return formatted;
}

function getTimeAgo(date) {
    if (!date) return 'সম্প্রতি';
    
    const now = new Date();
    const diffMs = now - (date instanceof Date ? date : new Date(date));
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);
    const diffYear = Math.floor(diffDay / 365);
    
    if (diffSec < 60) return 'এইমাত্র';
    if (diffMin < 60) return `${diffMin} মিনিট আগে`;
    if (diffHour < 24) return `${diffHour} ঘণ্টা আগে`;
    if (diffDay < 7) return `${diffDay} দিন আগে`;
    if (diffWeek < 4) return `${diffWeek} সপ্তাহ আগে`;
    if (diffMonth < 12) return `${diffMonth} মাস আগে`;
    return `${diffYear} বছর আগে`;
}

// UI আপডেট ফাংশন
function updateUIWithUserData(userData) {
    if (!userData) return;
    
    const profileNameElements = document.querySelectorAll('#profileNameDisplay, #dropdownUserName');
    const profileUsernameElements = document.querySelectorAll('#profileUsernameDisplay');
    const profileBioElements = document.querySelectorAll('#profileBioDisplay');
    const profileAvatarElements = document.querySelectorAll('#profileAvatarImg, .user-avatar-nav, .dropdown-avatar, .post-avatar');
    const coverPhoto = document.querySelector('#userCoverPhoto img');
    
    profileNameElements.forEach(el => {
        if (el) el.textContent = userData.name || 'আপনার নাম';
    });
    
    profileUsernameElements.forEach(el => {
        if (el) el.textContent = `@${userData.username || 'username'}`;
    });
    
    profileBioElements.forEach(el => {
        if (el) el.textContent = userData.bio || 'এখানে আপনার বায়ো লিখুন...';
    });
    
    profileAvatarElements.forEach(el => {
        if (el) {
            el.src = userData.avatarUrl || 'https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff';
            el.onerror = function() {
                this.src = 'https://ui-avatars.com/api/?name=User&background=4A90E2&color=fff';
            };
        }
    });
    
    if (coverPhoto && userData.coverUrl) {
        coverPhoto.src = userData.coverUrl;
        coverPhoto.onerror = function() {
            this.src = 'https://images.unsplash.com/photo-1519681393784-d120267933ba';
        };
    }
    
    const followersCount = document.getElementById('followersCount');
    const followingCount = document.getElementById('followingCount');
    const postsCount = document.getElementById('postsCount');
    
    if (followersCount) followersCount.textContent = userData.followers || 0;
    if (followingCount) followingCount.textContent = userData.following || 0;
    if (postsCount) postsCount.textContent = userData.posts || 0;
    
    const dropdownUserEmail = document.getElementById('dropdownUserEmail');
    if (dropdownUserEmail) {
        dropdownUserEmail.textContent = userData.email || 'user@example.com';
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#F44336' : '#2196F3'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 0.8rem;
        max-width: 350px;
    `;
    
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="margin-left: auto; background: none; border: none; color: white; cursor: pointer; font-size: 1.2rem;">
            &times;
        </button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

/* ================= AUTH STATE LISTENER ================= */
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        console.log("ইউজার লগড ইন:", user.email);
        
        try {
            userData = await loadUserData(user.uid);
            showApp();
            updateUIWithUserData(userData);
            loadPosts();
        } catch (error) {
            console.error("ইউজার ডাটা লোড ত্রুটি:", error);
            showNotification("ডাটা লোড করতে সমস্যা হয়েছে", "error");
        }
    } else {
        currentUser = null;
        userData = null;
        console.log("ইউজার লগড আউট");
        showAuth();
    }
});

// UI কন্ট্রোল ফাংশন
function showApp() {
    const authContainer = document.getElementById('authContainer');
    const appContainer = document.getElementById('appContainer');
    
    if (authContainer) authContainer.classList.add('hidden');
    if (appContainer) appContainer.classList.remove('hidden');
}

function showAuth() {
    const authContainer = document.getElementById('authContainer');
    const appContainer = document.getElementById('appContainer');
    
    if (authContainer) authContainer.classList.remove('hidden');
    if (appContainer) appContainer.classList.add('hidden');
}

/* ================= GLOBAL EXPORTS ================= */
window.firebaseApp = {
    app,
    auth,
    db,
    currentUser: () => currentUser,
    userData: () => userData,
    
    // Validation functions
    validateUsername,
    isUsernameUnique,
    validateAndCheckUsername,
    
    // Authentication
    loginWithEmail,
    registerUser,
    resetPassword,
    logout,
    
    // Profile
    updateUserProfile,
    loadUserData,
    getUserData,
    updateUserData,
    
    // Follow system
    followUser,
    unfollowUser,
    isFollowing,
    toggleFollow,
    getFollowers,
    getFollowing,
    getFollowingIds,
    
    // Enhanced Like System
    toggleLike,
    hasUserLikedPost,
    getUserLikedPosts,
    
    // Enhanced Comment System
    addComment,
    getComments,
    toggleCommentLike,
    deleteComment,
    addReply,
    
    // Posts
    createPost,
    getPost,
    getPostWithDetails,
    getPosts,
    getUserPosts,
    updatePost,
    deletePost,
    
    // Reels Functions
    createReel,
    getReels,
    getReel,
    likeReel,
    getUserReels,
    addReelComment,
    getReelComments,
    incrementReelShares,
    
    // Utilities
    formatPostContent,
    getTimeAgo,
    getDefaultAvatar,
    showNotification,
    
    // UI functions
    showApp,
    showAuth,
    updateUIWithUserData
};