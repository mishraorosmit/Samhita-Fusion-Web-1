// ============================================
// Authentication Module for SamhitaFusion
// ============================================

// ============================================
// User Registration
// ============================================
async function registerUser(userData) {
    try {
        // Create Firebase Auth user
        const userCredential = await firebaseAuth.createUserWithEmailAndPassword(
            userData.email,
            userData.password
        );

        const user = userCredential.user;

        // Create user profile in Firestore
        const userProfile = {
            uid: user.uid,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            contact: userData.contact || '',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            profilePicUrl: '',
            language: 'en'
        };

        // Add role-specific fields
        if (userData.role === 'doctor') {
            userProfile.specialization = userData.specialization || '';
            userProfile.licenseNumber = userData.licenseNumber || '';
            userProfile.consultationFee = userData.consultationFee || 0;
            userProfile.availability = {};
            userProfile.rating = 0;
            userProfile.patients = [];
        } else if (userData.role === 'researcher') {
            userProfile.institution = userData.institution || '';
            userProfile.researchArea = userData.researchArea || '';
            userProfile.publications = [];
        } else if (userData.role === 'admin') {
            userProfile.hospitalId = userData.hospitalId || '';
            userProfile.permissions = ['all'];
        }

        // Save to Firestore
        await firebaseDB.collection('users').doc(user.uid).set(userProfile);

        // Create role-specific document
        if (userData.role === 'patient') {
            await firebaseDB.collection('patients').doc(user.uid).set({
                userId: user.uid,
                healthRecords: [],
                appointments: [],
                reminders: [],
                documents: [],
                emergencyContact: {},
                qrCode: '',
                allergies: [],
                bloodType: '',
                chronicConditions: []
            });
        } else if (userData.role === 'doctor') {
            await firebaseDB.collection('doctors').doc(user.uid).set({
                userId: user.uid,
                specialization: userData.specialization || '',
                patients: [],
                prescriptions: [],
                availability: {},
                consultationFee: userData.consultationFee || 0,
                rating: 0,
                feedback: []
            });
        } else if (userData.role === 'researcher') {
            await firebaseDB.collection('researchers').doc(user.uid).set({
                userId: user.uid,
                institution: userData.institution || '',
                queries: [],
                cohorts: [],
                reports: [],
                collaborators: [],
                publications: []
            });
        }

        showNotification('Registration successful! Redirecting...', 'success');

        // Store user data and redirect
        setCurrentUser(userProfile);
        setTimeout(() => {
            redirectToDashboard(userData.role);
        }, 1500);

        return { success: true, user: userProfile };

    } catch (error) {
        console.error('Registration error:', error);
        let errorMessage = 'Registration failed. Please try again.';

        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email is already registered. Please login instead.';
        } else if (error.code === 'auth/weak-password') {
            errorMessage = 'Password is too weak. Use at least 8 characters.';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email address.';
        }

        showNotification(errorMessage, 'error');
        return { success: false, error: errorMessage };
    }
}

// ============================================
// User Login
// ============================================
async function loginUser(email, password) {
    try {
        // Sign in with Firebase Auth
        const userCredential = await firebaseAuth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Fetch user profile from Firestore
        const userDoc = await firebaseDB.collection('users').doc(user.uid).get();

        if (!userDoc.exists) {
            throw new Error('User profile not found');
        }

        const userProfile = userDoc.data();

        showNotification(`Welcome back, ${userProfile.name}!`, 'success');

        // Store user data and redirect
        setCurrentUser(userProfile);
        setTimeout(() => {
            redirectToDashboard(userProfile.role);
        }, 1000);

        return { success: true, user: userProfile };

    } catch (error) {
        console.error('Login error:', error);
        let errorMessage = 'Login failed. Please check your credentials.';

        if (error.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email.';
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password.';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email address.';
        } else if (error.code === 'auth/too-many-requests') {
            errorMessage = 'Too many failed attempts. Please try again later.';
        }

        showNotification(errorMessage, 'error');
        return { success: false, error: errorMessage };
    }
}

// ============================================
// Google Sign-In
// ============================================
async function signInWithGoogle() {
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await firebaseAuth.signInWithPopup(provider);
        const user = result.user;

        // Check if user profile exists
        const userDoc = await firebaseDB.collection('users').doc(user.uid).get();

        if (userDoc.exists) {
            // Existing user - login
            const userProfile = userDoc.data();
            setCurrentUser(userProfile);
            showNotification(`Welcome back, ${userProfile.name}!`, 'success');
            redirectToDashboard(userProfile.role);
        } else {
            // New user - need to complete registration
            showNotification('Please complete your profile setup', 'info');
            // Store temporary data and redirect to registration
            localStorage.setItem('googleUser', JSON.stringify({
                uid: user.uid,
                email: user.email,
                name: user.displayName,
                photoURL: user.photoURL
            }));
            window.location.href = 'register.html?google=true';
        }

        return { success: true };

    } catch (error) {
        console.error('Google sign-in error:', error);
        showNotification('Google sign-in failed. Please try again.', 'error');
        return { success: false, error: error.message };
    }
}

// ============================================
// Logout
// ============================================
async function logoutUser() {
    try {
        await firebaseAuth.signOut();
        clearCurrentUser();
        showNotification('Logged out successfully', 'success');
        window.location.href = '../index.html';
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Logout failed. Please try again.', 'error');
    }
}

// ============================================
// Password Reset
// ============================================
async function resetPassword(email) {
    try {
        await firebaseAuth.sendPasswordResetEmail(email);
        showNotification('Password reset email sent. Check your inbox.', 'success');
        return { success: true };
    } catch (error) {
        console.error('Password reset error:', error);
        let errorMessage = 'Failed to send reset email.';

        if (error.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email.';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email address.';
        }

        showNotification(errorMessage, 'error');
        return { success: false, error: errorMessage };
    }
}

// ============================================
// Auth State Observer
// ============================================
function initAuthObserver() {
    firebaseAuth.onAuthStateChanged(async (user) => {
        if (user) {
            // User is signed in
            const userDoc = await firebaseDB.collection('users').doc(user.uid).get();
            if (userDoc.exists) {
                setCurrentUser(userDoc.data());
            }
        } else {
            // User is signed out
            clearCurrentUser();

            // Redirect to login if on protected page
            const protectedPages = ['dashboard', 'patient', 'doctor', 'researcher', 'admin'];
            const currentPage = window.location.pathname;
            const isProtected = protectedPages.some(page => currentPage.includes(page));

            if (isProtected) {
                window.location.href = 'login.html';
            }
        }
    });
}

// ============================================
// Role-Based Routing
// ============================================
function redirectToDashboard(role) {
    const dashboardMap = {
        patient: 'patient-dashboard.html',
        doctor: 'doctor-dashboard.html',
        researcher: 'researcher-dashboard.html',
        admin: 'admin-dashboard.html'
    };

    const dashboard = dashboardMap[role] || 'patient-dashboard.html';
    window.location.href = dashboard;
}

// ============================================
// Check Authentication
// ============================================
function requireAuth() {
    const currentUser = getCurrentUser();

    if (!currentUser) {
        showNotification('Please login to access this page', 'warning');
        window.location.href = 'login.html';
        return false;
    }

    return true;
}

function requireRole(allowedRoles) {
    const currentUser = getCurrentUser();

    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }

    if (!allowedRoles.includes(currentUser.role)) {
        showNotification('You do not have permission to access this page', 'error');
        redirectToDashboard(currentUser.role);
        return false;
    }

    return true;
}

// ============================================
// Update User Profile
// ============================================
async function updateUserProfile(userId, updates) {
    try {
        await firebaseDB.collection('users').doc(userId).update(updates);

        // Update local storage
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.uid === userId) {
            setCurrentUser({ ...currentUser, ...updates });
        }

        showNotification('Profile updated successfully', 'success');
        return { success: true };

    } catch (error) {
        console.error('Profile update error:', error);
        showNotification('Failed to update profile', 'error');
        return { success: false, error: error.message };
    }
}

// ============================================
// Initialize on page load
// ============================================
if (typeof firebaseAuth !== 'undefined') {
    initAuthObserver();
}
