/* ============================================================
   FitTrack Pro — Application Logic
   BCA Final Year Project
   ============================================================ */

/* ── STATE (persisted via localStorage) ── */
const S = {
  workouts:       JSON.parse(localStorage.getItem('ft_workouts')  || '[]'),
  steps:          +(localStorage.getItem('ft_steps')              || 0),
  water:          +(localStorage.getItem('ft_water')              || 0),
  weeklySteps:    +(localStorage.getItem('ft_wsteps')             || 0),
  weeklyWater:    +(localStorage.getItem('ft_wwater')             || 0),
  weeklyWorkouts: +(localStorage.getItem('ft_wworkouts')          || 0),
  stepHistory:    JSON.parse(localStorage.getItem('ft_steph')     || JSON.stringify(Array(7).fill(0))),
  activePlan:     localStorage.getItem('ft_plan')                 || null,
  planProgress:   JSON.parse(localStorage.getItem('ft_planprog')  || '{}'),
};

/* Persist all state to localStorage */
function save() {
  localStorage.setItem('ft_workouts',  JSON.stringify(S.workouts));
  localStorage.setItem('ft_steps',     S.steps);
  localStorage.setItem('ft_water',     S.water);
  localStorage.setItem('ft_wsteps',    S.weeklySteps);
  localStorage.setItem('ft_wwater',    S.weeklyWater);
  localStorage.setItem('ft_wworkouts', S.weeklyWorkouts);
  localStorage.setItem('ft_steph',     JSON.stringify(S.stepHistory));
  localStorage.setItem('ft_plan',      S.activePlan || '');
  localStorage.setItem('ft_planprog',  JSON.stringify(S.planProgress));
}

/* ── LOOKUP TABLES ── */

/* Workout type → colour */
const WC = {
  'Running':      '#2ecc8f',
  'Cycling':      '#4a9eff',
  'Swimming':     '#5DCAA5',
  'Gym / Weights':'#ff6b6b',
  'Yoga':         '#f5a623',
  'HIIT':         '#a78bfa',
  'Walking':      '#2ecc8f',
  'Pilates':      '#f5a623',
  'Boxing':       '#ff6b6b',
  'Other':        '#8b90a0',
};

/* MET (Metabolic Equivalent) values per exercise type */
const MET = {
  'Running':      9.8,
  'Cycling':      7.5,
  'Swimming':     8.0,
  'Gym / Weights':5.0,
  'Yoga':         2.5,
  'HIIT':         10.0,
  'Walking':      3.5,
  'Pilates':      3.0,
  'Boxing':       7.0,
  'Other':        5.0,
};

/* Intensity multipliers */
const INT = { low: 0.75, moderate: 1.0, high: 1.35 };

/* Short day names */
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* ── BUILT-IN WORKOUT PLANS ── */
const PLANS = [
  {
    id: 'beginner',
    name: 'Beginner Kickstart',
    icon: '🌱',
    goal: 'Build base fitness',
    duration: '4 weeks',
    days: ['Rest', 'Walking 30min', 'Yoga 20min', 'Walking 30min', 'Rest', 'Light Gym', 'Stretching'],
    schedule: [
      { day: 'Mon', label: 'Rest Day', exercises: [] },
      { day: 'Tue', label: 'Cardio Walk', exercises: [
        { name: 'Brisk Walk',       sets: '1', reps: '30 min', notes: 'Moderate pace' },
        { name: 'Cool-down Stretch',sets: '1', reps: '10 min', notes: '' },
      ]},
      { day: 'Wed', label: 'Yoga & Flexibility', exercises: [
        { name: 'Sun Salutation', sets: '3', reps: '5 cycles',    notes: 'Slow, controlled' },
        { name: 'Warrior I & II', sets: '2', reps: '30 sec each', notes: 'Hold each pose' },
        { name: "Child's Pose",   sets: '1', reps: '60 sec',      notes: '' },
      ]},
      { day: 'Thu', label: 'Cardio Walk', exercises: [
        { name: 'Brisk Walk', sets: '1', reps: '30 min', notes: 'Try to go slightly faster' },
      ]},
      { day: 'Fri', label: 'Rest Day', exercises: [] },
      { day: 'Sat', label: 'Light Gym', exercises: [
        { name: 'Bodyweight Squats', sets: '3', reps: '15',      notes: '' },
        { name: 'Push-ups (knee)',   sets: '3', reps: '10',      notes: '' },
        { name: 'Dumbbell Rows',     sets: '3', reps: '12 each', notes: 'Light weight' },
        { name: 'Plank',             sets: '3', reps: '20 sec',  notes: '' },
      ]},
      { day: 'Sun', label: 'Stretching', exercises: [
        { name: 'Full Body Stretch', sets: '1', reps: '20 min', notes: 'Focus on tight areas' },
      ]},
    ],
  },
  {
    id: 'weightloss',
    name: 'Fat Burn Program',
    icon: '🔥',
    goal: 'Lose weight & tone',
    duration: '6 weeks',
    days: ['HIIT', 'Rest', 'Run', 'HIIT', 'Walk', 'Gym', 'Rest'],
    schedule: [
      { day: 'Mon', label: 'HIIT Blast', exercises: [
        { name: 'Jumping Jacks',     sets: '3', reps: '45 sec', notes: '' },
        { name: 'Burpees',           sets: '3', reps: '12',     notes: 'Full range' },
        { name: 'Mountain Climbers', sets: '3', reps: '40 sec', notes: '' },
        { name: 'Jump Squats',       sets: '3', reps: '15',     notes: 'Land softly' },
        { name: 'High Knees',        sets: '3', reps: '45 sec', notes: '' },
      ]},
      { day: 'Tue', label: 'Active Rest', exercises: [
        { name: 'Light Walk', sets: '1', reps: '20 min', notes: 'Keep it easy' },
      ]},
      { day: 'Wed', label: 'Steady Run', exercises: [
        { name: 'Warm-up Jog',    sets: '1', reps: '5 min',  notes: '' },
        { name: 'Moderate Run',   sets: '1', reps: '25 min', notes: 'Conversational pace' },
        { name: 'Cool-down Walk', sets: '1', reps: '5 min',  notes: '' },
      ]},
      { day: 'Thu', label: 'HIIT Circuit', exercises: [
        { name: 'Box Jumps / Step-ups', sets: '4', reps: '10',     notes: '' },
        { name: 'Skipping Rope',        sets: '4', reps: '60 sec', notes: '' },
        { name: 'Push-ups',             sets: '3', reps: '15',     notes: '' },
        { name: 'Bicycle Crunches',     sets: '3', reps: '20',     notes: '' },
      ]},
      { day: 'Fri', label: 'Brisk Walk', exercises: [
        { name: 'Brisk Walk', sets: '1', reps: '45 min', notes: 'Hilly terrain if possible' },
      ]},
      { day: 'Sat', label: 'Strength Circuit', exercises: [
        { name: 'Deadlifts',      sets: '4', reps: '10',      notes: 'Moderate weight' },
        { name: 'Lunges',         sets: '3', reps: '12 each', notes: '' },
        { name: 'Dumbbell Press', sets: '3', reps: '12',      notes: '' },
        { name: 'Cable Rows',     sets: '3', reps: '12',      notes: '' },
        { name: 'Plank',          sets: '3', reps: '45 sec',  notes: '' },
      ]},
      { day: 'Sun', label: 'Full Rest', exercises: [] },
    ],
  },
  {
    id: 'muscle',
    name: 'Muscle Builder',
    icon: '💪',
    goal: 'Build strength & mass',
    duration: '8 weeks',
    days: ['Chest', 'Back', 'Rest', 'Legs', 'Shoulders', 'Arms', 'Rest'],
    schedule: [
      { day: 'Mon', label: 'Chest Day', exercises: [
        { name: 'Bench Press',     sets: '4', reps: '8–10',  notes: 'Progressive overload' },
        { name: 'Incline DB Press',sets: '3', reps: '10–12', notes: '' },
        { name: 'Chest Flyes',     sets: '3', reps: '12',    notes: '' },
        { name: 'Push-ups',        sets: '3', reps: 'failure',notes: 'Finisher' },
      ]},
      { day: 'Tue', label: 'Back & Biceps', exercises: [
        { name: 'Pull-ups',       sets: '4', reps: '8',    notes: 'Assisted if needed' },
        { name: 'Barbell Rows',   sets: '4', reps: '8–10', notes: '' },
        { name: 'Lat Pulldowns',  sets: '3', reps: '12',   notes: '' },
        { name: 'Bicep Curls',    sets: '3', reps: '12',   notes: '' },
        { name: 'Hammer Curls',   sets: '3', reps: '12',   notes: '' },
      ]},
      { day: 'Wed', label: 'Rest Day', exercises: [] },
      { day: 'Thu', label: 'Leg Day', exercises: [
        { name: 'Barbell Squats',    sets: '4', reps: '8–10', notes: 'Full depth' },
        { name: 'Leg Press',         sets: '3', reps: '12',   notes: '' },
        { name: 'Romanian Deadlift', sets: '3', reps: '10',   notes: '' },
        { name: 'Leg Curls',         sets: '3', reps: '12',   notes: '' },
        { name: 'Calf Raises',       sets: '4', reps: '20',   notes: '' },
      ]},
      { day: 'Fri', label: 'Shoulders', exercises: [
        { name: 'Overhead Press',  sets: '4', reps: '8–10', notes: '' },
        { name: 'Lateral Raises',  sets: '3', reps: '15',   notes: 'Light weight, strict form' },
        { name: 'Front Raises',    sets: '3', reps: '12',   notes: '' },
        { name: 'Face Pulls',      sets: '3', reps: '15',   notes: '' },
      ]},
      { day: 'Sat', label: 'Arms Day', exercises: [
        { name: 'EZ Bar Curls',         sets: '4', reps: '10', notes: '' },
        { name: 'Tricep Dips',          sets: '3', reps: '12', notes: '' },
        { name: 'Skull Crushers',       sets: '3', reps: '12', notes: '' },
        { name: 'Concentration Curls',  sets: '3', reps: '12', notes: '' },
        { name: 'Tricep Pushdowns',     sets: '3', reps: '15', notes: '' },
      ]},
      { day: 'Sun', label: 'Full Rest', exercises: [] },
    ],
  },
  {
    id: 'yoga',
    name: 'Yoga & Wellness',
    icon: '🧘',
    goal: 'Flexibility & mindfulness',
    duration: 'Ongoing',
    days: ['Flow', 'Breathing', 'Restore', 'Power', 'Rest', 'Meditation', 'Flow'],
    schedule: [
      { day: 'Mon', label: 'Morning Flow', exercises: [
        { name: 'Sun Salutation A', sets: '5', reps: 'rounds',       notes: 'Breath-synchronized' },
        { name: 'Warrior Series',   sets: '2', reps: 'hold 5 breaths',notes: '' },
        { name: 'Balance Poses',    sets: '1', reps: '2 min each',   notes: 'Tree, Eagle' },
      ]},
      { day: 'Tue', label: 'Pranayama', exercises: [
        { name: 'Alternate Nostril', sets: '1', reps: '10 min', notes: '' },
        { name: 'Box Breathing',     sets: '1', reps: '10 min', notes: '4-4-4-4 count' },
        { name: 'Ujjayi Breath',     sets: '1', reps: '5 min',  notes: '' },
      ]},
      { day: 'Wed', label: 'Restorative', exercises: [
        { name: "Supported Child's Pose", sets: '1', reps: '5 min',      notes: '' },
        { name: 'Reclined Pigeon',        sets: '1', reps: '3 min each', notes: '' },
        { name: 'Savasana',               sets: '1', reps: '10 min',     notes: 'Full relaxation' },
      ]},
      { day: 'Thu', label: 'Power Yoga', exercises: [
        { name: 'Sun Salutation B',  sets: '8', reps: 'rounds', notes: 'Faster pace' },
        { name: 'Chaturanga Series', sets: '3', reps: '10',     notes: '' },
        { name: 'Chair Pose Hold',   sets: '3', reps: '60 sec', notes: '' },
      ]},
      { day: 'Fri', label: 'Rest Day', exercises: [] },
      { day: 'Sat', label: 'Meditation', exercises: [
        { name: 'Body Scan',           sets: '1', reps: '15 min', notes: '' },
        { name: 'Guided Visualisation',sets: '1', reps: '10 min', notes: '' },
        { name: 'Loving-Kindness',     sets: '1', reps: '10 min', notes: '' },
      ]},
      { day: 'Sun', label: 'Gentle Flow', exercises: [
        { name: 'Cat-Cow',             sets: '1', reps: '2 min',      notes: '' },
        { name: 'Seated Forward Fold', sets: '1', reps: '3 min',      notes: '' },
        { name: 'Supine Twist',        sets: '1', reps: '2 min each', notes: '' },
      ]},
    ],
  },
];

/* ═══════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════ */
function nav(page) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  const pages = ['dashboard', 'workout', 'steps', 'water', 'bmi', 'plans'];
  const idx = pages.indexOf(page);
  document.querySelectorAll('.nav-item')[idx]?.classList.add('active');
  document.getElementById('page-' + page).classList.add('active');

  if (page === 'dashboard') renderDashboard();
  if (page === 'plans')     renderPlans();
}

/* ═══════════════════════════════════════════
   TOAST
═══════════════════════════════════════════ */
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

/* ═══════════════════════════════════════════
   DATE HELPERS
═══════════════════════════════════════════ */
function todayStr()   { return new Date().toLocaleDateString(); }
function dayOfWeek()  { return new Date().getDay(); }

/* ═══════════════════════════════════════════
   WORKOUT LOG
═══════════════════════════════════════════ */

/**
 * Read the form, calculate calories, push to state and re-render.
 * Calorie formula: MET × bodyweight(65kg) × duration(hrs) × intensity multiplier
 */
function logWorkout() {
  const type      = document.getElementById('w-type').value;
  const dur       = Math.max(1, parseInt(document.getElementById('w-dur').value) || 30);
  const intensity = document.getElementById('w-intensity').value;
  const notes     = document.getElementById('w-notes').value.trim();
  const weight    = 65; // default body weight in kg

  const cal = Math.round((MET[type] || 5) * weight * (dur / 60) * INT[intensity]);

  S.workouts.unshift({
    type, dur, intensity, notes, cal,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: todayStr(),
  });

  S.weeklyWorkouts++;
  document.getElementById('w-notes').value = '';

  save();
  renderWorkoutList();
  renderDashboard();
  toast('✓ ' + type + ' logged — ' + cal + ' kcal');
}

/** Remove a workout entry by index and re-render */
function delWorkout(idx) {
  S.workouts.splice(idx, 1);
  save();
  renderWorkoutList();
  renderDashboard();
}

/** Render today's session list and full history */
function renderWorkoutList() {
  const today = S.workouts.filter(w => w.date === todayStr());
  const list  = document.getElementById('workout-list');

  document.getElementById('w-count-badge').textContent =
    today.length + ' session' + (today.length !== 1 ? 's' : '');

  list.innerHTML = today.length
    ? today.map((w, i) => `
        <div class="workout-item">
          <div class="w-dot" style="background:${WC[w.type] || '#8b90a0'}"></div>
          <div style="flex:1;">
            <div class="w-name">${w.type}</div>
            <div class="w-meta">${w.dur} min · ${w.intensity} intensity · ${w.time}${w.notes ? ' · ' + w.notes : ''}</div>
          </div>
          <div class="w-cal">${w.cal} kcal</div>
          <button class="btn btn-xs btn-danger" onclick="delWorkout(${i})">✕</button>
        </div>`).join('')
    : '<div class="empty"><span class="icon">🏃</span>No workouts today yet.</div>';

  const hist = document.getElementById('workout-history');
  hist.innerHTML = S.workouts.length
    ? S.workouts.slice(0, 15).map(w => `
        <div class="hist-row">
          <div class="hist-left">
            <div class="hist-dot" style="background:${WC[w.type] || '#8b90a0'}"></div>
            <span>${w.type}</span>
          </div>
          <span style="color:var(--text3);">${w.date}</span>
          <span style="color:var(--text2);">${w.dur} min</span>
          <span class="badge badge-amber">${w.cal} kcal</span>
        </div>`).join('')
    : '<div class="empty"><span class="icon">📋</span>No history yet.</div>';
}

/* ═══════════════════════════════════════════
   STEPS & CALORIES
═══════════════════════════════════════════ */

/** Add n steps, update history bucket for today (index 6) */
function addSteps(n) {
  S.steps += n;
  S.weeklySteps += n;
  S.stepHistory[6] = (S.stepHistory[6] || 0) + n;
  save();
  updateStepsUI();
  renderDashboard();
  toast('+ ' + n.toLocaleString() + ' steps added');
}

/** Read the custom input field and add steps */
function addCustomSteps() {
  const v = parseInt(document.getElementById('custom-steps').value);
  if (v > 0) {
    addSteps(v);
    document.getElementById('custom-steps').value = '';
  }
}

/** Reset today's step count */
function resetSteps() {
  S.steps = 0;
  save();
  updateStepsUI();
  renderDashboard();
}

/** Sync all steps-related DOM elements */
function updateStepsUI() {
  const s   = S.steps;
  const pct = Math.min(s / 10000, 1);

  document.getElementById('ring-val').textContent           = s.toLocaleString();
  document.getElementById('step-ring').style.strokeDashoffset = (377 * (1 - pct)).toFixed(2);
  document.getElementById('step-cal-big').textContent       = Math.round(s * 0.04);
  document.getElementById('stat-steps').textContent         = s.toLocaleString();
  document.getElementById('stat-dist').textContent          = (s * 0.00078).toFixed(2) + ' km';
  document.getElementById('step-prog').style.width          = (pct * 100).toFixed(1) + '%';
  document.getElementById('step-pct-lbl').textContent       = (pct * 100).toFixed(0) + '%';
}

/* ═══════════════════════════════════════════
   HYDRATION
═══════════════════════════════════════════ */

/** Add n cups (max 12 total) */
function addWater(n) {
  S.water = Math.min(S.water + n, 12);
  S.weeklyWater += n;
  save();
  updateWaterUI();
  renderDashboard();
}

/** Reset water count */
function resetWater() {
  S.water = 0;
  save();
  updateWaterUI();
  renderDashboard();
}

/** Click on cup i — clicking a filled cup reduces count, clicking empty adds */
function toggleCup(i) {
  S.water = (i < S.water) ? i : i + 1;
  S.water = Math.max(0, Math.min(S.water, 12));
  save();
  updateWaterUI();
  renderDashboard();
}

/** Sync all water-related DOM elements */
function updateWaterUI() {
  const w = S.water;

  document.getElementById('water-big').textContent      = w;
  document.getElementById('water-badge').textContent    = w + ' / 8 cups';
  document.getElementById('water-prog').style.width     = Math.min(w / 8 * 100, 100).toFixed(0) + '%';

  document.getElementById('water-cups').innerHTML =
    Array.from({ length: 8 }, (_, i) => `
      <div class="cup ${i < w ? 'filled' : ''}" onclick="toggleCup(${i})">💧</div>
    `).join('');
}

/* ═══════════════════════════════════════════
   BMI CALCULATOR
═══════════════════════════════════════════ */

/** Calculate BMI, update needle position and result text */
function calcBMI() {
  const h = parseFloat(document.getElementById('bmi-h').value) / 100;
  const w = parseFloat(document.getElementById('bmi-w').value);
  if (!h || !w || h < 0.5) return;

  const bmi  = w / (h * h);
  const bmiR = bmi.toFixed(1);

  let cat, color, advice, needle;

  if (bmi < 18.5) {
    cat    = 'Underweight';   color = 'var(--blue)';
    advice = 'Your BMI suggests you may be underweight. Consider increasing caloric intake with nutrient-dense foods. Consult a healthcare provider for personalised guidance.';
    needle = Math.min(bmi / 18.5 * 18, 18);
  } else if (bmi < 25) {
    cat    = 'Normal Weight'; color = 'var(--green)';
    advice = 'Great job! Your BMI is within the healthy range. Keep up your balanced diet and regular exercise routine.';
    needle = 18 + ((bmi - 18.5) / 6.5) * 30;
  } else if (bmi < 30) {
    cat    = 'Overweight';    color = 'var(--amber)';
    advice = 'Your BMI suggests you may be slightly overweight. Consider increasing physical activity and moderating caloric intake. Small, consistent changes make a big difference.';
    needle = 48 + ((bmi - 25) / 5) * 27;
  } else {
    cat    = 'Obese';         color = 'var(--coral)';
    advice = 'Your BMI suggests obesity. Please consult a healthcare professional for a personalised plan. Regular exercise and a balanced diet can significantly improve your health.';
    needle = Math.min(75 + ((bmi - 30) / 20) * 22, 97);
  }

  document.getElementById('bmi-val').textContent       = bmiR;
  document.getElementById('bmi-val').style.color       = color;
  document.getElementById('bmi-cat').textContent       = cat;
  document.getElementById('bmi-cat').style.color       = color;
  document.getElementById('bmi-advice').textContent    = advice;
  document.getElementById('bmi-needle').style.left     = needle.toFixed(1) + '%';

  toast('BMI calculated: ' + bmiR + ' — ' + cat);
}

/* ═══════════════════════════════════════════
   WORKOUT PLANS
═══════════════════════════════════════════ */

/** Render plan selector cards */
function renderPlans() {
  const list = document.getElementById('plan-list');

  list.innerHTML = PLANS.map(p => `
    <div class="plan-card ${S.activePlan === p.id ? 'active-plan' : ''}" onclick="selectPlan('${p.id}')">
      <div class="plan-header">
        <span class="plan-icon">${p.icon}</span>
        <span class="plan-name">${p.name}</span>
        ${S.activePlan === p.id ? '<span class="badge badge-green">Active</span>' : ''}
      </div>
      <div class="plan-meta">${p.goal} · ${p.duration}</div>
    </div>`).join('');

  if (S.activePlan) selectPlan(S.activePlan, false);
}

/**
 * Select and display a plan's weekly schedule and today's exercises.
 * @param {string}  id      - Plan id
 * @param {boolean} saveIt  - Whether to persist the selection (false when re-rendering)
 */
function selectPlan(id, saveIt = true) {
  S.activePlan = id;
  if (saveIt) { save(); renderPlans(); }

  const p = PLANS.find(x => x.id === id);
  if (!p) return;

  const dow = dayOfWeek();

  /* Weekly schedule pills */
  document.getElementById('plan-detail-title').textContent = p.name + ' — Weekly Schedule';
  document.getElementById('plan-detail-body').innerHTML = `
    <div class="plan-days">
      ${p.schedule.map((d, i) => `
        <div class="day-pill ${S.planProgress[id + '_' + i] ? 'done' : ''} ${i === dow ? 'today-pill' : ''}">
          <span class="dp-label">${d.day}${i === dow ? ' ★' : ''}</span>
          <span class="dp-val">${p.days[i]}</span>
        </div>`).join('')}
    </div>`;

  /* Today's exercise table */
  const today = p.schedule[dow];
  document.getElementById('today-plan-title').textContent = 'Today — ' + DAYS_SHORT[dow] + ': ' + today.label;

  if (!today.exercises.length) {
    document.getElementById('today-plan-body').innerHTML =
      '<div class="empty"><span class="icon">😴</span>Rest day! Recovery is part of the plan.</div>';
    return;
  }

  document.getElementById('today-plan-body').innerHTML = `
    <table class="exercise-table">
      <thead>
        <tr>
          <th>Exercise</th><th>Sets</th><th>Reps / Duration</th><th>Notes</th><th></th>
        </tr>
      </thead>
      <tbody>
        ${today.exercises.map((e, i) => `
          <tr>
            <td>${e.name}</td>
            <td>${e.sets}</td>
            <td>${e.reps}</td>
            <td style="color:var(--text3);">${e.notes || '—'}</td>
            <td>
              <button
                class="btn btn-xs ${S.planProgress[id + '_' + dow + '_' + i] ? 'btn-primary' : ''}"
                onclick="toggleExercise('${id}', ${dow}, ${i})">
                ${S.planProgress[id + '_' + dow + '_' + i] ? '✓ Done' : 'Mark done'}
              </button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>
    <div style="margin-top:12px; display:flex; gap:8px;">
      <button class="btn btn-primary btn-sm" onclick="logPlanWorkout('${id}', ${dow})">
        Log this workout
      </button>
    </div>`;
}

/** Toggle an individual exercise as done/undone */
function toggleExercise(planId, day, exIdx) {
  const key = planId + '_' + day + '_' + exIdx;
  S.planProgress[key] = !S.planProgress[key];
  save();
  selectPlan(planId, false);
}

/** Quick-log the active plan's today's session into workout history */
function logPlanWorkout(planId, day) {
  const p = PLANS.find(x => x.id === planId);
  const d = p.schedule[day];
  if (!d.exercises.length) return;

  S.workouts.unshift({
    type:      d.label,
    dur:       45,
    intensity: 'moderate',
    notes:     p.name,
    cal:       280,
    time:      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date:      todayStr(),
  });

  S.weeklyWorkouts++;
  save();
  renderWorkoutList();
  renderDashboard();
  toast('✓ ' + d.label + ' logged from ' + p.name);
}

/* ═══════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════ */

/** Refresh all dashboard widgets from current state */
function renderDashboard() {
  const today = S.workouts.filter(w => w.date === todayStr());
  const wCal  = today.reduce((a, w) => a + w.cal, 0);
  const sCal  = Math.round(S.steps * 0.04);
  const total = wCal + sCal;

  /* Top metric cards */
  document.getElementById('d-steps').textContent  = S.steps.toLocaleString();
  document.getElementById('d-cal').textContent    = total;
  document.getElementById('d-water').textContent  = S.water;
  document.getElementById('d-wcount').textContent = today.length;

  /* Calorie split bars */
  const maxCal = Math.max(total, 400);
  document.getElementById('dcal-workout').textContent        = wCal + ' kcal';
  document.getElementById('dcal-steps').textContent         = sCal + ' kcal';
  document.getElementById('dcal-total').textContent         = total + ' kcal';
  document.getElementById('dp-workout').style.width = (wCal / maxCal * 100).toFixed(0) + '%';
  document.getElementById('dp-steps').style.width   = (sCal / maxCal * 100).toFixed(0) + '%';

  /* Weekly goal progress bars */
  document.getElementById('wp-steps').style.width   = Math.min(S.weeklySteps    / 70000 * 100, 100).toFixed(0) + '%';
  document.getElementById('wp-water').style.width   = Math.min(S.weeklyWater    / 56    * 100, 100).toFixed(0) + '%';
  document.getElementById('wp-workout').style.width = Math.min(S.weeklyWorkouts / 5     * 100, 100).toFixed(0) + '%';
  document.getElementById('wp-steps-lbl').textContent   = S.weeklySteps.toLocaleString() + ' / 70,000';
  document.getElementById('wp-water-lbl').textContent   = S.weeklyWater + ' / 56 cups';
  document.getElementById('wp-workout-lbl').textContent = S.weeklyWorkouts + ' / 5';

  /* Recent workouts list */
  const recent = document.getElementById('d-recent');
  const r = S.workouts.slice(0, 4);
  recent.innerHTML = r.length
    ? r.map(w => `
        <div class="hist-row">
          <div class="hist-left">
            <div class="hist-dot" style="background:${WC[w.type] || '#8b90a0'}"></div>
            <span>${w.type}</span>
          </div>
          <span style="color:var(--text3); font-size:12px;">${w.date}</span>
          <span class="badge badge-amber">${w.cal} kcal</span>
        </div>`).join('')
    : '<div class="empty" style="padding:1.5rem 0;"><span class="icon">💪</span>No workouts yet.</div>';

  /* 7-day step bar chart */
  const chart  = document.getElementById('step-chart');
  const maxH   = Math.max(...S.stepHistory, 1000);
  const today2 = new Date();

  chart.innerHTML = S.stepHistory.map((v, i) => {
    const d      = new Date(today2);
    d.setDate(d.getDate() - 6 + i);
    const pct    = Math.round(v / maxH * 88);
    const isToday = i === 6;
    return `
      <div class="bar-col">
        <div class="bar-val">${v > 0 ? (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v) : ''}</div>
        <div class="bar ${isToday ? 'highlight' : ''}" style="height:${pct}px"></div>
        <div class="bar-lbl">${DAYS_SHORT[d.getDay()]}</div>
      </div>`;
  }).join('');
}

/* ═══════════════════════════════════════════
   INIT — runs on page load
═══════════════════════════════════════════ */
document.getElementById('hdr-date').textContent =
  new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

document.getElementById('dash-date').textContent =
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

updateStepsUI();
updateWaterUI();
renderWorkoutList();
renderDashboard();
