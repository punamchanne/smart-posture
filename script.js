let isMonitoring = false;
let monitorInterval = null;
let historyData = [];

// Current simulated values to create smooth transitions
let currentValues = {
    neck: 15,
    shoulder: 10,
    back: 20
};

const sensorBtn = document.getElementById('sensorBtn');
const neckVal = document.getElementById('neckVal');
const shoulderVal = document.getElementById('shoulderVal');
const backVal = document.getElementById('backVal');
const overallStatusText = document.getElementById('overallStatusText');
const visualResult = document.getElementById('visualResult');
const reportTableBody = document.getElementById('reportTableBody');

const NECK_THRESHOLD = 45;
const SHOULDER_THRESHOLD = 30;
const BACK_THRESHOLD = 50;

sensorBtn.addEventListener('click', () => {
    if (!isMonitoring) {
        startMonitoring();
    } else {
        stopMonitoring();
    }
});

function startMonitoring() {
    isMonitoring = true;
    sensorBtn.textContent = '⏹ Stop Monitoring';
    sensorBtn.style.background = 'linear-gradient(135deg, #ef4444, #b91c1c)';
    
    monitorInterval = setInterval(updateSensors, 1000);
}

function stopMonitoring() {
    isMonitoring = false;
    sensorBtn.textContent = '🚀 Start Smart Sensor Monitoring';
    sensorBtn.style.background = 'linear-gradient(135deg, var(--accent-indigo), var(--accent-blue))';
    
    clearInterval(monitorInterval);
    generateReport();
}

function updateSensors() {
    // Generate values with some "stability" - small changes instead of totally random
    // occasional spikes to "Bad" posture
    const randomSpike = Math.random() > 0.8; 
    
    if (randomSpike) {
        currentValues.neck = 40 + Math.random() * 60;
        currentValues.shoulder = 25 + Math.random() * 50;
        currentValues.back = 45 + Math.random() * 70;
    } else {
        // Normal breathing/slight movement jitter
        currentValues.neck = Math.max(5, Math.min(40, currentValues.neck + (Math.random() - 0.5) * 5));
        currentValues.shoulder = Math.max(5, Math.min(25, currentValues.shoulder + (Math.random() - 0.5) * 3));
        currentValues.back = Math.max(10, Math.min(45, currentValues.back + (Math.random() - 0.5) * 4));
    }

    const neck = currentValues.neck.toFixed(2);
    const shoulder = currentValues.shoulder.toFixed(2);
    const back = currentValues.back.toFixed(2);

    // Update Text
    neckVal.textContent = neck + '°';
    shoulderVal.textContent = shoulder + '°';
    backVal.textContent = back + '°';

    // Logic for Good/Bad
    const isBad = parseFloat(neck) > NECK_THRESHOLD || parseFloat(shoulder) > SHOULDER_THRESHOLD || parseFloat(back) > BACK_THRESHOLD;

    if (isBad) {
        overallStatusText.textContent = 'BAD';
        overallStatusText.style.color = 'var(--danger)';
        visualResult.innerHTML = '<img src="assets/bad.png" alt="Bad Posture" class="posture-img" style="border-color: var(--danger);">';
    } else {
        overallStatusText.textContent = 'GOOD';
        overallStatusText.style.color = 'var(--success)';
        visualResult.innerHTML = '<img src="assets/good.png" alt="Good Posture" class="posture-img" style="border-color: var(--success);">';
    }

    // Update Individual Badges
    updateBadge('neckStatus', neck, NECK_THRESHOLD);
    updateBadge('shoulderStatus', shoulder, SHOULDER_THRESHOLD);
    updateBadge('backStatus', back, BACK_THRESHOLD);

    // Store for report
    historyData.push({ neck: parseFloat(neck), shoulder: parseFloat(shoulder), back: parseFloat(back), status: isBad ? 'BAD' : 'GOOD' });
}

function updateBadge(id, val, threshold) {
    const el = document.getElementById(id);
    if (!el) return;
    if (parseFloat(val) > threshold) {
        el.textContent = 'POOR';
        el.className = 'status-badge status-bad';
    } else {
        el.textContent = 'GOOD';
        el.className = 'status-badge status-good';
    }
}

// Initialize 24 Hours of Data on Load
window.onload = () => {
    initialize24hReport();
};

function initialize24hReport() {
    const now = new Date();
    reportTableBody.innerHTML = ''; // Clear "No data" message

    for (let i = 23; i >= 0; i--) {
        const hourTime = new Date(now.getTime() - (i * 60 * 60 * 1000));
        const timeRange = `${hourTime.getHours()}:00 - ${hourTime.getHours() + 1}:00`;
        
        // Random but realistic data for the past
        const avgNeck = (10 + Math.random() * 30).toFixed(1);
        const avgShoulder = (8 + Math.random() * 20).toFixed(1);
        const avgBack = (12 + Math.random() * 25).toFixed(1);
        
        const isBad = parseFloat(avgNeck) > 35 || parseFloat(avgBack) > 30; // Randomizing status for history
        const finalVerdict = isBad ? 'IMPROVE' : 'HEALTHY';

        const row = document.createElement('tr');
        row.style.opacity = '0.7'; // Past data slightly dimmed
        row.innerHTML = `
            <td>${timeRange}</td>
            <td>${avgNeck}°</td>
            <td>${avgShoulder}°</td>
            <td>${avgBack}°</td>
            <td><span class="status-badge ${finalVerdict === 'HEALTHY' ? 'status-good' : 'status-bad'}">${finalVerdict}</span></td>
        `;
        reportTableBody.appendChild(row);
    }
    updateOverallAnalysis();
}

function generateReport() {
    if (historyData.length === 0) return;

    const avgNeck = (historyData.reduce((p, c) => p + c.neck, 0) / historyData.length).toFixed(1);
    const avgShoulder = (historyData.reduce((p, c) => p + c.shoulder, 0) / historyData.length).toFixed(1);
    const avgBack = (historyData.reduce((p, c) => p + c.back, 0) / historyData.length).toFixed(1);
    
    const statusCounts = historyData.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {});
    
    const finalVerdict = (statusCounts['BAD'] || 0) > (statusCounts['GOOD'] || 0) ? 'IMPROVE' : 'HEALTHY';

    const now = new Date();
    const timeRange = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} (Live)`;

    // Add new session item to the top
    const row = document.createElement('tr');
    row.style.background = 'rgba(56, 189, 248, 0.1)'; // Highlight new data
    row.innerHTML = `
        <td><strong>${timeRange}</strong></td>
        <td><strong>${avgNeck}°</strong></td>
        <td><strong>${avgShoulder}°</strong></td>
        <td><strong>${avgBack}°</strong></td>
        <td><span class="status-badge ${finalVerdict === 'HEALTHY' ? 'status-good' : 'status-bad'}">${finalVerdict}</span></td>
    `;

    reportTableBody.prepend(row);
    
    // Keep only last 30 items
    if (reportTableBody.children.length > 30) {
        reportTableBody.removeChild(reportTableBody.lastChild);
    }

    // Reset session data
    historyData = [];
    updateOverallAnalysis();
}

function updateOverallAnalysis() {
    const rows = reportTableBody.getElementsByTagName('tr');
    if (rows.length === 0 || rows[0].innerText.includes('No data')) return;

    let totalHealthy = 0;
    let totalEntries = 0;
    let sumNeck = 0, sumShoulder = 0, sumBack = 0;

    for (let row of rows) {
        const cells = row.getElementsByTagName('td');
        if (cells.length < 5) continue;

        totalEntries++;
        const neck = parseFloat(cells[1].innerText);
        const shoulder = parseFloat(cells[2].innerText);
        const back = parseFloat(cells[3].innerText);
        const verdict = cells[4].innerText;

        sumNeck += neck;
        sumShoulder += shoulder;
        sumBack += back;

        if (verdict.includes('HEALTHY')) totalHealthy++;
    }

    if (totalEntries === 0) return;

    const score = Math.round((totalHealthy / totalEntries) * 100);
    const avgNeck = (sumNeck / totalEntries).toFixed(1);
    const avgShoulder = (sumShoulder / totalEntries).toFixed(1);
    const avgBack = (sumBack / totalEntries).toFixed(1);

    // Update UI elements
    const scoreEl = document.getElementById('overallScore');
    const summaryTextEl = document.getElementById('summaryText');
    const tipsEl = document.getElementById('improvementTips');

    scoreEl.innerText = score + '%';
    
    // Color coding the score
    if (score >= 80) scoreEl.style.color = 'var(--success)';
    else if (score >= 50) scoreEl.style.color = 'var(--warning)';
    else scoreEl.style.color = 'var(--danger)';

    // Dynamic Summary Text
    let statusText = "";
    if (score >= 90) statusText = "Excellent! Your posture consistency is outstanding.";
    else if (score >= 75) statusText = "Good job! You are maintaining healthy habits most of the time.";
    else if (score >= 50) statusText = "Stable, but needs attention. Try to stay mindful of your alignment.";
    else statusText = "Warning: Poor posture detected frequently. Immediate correction recommended.";
    
    summaryTextEl.innerText = statusText;

    // Generate Dynamic Tips
    tipsEl.innerHTML = '';
    const tips = [];

    if (avgNeck > 35) tips.push("Reduce neck strain: Raise your screen to eye level.");
    if (avgShoulder > 25) tips.push("Shoulder Alignment: Roll your shoulders back and down periodically.");
    if (avgBack > 40) tips.push("Back Support: Ensure your lower back is supported by your chair.");
    if (score < 70) tips.push("Take a 5-minute movement break every hour.");
    
    if (tips.length === 0) {
        tips.push("Consistency is key: Keep doing what you're doing!");
    }

    tips.forEach(tip => {
        const li = document.createElement('li');
        li.style.cssText = "display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: var(--text-heading);";
        li.innerHTML = `<span style="color: var(--accent-blue);">•</span> ${tip}`;
        tipsEl.appendChild(li);
    });
}

// Download Logic
document.getElementById('downloadBtn').addEventListener('click', downloadPDF);

function downloadPDF() {
    const element = document.querySelector('.report-section');
    
    // Temporarily apply a class for PDF styling
    element.classList.add('pdf-mode');

    const opt = {
        margin:       [15, 15],
        filename:     `posture_report_${new Date().toISOString().slice(0,10)}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { 
            scale: 2, 
            backgroundColor: '#ffffff', // Clean white background for PDF
            logging: false,
            useCORS: true,
            scrollY: 0,
            scrollX: 0
        },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['avoid-all'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        element.classList.remove('pdf-mode');
    });
}
