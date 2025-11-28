// ============================================
// AI-Powered Features for SamhitaFusion
// ============================================

// ============================================
// 1. AI Differential Diagnosis Assistant
// ============================================

const diseaseDatabase = [
    {
        name: 'Common Cold',
        symptoms: ['runny nose', 'sore throat', 'cough', 'sneezing', 'mild fever', 'fatigue'],
        severity: 'mild',
        category: 'respiratory'
    },
    {
        name: 'Influenza (Flu)',
        symptoms: ['high fever', 'body aches', 'fatigue', 'cough', 'headache', 'chills'],
        severity: 'moderate',
        category: 'respiratory'
    },
    {
        name: 'COVID-19',
        symptoms: ['fever', 'dry cough', 'fatigue', 'loss of taste', 'loss of smell', 'shortness of breath'],
        severity: 'moderate-severe',
        category: 'respiratory'
    },
    {
        name: 'Migraine',
        symptoms: ['severe headache', 'nausea', 'sensitivity to light', 'visual disturbances', 'vomiting'],
        severity: 'moderate',
        category: 'neurological'
    },
    {
        name: 'Hypertension',
        symptoms: ['headache', 'dizziness', 'chest pain', 'shortness of breath', 'nosebleeds'],
        severity: 'moderate-severe',
        category: 'cardiovascular'
    },
    {
        name: 'Diabetes Type 2',
        symptoms: ['increased thirst', 'frequent urination', 'fatigue', 'blurred vision', 'slow healing wounds'],
        severity: 'moderate-severe',
        category: 'metabolic'
    },
    {
        name: 'Gastroenteritis',
        symptoms: ['diarrhea', 'nausea', 'vomiting', 'abdominal pain', 'fever', 'dehydration'],
        severity: 'moderate',
        category: 'gastrointestinal'
    },
    {
        name: 'Asthma',
        symptoms: ['wheezing', 'shortness of breath', 'chest tightness', 'coughing', 'difficulty breathing'],
        severity: 'moderate',
        category: 'respiratory'
    },
    {
        name: 'Anxiety Disorder',
        symptoms: ['excessive worry', 'restlessness', 'fatigue', 'difficulty concentrating', 'sleep problems', 'rapid heartbeat'],
        severity: 'moderate',
        category: 'mental health'
    },
    {
        name: 'Urinary Tract Infection',
        symptoms: ['burning urination', 'frequent urination', 'cloudy urine', 'pelvic pain', 'fever'],
        severity: 'moderate',
        category: 'urinary'
    }
];

function getDifferentialDiagnosis(symptoms) {
    // Normalize input symptoms
    const normalizedSymptoms = symptoms.map(s => s.toLowerCase().trim());

    // Calculate match scores for each disease
    const matches = diseaseDatabase.map(disease => {
        const matchingSymptoms = disease.symptoms.filter(symptom =>
            normalizedSymptoms.some(input =>
                symptom.includes(input) || input.includes(symptom)
            )
        );

        const score = (matchingSymptoms.length / disease.symptoms.length) * 100;

        return {
            disease: disease.name,
            confidence: Math.round(score),
            matchingSymptoms,
            totalSymptoms: disease.symptoms.length,
            severity: disease.severity,
            category: disease.category,
            recommendation: getRecommendation(score, disease.severity)
        };
    });

    // Sort by confidence score
    matches.sort((a, b) => b.confidence - a.confidence);

    // Return top 5 matches with confidence > 20%
    return matches.filter(m => m.confidence > 20).slice(0, 5);
}

function getRecommendation(score, severity) {
    if (score > 70 && severity === 'moderate-severe') {
        return 'Seek immediate medical attention';
    } else if (score > 60) {
        return 'Consult a doctor soon';
    } else if (score > 40) {
        return 'Monitor symptoms and consult if worsening';
    } else {
        return 'Consider for differential diagnosis';
    }
}

// ============================================
// 2. Comparative Treatment Outcome Analyzer
// ============================================

function analyzetreatmentOutcomes(patientData, condition) {
    const treatments = {
        allopathy: [],
        ayurveda: [],
        homeopathy: []
    };

    // Group patients by treatment type
    patientData.forEach(patient => {
        patient.healthRecords.forEach(record => {
            if (record.condition === condition) {
                const treatmentType = record.treatmentType || 'allopathy';
                treatments[treatmentType].push({
                    outcome: record.outcome,
                    duration: record.treatmentDuration,
                    sideEffects: record.sideEffects || [],
                    satisfaction: record.patientSatisfaction || 0
                });
            }
        });
    });

    // Calculate statistics for each treatment type
    const analysis = {};

    Object.keys(treatments).forEach(type => {
        const data = treatments[type];

        if (data.length === 0) {
            analysis[type] = { available: false };
            return;
        }

        const successRate = (data.filter(d => d.outcome === 'improved' || d.outcome === 'cured').length / data.length) * 100;
        const avgDuration = data.reduce((sum, d) => sum + (d.duration || 0), 0) / data.length;
        const avgSatisfaction = data.reduce((sum, d) => sum + d.satisfaction, 0) / data.length;
        const sideEffectsRate = (data.filter(d => d.sideEffects.length > 0).length / data.length) * 100;

        analysis[type] = {
            available: true,
            sampleSize: data.length,
            successRate: Math.round(successRate),
            avgDuration: Math.round(avgDuration),
            avgSatisfaction: Math.round(avgSatisfaction * 10) / 10,
            sideEffectsRate: Math.round(sideEffectsRate)
        };
    });

    return analysis;
}

// ============================================
// 3. Trend Detection & Outbreak Alerts
// ============================================

function detectTrends(healthRecords, timeWindow = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeWindow);

    // Group by condition
    const conditionCounts = {};
    const locationCounts = {};

    healthRecords.forEach(record => {
        const recordDate = new Date(record.date);

        if (recordDate >= cutoffDate) {
            // Count conditions
            const condition = record.condition || record.diagnosis;
            conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;

            // Count by location
            const location = record.location || 'Unknown';
            if (!locationCounts[location]) {
                locationCounts[location] = {};
            }
            locationCounts[location][condition] = (locationCounts[location][condition] || 0) + 1;
        }
    });

    // Detect anomalies (conditions appearing more than expected)
    const alerts = [];
    const threshold = 5; // Alert if more than 5 cases in time window

    Object.keys(conditionCounts).forEach(condition => {
        if (conditionCounts[condition] >= threshold) {
            alerts.push({
                type: 'outbreak',
                condition,
                count: conditionCounts[condition],
                timeWindow,
                severity: conditionCounts[condition] > 10 ? 'high' : 'moderate',
                message: `Unusual increase in ${condition} cases: ${conditionCounts[condition]} cases in ${timeWindow} days`
            });
        }
    });

    // Detect location-specific outbreaks
    Object.keys(locationCounts).forEach(location => {
        Object.keys(locationCounts[location]).forEach(condition => {
            if (locationCounts[location][condition] >= 3) {
                alerts.push({
                    type: 'location-outbreak',
                    condition,
                    location,
                    count: locationCounts[location][condition],
                    severity: 'moderate',
                    message: `${condition} cluster detected in ${location}: ${locationCounts[location][condition]} cases`
                });
            }
        });
    });

    return {
        trends: conditionCounts,
        alerts,
        timeWindow,
        totalRecords: healthRecords.length
    };
}

// ============================================
// 4. Heritage Remedy Recommender
// ============================================

const heritageRemedies = {
    'common cold': [
        {
            remedy: 'Tulsi (Holy Basil) Tea',
            ingredients: ['Tulsi leaves', 'Ginger', 'Honey'],
            preparation: 'Boil tulsi leaves and ginger in water for 10 minutes. Add honey before drinking.',
            dosage: '2-3 times daily',
            evidence: 'Traditional Ayurvedic remedy with antimicrobial properties',
            precautions: 'Avoid if allergic to basil family plants'
        },
        {
            remedy: 'Turmeric Milk',
            ingredients: ['Turmeric powder', 'Milk', 'Black pepper'],
            preparation: 'Mix 1 tsp turmeric with warm milk and a pinch of black pepper.',
            dosage: 'Once before bedtime',
            evidence: 'Anti-inflammatory and immune-boosting properties',
            precautions: 'May interact with blood thinners'
        }
    ],
    'cough': [
        {
            remedy: 'Honey and Ginger',
            ingredients: ['Raw honey', 'Fresh ginger juice'],
            preparation: 'Mix equal parts honey and ginger juice.',
            dosage: '1 teaspoon 3 times daily',
            evidence: 'Natural cough suppressant and antimicrobial',
            precautions: 'Not for children under 1 year'
        }
    ],
    'headache': [
        {
            remedy: 'Peppermint Oil Massage',
            ingredients: ['Peppermint essential oil', 'Carrier oil'],
            preparation: 'Dilute peppermint oil with carrier oil and massage temples.',
            dosage: 'As needed',
            evidence: 'May help with tension headaches',
            precautions: 'Avoid contact with eyes'
        }
    ],
    'digestive issues': [
        {
            remedy: 'Triphala',
            ingredients: ['Triphala powder', 'Warm water'],
            preparation: 'Mix 1 tsp Triphala powder in warm water.',
            dosage: 'Once before bedtime',
            evidence: 'Traditional digestive aid in Ayurveda',
            precautions: 'May cause loose stools initially'
        }
    ],
    'anxiety': [
        {
            remedy: 'Ashwagandha',
            ingredients: ['Ashwagandha powder', 'Milk or water'],
            preparation: 'Mix ashwagandha powder with warm milk or water.',
            dosage: 'Once daily',
            evidence: 'Adaptogenic herb studied for stress reduction',
            precautions: 'Consult doctor if pregnant or on medications'
        }
    ]
};

function getHeritageRemedies(condition, patientHistory = {}) {
    const normalizedCondition = condition.toLowerCase();

    // Find matching remedies
    let remedies = [];

    Object.keys(heritageRemedies).forEach(key => {
        if (normalizedCondition.includes(key) || key.includes(normalizedCondition)) {
            remedies = [...remedies, ...heritageRemedies[key]];
        }
    });

    // Add recommendations based on patient history
    const recommendations = remedies.map(remedy => ({
        ...remedy,
        suitability: assessSuitability(remedy, patientHistory),
        integrationAdvice: getIntegrationAdvice(remedy, patientHistory)
    }));

    return recommendations;
}

function assessSuitability(remedy, patientHistory) {
    // Check for contraindications
    const allergies = patientHistory.allergies || [];
    const medications = patientHistory.currentMedications || [];

    // Simple check (in real app, this would be more sophisticated)
    if (allergies.some(allergy => remedy.ingredients.some(ing => ing.toLowerCase().includes(allergy.toLowerCase())))) {
        return 'Not recommended - potential allergy';
    }

    if (medications.length > 0 && remedy.precautions.toLowerCase().includes('medication')) {
        return 'Consult doctor - may interact with medications';
    }

    return 'Generally safe - follow dosage guidelines';
}

function getIntegrationAdvice(remedy, patientHistory) {
    return `This remedy can be used alongside modern treatments. ${remedy.precautions}. Always inform your doctor about any complementary treatments you're using.`;
}

// ============================================
// 5. Smart Consent & Privacy Advisor
// ============================================

function analyzeDataSensitivity(data) {
    const sensitiveFields = {
        high: ['ssn', 'aadhar', 'passport', 'credit card', 'bank account', 'hiv', 'mental health', 'genetic'],
        moderate: ['address', 'phone', 'email', 'medical history', 'prescription', 'diagnosis'],
        low: ['age', 'gender', 'blood type', 'height', 'weight']
    };

    const analysis = {
        highSensitivity: [],
        moderateSensitivity: [],
        lowSensitivity: [],
        recommendations: []
    };

    // Analyze each field
    Object.keys(data).forEach(field => {
        const fieldLower = field.toLowerCase();
        const value = String(data[field]).toLowerCase();

        // Check high sensitivity
        if (sensitiveFields.high.some(term => fieldLower.includes(term) || value.includes(term))) {
            analysis.highSensitivity.push(field);
        }
        // Check moderate sensitivity
        else if (sensitiveFields.moderate.some(term => fieldLower.includes(term) || value.includes(term))) {
            analysis.moderateSensitivity.push(field);
        }
        // Low sensitivity
        else {
            analysis.lowSensitivity.push(field);
        }
    });

    // Generate recommendations
    if (analysis.highSensitivity.length > 0) {
        analysis.recommendations.push({
            level: 'critical',
            message: `Highly sensitive data detected: ${analysis.highSensitivity.join(', ')}`,
            action: 'Require explicit patient consent before sharing. Encrypt data at rest and in transit.'
        });
    }

    if (analysis.moderateSensitivity.length > 0) {
        analysis.recommendations.push({
            level: 'important',
            message: `Moderately sensitive data: ${analysis.moderateSensitivity.join(', ')}`,
            action: 'Obtain consent and anonymize when possible for research purposes.'
        });
    }

    return analysis;
}

function suggestConsentSettings(dataType, purpose) {
    const consentTemplates = {
        research: {
            anonymization: 'required',
            duration: '5 years',
            revocable: true,
            sharing: 'anonymized only',
            message: 'Data will be anonymized and used for medical research. You can revoke consent at any time.'
        },
        treatment: {
            anonymization: 'not required',
            duration: 'duration of care',
            revocable: false,
            sharing: 'healthcare providers only',
            message: 'Data will be shared with your healthcare team for treatment purposes.'
        },
        insurance: {
            anonymization: 'partial',
            duration: 'policy duration',
            revocable: true,
            sharing: 'insurance provider only',
            message: 'Specific data will be shared with your insurance provider. You can revoke consent but it may affect coverage.'
        }
    };

    return consentTemplates[purpose] || consentTemplates.treatment;
}

// ============================================
// Export Functions
// ============================================

window.aiFeatures = {
    getDifferentialDiagnosis,
    analyzetreatmentOutcomes,
    detectTrends,
    getHeritageRemedies,
    analyzeDataSensitivity,
    suggestConsentSettings
};
