const STORAGE_KEY = 'habitTrackerData';

const rangeEl = document.getElementById('range');
const weekHead = document.getElementById('weekHead');
const habitsEl = document.getElementById('habits');
const emptyEl = document.getElementById('empty');
const boardEl = document.getElementById('board');
const addForm = document.getElementById('addForm');
const habitInput = document.getElementById('habitInput');
const completionEl = document.getElementById('completion');
const clearBtn = document.getElementById('clearBtn');

const today = new Date();
today.setHours(0, 0, 0, 0);

const SEED = [
  { id: 'seed-1', name: 'Drink 8 glasses of water', days: {} },
  { id: 'seed-2', name: 'Read for 20 minutes', days: {} },
  { id: 'seed-3', name: 'Walk 10,000 steps', days: {} },
];

function pad(value) {
  return String(value).padStart(2, '0');
}

function key(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date, amount) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

function startOfWeek(date) {
  const day = (date.getDay() + 6) % 7;
  return addDays(date, -day);
}

const weekStart = startOfWeek(today);
const week = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

function loadHabits() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    return [];
  }
  return SEED.map((habit) => ({ ...habit, days: {} }));
}

let habits = loadHabits();

function saveHabits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function streak(habit) {
  let count = 0;
  let cursor = new Date(today);

  if (!habit.days[key(cursor)]) cursor = addDays(cursor, -1);

  while (habit.days[key(cursor)]) {
    count++;
    cursor = addDays(cursor, -1);
  }

  return count;
}

function renderRange() {
  const end = week[6];
  const sameMonth = weekStart.getMonth() === end.getMonth();
  const startText = weekStart.toLocaleDateString('en-GB', { day: 'numeric', month: sameMonth ? undefined : 'short' });
  const endText = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  rangeEl.textContent = `${startText} – ${endText}`;
}

function renderWeekHead() {
  weekHead.innerHTML = '';

  const label = document.createElement('div');
  label.className = 'label';
  label.textContent = 'Habit';
  weekHead.appendChild(label);

  week.forEach((date) => {
    const cell = document.createElement('div');
    cell.className = 'day' + (key(date) === key(today) ? ' today' : '');

    const name = document.createElement('span');
    name.textContent = date.toLocaleDateString('en-GB', { weekday: 'short' });

    const number = document.createElement('strong');
    number.textContent = date.getDate();

    cell.append(name, number);
    weekHead.appendChild(cell);
  });

  const spacer = document.createElement('div');
  weekHead.appendChild(spacer);
}

function renderHabits() {
  habitsEl.innerHTML = '';

  habits.forEach((habit) => {
    const row = document.createElement('div');
    row.className = 'habit';

    const name = document.createElement('div');
    name.className = 'name';

    const title = document.createElement('strong');
    title.textContent = habit.name;

    const days = Object.keys(habit.days).length;
    const run = streak(habit);
    const meta = document.createElement('small');
    meta.textContent = run > 0 ? `${run} day streak` : `${days} days logged`;

    name.append(title, meta);

    row.appendChild(name);

    week.forEach((date) => {
      const dateKey = key(date);
      const done = Boolean(habit.days[dateKey]);
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'day'
        + (done ? ' done' : '')
        + (dateKey === key(today) ? ' today' : '');
      button.textContent = done ? '✓' : String(date.getDate());
      button.setAttribute('aria-label', `${habit.name} on ${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`);
      button.setAttribute('aria-pressed', String(done));

      button.addEventListener('click', () => {
        if (habit.days[dateKey]) delete habit.days[dateKey];
        else habit.days[dateKey] = true;
        saveHabits();
        render();
      });

      row.appendChild(button);
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${habit.name}`);
    remove.addEventListener('click', () => {
      habits = habits.filter((item) => item.id !== habit.id);
      saveHabits();
      render();
    });

    row.appendChild(remove);
    habitsEl.appendChild(row);
  });
}

function render() {
  renderRange();
  renderWeekHead();
  renderHabits();

  const totalPossible = habits.length * 7;
  const completed = habits.reduce((sum, habit) => {
    return sum + week.filter((date) => habit.days[key(date)]).length;
  }, 0);

  completionEl.textContent = totalPossible ? `${Math.round((completed / totalPossible) * 100)}%` : '0%';
  emptyEl.hidden = habits.length > 0;
  boardEl.hidden = habits.length === 0;
}

addForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = habitInput.value.trim();
  if (!name) return;

  habits.push({
    id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    name,
    days: {},
  });

  saveHabits();
  habitInput.value = '';
  render();
});

clearBtn.addEventListener('click', () => {
  habits.forEach((habit) => {
    week.forEach((date) => {
      delete habit.days[key(date)];
    });
  });

  saveHabits();
  render();
});

render();
