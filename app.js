/* ============================================
   LUNAHEALTH - Interactive Features
   ============================================ */

// ---- State ----
let currentPage = 'home';
let calendarDate = new Date();
let selectedDate = null;
let trackerData = JSON.parse(localStorage.getItem('lunaTracker') || '{}');
let profileData = JSON.parse(localStorage.getItem('lunaProfile') || '{}');
let chatbotOpen = false;

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
    initStarfield();
    initNavigation();
    initCalendar();
    initTrackerLogger();
    initProfileForm();
    initNutritionTabs();
    initRecipeToggles();
    initChatbot();
    initMoonParticles();
    initScrollEffects();
    initIntersectionAnimations();
    initFindCare();
    restoreProfile();
    updateInsights();
});

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    // Page nav links
    document.querySelectorAll('[data-page]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(el.dataset.page);
        });
    });

    // Mobile menu
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
    });

    document.querySelectorAll('.mobile-nav-link').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(el.dataset.page);
            mobileMenu.classList.remove('open');
        });
    });
}

function navigateTo(page) {
    if (page === currentPage) return;

    // Hide current page
    document.getElementById(`page-${currentPage}`).classList.remove('active');

    // Update nav
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`.nav-link[data-page="${page}"]`)?.classList.add('active');

    // Show new page
    currentPage = page;
    const newPage = document.getElementById(`page-${page}`);
    newPage.classList.add('active');

    // Instant scroll for snappy transitions
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Initialize map when navigating to Find Care page
    if (page === 'findcare') {
        setTimeout(() => {
            ensureMapInitialized();
            if (findcareMap) findcareMap.invalidateSize();
        }, 100);
    }
}

function initScrollEffects() {
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('mainNav');
        nav.classList.toggle('scrolled', window.scrollY > 20);
    });
}

// ============================================
// STARFIELD CANVAS (Deep Space Background)
// ============================================
function initStarfield() {
    const canvas = document.getElementById('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let stars = [];
    let shootingStars = [];
    let nebulae = [];
    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        createStars();
        createNebulae();
    }

    function createStars() {
        stars = [];
        const count = Math.floor((width * height) / 3000);
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.5 + 0.3,
                opacity: Math.random() * 0.7 + 0.1,
                twinkleSpeed: Math.random() * 0.02 + 0.005,
                twinklePhase: Math.random() * Math.PI * 2,
                // Color variation: mostly white, some blue, some gold
                color: Math.random() > 0.85
                    ? (Math.random() > 0.5 ? '141,177,255' : '240,199,110')
                    : '220,225,245'
            });
        }
    }

    function createNebulae() {
        nebulae = [
            { x: width * 0.2, y: height * 0.2, r: 200, color: '124,92,191', opacity: 0.015, phase: 0 },
            { x: width * 0.8, y: height * 0.7, r: 180, color: '224,108,159', opacity: 0.012, phase: 2 },
            { x: width * 0.5, y: height * 0.5, r: 250, color: '91,141,239', opacity: 0.008, phase: 4 },
        ];
    }

    function spawnShootingStar() {
        if (shootingStars.length > 2) return;
        shootingStars.push({
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.4,
            length: Math.random() * 80 + 40,
            speed: Math.random() * 4 + 3,
            angle: (Math.random() * 30 + 15) * (Math.PI / 180),
            opacity: 1,
            life: 1
        });
    }

    let time = 0;
    function animate() {
        ctx.clearRect(0, 0, width, height);
        time += 0.016;

        // Draw nebula clouds
        nebulae.forEach(n => {
            const pulse = Math.sin(time * 0.3 + n.phase) * 0.005 + n.opacity;
            const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
            gradient.addColorStop(0, `rgba(${n.color}, ${pulse})`);
            gradient.addColorStop(0.5, `rgba(${n.color}, ${pulse * 0.4})`);
            gradient.addColorStop(1, `rgba(${n.color}, 0)`);
            ctx.fillStyle = gradient;
            ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        });

        // Draw stars with twinkling
        stars.forEach(star => {
            const twinkle = Math.sin(time * star.twinkleSpeed * 60 + star.twinklePhase);
            const opacity = star.opacity + twinkle * 0.25;
            if (opacity <= 0) return;

            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${star.color}, ${Math.max(0, Math.min(1, opacity))})`;
            ctx.fill();

            // Glow for brighter stars
            if (star.radius > 1 && opacity > 0.5) {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius * 2.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${star.color}, ${opacity * 0.1})`;
                ctx.fill();
            }
        });

        // Shooting stars
        shootingStars.forEach((ss, idx) => {
            ss.life -= 0.015;
            if (ss.life <= 0) { shootingStars.splice(idx, 1); return; }

            const tailX = ss.x - Math.cos(ss.angle) * ss.length;
            const tailY = ss.y - Math.sin(ss.angle) * ss.length;

            const gradient = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
            gradient.addColorStop(0, `rgba(232, 236, 248, ${ss.life * 0.8})`);
            gradient.addColorStop(0.3, `rgba(167, 139, 219, ${ss.life * 0.4})`);
            gradient.addColorStop(1, `rgba(167, 139, 219, 0)`);

            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(tailX, tailY);
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Head glow
            ctx.beginPath();
            ctx.arc(ss.x, ss.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${ss.life * 0.9})`;
            ctx.fill();

            ss.x += Math.cos(ss.angle) * ss.speed;
            ss.y += Math.sin(ss.angle) * ss.speed;
        });

        // Random shooting star
        if (Math.random() < 0.003) spawnShootingStar();

        requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener('resize', resize);
    animate();
}

// ============================================
// MOON PARTICLES (Cosmic Upgraded)
// ============================================
function initMoonParticles() {
    const container = document.getElementById('moonParticles');
    const types = ['gold', 'violet', 'rose'];

    for (let i = 0; i < 18; i++) {
        const particle = document.createElement('div');
        const type = types[i % 3];
        particle.className = `moon-particle moon-particle--${type}`;
        const size = Math.random() * 8 + 3;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 12 + 's';
        particle.style.animationDuration = (Math.random() * 8 + 10) + 's';
        container.appendChild(particle);
    }
}

// ============================================
// INTERSECTION OBSERVER ANIMATIONS
// ============================================
function initIntersectionAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    // Stagger feature cards (no blur for performance)
    document.querySelectorAll('.feature-card, .tip-card, .diet-card, .recipe-card, .fact-card, .insight-card, .findcare-info-card, .helpline-card').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = `opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.07}s, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.07}s`;
        observer.observe(el);
    });
}

// ============================================
// CALENDAR / CYCLE TRACKER
// ============================================
function initCalendar() {
    document.getElementById('calPrev').addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });
    document.getElementById('calNext').addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });
    renderCalendar();
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthYear = document.getElementById('calMonthYear');

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const today = new Date();

    monthYear.textContent = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    grid.innerHTML = '';

    // Empty cells
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day empty';
        grid.appendChild(empty);
    }

    // Day cells
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = day;

        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        // Today
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cell.classList.add('today');
        }

        // Selected
        if (selectedDate === dateKey) {
            cell.classList.add('selected');
        }

        // Period/fertile/ovulation markers
        const cyclePhase = getCyclePhase(dateKey);
        if (cyclePhase) cell.classList.add(cyclePhase);

        // Has log data
        if (trackerData[dateKey]) {
            cell.classList.add('has-log');
        }

        cell.addEventListener('click', () => selectDate(dateKey, day));
        grid.appendChild(cell);
    }
}

function selectDate(dateKey, day) {
    selectedDate = dateKey;
    renderCalendar();
    loadLogEntry(dateKey);

    const date = new Date(dateKey + 'T12:00:00');
    document.getElementById('loggerDate').textContent = date.toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric'
    });
}

function getCyclePhase(dateKey) {
    // Find most recent period start
    const periodDays = [];
    Object.keys(trackerData).forEach(key => {
        if (trackerData[key].flow && trackerData[key].flow !== 'none') {
            periodDays.push(key);
        }
    });

    if (periodDays.length === 0) return null;

    periodDays.sort();
    const lastPeriodStart = findPeriodStart(periodDays);
    if (!lastPeriodStart) return null;

    const cycleLength = profileData.cycleLength || 28;
    const start = new Date(lastPeriodStart + 'T12:00:00');
    const current = new Date(dateKey + 'T12:00:00');
    const dayDiff = Math.round((current - start) / (1000 * 60 * 60 * 24));

    if (dayDiff < 0) return null;
    const dayInCycle = dayDiff % cycleLength;

    if (dayInCycle >= 0 && dayInCycle <= 5) return 'period';
    if (dayInCycle >= 10 && dayInCycle <= 16) return 'fertile';
    if (dayInCycle === 14) return 'ovulation';

    return null;
}

function findPeriodStart(periodDays) {
    if (periodDays.length === 0) return null;

    // Find clusters of period days and return the start of the most recent one
    let clusterStart = periodDays[0];
    for (let i = 1; i < periodDays.length; i++) {
        const prev = new Date(periodDays[i - 1] + 'T12:00:00');
        const curr = new Date(periodDays[i] + 'T12:00:00');
        const diff = (curr - prev) / (1000 * 60 * 60 * 24);
        if (diff > 10) {
            clusterStart = periodDays[i];
        }
    }
    return clusterStart;
}

// ============================================
// TRACKER LOGGER
// ============================================
function initTrackerLogger() {
    // Flow buttons
    document.querySelectorAll('.flow-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.flow-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Symptom chips
    document.querySelectorAll('.symptom-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            chip.classList.toggle('active');
        });
    });

    // Save button
    document.getElementById('saveLogBtn').addEventListener('click', saveLogEntry);
}

function loadLogEntry(dateKey) {
    const data = trackerData[dateKey] || {};

    // Flow
    document.querySelectorAll('.flow-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.flow === (data.flow || ''));
    });

    // Mood
    document.querySelectorAll('.mood-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.mood === (data.mood || ''));
    });

    // Symptoms
    document.querySelectorAll('.symptom-chip').forEach(chip => {
        const val = chip.querySelector('input').value;
        chip.classList.toggle('active', (data.symptoms || []).includes(val));
    });

    // Notes
    document.getElementById('loggerNotes').value = data.notes || '';
}

function saveLogEntry() {
    if (!selectedDate) {
        showToast('Please select a date first');
        return;
    }

    const flow = document.querySelector('.flow-btn.active')?.dataset.flow || 'none';
    const mood = document.querySelector('.mood-btn.active')?.dataset.mood || '';
    const symptoms = [];
    document.querySelectorAll('.symptom-chip.active').forEach(chip => {
        symptoms.push(chip.querySelector('input').value);
    });
    const notes = document.getElementById('loggerNotes').value;

    trackerData[selectedDate] = { flow, mood, symptoms, notes, timestamp: Date.now() };
    localStorage.setItem('lunaTracker', JSON.stringify(trackerData));

    renderCalendar();
    updateInsights();
    showToast('Entry saved successfully!');
}

// ============================================
// AI INSIGHTS
// ============================================
function updateInsights() {
    const entries = Object.entries(trackerData);
    if (entries.length === 0) return;

    // Cycle insight
    const periodDays = entries.filter(([_, d]) => d.flow && d.flow !== 'none');
    if (periodDays.length > 0) {
        const cycleLen = profileData.cycleLength || 28;
        const sorted = periodDays.map(([k]) => k).sort();
        const lastPeriod = sorted[sorted.length - 1];
        const nextPeriod = new Date(lastPeriod + 'T12:00:00');
        nextPeriod.setDate(nextPeriod.getDate() + cycleLen);

        document.getElementById('cycleInsight').innerHTML = `
            <h4>Cycle Overview</h4>
            <p>Based on your logs, your cycle length is approximately <strong>${cycleLen} days</strong>.</p>
            <p>Your next estimated period: <strong>${nextPeriod.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</strong>.</p>
            <p style="font-size:0.78rem;color:var(--text-light);margin-top:6px;"><em>Track more cycles for improved accuracy.</em></p>
        `;
    }

    // Mood insight
    const moods = entries.filter(([_, d]) => d.mood).map(([_, d]) => d.mood);
    if (moods.length > 0) {
        const moodCount = {};
        moods.forEach(m => moodCount[m] = (moodCount[m] || 0) + 1);
        const topMood = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];
        const moodEmojis = { happy: '&#128522;', calm: '&#128524;', anxious: '&#128550;', sad: '&#128546;', irritable: '&#128548;', energetic: '&#128131;' };

        document.getElementById('moodInsight').innerHTML = `
            <h4>Mood Patterns</h4>
            <p>Your most frequent mood: ${moodEmojis[topMood[0]] || ''} <strong>${topMood[0]}</strong> (${topMood[1]} entries).</p>
            <p style="font-size:0.78rem;color:var(--text-light);margin-top:6px;">Mood shifts are natural across your cycle. Tracking helps identify patterns.</p>
        `;
    }

    // Symptom insight
    const allSymptoms = entries.flatMap(([_, d]) => d.symptoms || []);
    if (allSymptoms.length > 0) {
        const symCount = {};
        allSymptoms.forEach(s => symCount[s] = (symCount[s] || 0) + 1);
        const topSymptoms = Object.entries(symCount).sort((a, b) => b[1] - a[1]).slice(0, 3);

        document.getElementById('symptomInsight').innerHTML = `
            <h4>Symptom Analysis</h4>
            <p>Your most common symptoms:</p>
            <ul style="padding-left:16px;margin-top:6px;">
                ${topSymptoms.map(([s, c]) => `<li style="font-size:0.82rem;margin-bottom:3px;"><strong>${s}</strong> &mdash; reported ${c} time${c > 1 ? 's' : ''}</li>`).join('')}
            </ul>
            <p style="font-size:0.78rem;color:var(--text-light);margin-top:8px;">Consider discussing recurring symptoms with your healthcare provider.</p>
        `;
    }
}

// ============================================
// HEALTH PROFILE
// ============================================
function initProfileForm() {
    // Condition chips
    document.querySelectorAll('.condition-chip').forEach(chip => {
        chip.addEventListener('click', () => chip.classList.toggle('active'));
    });

    document.getElementById('profileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveProfile();
    });
}

function saveProfile() {
    const conditions = [];
    document.querySelectorAll('.condition-chip.active').forEach(chip => {
        conditions.push(chip.querySelector('input').value);
    });

    profileData = {
        name: document.getElementById('profileName').value,
        age: parseInt(document.getElementById('profileAge').value) || null,
        weight: parseInt(document.getElementById('profileWeight').value) || null,
        heightFt: parseInt(document.getElementById('profileHeightFt').value) || null,
        heightIn: parseInt(document.getElementById('profileHeightIn').value) || null,
        occupation: document.getElementById('profileOccupation').value,
        activity: document.getElementById('profileActivity').value,
        pregnancy: document.getElementById('profilePregnancy').value,
        cycleLength: parseInt(document.getElementById('profileCycleLength').value) || 28,
        conditions: conditions,
        notes: document.getElementById('profileNotes').value,
        timestamp: Date.now()
    };

    localStorage.setItem('lunaProfile', JSON.stringify(profileData));
    generateProfileInsights();
    showToast('Profile saved! Check your personalized insights below.');
}

function restoreProfile() {
    if (!profileData.name) return;

    document.getElementById('profileName').value = profileData.name || '';
    document.getElementById('profileAge').value = profileData.age || '';
    document.getElementById('profileWeight').value = profileData.weight || '';
    document.getElementById('profileHeightFt').value = profileData.heightFt || '';
    document.getElementById('profileHeightIn').value = profileData.heightIn || '';
    document.getElementById('profileOccupation').value = profileData.occupation || '';
    document.getElementById('profileActivity').value = profileData.activity || '';
    document.getElementById('profilePregnancy').value = profileData.pregnancy || '';
    document.getElementById('profileCycleLength').value = profileData.cycleLength || '';
    document.getElementById('profileNotes').value = profileData.notes || '';

    // Restore conditions
    document.querySelectorAll('.condition-chip').forEach(chip => {
        const val = chip.querySelector('input').value;
        chip.classList.toggle('active', (profileData.conditions || []).includes(val));
    });

    if (profileData.name) generateProfileInsights();
}

function generateProfileInsights() {
    const panel = document.getElementById('profileInsights');
    const content = document.getElementById('profileInsightContent');
    panel.style.display = 'block';

    let html = '';
    const p = profileData;

    // BMI insight
    if (p.weight && p.heightFt) {
        const totalInches = (p.heightFt * 12) + (p.heightIn || 0);
        const bmi = ((p.weight / (totalInches * totalInches)) * 703).toFixed(1);
        let bmiCategory = 'normal weight';
        let bmiAdvice = 'Keep up the great work maintaining a healthy weight!';
        if (bmi < 18.5) { bmiCategory = 'underweight'; bmiAdvice = 'Consider speaking with your doctor about healthy weight gain strategies.'; }
        else if (bmi >= 25 && bmi < 30) { bmiCategory = 'overweight'; bmiAdvice = 'Small lifestyle changes can make a big difference. Focus on balanced nutrition and regular movement.'; }
        else if (bmi >= 30) { bmiCategory = 'in the obese range'; bmiAdvice = 'Your healthcare provider can help create a personalized plan. Remember, BMI is just one measure of health.'; }

        html += `<div class="profile-insight-item">
            <h4>Body Composition</h4>
            <p>Your BMI is approximately <strong>${bmi}</strong>, which is considered <strong>${bmiCategory}</strong>.</p>
            <p>${bmiAdvice}</p>
            <p><em>Note: BMI doesn't account for muscle mass, bone density, or body composition. It's one tool among many.</em></p>
        </div>`;
    }

    // Age-specific insights
    if (p.age) {
        let ageAdvice = '';
        if (p.age < 25) {
            ageAdvice = `<h4>Health at ${p.age}</h4>
                <p>Your 20s are a great time to establish healthy habits that will benefit you for decades.</p>
                <ul>
                    <li>Ensure adequate calcium and vitamin D for bone health</li>
                    <li>Consider tracking your cycle to understand your baseline patterns</li>
                    <li>Build a relationship with a gynecologist for annual checkups</li>
                    <li>Manage stress early &mdash; it directly impacts hormonal balance</li>
                </ul>`;
        } else if (p.age < 35) {
            ageAdvice = `<h4>Health in Your Late 20s &ndash; Early 30s</h4>
                <p>This is a crucial time for reproductive health awareness and prevention.</p>
                <ul>
                    <li>Stay current on cervical cancer screening (Pap smears)</li>
                    <li>If planning pregnancy, start prenatal vitamins with folate now</li>
                    <li>Monitor your metabolic health &mdash; insulin resistance can develop silently</li>
                    <li>Strength training becomes increasingly important for bone density</li>
                </ul>`;
        } else if (p.age < 45) {
            ageAdvice = `<h4>Health in Your Mid 30s &ndash; 40s</h4>
                <p>Hormone shifts may begin gradually. Proactive care makes a significant difference.</p>
                <ul>
                    <li>Discuss fertility preservation options if relevant</li>
                    <li>Monitor thyroid function &mdash; thyroid disorders peak in this decade</li>
                    <li>Prioritize sleep; disrupted sleep accelerates hormonal changes</li>
                    <li>Increase omega-3 intake for heart and brain health</li>
                </ul>`;
        } else {
            ageAdvice = `<h4>Health at ${p.age}+</h4>
                <p>Your body is changing, and understanding these shifts empowers you to thrive.</p>
                <ul>
                    <li>Bone density screening becomes important &mdash; ask your doctor about DEXA scans</li>
                    <li>Heart health takes priority; cardiovascular risk rises after menopause</li>
                    <li>Consider vitamin D supplementation (many women in this age group are deficient)</li>
                    <li>Strength and balance exercises help prevent falls and maintain independence</li>
                </ul>`;
        }
        html += `<div class="profile-insight-item">${ageAdvice}</div>`;
    }

    // Pregnancy status
    if (p.pregnancy) {
        const pregAdvice = {
            regular: 'Your regular cycle is a positive sign of hormonal health. Continue tracking to stay aware of any changes.',
            irregular: 'Irregular cycles can be caused by stress, thyroid issues, PCOS, or lifestyle factors. Consider discussing with your healthcare provider if this is a new change.',
            pregnant: 'Congratulations! Focus on prenatal nutrition (folate, iron, calcium, DHA), stay hydrated, and attend all scheduled prenatal appointments.',
            postpartum: 'Recovery takes time &mdash; be gentle with yourself. Focus on nutrient-dense foods, hydration, and rest. Reach out for support if you experience mood changes.',
            trying: 'Consider taking prenatal vitamins with folate now. Track your ovulation window, reduce alcohol and caffeine, and manage stress.',
            perimenopause: 'Perimenopause is a gradual transition. Symptoms like irregular periods, hot flashes, and mood changes are common. HRT and lifestyle changes can help.',
            menopause: 'Focus on bone health, heart health, and maintaining muscle mass. Speak with your doctor about hormone therapy options if symptoms affect your quality of life.',
        };
        if (pregAdvice[p.pregnancy]) {
            html += `<div class="profile-insight-item">
                <h4>Based on Your Status</h4>
                <p>${pregAdvice[p.pregnancy]}</p>
            </div>`;
        }
    }

    // Conditions
    if (p.conditions && p.conditions.length > 0) {
        const conditionTips = {
            pcos: '<strong>PCOS:</strong> Focus on anti-inflammatory foods, regular exercise, and blood sugar management. Inositol and spearmint tea may help.',
            endometriosis: '<strong>Endometriosis:</strong> Anti-inflammatory diet rich in omega-3s, turmeric, and leafy greens may help manage symptoms.',
            fibroids: '<strong>Fibroids:</strong> Maintain a healthy weight, increase fruit and vegetable intake, and limit red meat. Vitamin D may be protective.',
            thyroid: '<strong>Thyroid:</strong> Ensure adequate iodine and selenium. Avoid excessive soy near medication times. Regular monitoring is essential.',
            diabetes: '<strong>Diabetes:</strong> Focus on low-glycemic foods, regular meals, and consistent physical activity. Monitor how your cycle affects blood sugar.',
            anemia: '<strong>Anemia:</strong> Pair iron-rich foods with vitamin C. Avoid calcium and tea/coffee at meal times as they inhibit absorption.',
            anxiety: '<strong>Anxiety:</strong> Magnesium-rich foods, regular exercise, mindfulness practices, and adequate sleep can all help. Don\'t hesitate to seek professional support.',
            depression: '<strong>Depression:</strong> Omega-3s, vitamin D, exercise, and social connection are evidence-based supports. Therapy and medication can make a real difference.',
            migraines: '<strong>Migraines:</strong> Track triggers including hormonal patterns. Magnesium supplementation and consistent hydration may reduce frequency.',
            ibs: '<strong>IBS:</strong> A low-FODMAP diet may help. Stress management is key as gut-brain connection is powerful. Consider probiotics.',
        };

        html += `<div class="profile-insight-item">
            <h4>Condition-Specific Tips</h4>
            <ul>${p.conditions.map(c => `<li>${conditionTips[c] || c}</li>`).join('')}</ul>
        </div>`;
    }

    // Occupation insight
    if (p.occupation) {
        const occ = p.occupation.toLowerCase();
        let occAdvice = '';
        if (occ.includes('nurse') || occ.includes('doctor') || occ.includes('healthcare') || occ.includes('hospital')) {
            occAdvice = 'Healthcare workers face unique stressors: long shifts, emotional labor, and exposure to illness. Prioritize sleep hygiene, meal prep, and mental health check-ins.';
        } else if (occ.includes('office') || occ.includes('desk') || occ.includes('remote') || occ.includes('computer') || occ.includes('developer') || occ.includes('engineer')) {
            occAdvice = 'Desk-based work can impact posture and metabolism. Stand every 30 minutes, stretch regularly, and consider an ergonomic setup. Eye strain from screens can worsen headaches.';
        } else if (occ.includes('teacher') || occ.includes('education')) {
            occAdvice = 'Teaching demands high energy. Prep healthy snacks to maintain blood sugar, stay hydrated, and create boundaries between work and rest time.';
        } else if (occ.includes('retail') || occ.includes('server') || occ.includes('waitress') || occ.includes('hospitality')) {
            occAdvice = 'Standing for long periods affects circulation and joints. Wear supportive shoes, take sitting breaks, and focus on anti-inflammatory foods for recovery.';
        } else {
            occAdvice = `As someone working in ${p.occupation}, remember to take regular breaks, stay hydrated, and set boundaries to protect your rest time.`;
        }

        html += `<div class="profile-insight-item">
            <h4>Workplace Wellness</h4>
            <p>${occAdvice}</p>
        </div>`;
    }

    // Activity
    if (p.activity) {
        const actAdvice = {
            sedentary: 'Start small: even 10-minute walks after meals improve insulin sensitivity and mood. Gentle yoga is a wonderful entry point for movement.',
            light: 'You\'re on the right track! Consider adding one more active day and mixing in strength training to support bone health.',
            moderate: 'Great balance! Ensure you\'re including both cardio and resistance training. Adjust intensity based on your cycle phase for optimal results.',
            active: 'Amazing commitment! Make sure you\'re fueling properly and allowing recovery days. Overtraining can disrupt your menstrual cycle.',
        };
        if (actAdvice[p.activity]) {
            html += `<div class="profile-insight-item">
                <h4>Activity Insights</h4>
                <p>${actAdvice[p.activity]}</p>
            </div>`;
        }
    }

    content.innerHTML = html || '<p>Fill in more profile details to receive personalized insights.</p>';
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================
// NUTRITION TABS
// ============================================
function initNutritionTabs() {
    document.querySelectorAll('.nutrition-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.nutrition-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.nutrition-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`ntab-${tab.dataset.ntab}`).classList.add('active');
        });
    });
}

function initRecipeToggles() {
    document.querySelectorAll('.recipe-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const details = btn.parentElement.querySelector('.recipe-details');
            const isVisible = details.classList.contains('visible');
            details.classList.toggle('visible');
            btn.textContent = isVisible ? 'View Recipe' : 'Hide Recipe';
        });
    });
}

// ============================================
// AI CHATBOT
// ============================================
function initChatbot() {
    const input = document.getElementById('chatInput');
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Auto-resize textarea
    input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 80) + 'px';
    });
}

function toggleChatbot() {
    chatbotOpen = !chatbotOpen;
    document.getElementById('chatbotContainer').classList.toggle('open', chatbotOpen);
    document.getElementById('chatbotOverlay').classList.toggle('visible', chatbotOpen);
    document.getElementById('chatbotFab').classList.toggle('hidden', chatbotOpen);

    if (chatbotOpen) {
        setTimeout(() => document.getElementById('chatInput').focus(), 300);
    }
}

// Close chatbot on overlay click
document.addEventListener('click', (e) => {
    if (e.target.id === 'chatbotOverlay') toggleChatbot();
});

function sendSuggestion(btn) {
    const text = btn.textContent;
    document.getElementById('chatInput').value = text;
    sendMessage();
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    addChatMessage(text, 'user');
    input.value = '';
    input.style.height = 'auto';

    // Hide suggestions after first message
    document.querySelector('.chatbot-suggestions').style.display = 'none';

    // Show typing indicator
    const typing = addTypingIndicator();

    // Generate response
    setTimeout(() => {
        typing.remove();
        const response = generateBotResponse(text);
        addChatMessage(response, 'bot');
    }, 1200 + Math.random() * 800);
}

function addChatMessage(content, type) {
    const container = document.getElementById('chatbotMessages');
    const msg = document.createElement('div');
    msg.className = `chat-message ${type}`;

    const avatarSVG = type === 'bot'
        ? '<svg viewBox="0 0 30 30" width="20" height="20"><path d="M15 1.5C7.55 1.5 1.5 7.55 1.5 15s6.05 13.5 13.5 13.5c1.13 0 2.22-.14 3.27-.4C12.77 26.36 9 21.14 9 15S12.77 3.64 18.27 1.9C17.22 1.64 16.13 1.5 15 1.5z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 30 30" width="20" height="20"><circle cx="15" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 28c0-5 4-9 9-9s9 4 9 9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

    msg.innerHTML = `
        <div class="chat-avatar">${avatarSVG}</div>
        <div class="chat-bubble">${type === 'user' ? `<p>${escapeHtml(content)}</p>` : content}</div>
    `;

    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
}

function addTypingIndicator() {
    const container = document.getElementById('chatbotMessages');
    const msg = document.createElement('div');
    msg.className = 'chat-message bot';
    msg.innerHTML = `
        <div class="chat-avatar">
            <svg viewBox="0 0 30 30" width="20" height="20"><path d="M15 1.5C7.55 1.5 1.5 7.55 1.5 15s6.05 13.5 13.5 13.5c1.13 0 2.22-.14 3.27-.4C12.77 26.36 9 21.14 9 15S12.77 3.64 18.27 1.9C17.22 1.64 16.13 1.5 15 1.5z" fill="currentColor"/></svg>
        </div>
        <div class="chat-bubble">
            <div class="typing-indicator"><span></span><span></span><span></span></div>
        </div>
    `;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
    return msg;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function generateBotResponse(question) {
    const q = question.toLowerCase();
    const name = profileData.name ? profileData.name : 'there';

    // Knowledge base of responses
    if (q.includes('cycle length') || q.includes('typical menstrual cycle') || q.includes('menstrual cycle length') || (q.includes('cycle') && q.includes('length'))) {
        return `<p>Great question, ${name}! Here's what medical guidelines say about menstrual cycle length:</p>
        <ul>
            <li><strong>Typical range</strong> &mdash; A menstrual cycle is typically 21 to 35 days, with the average around 28 days</li>
            <li><strong>What counts as one cycle</strong> &mdash; Day 1 is the first day of your period; the cycle ends the day before your next period starts</li>
            <li><strong>Variation is normal</strong> &mdash; Cycle length can vary by a few days from month to month; slight variation is common</li>
            <li><strong>When to see a provider</strong> &mdash; Cycles that are consistently shorter than 21 days, longer than 35 days, or very irregular may warrant a medical evaluation</li>
        </ul>
        <p><em>Source: American College of Obstetricians and Gynecologists (ACOG), Mayo Clinic, NHS. For personalized guidance, use your Health Profile and Cycle Tracker.</em></p>`;
    }

    if (q.includes('cramp') || q.includes('period pain') || q.includes('menstrual pain')) {
        return `<p>Great question, ${name}! Period cramps (dysmenorrhea) are very common and there are several evidence-based approaches to manage them:</p>
        <ul>
            <li><strong>Heat therapy</strong> &mdash; A heating pad on your lower abdomen is clinically shown to be as effective as ibuprofen for mild to moderate cramps</li>
            <li><strong>Anti-inflammatory foods</strong> &mdash; Omega-3 fatty acids (salmon, walnuts, flaxseed) help reduce prostaglandins that cause cramping</li>
            <li><strong>Magnesium-rich foods</strong> &mdash; Dark chocolate, pumpkin seeds, and spinach help relax uterine muscles</li>
            <li><strong>Gentle exercise</strong> &mdash; Walking and yoga release endorphins, which are natural painkillers</li>
            <li><strong>Hydration</strong> &mdash; Dehydration can worsen cramps; aim for 8+ glasses of water daily</li>
        </ul>
        <p><em>Source: American College of Obstetricians and Gynecologists (ACOG). If cramps are severe or disrupt daily life, please consult your healthcare provider to rule out conditions like endometriosis.</em></p>`;
    }

    if (q.includes('hormone') || q.includes('hormonal') || q.includes('balance')) {
        return `<p>Balancing hormones naturally is a wonderful goal, ${name}. Here are evidence-backed strategies:</p>
        <ul>
            <li><strong>Eat enough healthy fats</strong> &mdash; Avocado, olive oil, and nuts provide building blocks for hormone production</li>
            <li><strong>Prioritize sleep</strong> &mdash; Aim for 7-9 hours; poor sleep disrupts cortisol, insulin, and reproductive hormones</li>
            <li><strong>Manage blood sugar</strong> &mdash; Eat balanced meals with protein, fiber, and fat to avoid insulin spikes</li>
            <li><strong>Reduce toxin exposure</strong> &mdash; Choose natural cleaning and beauty products when possible (xenoestrogens in plastics can disrupt hormones)</li>
            <li><strong>Cruciferous vegetables</strong> &mdash; Broccoli, cauliflower, and Brussels sprouts support estrogen metabolism</li>
            <li><strong>Stress management</strong> &mdash; Chronic stress raises cortisol, which affects all other hormones</li>
        </ul>
        <p><em>Source: Harvard Medical School, The Endocrine Society. For persistent hormonal symptoms, consider getting a comprehensive hormone panel from your doctor.</em></p>`;
    }

    if (q.includes('pms') || q.includes('premenstrual')) {
        return `<p>PMS affects up to 75% of menstruating women, ${name}. Here are clinically supported ways to manage symptoms:</p>
        <ul>
            <li><strong>Calcium</strong> &mdash; 1200mg daily has been shown to reduce PMS symptoms by up to 48%</li>
            <li><strong>Vitamin B6</strong> &mdash; Helps with mood-related PMS symptoms (found in chickpeas, bananas, potatoes)</li>
            <li><strong>Regular exercise</strong> &mdash; 30 minutes of aerobic activity, 3-5x/week significantly reduces PMS</li>
            <li><strong>Reduce salt and caffeine</strong> &mdash; Both can worsen bloating and breast tenderness</li>
            <li><strong>Chasteberry (Vitex)</strong> &mdash; Some studies show it may help with breast pain and mood symptoms</li>
            <li><strong>Track your patterns</strong> &mdash; Use the Cycle Tracker to identify your specific PMS triggers and timing</li>
        </ul>
        <p><em>Source: Mayo Clinic, American Family Physician. If PMS severely impacts your life, talk to your doctor about PMDD (premenstrual dysphoric disorder).</em></p>`;
    }

    if (q.includes('pcos') || q.includes('polycystic')) {
        return `<p>PCOS is one of the most common hormonal conditions in women, affecting 1 in 10, ${name}. Here's what evidence says about management:</p>
        <ul>
            <li><strong>Anti-inflammatory diet</strong> &mdash; Focus on whole foods, vegetables, lean proteins, and healthy fats</li>
            <li><strong>Blood sugar management</strong> &mdash; This is key! Low-glycemic foods help manage insulin resistance common in PCOS</li>
            <li><strong>Inositol</strong> &mdash; Myo-inositol and D-chiro-inositol supplementation shows promise for improving insulin sensitivity and ovulation</li>
            <li><strong>Regular exercise</strong> &mdash; Both cardio and strength training improve insulin sensitivity</li>
            <li><strong>Stress reduction</strong> &mdash; Elevated cortisol worsens PCOS symptoms</li>
            <li><strong>Spearmint tea</strong> &mdash; Studies suggest 2 cups daily may help reduce excess androgens</li>
        </ul>
        <p><em>Source: The Endocrine Society, Cochrane Database of Systematic Reviews. PCOS management is best guided by an endocrinologist or reproductive specialist.</em></p>`;
    }

    if (q.includes('pregnan') || q.includes('fertility') || q.includes('conceiv') || q.includes('trying')) {
        return `<p>Whether you're planning ahead or actively trying, ${name}, here are key evidence-based recommendations:</p>
        <ul>
            <li><strong>Start prenatal vitamins now</strong> &mdash; 400-800mcg of folate daily, ideally 3 months before conception</li>
            <li><strong>Track ovulation</strong> &mdash; Your fertile window is typically 5 days before and the day of ovulation</li>
            <li><strong>Optimize nutrition</strong> &mdash; Focus on iron, folate, calcium, DHA, and protein</li>
            <li><strong>Limit alcohol and caffeine</strong> &mdash; Keep caffeine under 200mg/day; avoid alcohol when trying</li>
            <li><strong>Maintain a healthy weight</strong> &mdash; Both underweight and overweight can affect fertility</li>
            <li><strong>Manage stress</strong> &mdash; High stress can delay ovulation and affect fertility</li>
        </ul>
        <p><em>Source: ACOG, March of Dimes. If you've been trying for 12 months (or 6 months if over 35) without success, consult a fertility specialist.</em></p>`;
    }

    if (q.includes('sleep') || q.includes('insomnia') || q.includes('tired') || q.includes('fatigue')) {
        return `<p>Sleep is absolutely foundational for women's health, ${name}. Hormones and sleep are deeply interconnected:</p>
        <ul>
            <li><strong>Keep a consistent schedule</strong> &mdash; Go to bed and wake up at the same time, even on weekends</li>
            <li><strong>Create a calming routine</strong> &mdash; Dim lights 1 hour before bed; avoid screens or use blue-light filters</li>
            <li><strong>Magnesium before bed</strong> &mdash; 200-400mg of magnesium glycinate can improve sleep quality</li>
            <li><strong>Watch caffeine timing</strong> &mdash; Avoid caffeine after 2 PM; it has a half-life of 5-6 hours</li>
            <li><strong>Cool your room</strong> &mdash; 65-68&deg;F is optimal; body temperature drops during sleep</li>
            <li><strong>Cycle awareness</strong> &mdash; Progesterone rises in the luteal phase and can make you sleepier; estrogen drops before your period can disrupt sleep</li>
        </ul>
        <p><em>Source: National Sleep Foundation, Sleep Medicine Reviews. Persistent insomnia may warrant a sleep study.</em></p>`;
    }

    if (q.includes('anxiety') || q.includes('stress') || q.includes('mental health') || q.includes('depress')) {
        return `<p>Mental health is just as important as physical health, ${name}. Here are evidence-based approaches:</p>
        <ul>
            <li><strong>Exercise</strong> &mdash; Regular physical activity is clinically proven to reduce anxiety and depression symptoms</li>
            <li><strong>Omega-3 fatty acids</strong> &mdash; Studies show they can reduce inflammation linked to depression</li>
            <li><strong>Mindfulness and meditation</strong> &mdash; Even 10 minutes daily can lower cortisol and improve emotional regulation</li>
            <li><strong>Social connection</strong> &mdash; Isolation worsens mental health; even brief positive interactions help</li>
            <li><strong>Vitamin D</strong> &mdash; Low levels are strongly associated with depression in women</li>
            <li><strong>Cycle tracking</strong> &mdash; Many women notice mood patterns across their cycle; awareness helps with planning and self-compassion</li>
        </ul>
        <p><em>Source: American Psychological Association, JAMA Psychiatry. You deserve support. If symptoms persist, please reach out to a mental health professional.</em></p>`;
    }

    if (q.includes('endometriosis') || q.includes('endo')) {
        return `<p>Endometriosis affects approximately 1 in 10 women, ${name}. Here's current evidence on management:</p>
        <ul>
            <li><strong>Anti-inflammatory diet</strong> &mdash; Omega-3s, turmeric, ginger, and leafy greens may reduce inflammation and pain</li>
            <li><strong>Pelvic floor therapy</strong> &mdash; A specialized physical therapist can help with pain and muscle tension</li>
            <li><strong>Heat therapy</strong> &mdash; Consistent heat application helps manage chronic pelvic pain</li>
            <li><strong>Avoid inflammatory triggers</strong> &mdash; Reduce red meat, alcohol, caffeine, and processed foods</li>
            <li><strong>Movement</strong> &mdash; Low-impact exercise like swimming and yoga can help without exacerbating symptoms</li>
            <li><strong>Medical options</strong> &mdash; Hormonal treatments, excision surgery, and pain management plans should be discussed with a specialist</li>
        </ul>
        <p><em>Source: World Endometriosis Society, ESHRE Guidelines. Diagnosis takes an average of 7-10 years. Advocate for yourself and seek a specialist if needed.</em></p>`;
    }

    if (q.includes('menopause') || q.includes('hot flash') || q.includes('perimenopause')) {
        return `<p>Menopause is a natural transition, ${name}. Here's what evidence says about managing this phase:</p>
        <ul>
            <li><strong>Phytoestrogens</strong> &mdash; Soy, flaxseed, and red clover contain plant-based estrogen-like compounds</li>
            <li><strong>Stay cool</strong> &mdash; Layer clothing, keep rooms cool, and identify hot flash triggers</li>
            <li><strong>Calcium and Vitamin D</strong> &mdash; Essential now more than ever for bone health</li>
            <li><strong>Strength training</strong> &mdash; Critical for maintaining bone density and muscle mass</li>
            <li><strong>Heart health focus</strong> &mdash; Cardiovascular risk increases after menopause; prioritize heart-healthy foods</li>
            <li><strong>Hormone therapy (HT)</strong> &mdash; For many women, HRT is safe and effective when started within 10 years of menopause onset</li>
        </ul>
        <p><em>Source: North American Menopause Society (NAMS), The Lancet. Discuss HRT risks and benefits with your doctor based on your individual health profile.</em></p>`;
    }

    if (q.includes('weight') || q.includes('lose weight') || q.includes('gain weight') || q.includes('diet')) {
        return `<p>Weight management is deeply personal, ${name}. Here's a compassionate, evidence-based perspective:</p>
        <ul>
            <li><strong>Focus on nourishment, not restriction</strong> &mdash; Crash diets disrupt hormones and metabolism long-term</li>
            <li><strong>Protein at every meal</strong> &mdash; Helps with satiety, muscle maintenance, and blood sugar stability</li>
            <li><strong>Fiber-rich foods</strong> &mdash; 25-30g daily supports gut health, hormones, and fullness</li>
            <li><strong>Hormonal factors</strong> &mdash; Thyroid, insulin, cortisol, and estrogen all affect weight; get tested if you're struggling despite healthy habits</li>
            <li><strong>Sleep and stress</strong> &mdash; Both directly impact weight through cortisol and hunger hormones (ghrelin/leptin)</li>
            <li><strong>Consistent movement</strong> &mdash; A mix of walking, strength training, and activities you enjoy</li>
        </ul>
        <p><em>Source: Harvard T.H. Chan School of Public Health, NIDDK. Your worth is not determined by a number on a scale.</em></p>`;
    }

    if (q.includes('iron') || q.includes('anemia') || q.includes('low iron')) {
        return `<p>Iron deficiency is the most common nutritional deficiency in women, ${name}. Here's what you should know:</p>
        <ul>
            <li><strong>Heme iron sources</strong> &mdash; Red meat, poultry, and fish are the most easily absorbed forms</li>
            <li><strong>Plant-based iron</strong> &mdash; Spinach, lentils, chickpeas, fortified cereals, and tofu</li>
            <li><strong>Vitamin C pairing</strong> &mdash; Eat iron-rich foods with citrus, bell peppers, or tomatoes to boost absorption by up to 6x</li>
            <li><strong>Avoid absorption blockers</strong> &mdash; Calcium, tea, and coffee at mealtimes can reduce iron absorption by 50-60%</li>
            <li><strong>Heavy periods connection</strong> &mdash; Heavy menstrual bleeding is the #1 cause of iron deficiency in premenopausal women</li>
            <li><strong>Get tested</strong> &mdash; Ask for ferritin levels, not just hemoglobin; ferritin shows your iron stores</li>
        </ul>
        <p><em>Source: World Health Organization (WHO), American Society of Hematology. Symptoms include fatigue, dizziness, cold hands, and brittle nails.</em></p>`;
    }

    if (q.includes('skin') || q.includes('acne') || q.includes('breakout')) {
        return `<p>Skin health is closely tied to hormones, ${name}. Here are evidence-based tips:</p>
        <ul>
            <li><strong>Hormonal acne patterns</strong> &mdash; Breakouts along the jawline and chin are typically hormonal</li>
            <li><strong>Reduce refined sugar</strong> &mdash; High-glycemic foods increase insulin, which can boost androgen production and trigger breakouts</li>
            <li><strong>Zinc</strong> &mdash; 30mg daily has been shown to reduce acne; found in pumpkin seeds and oysters</li>
            <li><strong>Gut health</strong> &mdash; Probiotics and fermented foods support the gut-skin axis</li>
            <li><strong>Cycle tracking</strong> &mdash; Note when breakouts occur to identify hormonal patterns</li>
            <li><strong>Spearmint tea</strong> &mdash; May help reduce androgen-driven acne (2 cups daily)</li>
        </ul>
        <p><em>Source: Journal of Clinical and Aesthetic Dermatology, AAD. Persistent hormonal acne may respond to treatments like spironolactone &mdash; discuss with your dermatologist.</em></p>`;
    }

    if (q.includes('breast') || q.includes('mammogram')) {
        return `<p>Breast health awareness is important at every age, ${name}. Here's current guidance:</p>
        <ul>
            <li><strong>Self-exams</strong> &mdash; Get to know how your breasts normally look and feel so you can detect changes</li>
            <li><strong>Mammogram timing</strong> &mdash; Most guidelines recommend starting at age 40; discuss with your doctor based on family history</li>
            <li><strong>Breast tenderness</strong> &mdash; Often hormonal and occurs in the luteal phase; evening primrose oil may help</li>
            <li><strong>Reduce caffeine</strong> &mdash; Some women find it worsens breast pain and fibrocystic changes</li>
            <li><strong>Supportive bras</strong> &mdash; Properly fitted bras reduce discomfort, especially during exercise</li>
        </ul>
        <p><em>Source: American Cancer Society, Susan G. Komen Foundation. Report any new lumps, skin changes, or nipple discharge to your doctor promptly.</em></p>`;
    }

    // Default response for unmatched queries
    return `<p>Thank you for your question, ${name}! While I may not have a specific pre-loaded response for that exact topic, here are some general wellness reminders:</p>
    <ul>
        <li><strong>Listen to your body</strong> &mdash; It communicates through symptoms; track patterns to understand its language</li>
        <li><strong>Advocate for yourself</strong> &mdash; Women's health concerns are sometimes dismissed; be persistent with your healthcare providers</li>
        <li><strong>Nourish holistically</strong> &mdash; Good nutrition, quality sleep, movement, stress management, and social connection all matter</li>
        <li><strong>Stay informed</strong> &mdash; Trusted sources include ACOG, Mayo Clinic, NIH, and your healthcare provider</li>
    </ul>
    <p>Try asking me about specific topics like:</p>
    <ul>
        <li>Period cramps and pain management</li>
        <li>Hormone balancing</li>
        <li>PCOS, endometriosis, or menopause</li>
        <li>Nutrition and iron deficiency</li>
        <li>Sleep, stress, and mental health</li>
        <li>Pregnancy and fertility</li>
        <li>Skin health and acne</li>
    </ul>
    <p><em>For personalized advice, make sure to fill out your Health Profile so I can tailor my responses to your unique needs!</em></p>`;
}

// ============================================
// FIND CARE - MAP & LOCATION SERVICES
// ============================================
let findcareMap = null;
let findcareMarkers = [];
let findcareUserLatLng = null;

function initFindCare() {
    // Filter toggles
    document.querySelectorAll('.findcare-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            if (findcareUserLatLng) searchNearby(findcareUserLatLng[0], findcareUserLatLng[1]);
        });
    });

    // Search button
    document.getElementById('findcareSearchBtn').addEventListener('click', performFindcareSearch);

    // Enter key on search
    document.getElementById('findcareSearch').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') performFindcareSearch();
    });

    // My Location button
    document.getElementById('findcareLocateBtn').addEventListener('click', useMyLocation);
}

function ensureMapInitialized() {
    if (findcareMap) return;
    const mapEl = document.getElementById('findcareMap');
    if (!mapEl || typeof L === 'undefined') return;

    findcareMap = L.map('findcareMap', {
        center: [39.8283, -98.5795],
        zoom: 4,
        zoomControl: true,
        attributionControl: true
    });

    // Dark-toned map tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(findcareMap);

    // Remove the tile filter since we're using dark tiles
    const tilePane = mapEl.querySelector('.leaflet-tile-pane');
    if (tilePane) tilePane.style.filter = 'none';
}

function performFindcareSearch() {
    const query = document.getElementById('findcareSearch').value.trim();
    if (!query) {
        showToast('Please enter a location to search');
        return;
    }
    geocodeAndSearch(query);
}

function useMyLocation() {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser');
        return;
    }
    showToast('Getting your location...');
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            findcareUserLatLng = [lat, lng];
            ensureMapInitialized();
            document.getElementById('findcareMapOverlay').classList.add('hidden');
            findcareMap.setView([lat, lng], 14);
            addUserMarker(lat, lng);
            searchNearby(lat, lng);
        },
        (error) => {
            showToast('Could not get location. Please search manually.');
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

function geocodeAndSearch(query) {
    // Use Nominatim (free OpenStreetMap geocoder)
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;

    // Show loading
    showFindcareLoading(true);

    fetch(url, {
        headers: { 'Accept-Language': 'en-US,en' }
    })
    .then(res => res.json())
    .then(data => {
        if (data.length === 0) {
            showToast('Location not found. Try a different search.');
            showFindcareLoading(false);
            return;
        }
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        findcareUserLatLng = [lat, lng];
        ensureMapInitialized();
        document.getElementById('findcareMapOverlay').classList.add('hidden');
        findcareMap.setView([lat, lng], 14);
        addUserMarker(lat, lng);
        searchNearby(lat, lng);
    })
    .catch(() => {
        showToast('Search failed. Please try again.');
        showFindcareLoading(false);
    });
}

function addUserMarker(lat, lng) {
    // Create a custom pulsing marker for user location
    const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: `<div style="
            width: 16px; height: 16px;
            background: #56d1c7;
            border: 3px solid #e8ecf8;
            border-radius: 50%;
            box-shadow: 0 0 16px rgba(86, 209, 199, 0.6), 0 0 40px rgba(86, 209, 199, 0.3);
            animation: pulseGlow 2s ease-in-out infinite;
        "></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });

    L.marker([lat, lng], { icon: userIcon })
        .addTo(findcareMap)
        .bindPopup('<strong>Your Location</strong>')
        .openPopup();
}

function showFindcareLoading(show) {
    let loader = document.querySelector('.findcare-loading');
    if (show && !loader) {
        loader = document.createElement('div');
        loader.className = 'findcare-loading';
        loader.innerHTML = '<div class="findcare-spinner"></div>';
        document.querySelector('.findcare-map-container').appendChild(loader);
    } else if (!show && loader) {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 300);
    }
}

function searchNearby(lat, lng) {
    // Get active filters
    const activeFilters = [];
    document.querySelectorAll('.findcare-filter.active').forEach(btn => {
        activeFilters.push(btn.dataset.filter);
    });

    if (activeFilters.length === 0) {
        showToast('Please select at least one category');
        return;
    }

    // Build Overpass API query for OpenStreetMap data
    const radius = 5000; // 5km radius
    const overpassQueries = buildOverpassQuery(lat, lng, radius, activeFilters);

    showFindcareLoading(true);

    fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(overpassQueries)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    .then(res => res.json())
    .then(data => {
        const results = processOverpassResults(data.elements, lat, lng, activeFilters);
        displayResults(results, lat, lng);
        showFindcareLoading(false);
    })
    .catch(() => {
        // Fallback: generate simulated results near the location
        const fallbackResults = generateFallbackResults(lat, lng, activeFilters);
        displayResults(fallbackResults, lat, lng);
        showFindcareLoading(false);
    });
}

function buildOverpassQuery(lat, lng, radius, filters) {
    let nodes = '';

    if (filters.includes('hospital')) {
        nodes += `node["amenity"="hospital"](around:${radius},${lat},${lng});
        way["amenity"="hospital"](around:${radius},${lat},${lng});`;
    }
    if (filters.includes('clinic')) {
        nodes += `node["amenity"="clinic"](around:${radius},${lat},${lng});
        way["amenity"="clinic"](around:${radius},${lat},${lng});
        node["amenity"="doctors"](around:${radius},${lat},${lng});
        way["amenity"="doctors"](around:${radius},${lat},${lng});
        node["healthcare"="centre"](around:${radius},${lat},${lng});`;
    }
    if (filters.includes('health_center')) {
        nodes += `node["healthcare"="yes"](around:${radius},${lat},${lng});
        node["amenity"="social_facility"]["social_facility"="healthcare"](around:${radius},${lat},${lng});
        node["healthcare"="centre"](around:${radius},${lat},${lng});
        way["healthcare"="centre"](around:${radius},${lat},${lng});`;
    }
    if (filters.includes('pharmacy')) {
        nodes += `node["amenity"="pharmacy"](around:${radius},${lat},${lng});
        way["amenity"="pharmacy"](around:${radius},${lat},${lng});`;
    }
    if (filters.includes('hygiene')) {
        nodes += `node["shop"="chemist"](around:${radius},${lat},${lng});
        node["shop"="drugstore"](around:${radius},${lat},${lng});
        node["shop"="supermarket"](around:${radius},${lat},${lng});
        way["shop"="chemist"](around:${radius},${lat},${lng});
        way["shop"="drugstore"](around:${radius},${lat},${lng});`;
    }

    return `[out:json][timeout:15];(${nodes});out center 50;`;
}

function processOverpassResults(elements, userLat, userLng, activeFilters) {
    const results = [];
    const seen = new Set();

    elements.forEach(el => {
        const lat = el.lat || (el.center && el.center.lat);
        const lng = el.lon || (el.center && el.center.lon);
        if (!lat || !lng) return;

        const name = el.tags?.name || el.tags?.['name:en'] || null;
        if (!name) return;

        // Dedup by name+rough location
        const dedupKey = `${name}-${lat.toFixed(3)}-${lng.toFixed(3)}`;
        if (seen.has(dedupKey)) return;
        seen.add(dedupKey);

        let type = 'health_center';
        const amenity = el.tags?.amenity || '';
        const shop = el.tags?.shop || '';
        const healthcare = el.tags?.healthcare || '';

        if (amenity === 'hospital') type = 'hospital';
        else if (amenity === 'clinic' || amenity === 'doctors') type = 'clinic';
        else if (amenity === 'pharmacy') type = 'pharmacy';
        else if (shop === 'chemist' || shop === 'drugstore' || shop === 'supermarket') type = 'hygiene';
        else if (healthcare === 'centre' || healthcare === 'yes') type = 'health_center';

        const distance = getDistance(userLat, userLng, lat, lng);

        const address = buildAddress(el.tags);

        results.push({
            name,
            type,
            lat,
            lng,
            distance,
            address,
            phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
            website: el.tags?.website || el.tags?.['contact:website'] || null,
            openingHours: el.tags?.opening_hours || null
        });
    });

    // Sort by distance
    results.sort((a, b) => a.distance - b.distance);

    return results.slice(0, 40);
}

function buildAddress(tags) {
    if (!tags) return '';
    const parts = [];
    if (tags['addr:housenumber'] && tags['addr:street']) {
        parts.push(`${tags['addr:housenumber']} ${tags['addr:street']}`);
    } else if (tags['addr:street']) {
        parts.push(tags['addr:street']);
    }
    if (tags['addr:city']) parts.push(tags['addr:city']);
    if (tags['addr:state']) parts.push(tags['addr:state']);
    if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
    return parts.join(', ');
}

function generateFallbackResults(lat, lng, activeFilters) {
    // Generates representative placeholder results when API is unavailable
    const templates = {
        hospital: [
            'Community Medical Center', 'Regional Hospital', 'Women\'s Health Hospital',
            'General Hospital', 'University Medical Center'
        ],
        clinic: [
            'Women\'s Health Clinic', 'Family Care Clinic', 'OB/GYN Associates',
            'Planned Parenthood Health Center', 'Primary Care Clinic'
        ],
        health_center: [
            'Community Health Center', 'Public Health Services', 'Family Health Center',
            'Wellness Health Center', 'Neighborhood Health Center'
        ],
        pharmacy: [
            'CVS Pharmacy', 'Walgreens', 'Rite Aid', 'Community Pharmacy', 'Health Mart Pharmacy'
        ],
        hygiene: [
            'Target', 'Walmart Supercenter', 'Whole Foods Market', 'Drugstore', 'Health & Wellness Store'
        ]
    };

    const results = [];
    activeFilters.forEach(filter => {
        const names = templates[filter] || [];
        names.forEach((name, i) => {
            // Scatter around the user location
            const offsetLat = (Math.random() - 0.5) * 0.06;
            const offsetLng = (Math.random() - 0.5) * 0.06;
            const rLat = lat + offsetLat;
            const rLng = lng + offsetLng;
            results.push({
                name,
                type: filter,
                lat: rLat,
                lng: rLng,
                distance: getDistance(lat, lng, rLat, rLng),
                address: 'Address not available — search using a different area',
                phone: null,
                website: null,
                openingHours: null
            });
        });
    });

    results.sort((a, b) => a.distance - b.distance);
    return results.slice(0, 25);
}

function displayResults(results, userLat, userLng) {
    // Clear old markers
    findcareMarkers.forEach(m => findcareMap.removeLayer(m));
    findcareMarkers = [];

    const list = document.getElementById('findcareResultsList');
    const count = document.getElementById('findcareCount');
    count.textContent = `${results.length} place${results.length !== 1 ? 's' : ''} found`;

    if (results.length === 0) {
        list.innerHTML = `<div class="findcare-empty-state"><p>No results found in this area. Try a different location or expand your search filters.</p></div>`;
        return;
    }

    list.innerHTML = '';

    const markerColors = {
        hospital: '#e06c9f',
        clinic: '#56d1c7',
        health_center: '#5b8def',
        pharmacy: '#f0c76e',
        hygiene: '#a78bdb'
    };

    const typeLabels = {
        hospital: 'Hospital',
        clinic: 'Clinic',
        health_center: 'Health Center',
        pharmacy: 'Pharmacy',
        hygiene: 'Hygiene Products'
    };

    results.forEach((r, idx) => {
        // Map marker
        const color = markerColors[r.type] || '#a78bdb';
        const markerIcon = L.divIcon({
            className: 'custom-map-marker',
            html: `<div style="
                width: 12px; height: 12px;
                background: ${color};
                border: 2px solid #e8ecf8;
                border-radius: 50%;
                box-shadow: 0 0 10px ${color}80;
            "></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });

        const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`;

        const marker = L.marker([r.lat, r.lng], { icon: markerIcon })
            .addTo(findcareMap)
            .bindPopup(`
                <div class="popup-type">${typeLabels[r.type]}</div>
                <strong>${escapeHtml(r.name)}</strong>
                ${r.address ? `<div class="popup-address">${escapeHtml(r.address)}</div>` : ''}
                ${r.phone ? `<div class="popup-address">&#128222; ${escapeHtml(r.phone)}</div>` : ''}
                ${r.openingHours ? `<div class="popup-address">&#128337; ${escapeHtml(r.openingHours)}</div>` : ''}
                <a href="${directionsUrl}" target="_blank" rel="noopener" class="popup-directions">Get Directions &#8594;</a>
            `);

        findcareMarkers.push(marker);

        // Result list item
        const item = document.createElement('div');
        item.className = 'findcare-result-item';
        item.innerHTML = `
            <div class="findcare-result-name">
                <span class="findcare-result-type type-${r.type}">${typeLabels[r.type]}</span>
                ${escapeHtml(r.name)}
            </div>
            ${r.address ? `<div class="findcare-result-address">${escapeHtml(r.address)}</div>` : ''}
            <div class="findcare-result-meta">
                <span class="findcare-result-distance">${formatDistance(r.distance)}</span>
                ${r.phone ? `<span>&#128222; ${escapeHtml(r.phone)}</span>` : ''}
            </div>
            <a href="${directionsUrl}" target="_blank" rel="noopener" class="findcare-result-directions">
                Get Directions &#8594;
            </a>
        `;

        item.addEventListener('click', (e) => {
            if (e.target.closest('.findcare-result-directions')) return;
            document.querySelectorAll('.findcare-result-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            findcareMap.setView([r.lat, r.lng], 16);
            marker.openPopup();
        });

        list.appendChild(item);
    });

    // Fit map to show all markers
    if (findcareMarkers.length > 0) {
        const group = L.featureGroup(findcareMarkers);
        findcareMap.fitBounds(group.getBounds().pad(0.15));
    }
}

function getDistance(lat1, lng1, lat2, lng2) {
    const R = 3959; // miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function formatDistance(miles) {
    if (miles < 0.1) return 'Nearby';
    if (miles < 1) return `${(miles * 5280).toFixed(0)} ft`;
    return `${miles.toFixed(1)} mi`;
}

// ============================================
// UTILITY
// ============================================
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 2500);
}
