// ============================================
// QR Code Generator for SamhitaFusion
// Uses qrcode.js library (will be loaded via CDN)
// ============================================

// Generate QR code for patient emergency profile
async function generatePatientQR(patientData) {
    const emergencyData = {
        name: patientData.name,
        bloodType: patientData.bloodType || 'Unknown',
        allergies: patientData.allergies || [],
        chronicConditions: patientData.chronicConditions || [],
        emergencyContact: patientData.emergencyContact || {},
        medications: patientData.currentMedications || [],
        doctorContact: patientData.doctorContact || ''
    };

    const qrData = JSON.stringify(emergencyData);

    try {
        // Generate QR code as data URL
        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            width: 300,
            margin: 2,
            color: {
                dark: '#1A237E',
                light: '#FFFFFF'
            }
        });

        return {
            success: true,
            dataURL: qrCodeDataURL,
            data: emergencyData
        };
    } catch (error) {
        console.error('QR generation error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Generate QR code for doctor profile
async function generateDoctorQR(doctorData) {
    const profileData = {
        name: doctorData.name,
        specialization: doctorData.specialization,
        contact: doctorData.contact,
        email: doctorData.email,
        consultationFee: doctorData.consultationFee || 0,
        availability: doctorData.availability || {}
    };

    const qrData = JSON.stringify(profileData);

    try {
        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            width: 300,
            margin: 2,
            color: {
                dark: '#1E88E5',
                light: '#FFFFFF'
            }
        });

        return {
            success: true,
            dataURL: qrCodeDataURL,
            data: profileData
        };
    } catch (error) {
        console.error('QR generation error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Generate QR code for hospital/clinic
async function generateHospitalQR(hospitalData) {
    const profileData = {
        name: hospitalData.name,
        address: hospitalData.address,
        contact: hospitalData.contact,
        emergency: hospitalData.emergencyNumber,
        departments: hospitalData.departments || [],
        website: hospitalData.website || ''
    };

    const qrData = JSON.stringify(profileData);

    try {
        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            width: 300,
            margin: 2,
            color: {
                dark: '#E53935',
                light: '#FFFFFF'
            }
        });

        return {
            success: true,
            dataURL: qrCodeDataURL,
            data: profileData
        };
    } catch (error) {
        console.error('QR generation error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Display QR code in a modal
function displayQRCode(qrDataURL, title = 'QR Code') {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop active';
    modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="this.closest('.modal-backdrop').remove()">×</button>
      </div>
      <div class="modal-body text-center">
        <img src="${qrDataURL}" alt="QR Code" style="max-width: 100%; border-radius: var(--radius-lg);">
        <p class="mt-4 text-muted">Scan this QR code to access emergency information</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" onclick="downloadQRCode('${qrDataURL}', '${title}')">
          Download QR Code
        </button>
        <button class="btn btn-ghost" onclick="this.closest('.modal-backdrop').remove()">
          Close
        </button>
      </div>
    </div>
  `;

    document.body.appendChild(modal);
}

// Download QR code as image
function downloadQRCode(dataURL, filename = 'qr-code') {
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `${filename.replace(/\s+/g, '-').toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Scan/Read QR code (using device camera)
async function scanQRCode() {
    try {
        // Check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Camera access not supported in this browser');
        }

        // Request camera access
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });

        // Create video element for camera feed
        const video = document.createElement('video');
        video.srcObject = stream;
        video.setAttribute('playsinline', true);
        video.play();

        // Create modal for scanner
        const scannerModal = document.createElement('div');
        scannerModal.className = 'modal-backdrop active';
        scannerModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>Scan QR Code</h3>
          <button class="modal-close" id="closeScannerBtn">×</button>
        </div>
        <div class="modal-body text-center">
          <div id="videoContainer"></div>
          <p class="mt-4 text-muted">Position QR code within the frame</p>
        </div>
      </div>
    `;

        document.body.appendChild(scannerModal);
        document.getElementById('videoContainer').appendChild(video);

        // Close scanner function
        const closeScanner = () => {
            stream.getTracks().forEach(track => track.stop());
            scannerModal.remove();
        };

        document.getElementById('closeScannerBtn').onclick = closeScanner;

        // Note: Actual QR scanning would require a library like jsQR
        // This is a placeholder for the scanner interface
        showNotification('QR scanner interface ready. Full scanning requires jsQR library.', 'info');

        return { success: true };

    } catch (error) {
        console.error('QR scan error:', error);
        showNotification('Failed to access camera: ' + error.message, 'error');
        return { success: false, error: error.message };
    }
}

// Parse scanned QR data
function parseQRData(qrString) {
    try {
        const data = JSON.parse(qrString);
        return { success: true, data };
    } catch (error) {
        console.error('QR parse error:', error);
        return { success: false, error: 'Invalid QR code data' };
    }
}

// Export functions
window.qrGenerator = {
    generatePatientQR,
    generateDoctorQR,
    generateHospitalQR,
    displayQRCode,
    downloadQRCode,
    scanQRCode,
    parseQRData
};
