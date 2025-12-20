/**
 * ML Service Client
 * Service untuk berkomunikasi dengan ML API (FastAPI) untuk prediksi lead scoring
 * 
 * Feature: ml-lead-scoring-integration
 */

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8000';
const ML_API_TIMEOUT = 5000; // 5 seconds timeout

/**
 * Default values ketika ML API gagal
 * Requirements: 2.1, 2.2
 */
const DEFAULT_ML_VALUES = {
  probabilitas_ml: 50,
  prioritas: 'medium'
};

/**
 * Menghitung prioritas berdasarkan probabilitas ML
 * - 0-39 → "low"
 * - 40-70 → "medium"  
 * - 71-100 → "high"
 * 
 * Requirements: 1.4, 1.5, 1.6
 * 
 * @param {number} probabilitasMl - Nilai probabilitas (0-100)
 * @returns {string} - Prioritas: "low", "medium", atau "high"
 */
function calculatePrioritas(probabilitasMl) {
  if (probabilitasMl < 0 || probabilitasMl > 100) {
    throw new Error(`Invalid probabilitas_ml value: ${probabilitasMl}. Must be between 0-100`);
  }
  
  if (probabilitasMl <= 39) {
    return 'low';
  } else if (probabilitasMl <= 70) {
    return 'medium';
  } else {
    return 'high';
  }
}

/**
 * Mengkonversi probability_yes (0.0-1.0) ke persentase (0-100)
 * Requirements: 1.3
 * 
 * @param {number} probabilityYes - Nilai probability dari ML API (0.0-1.0)
 * @returns {number} - Persentase (0-100)
 */
function convertProbabilityToPercentage(probabilityYes) {
  if (probabilityYes < 0 || probabilityYes > 1) {
    throw new Error(`Invalid probability_yes value: ${probabilityYes}. Must be between 0.0-1.0`);
  }
  return Math.round(probabilityYes * 100);
}

/**
 * Memanggil ML API untuk mendapatkan prediksi
 * Requirements: 1.2, 2.1, 2.2
 * 
 * @param {Object} mlFeatures - Object berisi ML features sesuai schema
 * @returns {Promise<Object>} - Object dengan probabilitas_ml dan prioritas
 */
async function predictLead(mlFeatures) {
  try {
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ML_API_TIMEOUT);

    const response = await fetch(`${ML_API_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mlFeatures),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`ML API returned status ${response.status}`);
      return DEFAULT_ML_VALUES;
    }

    const result = await response.json();
    
    // Extract probability_yes dan convert ke percentage
    const probabilitasMl = convertProbabilityToPercentage(result.probability_yes);
    const prioritas = calculatePrioritas(probabilitasMl);

    return {
      probabilitas_ml: probabilitasMl,
      prioritas: prioritas
    };

  } catch (error) {
    // Handle timeout, network errors, etc.
    if (error.name === 'AbortError') {
      console.error('ML API request timed out after 5 seconds');
    } else {
      console.error('ML API error:', error.message);
    }
    
    // Return default values on any error
    return DEFAULT_ML_VALUES;
  }
}

/**
 * Batch predict untuk multiple leads
 * Requirements: 2.3 - Handle partial failures
 * 
 * @param {Array<Object>} leadsWithMlFeatures - Array of ML features objects
 * @returns {Promise<Array<Object>>} - Array of prediction results
 */
async function predictLeadsBatch(leadsWithMlFeatures) {
  const results = [];
  
  for (const mlFeatures of leadsWithMlFeatures) {
    const prediction = await predictLead(mlFeatures);
    results.push(prediction);
  }
  
  return results;
}

/**
 * Extract ML features dari CSV row data
 * Requirements: 1.1
 * 
 * @param {Object} csvRow - Row data dari CSV
 * @returns {Object} - ML features object untuk API call
 */
function extractMlFeatures(csvRow) {
  return {
    age: parseInt(csvRow.age) || 0,
    job: csvRow.job || 'unknown',
    marital: csvRow.marital || 'unknown',
    education: csvRow.education || 'unknown',
    default: csvRow.default || 'unknown',
    housing: csvRow.housing || 'unknown',
    loan: csvRow.loan || 'unknown',
    contact: csvRow.contact || 'cellular',
    month: csvRow.month || 'jan',
    day_of_week: csvRow.day_of_week || 'mon',
    campaign: parseInt(csvRow.campaign) || 1,
    pdays: parseInt(csvRow.pdays) || 999,
    previous: parseInt(csvRow.previous) || 0,
    poutcome: csvRow.poutcome || 'nonexistent',
    'emp.var.rate': parseFloat(csvRow['emp.var.rate']) || 0,
    'cons.price.idx': parseFloat(csvRow['cons.price.idx']) || 0,
    'cons.conf.idx': parseFloat(csvRow['cons.conf.idx']) || 0,
    'euribor3m': parseFloat(csvRow.euribor3m) || 0,
    'nr.employed': parseFloat(csvRow['nr.employed']) || 0
  };
}

/**
 * Extract demographic data dari CSV row
 * Data demografis untuk disimpan ke database:
 * [nama, telepon, pekerjaan, sektor_industri, domisili, umur, jenis_kelamin, status_pernikahan, saldo]
 * 
 * Note: status_kontak is NOT extracted from CSV - it's always set to 'not-contacted' for new imports
 * Only sales actions can update status_kontak to 'contacted' or 'follow-up'
 * 
 * Requirements: 1.1
 * 
 * @param {Object} csvRow - Row data dari CSV
 * @returns {Object} - Demographic data untuk database
 */
function extractDemographicData(csvRow) {
  return {
    nama: csvRow.nama || '',
    telepon: csvRow.telepon || '',
    pekerjaan: csvRow.pekerjaan || '',
    sektor_industri: csvRow.sektor_industri || '',
    domisili: csvRow.domisili || '',
    umur: parseInt(csvRow.umur) || null,
    jenis_kelamin: csvRow.jenis_kelamin || '',
    status_pernikahan: csvRow.status_pernikahan || '',
    saldo: parseFloat(csvRow.saldo) || 0
  };
}

module.exports = {
  predictLead,
  predictLeadsBatch,
  calculatePrioritas,
  convertProbabilityToPercentage,
  extractMlFeatures,
  extractDemographicData,
  DEFAULT_ML_VALUES
};
