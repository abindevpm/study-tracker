// AuraStudy - Premium Gamified Dashboard Logic

// ==========================================
// 1. CONFETTI CANVAS ENGINE
// ==========================================
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let particles = [];
let confettiActive = false;
let confettiTimer = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class ConfettiParticle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height - canvas.height;
    this.r = Math.random() * 6 + 4;
    this.d = Math.random() * canvas.height;
    this.color = `hsl(${Math.random() * 360}, 100%, 60%)`;
    this.tilt = Math.random() * 10 - 5;
    this.tiltAngleIncremental = Math.random() * 0.07 + 0.02;
    this.tiltAngle = 0;
  }
  update() {
    this.tiltAngle += this.tiltAngleIncremental;
    this.y += (Math.cos(this.d) + 3 + this.r / 2) / 2.5;
    this.x += Math.sin(this.tiltAngle);
    this.tilt = Math.sin(this.tiltAngle - (this.r / 2)) * 5;
  }
}

function startConfetti() {
  confettiActive = true;
  particles = [];
  for (let i = 0; i < 120; i++) {
    particles.push(new ConfettiParticle());
  }
  if (confettiTimer) clearTimeout(confettiTimer);
  confettiTimer = setTimeout(() => {
    confettiActive = false;
  }, 4000);
  
  // Start animation loop if not running
  animateConfetti();
}

let isAnimatingConfetti = false;
function animateConfetti() {
  if (isAnimatingConfetti) return;
  isAnimatingConfetti = true;
  
  function draw() {
    if (!confettiActive && particles.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      isAnimatingConfetti = false;
      return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();
      
      if (p.y > canvas.height) {
        if (confettiActive) {
          particles[i] = new ConfettiParticle();
        } else {
          particles.splice(i, 1);
        }
      }
    }
    
    requestAnimationFrame(draw);
  }
  
  requestAnimationFrame(draw);
}

// ==========================================
// 2. MOTIVATIONAL QUOTES LIST
// ==========================================
const quotes = [
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Consistency is the bridge between your goals and accomplishments.", author: "Unknown" },
  { text: "Every hour you study today builds the life you want tomorrow.", author: "Unknown" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Work hard in silence, let your success make the noise.", author: "Frank Ocean" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "Your future self will thank you for the effort you put in today.", author: "Unknown" },
  { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
  { text: "Exams are temporary, but knowledge and discipline last forever.", author: "Unknown" }
];

function updateQuote() {
  const quoteTextEl = document.getElementById('quoteText');
  const quoteAuthorEl = document.getElementById('quoteAuthor');
  if (quoteTextEl && quoteAuthorEl) {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteTextEl.textContent = `"${randomQuote.text}"`;
    quoteAuthorEl.textContent = `― ${randomQuote.author}`;
  }
}
setInterval(updateQuote, 25000); // cycle quotes every 25 seconds

// ==========================================
// 3. APPLICATION STATE & PERSISTENCE
// ==========================================
const DEFAULT_REWARDS = [
  "1 Hour of Gaming 🎮",
  "Watch a Favorite Movie 🍿",
  "Order Delicious Cheat Meal 🍔",
  "Take a 2-Hour Cozy Nap 🛌",
  "Treat yourself to Ice Cream 🍦",
  "Spend 30m listening to music 🎵",
  "Buy something you've wanted 🛍️"
];

const DEFAULT_ACHIEVEMENTS = [
  { id: 1, name: "First Blood", desc: "Log your first study session", icon: "🌱", unlocked: false },
  { id: 2, name: "Consistently Focused", desc: "Reach a 3-day study streak", icon: "🔥", unlocked: false },
  { id: 3, name: "Halfway There", desc: "Pass 14 exams", icon: "⚔️", unlocked: false },
  { id: 4, name: "Elite Scholar", desc: "Reach Level 5 rank", icon: "🎓", unlocked: false },
  { id: 5, name: "Rewards Collector", desc: "Unlock 15 exam rewards", icon: "🎁", unlocked: false },
  { id: 6, name: "Ultimate Graduate", desc: "Pass all 28 exams! 🎉", icon: "👑", unlocked: false }
];

let state = {
  examsPassed: 12, // Starting point is 12 passed
  dailyLogs: [],   // Array of { date: 'YYYY-MM-DD', hours: X }
  xp: 0,
  level: 1,
  rewardsPool: [...DEFAULT_REWARDS],
  assignedRewards: {}, // Maps examId (1-28) to reward string
  quests: [
    { id: 1, text: "Revise for current active exam target", priority: "medium", completed: false },
    { id: 2, text: "Log at least 2 hours of study today", priority: "high", completed: false }
  ],
  topics: [], // Daily study topics: { id, text, completed }
  streak: 0,
  lastLoggedDate: "",
  profilePicUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=AuraStudy&style=circle&backgroundColor=b6e3f4"
};

// Load state from local storage
function loadState() {
  const savedState = localStorage.getItem('aurastudy_state');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      state = { ...state, ...parsed };
    } catch (e) {
      console.error("Error parsing saved state:", e);
    }
  } else {
    // Save defaults
    saveState();
  }
  
  // Make sure default quests are present if empty
  if (!state.quests || state.quests.length === 0) {
    state.quests = [
      { id: 1, text: "Revise for current active exam target", priority: "medium", completed: false },
      { id: 2, text: "Log at least 2 hours of study today", priority: "high", completed: false }
    ];
  }
  
  // Ensure topics array exists for older saved states
  if (!Array.isArray(state.topics)) {
    state.topics = [];
  }
}

function saveState() {
  localStorage.setItem('aurastudy_state', JSON.stringify(state));
}

// ==========================================
// 4. DATE HELPER FUNCTIONS
// ==========================================
function getTodayString() {
  const local = new Date();
  const offset = local.getTimezoneOffset();
  const adjusted = new Date(local.getTime() - (offset * 60 * 1000));
  return adjusted.toISOString().split('T')[0];
}

// Get dates for Monday-Sunday of current week
function getCurrentWeekDates() {
  const current = new Date();
  const day = current.getDay();
  // Adjust so Monday is 0, Tuesday is 1... Sunday is 6
  const diff = current.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(current.setDate(diff));
  
  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    const temp = new Date(monday);
    temp.setDate(monday.getDate() + i);
    weekDates.push(temp.toISOString().split('T')[0]);
  }
  return weekDates;
}

// ==========================================
// 5. REWARDS POOL ASSIGNMENT
// ==========================================
function getOrAssignReward(examId) {
  if (state.assignedRewards[examId]) {
    return state.assignedRewards[examId];
  }
  
  // Assign a random reward from the rewards pool
  if (state.rewardsPool.length === 0) {
    state.rewardsPool = [...DEFAULT_REWARDS];
  }
  
  const randomReward = state.rewardsPool[Math.floor(Math.random() * state.rewardsPool.length)];
  state.assignedRewards[examId] = randomReward;
  saveState();
  return randomReward;
}

// ==========================================
// 6. GENERAL PROGRESS & SIDEBAR UPDATES
// ==========================================
function updateSidebarAndOverallProgress() {
  // 1. Level & XP
  const xpNeeded = state.level * 100;
  document.getElementById('levelCircle').textContent = state.level;
  document.getElementById('xpValues').textContent = `${state.xp} / ${xpNeeded} XP`;
  
  const xpPercent = Math.min((state.xp / xpNeeded) * 100, 100);
  document.getElementById('xpProgressFill').style.width = `${xpPercent}%`;
  
  // Determine Level Status Title
  let levelTitle = "Focus Initiate";
  if (state.level >= 2) levelTitle = "Determined Scholar";
  if (state.level >= 3) levelTitle = "Consistency Sage";
  if (state.level >= 4) levelTitle = "Knowledge Warrior";
  if (state.level >= 5) levelTitle = "Academic Gladiator";
  if (state.level >= 7) levelTitle = "Grandmaster Aura";
  document.getElementById('levelName').textContent = levelTitle;
  
  // 2. Quick stats in sidebar
  // Today's hours
  const todayStr = getTodayString();
  const todayHours = state.dailyLogs
    .filter(log => log.date === todayStr)
    .reduce((sum, log) => sum + log.hours, 0);
  document.getElementById('studyTodayValue').textContent = `${todayHours.toFixed(1)}h`;
  
  // Update Daily Compulsory Target Progress UI elements
  const dailyProgressText = document.getElementById('dailyProgressText');
  const dailyProgressFill = document.getElementById('dailyProgressFill');
  const dailyTargetStatus = document.getElementById('dailyTargetStatus');
  
  if (dailyProgressText && dailyProgressFill && dailyTargetStatus) {
    dailyProgressText.textContent = `${todayHours.toFixed(1)} / 8.0h`;
    const percent = Math.min((todayHours / 8.0) * 100, 100);
    dailyProgressFill.style.width = `${percent}%`;
    
    if (todayHours >= 8.0) {
      dailyTargetStatus.innerHTML = `🎉 <span style="color: var(--accent-success); font-weight: 700;">Compulsory daily target achieved!</span> Streak continued! 🔥`;
      dailyProgressText.style.color = "var(--accent-success)";
    } else {
      const needed = 8.0 - todayHours;
      dailyTargetStatus.innerHTML = `You need <strong style="color: var(--primary);">${needed.toFixed(1)}h</strong> more to hit today's compulsory goal!`;
      dailyProgressText.style.color = "var(--primary)";
    }
  }
  
  // Total hours
  const totalHours = state.dailyLogs.reduce((sum, log) => sum + log.hours, 0);
  document.getElementById('totalStudyValue').textContent = `${totalHours.toFixed(1)}h`;
  
  // Streak based on consecutive 8h study targets met
  document.getElementById('streakValue').textContent = `${state.streak} Day${state.streak === 1 ? '' : 's'}`;
  if (state.streak > 0) {
    document.getElementById('streakValue').className = "side-stat-value streak-active";
  } else {
    document.getElementById('streakValue').className = "side-stat-value";
  }
  
  // 3. Exam Target Progress (Header overview)
  const totalExams = 28;
  const passed = state.examsPassed;
  const remaining = Math.max(totalExams - passed, 0);
  const percentage = ((passed / totalExams) * 100).toFixed(1);
  
  document.getElementById('examsPassedPill').textContent = `Passed: ${passed} / ${totalExams}`;
  document.getElementById('examsRemainingPill').textContent = `${remaining} Remaining`;
  document.getElementById('examsPercentage').textContent = `${percentage}%`;
  document.getElementById('examsProgressFill').style.width = `${percentage}%`;
  
  const currentGoalText = document.getElementById('currentGoalText');
  if (currentGoalText) {
    if (passed < totalExams) {
      currentGoalText.textContent = `Current Goal: Pass Exam ${passed + 1}`;
    } else {
      currentGoalText.textContent = `Goal Cleared: Passed all exams!`;
    }
  }
  
  // Rewards unlocked count
  document.getElementById('rewardsUnlockedCount').textContent = `${passed} Rewards Earned`;
}

// Add XP points and handle level-ups
function addXP(amount) {
  state.xp += amount;
  let xpNeeded = state.level * 100;
  let leveledUp = false;
  
  while (state.xp >= xpNeeded) {
    state.xp -= xpNeeded;
    state.level += 1;
    xpNeeded = state.level * 100;
    leveledUp = true;
  }
  
  saveState();
  updateSidebarAndOverallProgress();
  
  if (leveledUp) {
    showToast(`🎉 Level Up! You reached Rank Level ${state.level}!`, "⚡");
    startConfetti();
    
    // Level up animation on Circle
    const levelCircle = document.getElementById('levelCircle');
    levelCircle.classList.add('level-animate');
    setTimeout(() => {
      levelCircle.classList.remove('level-animate');
    }, 600);
    
    checkAchievements();
  }
}

// Show dynamic pop-up Toast notifications
function showToast(message, icon = "🎉") {
  const toast = document.getElementById('toast');
  const toastIcon = document.getElementById('toastIcon');
  const toastMessage = document.getElementById('toastMessage');
  
  if (toast && toastIcon && toastMessage) {
    toastIcon.textContent = icon;
    toastMessage.textContent = message;
    
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }
}

// ==========================================
// 7. STUDY LOGGING & CHART RENDER
// ==========================================
function updateWeeklyChart() {
  const weekDates = getCurrentWeekDates();
  const chartCols = document.querySelectorAll('#weeklyChart .chart-col');
  
  // Find study hours per day for the current week
  const weeklyHours = weekDates.map(dateStr => {
    return state.dailyLogs
      .filter(log => log.date === dateStr)
      .reduce((sum, log) => sum + log.hours, 0);
  });
  
  // Calculate total study hours this week
  const totalWeeklyHours = weeklyHours.reduce((sum, hours) => sum + hours, 0);
  
  // Update weekly stats header and the banner text
  const weeklyStatsSub = document.getElementById('weeklyStatsSub');
  if (weeklyStatsSub) {
    weeklyStatsSub.textContent = `Total: ${totalWeeklyHours.toFixed(1)}h studied this week`;
  }
  const weeklyTotalHoursText = document.getElementById('weeklyTotalHoursText');
  if (weeklyTotalHoursText) {
    weeklyTotalHoursText.textContent = `${totalWeeklyHours.toFixed(1)} hours`;
  }
  
  // Render Daily 8h Target Streak Checklist for this week
  const weeklyGoalsList = document.getElementById('weeklyGoalsList');
  if (weeklyGoalsList) {
    weeklyGoalsList.innerHTML = "";
    const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    
    weekDates.forEach((dateStr, index) => {
      const hours = weeklyHours[index];
      const met = hours >= 8.0;
      
      const chip = document.createElement('div');
      chip.className = met ? "goal-day-chip met" : "goal-day-chip unmet";
      chip.innerHTML = `
        <span>${daysOfWeek[index]}</span>
        <span>${met ? '✅' : '❌'}</span>
        <span style="font-size: 0.65rem; opacity: 0.8; margin-top: 2px;">${hours.toFixed(1)}h</span>
      `;
      weeklyGoalsList.appendChild(chip);
    });
  }
  
  // Update visual columns height
  // Find max logged hours in this week to scale the chart dynamically (min scale height of 8h to match target)
  const maxHours = Math.max(...weeklyHours, 8);
  
  chartCols.forEach((col, index) => {
    const hours = weeklyHours[index];
    const percentage = (hours / maxHours) * 80; // keep max bar height at 80% to avoid touching top
    
    const fill = col.querySelector('.chart-bar-fill');
    const popup = col.querySelector('.chart-value-popup');
    
    if (fill) {
      fill.style.height = `${Math.max(percentage, 2)}%`; // min height of 2% for visibility
      
      // Update styling based on how much was studied
      if (hours >= 8.0) {
        fill.style.background = "var(--gradient-success)"; // Green bar if daily goal met!
      } else if (hours > 0) {
        fill.style.background = "var(--gradient-primary)"; // Cyan bar if studied but not 8h
      } else {
        fill.style.background = "rgba(255, 255, 255, 0.05)";
      }
    }
    
    if (popup) {
      popup.textContent = `${hours.toFixed(1)}h`;
    }
  });
}

function handleLogHours(e) {
  e.preventDefault();
  const hoursInput = document.getElementById('studyHoursInput');
  const dateInput = document.getElementById('studyDateInput');
  
  const hours = parseFloat(hoursInput.value);
  const dateStr = dateInput.value;
  
  if (isNaN(hours) || hours <= 0 || hours > 24) {
    alert("Please enter a valid number of study hours between 0.1 and 24.");
    return;
  }
  
  if (!dateStr) {
    alert("Please select a valid date.");
    return;
  }
  
  // Log study hours
  // Check if log already exists for this date, if so, append
  const existingLog = state.dailyLogs.find(log => log.date === dateStr);
  if (existingLog) {
    existingLog.hours += hours;
  } else {
    state.dailyLogs.push({ date: dateStr, hours: hours });
  }
  
  // Update streak
  calculateStreak();
  
  // Save & Render updates
  saveState();
  updateSidebarAndOverallProgress();
  updateWeeklyChart();
  
  // Award XP (+10 XP per hour studied)
  const xpReward = Math.round(hours * 10);
  addXP(xpReward);
  showToast(`Logged ${hours.toFixed(1)}h study! +${xpReward} XP earned`, "⏱️");
  
  // Reset input field
  hoursInput.value = "";
  checkAchievements();
}

function calculateStreak() {
  if (state.dailyLogs.length === 0) {
    state.streak = 0;
    return;
  }
  
  // Calculate total study hours grouped by date to verify 8h targets
  const dateTotals = {};
  state.dailyLogs.forEach(log => {
    if (!dateTotals[log.date]) dateTotals[log.date] = 0;
    dateTotals[log.date] += log.hours;
  });
  
  // Get list of unique dates where daily study hours >= 8.0, sorted descending
  const studyDates = Object.keys(dateTotals)
    .filter(date => dateTotals[date] >= 8.0)
    .sort((a, b) => new Date(b) - new Date(a));
  
  if (studyDates.length === 0) {
    state.streak = 0;
    return;
  }
  
  const todayStr = getTodayString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  // If the user hasn't met the 8h goal today or yesterday, streak is broken
  const latestDate = studyDates[0];
  if (latestDate !== todayStr && latestDate !== yesterdayStr) {
    state.streak = 0;
    return;
  }
  
  // Count consecutive days backward
  let currentStreak = 1;
  let checkDate = new Date(latestDate);
  
  for (let i = 1; i < studyDates.length; i++) {
    const prevDate = new Date(studyDates[i]);
    
    // Calculate difference in calendar days
    const diffTime = Math.abs(checkDate - prevDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      currentStreak++;
      checkDate = prevDate;
    } else if (diffDays > 1) {
      break; // Streak broken
    }
  }
  
  state.streak = currentStreak;
}

// ==========================================
// 8. EXAMS ROADMAP INTERACTION
// ==========================================
function renderExamsRoadmap() {
  const grid = document.getElementById('examsGrid');
  if (!grid) return;
  
  grid.innerHTML = "";
  const totalExams = 28;
  const passed = state.examsPassed;
  
  for (let i = 1; i <= totalExams; i++) {
    const node = document.createElement('div');
    node.className = "exam-node";
    node.textContent = i;
    
    if (i <= passed) {
      node.classList.add('passed');
      node.title = `Exam ${i}: Passed! Reward claimed.`;
    } else if (i === passed + 1) {
      node.classList.add('active');
      node.title = `Exam ${i}: Current target quest.`;
      
      // Active marker/label inside grid
      const marker = document.createElement('span');
      marker.style.cssText = "position: absolute; top: -6px; background: var(--primary); color: #000; font-size: 0.55rem; font-weight: 800; padding: 1px 4px; border-radius: 4px; line-height: 1; letter-spacing: 0.5px;";
      marker.textContent = "NOW";
      node.appendChild(marker);
    } else {
      node.classList.add('locked');
      node.title = `Exam ${i}: Locked. Clear previous exams to unlock.`;
    }
    
    // Clicking a node displays info
    node.addEventListener('click', () => {
      if (i <= passed) {
        showToast(`Exam ${i} was already passed! Reward: ${getOrAssignReward(i)}`, "✓");
      } else if (i === passed + 1) {
        // Focus active exam target
        scrollToTargetActiveExam();
      } else {
        showToast(`Exam ${i} is currently locked. Complete Exam ${passed + 1} first!`, "🔒");
      }
    });
    
    grid.appendChild(node);
  }
  
  // Render active exam section details
  updateActiveExamSection();
}

function updateActiveExamSection() {
  const passed = state.examsPassed;
  const totalExams = 28;
  const activeExamTitle = document.getElementById('activeExamTitle');
  const activeExamReward = document.getElementById('activeExamReward');
  const passActiveExamBtn = document.getElementById('passActiveExamBtn');
  const roadmapTargetBadge = document.getElementById('roadmapTargetBadge');
  
  if (passed < totalExams) {
    const activeExamNum = passed + 1;
    if (activeExamTitle) activeExamTitle.textContent = `Exam ${activeExamNum}`;
    if (roadmapTargetBadge) roadmapTargetBadge.textContent = `Target: Exam ${activeExamNum}`;
    
    const reward = getOrAssignReward(activeExamNum);
    if (activeExamReward) activeExamReward.textContent = reward;
    
    if (passActiveExamBtn) {
      passActiveExamBtn.style.display = "flex";
      passActiveExamBtn.textContent = `🏆 Mark Exam ${activeExamNum} Passed & Claim Reward!`;
    }
  } else {
    // All exams passed!
    if (activeExamTitle) activeExamTitle.textContent = `All Exams Completed!`;
    if (roadmapTargetBadge) roadmapTargetBadge.textContent = `Completed! 🏆`;
    if (activeExamReward) activeExamReward.textContent = "Grand Champion Reward Unlocked! 👑";
    if (passActiveExamBtn) {
      passActiveExamBtn.style.display = "none";
    }
  }
}

function scrollToTargetActiveExam() {
  const activeNode = document.querySelector('.exam-node.active');
  if (activeNode) {
    activeNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // Visual flash effect
    activeNode.style.transform = "scale(1.2)";
    setTimeout(() => {
      activeNode.style.transform = "";
    }, 600);
  }
}

function handlePassActiveExam() {
  const passed = state.examsPassed;
  const totalExams = 28;
  
  if (passed >= totalExams) {
    alert("You have already cleared all 28 exams! Magnificent job!");
    return;
  }
  
  const currentExamNum = passed + 1;
  const reward = getOrAssignReward(currentExamNum);
  
  // Celebrate!
  startConfetti();
  
  // Show Celebration Modal
  const modal = document.getElementById('celebrationModal');
  const modalExamName = document.getElementById('modalExamName');
  const modalRewardText = document.getElementById('modalRewardText');
  
  if (modal && modalExamName && modalRewardText) {
    modalExamName.textContent = `Exam ${currentExamNum}`;
    modalRewardText.textContent = reward;
    modal.style.display = "flex";
  }
  
  // Update state: Increment exams passed
  state.examsPassed += 1;
  
  // Assign a reward for the new active exam
  if (state.examsPassed < totalExams) {
    getOrAssignReward(state.examsPassed + 1);
  }
  
  saveState();
  
  // Add major XP reward
  addXP(100);
  
  // Render Roadmap updates
  renderExamsRoadmap();
  updateSidebarAndOverallProgress();
  checkAchievements();
}

// ==========================================
// 9. REWARDS POOL CONFIGURATION
// ==========================================
function renderRewardsPool() {
  const listContainer = document.getElementById('rewardPoolList');
  if (!listContainer) return;
  
  listContainer.innerHTML = "";
  
  state.rewardsPool.forEach((reward, idx) => {
    const chip = document.createElement('div');
    chip.className = "reward-chip";
    chip.textContent = reward;
    
    const deleteBtn = document.createElement('span');
    deleteBtn.className = "reward-chip-delete";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Delete reward from pool";
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeRewardFromPool(idx);
    });
    
    chip.appendChild(deleteBtn);
    listContainer.appendChild(chip);
  });
}

function addRewardToPool() {
  const input = document.getElementById('newRewardInput');
  const value = input.value.trim();
  
  if (!value) return;
  
  // Add to pool
  state.rewardsPool.push(value);
  saveState();
  
  // Rerender
  renderRewardsPool();
  input.value = "";
  
  showToast(`Added "${value}" to your rewards pool!`, "🎁");
  
  // Refresh active exam reward if needed
  const activeExamNum = state.examsPassed + 1;
  if (!state.assignedRewards[activeExamNum]) {
    updateActiveExamSection();
  }
}

function removeRewardFromPool(index) {
  if (state.rewardsPool.length <= 1) {
    alert("You need to keep at least one reward in the pool to motivate yourself!");
    return;
  }
  
  const removed = state.rewardsPool.splice(index, 1);
  saveState();
  renderRewardsPool();
  
  showToast(`Removed "${removed}" from rewards pool`, "🗑️");
}

// ==========================================
// 10. DAILY FOCUS QUESTS (TODO LIST)
// ==========================================
function renderQuests() {
  const todoList = document.getElementById('todoList');
  if (!todoList) return;
  
  todoList.innerHTML = "";
  
  state.quests.forEach(quest => {
    const item = document.createElement('div');
    item.className = quest.completed ? "todo-item completed" : "todo-item";
    
    const left = document.createElement('div');
    left.className = "todo-item-left";
    
    const checkbox = document.createElement('div');
    checkbox.className = "checkbox-custom";
    checkbox.addEventListener('click', () => toggleQuestComplete(quest.id));
    
    const textSpan = document.createElement('span');
    textSpan.className = "todo-text";
    textSpan.textContent = quest.text;
    
    left.appendChild(checkbox);
    left.appendChild(textSpan);
    
    const meta = document.createElement('div');
    meta.className = "todo-meta";
    
    // XP reward badge based on priority
    let xpVal = 10;
    if (quest.priority === 'low') xpVal = 5;
    if (quest.priority === 'high') xpVal = 20;
    
    const xpBadge = document.createElement('span');
    xpBadge.className = "todo-xp-badge";
    xpBadge.textContent = `+${xpVal} XP`;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = "todo-delete";
    deleteBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener('click', () => deleteQuest(quest.id));
    
    meta.appendChild(xpBadge);
    meta.appendChild(deleteBtn);
    
    item.appendChild(left);
    item.appendChild(meta);
    todoList.appendChild(item);
  });
}

function addQuest() {
  const input = document.getElementById('todoInput');
  const prioritySelect = document.getElementById('todoPriority');
  
  const text = input.value.trim();
  const priority = prioritySelect.value;
  
  if (!text) return;
  
  const newQuest = {
    id: Date.now(),
    text: text,
    priority: priority,
    completed: false
  };
  
  state.quests.push(newQuest);
  saveState();
  renderQuests();
  
  input.value = "";
  showToast("New Quest Added!", "📝");
}

function toggleQuestComplete(id) {
  const quest = state.quests.find(q => q.id === id);
  if (!quest) return;
  
  quest.completed = !quest.completed;
  saveState();
  renderQuests();
  
  if (quest.completed) {
    let xpVal = 10;
    if (quest.priority === 'low') xpVal = 5;
    if (quest.priority === 'high') xpVal = 20;
    
    addXP(xpVal);
    startConfetti();
    showToast(`Quest Cleared! +${xpVal} XP earned`, "🏆");
    checkAchievements();
  }
}

function deleteQuest(id) {
  state.quests = state.quests.filter(q => q.id !== id);
  saveState();
  renderQuests();
}

// ==========================================
// 10.5 DAILY STUDY TOPICS PLANNER
// ==========================================
function renderTopics() {
  const topicsList = document.getElementById('topicsList');
  if (!topicsList) return;
  
  topicsList.innerHTML = "";
  
  if (state.topics.length === 0) {
    topicsList.innerHTML = `<div style="text-align: center; padding: 1.5rem; color: var(--text-muted); font-size: 0.85rem;">No topics added yet. Add what you need to study today! 📖</div>`;
    return;
  }
  
  state.topics.forEach(topic => {
    const item = document.createElement('div');
    item.className = topic.completed ? "todo-item completed" : "todo-item";
    
    const left = document.createElement('div');
    left.className = "todo-item-left";
    
    const checkbox = document.createElement('div');
    checkbox.className = "checkbox-custom";
    checkbox.addEventListener('click', () => toggleTopicComplete(topic.id));
    
    const textSpan = document.createElement('span');
    textSpan.className = "todo-text";
    textSpan.textContent = topic.text;
    
    left.appendChild(checkbox);
    left.appendChild(textSpan);
    
    const meta = document.createElement('div');
    meta.className = "todo-meta";
    
    const statusBadge = document.createElement('span');
    statusBadge.className = "todo-xp-badge";
    statusBadge.textContent = topic.completed ? "✅ Done" : "📖 Pending";
    statusBadge.style.background = topic.completed ? "rgba(0, 230, 118, 0.08)" : "rgba(0, 242, 254, 0.08)";
    statusBadge.style.borderColor = topic.completed ? "rgba(0, 230, 118, 0.2)" : "rgba(0, 242, 254, 0.2)";
    statusBadge.style.color = topic.completed ? "var(--accent-success)" : "var(--primary)";
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = "todo-delete";
    deleteBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener('click', () => deleteTopic(topic.id));
    
    meta.appendChild(statusBadge);
    meta.appendChild(deleteBtn);
    
    item.appendChild(left);
    item.appendChild(meta);
    topicsList.appendChild(item);
  });
}

function addTopic() {
  try {
    const input = document.getElementById('topicInput');
    if (!input) {
      console.error("topicInput element not found");
      return;
    }
    
    const text = input.value.trim();
    
    if (!text) {
      showToast("Please type a topic to study first!", "⚠️");
      input.focus();
      return;
    }
    
    if (!Array.isArray(state.topics)) {
      state.topics = [];
    }
    
    const newTopic = {
      id: Date.now(),
      text: text,
      completed: false
    };
    
    state.topics.push(newTopic);
    saveState();
    renderTopics();
    
    input.value = "";
    showToast(`Topic "${text}" added!`, "📚");
  } catch (error) {
    console.error("Error adding topic:", error);
    showToast("Error adding topic. Please try again.", "❌");
  }
}

function toggleTopicComplete(id) {
  const topic = state.topics.find(t => t.id === id);
  if (!topic) return;
  
  topic.completed = !topic.completed;
  saveState();
  renderTopics();
  
  if (topic.completed) {
    addXP(5);
    showToast(`Topic completed! +5 XP earned`, "📚");
  }
}

function deleteTopic(id) {
  state.topics = state.topics.filter(t => t.id !== id);
  saveState();
  renderTopics();
}

// ==========================================
// 11. BADGES & ACHIEVEMENTS SYSTEM
// ==========================================
let achievements = [...DEFAULT_ACHIEVEMENTS];

function loadAchievements() {
  const savedAchievements = localStorage.getItem('aurastudy_achievements');
  if (savedAchievements) {
    try {
      const parsed = JSON.parse(savedAchievements);
      achievements = achievements.map(a => {
        const match = parsed.find(p => p.id === a.id);
        return match ? { ...a, unlocked: match.unlocked } : a;
      });
    } catch (e) {
      console.error("Error loading achievements:", e);
    }
  } else {
    saveAchievements();
  }
}

function saveAchievements() {
  localStorage.setItem('aurastudy_achievements', JSON.stringify(achievements));
}

function renderAchievements() {
  const container = document.getElementById('achievementsGrid');
  if (!container) return;
  
  container.innerHTML = "";
  
  let unlockedCount = 0;
  
  achievements.forEach(badge => {
    const card = document.createElement('div');
    card.className = badge.unlocked ? "badge-card unlocked" : "badge-card";
    
    const icon = document.createElement('div');
    icon.className = "badge-icon";
    icon.textContent = badge.icon;
    
    const name = document.createElement('div');
    name.className = "badge-name";
    name.textContent = badge.name;
    
    const desc = document.createElement('div');
    desc.className = "badge-desc";
    desc.textContent = badge.desc;
    
    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(desc);
    container.appendChild(card);
    
    if (badge.unlocked) unlockedCount++;
  });
  
  const counter = document.getElementById('badgeCounter');
  if (counter) {
    counter.textContent = `${unlockedCount} / ${achievements.length} Unlocked`;
  }
}

function checkAchievements() {
  let changed = false;
  const totalStudiedHours = state.dailyLogs.reduce((sum, log) => sum + log.hours, 0);
  const completedQuestsCount = state.quests.filter(q => q.completed).length; // simple check of active/completed
  
  achievements.forEach(badge => {
    if (badge.unlocked) return; // already unlocked
    
    let shouldUnlock = false;
    
    switch (badge.id) {
      case 1: // First Blood: log first study session
        if (state.dailyLogs.length > 0) shouldUnlock = true;
        break;
      case 2: // Consistently Focused: 3-day study streak
        if (state.streak >= 3) shouldUnlock = true;
        break;
      case 3: // Halfway There: clear 14 exams
        if (state.examsPassed >= 14) shouldUnlock = true;
        break;
      case 4: // Elite Scholar: Rank level 5
        if (state.level >= 5) shouldUnlock = true;
        break;
      case 5: // Rewards Collector: Passed 15 exams (meaning 15 rewards unlocked)
        if (state.examsPassed >= 15) shouldUnlock = true;
        break;
      case 6: // Ultimate Graduate: all 28 exams
        if (state.examsPassed >= 28) shouldUnlock = true;
        break;
    }
    
    if (shouldUnlock) {
      badge.unlocked = true;
      changed = true;
      showToast(`🏆 UNLOCKED BADGE: ${badge.name}!`, "⭐");
      startConfetti();
    }
  });
  
  if (changed) {
    saveAchievements();
    renderAchievements();
  }
}

// ==========================================
// 12. INITIALIZATION & EVENT LISTENERS
// ==========================================
function init() {
  loadState();
  loadAchievements();
  
  // Set default logging date to today
  const dateInput = document.getElementById('studyDateInput');
  if (dateInput) {
    dateInput.value = getTodayString();
    dateInput.max = getTodayString(); // Prevent future study logging
  }
  
  // Set greeting date subtitle
  const dateSubtitle = document.getElementById('currentDateText');
  if (dateSubtitle) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateSubtitle.textContent = new Date().toLocaleDateString('en-US', options);
  }
  
  // Set user greeting based on local time
  const greetingText = document.getElementById('greetingText');
  if (greetingText) {
    const hours = new Date().getHours();
    let greeting = "Welcome back, Scholar!";
    if (hours < 12) greeting = "Good morning, Scholar! Ready to learn?";
    else if (hours < 17) greeting = "Good afternoon, Scholar! Keep pushing!";
    else greeting = "Good evening, Scholar! Focus is key.";
    greetingText.textContent = greeting;
  }
  
  // Initial renders
  updateSidebarAndOverallProgress();
  updateWeeklyChart();
  renderExamsRoadmap();
  renderRewardsPool();
  renderQuests();
  renderTopics();
  renderAchievements();
  updateQuote();
  
  // Load Profile Pic
  const picEl = document.getElementById('userProfilePic');
  if (picEl && state.profilePicUrl) {
    picEl.src = state.profilePicUrl;
  }
  
  // Setup Event Listeners
  // Study logging form
  const logBtn = document.getElementById('logStudyHoursBtn');
  if (logBtn) {
    logBtn.addEventListener('click', handleLogHours);
  }
  
  // Exam progress mark passed
  const passBtn = document.getElementById('passActiveExamBtn');
  if (passBtn) {
    passBtn.addEventListener('click', handlePassActiveExam);
  }
  
  // Reward configurator
  const addRewardBtn = document.getElementById('addRewardBtn');
  if (addRewardBtn) {
    addRewardBtn.addEventListener('click', addRewardToPool);
  }
  
  const newRewardInput = document.getElementById('newRewardInput');
  if (newRewardInput) {
    newRewardInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addRewardToPool();
    });
  }
  
  // Quests / Todos
  const addQuestBtn = document.getElementById('addTodoBtn');
  if (addQuestBtn) {
    addQuestBtn.addEventListener('click', addQuest);
  }
  
  const questInput = document.getElementById('todoInput');
  if (questInput) {
    questInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addQuest();
    });
  }
  
  // Daily Study Topics
  const addTopicBtn = document.getElementById('addTopicBtn');
  if (addTopicBtn) {
    addTopicBtn.addEventListener('click', addTopic);
  }
  
  const topicInput = document.getElementById('topicInput');
  if (topicInput) {
    topicInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') addTopic();
    });
  }
  
  // Celebration Modal closing
  const closeModalBtn = document.getElementById('closeModalBtn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      document.getElementById('celebrationModal').style.display = "none";
    });
  }
  
  // Reset Data Helper
  const resetBtn = document.getElementById('resetAppData');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm("Are you sure you want to reset all tracking data? This will reset your progress back to 12 exams passed and clear study hours.")) {
        state = {
          examsPassed: 12,
          dailyLogs: [],
          xp: 0,
          level: 1,
          rewardsPool: [...DEFAULT_REWARDS],
          assignedRewards: {},
          quests: [
            { id: 1, text: "Revise for current active exam target", priority: "medium", completed: false },
            { id: 2, text: "Log at least 2 hours of study today", priority: "high", completed: false }
          ],
          topics: [],
          streak: 0,
          lastLoggedDate: "",
          profilePicUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=AuraStudy&style=circle&backgroundColor=b6e3f4"
        };
        
        // Reset achievements
        achievements = DEFAULT_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false }));
        
        saveState();
        saveAchievements();
        
        // Re-render
        updateSidebarAndOverallProgress();
        updateWeeklyChart();
        renderExamsRoadmap();
        renderRewardsPool();
        renderQuests();
        renderTopics();
        renderAchievements();
        
        showToast("App data reset successfully", "⚠️");
      }
    });
  }
  
  // Smooth scroll active links highlight helper
  const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      menuItems.forEach(mi => mi.classList.remove('active'));
      item.classList.add('active');
    });
  });
  
  // Check achievements once at load
  checkAchievements();
  
  // Scroll-reveal: animate cards as they enter viewport
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  
  document.querySelectorAll('.card-panel').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.08}s`;
    revealObserver.observe(card);
  });
  
  // Also reveal non-card sections
  document.querySelectorAll('.exams-grid-container, .active-exam-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `all 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s`;
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + i * 100);
  });
  
  // Button ripple effect
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

window.addEventListener('DOMContentLoaded', init);

// Helper to trigger profile pic upload
window.triggerProfileUpload = function() {
  const uploadInput = document.getElementById('profilePicUpload');
  if (uploadInput) {
    uploadInput.click();
  }
};

// Handle the actual file selection
window.addEventListener('DOMContentLoaded', () => {
  const uploadInput = document.getElementById('profilePicUpload');
  if (uploadInput) {
    uploadInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (!file) return;
      
      // Ensure it's an image
      if (!file.type.startsWith('image/')) {
        showToast("Please select a valid image file!", "❌");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = function(event) {
        const base64Image = event.target.result;
        state.profilePicUrl = base64Image;
        saveState();
        
        const picEl = document.getElementById('userProfilePic');
        if (picEl) {
          picEl.src = base64Image;
        }
        showToast("Profile picture updated!", "📸");
      };
      
      reader.readAsDataURL(file);
      // Reset input so they can upload the same file again if needed
      e.target.value = '';
    });
  }
});
