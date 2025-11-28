// ============================================
// Database Operations for SamhitaFusion
// ============================================

// ============================================
// Generic CRUD Operations
// ============================================

// Create document
async function createDocument(collection, data, docId = null) {
    try {
        const timestamp = firebase.firestore.FieldValue.serverTimestamp();
        const docData = { ...data, createdAt: timestamp, updatedAt: timestamp };

        let docRef;
        if (docId) {
            docRef = firebaseDB.collection(collection).doc(docId);
            await docRef.set(docData);
        } else {
            docRef = await firebaseDB.collection(collection).add(docData);
        }

        return { success: true, id: docRef.id, data: docData };
    } catch (error) {
        console.error(`Error creating document in ${collection}:`, error);
        return { success: false, error: error.message };
    }
}

// Read document
async function getDocument(collection, docId) {
    try {
        const doc = await firebaseDB.collection(collection).doc(docId).get();

        if (!doc.exists) {
            return { success: false, error: 'Document not found' };
        }

        return { success: true, data: { id: doc.id, ...doc.data() } };
    } catch (error) {
        console.error(`Error reading document from ${collection}:`, error);
        return { success: false, error: error.message };
    }
}

// Update document
async function updateDocument(collection, docId, updates) {
    try {
        const timestamp = firebase.firestore.FieldValue.serverTimestamp();
        await firebaseDB.collection(collection).doc(docId).update({
            ...updates,
            updatedAt: timestamp
        });

        return { success: true };
    } catch (error) {
        console.error(`Error updating document in ${collection}:`, error);
        return { success: false, error: error.message };
    }
}

// Delete document
async function deleteDocument(collection, docId) {
    try {
        await firebaseDB.collection(collection).doc(docId).delete();
        return { success: true };
    } catch (error) {
        console.error(`Error deleting document from ${collection}:`, error);
        return { success: false, error: error.message };
    }
}

// Query documents
async function queryDocuments(collection, filters = [], orderBy = null, limit = null) {
    try {
        let query = firebaseDB.collection(collection);

        // Apply filters
        filters.forEach(filter => {
            query = query.where(filter.field, filter.operator, filter.value);
        });

        // Apply ordering
        if (orderBy) {
            query = query.orderBy(orderBy.field, orderBy.direction || 'asc');
        }

        // Apply limit
        if (limit) {
            query = query.limit(limit);
        }

        const snapshot = await query.get();
        const documents = [];

        snapshot.forEach(doc => {
            documents.push({ id: doc.id, ...doc.data() });
        });

        return { success: true, data: documents };
    } catch (error) {
        console.error(`Error querying ${collection}:`, error);
        return { success: false, error: error.message };
    }
}

// ============================================
// Patient Operations
// ============================================

async function getPatientData(patientId) {
    return await getDocument('patients', patientId);
}

async function addHealthRecord(patientId, record) {
    try {
        const result = await getDocument('patients', patientId);
        if (!result.success) return result;

        const patient = result.data;
        const healthRecords = patient.healthRecords || [];

        healthRecords.push({
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...record
        });

        await updateDocument('patients', patientId, { healthRecords });
        return { success: true };
    } catch (error) {
        console.error('Error adding health record:', error);
        return { success: false, error: error.message };
    }
}

async function addAppointment(appointmentData) {
    return await createDocument('appointments', appointmentData);
}

async function getPatientAppointments(patientId) {
    return await queryDocuments('appointments', [
        { field: 'patientId', operator: '==', value: patientId }
    ], { field: 'dateTime', direction: 'desc' });
}

async function uploadPatientDocument(patientId, file) {
    try {
        const storageRef = firebaseStorage.ref();
        const fileRef = storageRef.child(`patients/${patientId}/${Date.now()}_${file.name}`);

        const snapshot = await fileRef.put(file);
        const downloadURL = await snapshot.ref.getDownloadURL();

        // Add to patient's documents array
        const result = await getDocument('patients', patientId);
        if (!result.success) return result;

        const patient = result.data;
        const documents = patient.documents || [];

        documents.push({
            id: Date.now().toString(),
            name: file.name,
            url: downloadURL,
            type: file.type,
            size: file.size,
            uploadedAt: new Date().toISOString()
        });

        await updateDocument('patients', patientId, { documents });

        return { success: true, url: downloadURL };
    } catch (error) {
        console.error('Error uploading document:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// Doctor Operations
// ============================================

async function getDoctorData(doctorId) {
    return await getDocument('doctors', doctorId);
}

async function getDoctorPatients(doctorId) {
    return await queryDocuments('patients', [
        { field: 'doctorId', operator: '==', value: doctorId }
    ]);
}

async function createPrescription(prescriptionData) {
    try {
        const result = await createDocument('prescriptions', prescriptionData);

        if (result.success) {
            // Add to doctor's prescriptions array
            const doctorResult = await getDocument('doctors', prescriptionData.doctorId);
            if (doctorResult.success) {
                const doctor = doctorResult.data;
                const prescriptions = doctor.prescriptions || [];
                prescriptions.push(result.id);
                await updateDocument('doctors', prescriptionData.doctorId, { prescriptions });
            }
        }

        return result;
    } catch (error) {
        console.error('Error creating prescription:', error);
        return { success: false, error: error.message };
    }
}

async function addPatientToDoctor(doctorId, patientId) {
    try {
        const result = await getDocument('doctors', doctorId);
        if (!result.success) return result;

        const doctor = result.data;
        const patients = doctor.patients || [];

        if (!patients.includes(patientId)) {
            patients.push(patientId);
            await updateDocument('doctors', doctorId, { patients });
        }

        // Also update patient's doctorId
        await updateDocument('patients', patientId, { doctorId });

        return { success: true };
    } catch (error) {
        console.error('Error adding patient to doctor:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// Researcher Operations
// ============================================

async function getResearcherData(researcherId) {
    return await getDocument('researchers', researcherId);
}

async function createCohort(researcherId, cohortData) {
    try {
        const result = await getDocument('researchers', researcherId);
        if (!result.success) return result;

        const researcher = result.data;
        const cohorts = researcher.cohorts || [];

        cohorts.push({
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            ...cohortData
        });

        await updateDocument('researchers', researcherId, { cohorts });
        return { success: true };
    } catch (error) {
        console.error('Error creating cohort:', error);
        return { success: false, error: error.message };
    }
}

async function getAnonymizedPatientData(filters = []) {
    try {
        const result = await queryDocuments('patients', filters);

        if (result.success) {
            // Anonymize data
            result.data = result.data.map(patient => ({
                id: patient.id,
                age: calculateAge(patient.dateOfBirth),
                gender: patient.gender,
                bloodType: patient.bloodType,
                chronicConditions: patient.chronicConditions,
                healthRecords: patient.healthRecords,
                // Remove identifying information
            }));
        }

        return result;
    } catch (error) {
        console.error('Error getting anonymized data:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// Hospital/Admin Operations
// ============================================

async function getAllUsers(role = null) {
    const filters = role ? [{ field: 'role', operator: '==', value: role }] : [];
    return await queryDocuments('users', filters);
}

async function createAuditLog(action, userId, details) {
    return await createDocument('auditLogs', {
        action,
        userId,
        details,
        timestamp: new Date().toISOString()
    });
}

async function getAuditLogs(limit = 100) {
    return await queryDocuments('auditLogs', [],
        { field: 'timestamp', direction: 'desc' },
        limit
    );
}

async function bulkImportData(collection, dataArray) {
    try {
        const batch = firebaseDB.batch();
        const results = [];

        dataArray.forEach(data => {
            const docRef = firebaseDB.collection(collection).doc();
            batch.set(docRef, {
                ...data,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            results.push(docRef.id);
        });

        await batch.commit();

        return { success: true, imported: results.length, ids: results };
    } catch (error) {
        console.error('Error bulk importing data:', error);
        return { success: false, error: error.message };
    }
}

// ============================================
// Chat Operations
// ============================================

async function createChat(participants) {
    return await createDocument('chats', {
        participants,
        messages: [],
        lastMessage: null
    });
}

async function sendMessage(chatId, senderId, message) {
    try {
        const result = await getDocument('chats', chatId);
        if (!result.success) return result;

        const chat = result.data;
        const messages = chat.messages || [];

        const newMessage = {
            id: Date.now().toString(),
            senderId,
            message,
            timestamp: new Date().toISOString(),
            read: false
        };

        messages.push(newMessage);

        await updateDocument('chats', chatId, {
            messages,
            lastMessage: newMessage
        });

        return { success: true, message: newMessage };
    } catch (error) {
        console.error('Error sending message:', error);
        return { success: false, error: error.message };
    }
}

async function getChatMessages(chatId) {
    const result = await getDocument('chats', chatId);
    if (result.success) {
        return { success: true, data: result.data.messages || [] };
    }
    return result;
}

// Listen to chat updates in real-time
function listenToChat(chatId, callback) {
    return firebaseDB.collection('chats').doc(chatId).onSnapshot(doc => {
        if (doc.exists) {
            callback({ success: true, data: doc.data() });
        }
    }, error => {
        console.error('Error listening to chat:', error);
        callback({ success: false, error: error.message });
    });
}

// ============================================
// Helper Functions
// ============================================

function calculateAge(dateOfBirth) {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

// ============================================
// Real-time Listeners
// ============================================

function listenToCollection(collection, filters, callback) {
    let query = firebaseDB.collection(collection);

    filters.forEach(filter => {
        query = query.where(filter.field, filter.operator, filter.value);
    });

    return query.onSnapshot(snapshot => {
        const documents = [];
        snapshot.forEach(doc => {
            documents.push({ id: doc.id, ...doc.data() });
        });
        callback({ success: true, data: documents });
    }, error => {
        console.error(`Error listening to ${collection}:`, error);
        callback({ success: false, error: error.message });
    });
}
