// Initialize default user data in localStorage
if (!localStorage.getItem('ecoPoints')) {
  localStorage.setItem('ecoPoints', '150');
}

if (!localStorage.getItem('ewasteRequests')) {
  const defaultRequests = [
    {
      device: 'Old Smartphone (Samsung A50)',
      center: 'SmartFix Repair & Reuse Center',
      date: '2026-12-05',
      status: 'Confirmed'
    },
    {
      device: '3x Lithium Batteries & Chargers',
      center: 'Red Sea Green Tech Hub',
      date: '2026-12-10',
      status: 'Confirmed'
    }
  ];
  localStorage.setItem('ewasteRequests', JSON.stringify(defaultRequests));
}

// Update points display across all pages
function updatePointsUI() {
  const points = localStorage.getItem('ecoPoints') || '150';
  document.querySelectorAll('.user-points').forEach(el => {
    el.textContent = points;
  });
}
updatePointsUI();

// 1. Smart Disposal Guide Logic (index.html)
const guideForm = document.getElementById('guideForm');
if (guideForm) {
  guideForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const device = document.getElementById('deviceType').value;
    const condition = document.getElementById('deviceCondition').value;
    const resultBox = document.getElementById('guideResult');

    let recommendation = '';
    let steps = '';
    let boxClass = 'result-recycle';
    let privacyNote = '';

    if (device === 'battery' || condition === 'dead') {
      recommendation = '♻️ Certified Hazardous Recycling Required';
      steps = 'Do NOT throw this in household trash. Store in a cool, dry place and drop it off at a certified collection point (e.g., Red Sea Green Tech Hub) to safely neutralize lithium and heavy metals.';
      boxClass = 'result-recycle';
    } else if (condition === 'working') {
      recommendation = '🔄 Reuse / Donate / Trade-In Recommended';
      steps = 'Your device still has functional value! Wipe your personal data and hand it over to a Reuse Partner so it can be refurbished for students or families.';
      boxClass = 'result-repair';
    } else if (condition === 'minor_issue') {
      recommendation = '🛠️ Repair & Extend Lifespan Recommended';
      steps = 'Replacing a screen or battery uses 80% less energy than manufacturing a new device. Visit SmartFix Repair Center and use your Eco Points for a discount!';
      boxClass = 'result-repair';
    }

    if (device === 'smartphone' || device === 'laptop') {
      privacyNote = `<div class="privacy-alert">🔒 Data Privacy Reminder: Back up your files, remove SIM/SD cards, and perform a full Factory Reset before handover. <a href="learn.html">View Checklist</a></div>`;
    }

    resultBox.className = `result-box ${boxClass}`;
    resultBox.style.display = 'block';
    resultBox.innerHTML = `
      <h3>${recommendation}</h3>
      <p style="margin-top: 0.5rem;">${steps}</p>
      ${privacyNote}
      <a href="map.html" class="btn btn-primary" style="margin-top: 1rem; font-size: 0.9rem;">Schedule Drop-Off (+50 Eco Points)</a>
    `;
  });
}

// 2. Interactive Map Center Selection (map.html)
function selectCenter(element, centerName, mapQuery) {
  document.querySelectorAll('.center-item').forEach(item => item.classList.remove('selected'));
  element.classList.add('selected');
  
  const input = document.getElementById('selectedCenterInput');
  if (input) input.value = centerName;

  const frame = document.getElementById('gmapFrame');
  if (frame) {
    frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }
}

// 3. Schedule Pickup / Drop-Off Form (map.html)
const pickupForm = document.getElementById('pickupForm');
if (pickupForm) {
  pickupForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const center = document.getElementById('selectedCenterInput').value;
    const device = document.getElementById('pickupDevice').value;
    const mode = document.getElementById('serviceMode').value;
    const date = document.getElementById('pickupDate').value;

    // Save new request
    const requests = JSON.parse(localStorage.getItem('ewasteRequests')) || [];
    requests.unshift({
      device: device,
      center: `${center} (${mode})`,
      date: date,
      status: 'Pending Handover'
    });
    localStorage.setItem('ewasteRequests', JSON.stringify(requests));

    // Add +50 Eco Points
    let currentPoints = parseInt(localStorage.getItem('ecoPoints') || '150');
    currentPoints += 50;
    localStorage.setItem('ecoPoints', currentPoints.toString());
    updatePointsUI();

    const successBox = document.getElementById('pickupSuccess');
    successBox.style.display = 'block';
    successBox.innerHTML = `
      <h3>✅ Request Scheduled Successfully!</h3>
      <p style="margin-top: 0.4rem;">Your handover for <strong>${device}</strong> at <strong>${center}</strong> on <strong>${date}</strong> is booked. You earned <strong>+50 Eco Points</strong>!</p>
      <a href="rewards.html" class="btn btn-secondary" style="margin-top: 0.8rem; font-size: 0.9rem;">Track in Eco Dashboard</a>
    `;
    pickupForm.reset();
    document.getElementById('selectedCenterInput').value = center;
  });
}

// 4. Populate Requests Table & Stats (rewards.html)
const tableBody = document.getElementById('requestsTableBody');
if (tableBody) {
  const requests = JSON.parse(localStorage.getItem('ewasteRequests')) || [];
  tableBody.innerHTML = '';

  requests.forEach(req => {
    const badgeClass = req.status === 'Confirmed' ? 'status-confirmed' : 'status-pending';
    tableBody.innerHTML += `
      <tr>
        <td><strong>${req.device}</strong></td>
        <td>${req.center}</td>
        <td>${req.date}</td>
        <td><span class="status-badge ${badgeClass}">${req.status}</span></td>
      </tr>
    `;
  });

  const devicesEl = document.getElementById('devicesCount');
  const co2El = document.getElementById('co2Saved');
  if (devicesEl && co2El) {
    devicesEl.textContent = requests.length + 1;
    co2El.textContent = ((requests.length + 1) * 6.2).toFixed(1);
  }
}

// 5. Redeem Eco Points Reward (rewards.html)
function redeemReward(cost, rewardName) {
  let currentPoints = parseInt(localStorage.getItem('ecoPoints') || '150');
  const msgBox = document.getElementById('redeemMessage');

  if (currentPoints >= cost) {
    currentPoints -= cost;
    localStorage.setItem('ecoPoints', currentPoints.toString());
    updatePointsUI();
    msgBox.style.display = 'block';
    msgBox.innerHTML = `🎉 Redeemed <strong>${rewardName}</strong>! Show voucher code <strong>ECO-${Math.floor(1000 + Math.random() * 9000)}</strong> at any partner center.`;
  } else {
    msgBox.style.display = 'block';
    msgBox.innerHTML = `⚠️ Not enough Eco Points! Recycle or drop off a device to earn +50 points.`;
  }
}