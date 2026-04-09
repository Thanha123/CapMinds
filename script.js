// ---------- State Management ----------
let appointments = JSON.parse(localStorage.getItem('capminds_appointments')) || [];
let currentView = 'dashboard';
let currentDate = new Date(); // Better to use current date dynamically
let editingId = null;
let isTodayHighlighted = false;

// ---------- DOM Elements ----------
// Views
const sidebar = document.getElementById('sidebar');
const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
const iconExpand = document.getElementById('icon-expand');
const iconCollapse = document.getElementById('icon-collapse');

const mobileHamburger = document.getElementById('mobile-hamburger');
const mobileOverlay = document.getElementById('mobile-overlay');

const viewDashboard = document.getElementById('view-dashboard');
const viewCalendar = document.getElementById('view-calendar');
const navDashboard = document.getElementById('nav-dashboard');
const navCalendar = document.getElementById('nav-calendar');
const headerTitle = document.getElementById('header-title');

// Modal
const modal = document.getElementById('appointment-modal');
const modalTitle = document.getElementById('modal-title');
const btnOpenModal = document.getElementById('btn-open-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const appointmentForm = document.getElementById('appointment-form');

// Form inputs
const inputId = document.getElementById('appointment-id');
const inputPatient = document.getElementById('patient-name');
const inputDoctor = document.getElementById('doctor-name');
const inputHospital = document.getElementById('hospital-name');
const inputSpecialty = document.getElementById('specialty');
const inputDate = document.getElementById('appointment-date');
const inputTime = document.getElementById('appointment-time');
const inputReason = document.getElementById('appointment-reason');

// Dashboard elements
const tbody = document.getElementById('appointments-tbody');
const filterPatient = document.getElementById('filter-patient');
const filterDoctor = document.getElementById('filter-doctor');
const filterDateStart = document.getElementById('filter-date-start');
const filterDateEnd = document.getElementById('filter-date-end');
const btnUpdateFilters = document.getElementById('btn-update-filters');

// Calendar elements
const calendarMonthYear = document.getElementById('calendar-month-year');
const btnPrevMonth = document.getElementById('btn-prev-month');
const btnNextMonth = document.getElementById('btn-next-month');
const btnToday = document.getElementById('btn-today');
const calendarDaysGrid = document.getElementById('calendar-days');

// ---------- Initialization ----------
function init() {
  attachEventListeners();
  renderDashboard();
  renderCalendar();
  switchView('calendar');
}

// ---------- Event Listeners ----------
function attachEventListeners() {
  if (mobileHamburger && mobileOverlay) {
    mobileHamburger.addEventListener('click', () => {
      sidebar.classList.add('mobile-open');
      mobileOverlay.style.display = 'block';
    });
    mobileOverlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      mobileOverlay.style.display = 'none';
    });
  }

  // Navigation
  navDashboard.addEventListener('click', () => {
    switchView('dashboard');
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('mobile-open');
      if (mobileOverlay) mobileOverlay.style.display = 'none';
    }
  });

  navCalendar.addEventListener('click', () => {
    switchView('calendar');
    // Minimize sidebar automatically when moving to calendar
    sidebar.classList.remove('expanded');
    const isExpanded = sidebar.classList.contains('expanded');
    iconExpand.style.display = isExpanded ? 'none' : 'block';
    iconCollapse.style.display = isExpanded ? 'block' : 'none';
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('mobile-open');
      if (mobileOverlay) mobileOverlay.style.display = 'none';
    }
  });

  // Sidebar Toggle
  btnToggleSidebar.addEventListener('click', () => {
    sidebar.classList.toggle('expanded');
    const isExpanded = sidebar.classList.contains('expanded');
    iconExpand.style.display = isExpanded ? 'none' : 'block';
    iconCollapse.style.display = isExpanded ? 'block' : 'none';
  });

  // Modal
  btnOpenModal.addEventListener('click', () => openModal());
  btnCloseModal.addEventListener('click', closeModal);
  btnCancelModal.addEventListener('click', closeModal);
  appointmentForm.addEventListener('submit', handleFormSubmit);

  // Filters
  btnUpdateFilters.addEventListener('click', () => {
    renderDashboard();
    renderCalendar();
  });

  function updateCalendarDoctorName() {
    const docNameEl = document.getElementById('calendar-doctor-name');
    if (!docNameEl) return;
    const docInput = filterDoctor.value.trim();
    const patInput = filterPatient.value.trim();

    if (docInput) {
      docNameEl.textContent = docInput;
      return;
    }
    if (patInput) {
      const lowerPat = patInput.toLowerCase();
      const matchedAppt = appointments.find(a => a.patient && a.patient.toLowerCase().includes(lowerPat));
      if (matchedAppt && matchedAppt.doctor) {
        docNameEl.textContent = matchedAppt.doctor;
        return;
      }
    }
    docNameEl.textContent = 'James Marry';
  }

  if (filterDoctor) filterDoctor.addEventListener('input', updateCalendarDoctorName);
  if (filterPatient) filterPatient.addEventListener('input', updateCalendarDoctorName);

  // Calendar Controls
  btnPrevMonth.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    isTodayHighlighted = false;
    renderCalendar();
  });

  const monthSelector = document.getElementById('calendar-view-mode');
  if (monthSelector) {
    monthSelector.addEventListener('change', (e) => {
      if (e.target.value !== "") {
        currentDate.setMonth(parseInt(e.target.value, 10));
        isTodayHighlighted = false;
        renderCalendar();
        e.target.value = "";
      }
    });
  }
  btnNextMonth.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    isTodayHighlighted = false;
    renderCalendar();
  });
  btnToday.addEventListener('click', () => {
    currentDate = new Date();
    isTodayHighlighted = true;
    renderCalendar();
  });

  const calendarDatePicker = document.getElementById('calendar-date-picker');
  if (calendarDatePicker) {
    calendarDatePicker.addEventListener('change', (e) => {
      if (e.target.value) {
        // e.target.value is YYYY-MM-DD
        const [y, m, d] = e.target.value.split('-');
        currentDate = new Date(y, m - 1, d);
        isTodayHighlighted = false;
        renderCalendar();
      }
    });

    const cMonthDisplay = document.getElementById('calendar-month-year');
    if (cMonthDisplay) {
      cMonthDisplay.style.cursor = 'pointer';
      cMonthDisplay.addEventListener('click', () => {
        try {
          calendarDatePicker.showPicker();
        } catch (err) {
          calendarDatePicker.focus();
        }
      });
    }
  }
}

// ---------- Core Functions ----------
function switchView(view) {
  currentView = view;
  if (view === 'dashboard') {
    viewDashboard.classList.add('active');
    viewCalendar.classList.remove('active');
    navDashboard.classList.add('active');
    navCalendar.classList.remove('active');
    headerTitle.textContent = 'Practice Dashboard';
  } else {
    viewDashboard.classList.remove('active');
    viewCalendar.classList.add('active');
    navDashboard.classList.remove('active');
    navCalendar.classList.add('active');
    headerTitle.textContent = 'Calendar';
  }
}

function openModal(id = null) {
  editingId = id;
  if (id) {
    modalTitle.textContent = 'Edit Appointment';
    const appt = appointments.find(a => a.id === id);
    if (appt) {
      inputId.value = appt.id;
      inputPatient.value = appt.patient;
      inputDoctor.value = appt.doctor;
      inputHospital.value = appt.hospital;
      inputSpecialty.value = appt.specialty;
      inputDate.value = appt.date;
      inputTime.value = appt.time;
      inputReason.value = appt.reason || '';
    }
  } else {
    modalTitle.textContent = 'Schedule Appointment';
    appointmentForm.reset();
    inputId.value = '';
  }
  modal.classList.add('active');
}

function closeModal() {
  modal.classList.remove('active');
  appointmentForm.reset();
  editingId = null;
}

function handleFormSubmit(e) {
  e.preventDefault();

  const appointmentData = {
    id: editingId || Date.now().toString(),
    patient: inputPatient.value,
    doctor: inputDoctor.value,
    hospital: inputHospital.value,
    specialty: inputSpecialty.value,
    date: inputDate.value,
    time: inputTime.value,
    reason: inputReason.value,
  };

  if (editingId) {
    const index = appointments.findIndex(a => a.id === editingId);
    if (index !== -1) {
      appointments[index] = appointmentData;
    }
  } else {
    appointments.push(appointmentData);
  }

  saveToLocalStorage();
  closeModal();
  renderDashboard();
  renderCalendar();
}

function saveToLocalStorage() {
  localStorage.setItem('capminds_appointments', JSON.stringify(appointments));
}

window.deleteAppointment = function (id) {
  if (confirm('Are you sure you want to delete this appointment?')) {
    appointments = appointments.filter(a => a.id !== id);
    saveToLocalStorage();
    renderDashboard();
    renderCalendar();
  }
};

window.editAppointment = function (id) {
  openModal(id);
};

// ---------- Render Functions ----------
function getFilteredAppointments() {
  const sPatient = filterPatient.value.toLowerCase();
  const sDoctor = filterDoctor.value.toLowerCase();
  const sDateStart = filterDateStart.value;
  const sDateEnd = filterDateEnd.value;

  return appointments.filter(appt => {
    const matchPatient = appt.patient.toLowerCase().includes(sPatient);
    const matchDoctor = appt.doctor.toLowerCase().includes(sDoctor);
    let matchDate = true;

    if (sDateStart && sDateEnd) {
      matchDate = appt.date >= sDateStart && appt.date <= sDateEnd;
    } else if (sDateStart) {
      matchDate = appt.date >= sDateStart;
    } else if (sDateEnd) {
      matchDate = appt.date <= sDateEnd;
    }

    return matchPatient && matchDoctor && matchDate;
  });
}

function renderDashboard() {
  tbody.innerHTML = '';
  const filtered = getFilteredAppointments();

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No appointments found.</td></tr>`;
    return;
  }

  filtered.forEach(appt => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${appt.patient}</td>
      <td>${appt.doctor}</td>
      <td>${appt.hospital}</td>
      <td>${appt.specialty}</td>
      <td>${formatDate(appt.date)}</td>
      <td style="color: var(--primary-blue); font-weight: 500;">${appt.time}</td>
      <td class="action-icons">
        <span class="icon-edit" onclick="editAppointment('${appt.id}')" style="margin-right: 12px; display: inline-block;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2C7BE5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
          </svg>
        </span>
        <span class="icon-delete" onclick="deleteAppointment('${appt.id}')" style="display: inline-block;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E23D28" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Update Header
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const shortMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  calendarMonthYear.querySelector('span').textContent = `${monthNames[month]} ${currentDate.getDate()}, ${year}`;

  const cdp = document.getElementById('calendar-date-picker');
  if (cdp) {
    cdp.value = `${year}-${String(month + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
  }

  const docNameEl = document.getElementById('calendar-doctor-name');
  if (docNameEl) {
    const docInput = filterDoctor.value.trim();
    const patInput = filterPatient.value.trim();
    if (docInput) {
      docNameEl.textContent = docInput;
    } else if (patInput) {
      const lowerPat = patInput.toLowerCase();
      const matchedAppt = appointments.find(a => a.patient && a.patient.toLowerCase().includes(lowerPat));
      docNameEl.textContent = matchedAppt && matchedAppt.doctor ? matchedAppt.doctor : 'James Marry';
    } else {
      docNameEl.textContent = 'James Marry';
    }
  }

  calendarDaysGrid.innerHTML = '';

  const firstDay = new Date(year, month, 1).getDay(); // Day of week (0-6)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Apply dashboard filters to calendar too
  const filtered = getFilteredAppointments();

  function createDayCell(cellY, cellM, cellD, isFirstCell) {
    const cellDate = new Date(cellY, cellM, cellD);
    const renderY = cellDate.getFullYear();
    const renderM = cellDate.getMonth();
    const renderDateNum = cellDate.getDate();

    const dayCell = document.createElement('div');
    dayCell.classList.add('calendar-day');

    const dayNumber = document.createElement('div');
    dayNumber.classList.add('day-number');
    if (renderDateNum === 1 || isFirstCell) {
      dayNumber.textContent = `${shortMonthNames[renderM]} ${renderDateNum}`;
    } else {
      dayNumber.textContent = renderDateNum;
    }

    const now = new Date();
    if (isTodayHighlighted && renderY === now.getFullYear() && renderM === now.getMonth() && renderDateNum === now.getDate()) {
      dayNumber.classList.add('today');
    }

    dayCell.appendChild(dayNumber);

    const dateStr = `${renderY}-${String(renderM + 1).padStart(2, '0')}-${String(renderDateNum).padStart(2, '0')}`;
    const dayAppts = filtered.filter(a => a.date === dateStr);

    dayAppts.forEach(appt => {
      const chip = document.createElement('div');
      chip.classList.add('appointment-chip');

      let hasPassed = false;
      if (appt.date && appt.time) {
        let timeString = appt.time;
        const timeMatch = appt.time.match(/(\d{2}):(\d{2})\s(AM|PM)/);
        if (timeMatch) {
          let h = parseInt(timeMatch[1], 10);
          if (timeMatch[3] === 'PM' && h !== 12) h += 12;
          if (timeMatch[3] === 'AM' && h === 12) h = 0;
          timeString = `${String(h).padStart(2, '0')}:${timeMatch[2]}:00`;
        }
        const apptDate = new Date(`${appt.date}T${timeString}`);
        if (!isNaN(apptDate.getTime()) && apptDate < now) {
          hasPassed = true;
        }
      }
      const displayName = hasPassed ? `${appt.patient} (arrived)` : appt.patient;

      chip.innerHTML = `
        <div class="chip-header">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7z"/></svg>
          <div class="chip-text" title="${displayName}">${displayName} ${appt.time}</div>
        </div>
        <div class="chip-actions">
          <svg onclick="editAppointment('${appt.id}')" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(46, 46, 46, 0.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
          <svg onclick="deleteAppointment('${appt.id}')" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(46, 46, 46, 0.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(46, 46, 46, 0.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
        </div>
      `;
      dayCell.appendChild(chip);
    });
    return dayCell;
  }

  let isFirstCell = true;

  // Draw previous month dates
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    calendarDaysGrid.appendChild(createDayCell(year, month - 1, d, isFirstCell));
    isFirstCell = false;
  }

  // Draw actual days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDaysGrid.appendChild(createDayCell(year, month, i, isFirstCell));
    isFirstCell = false;
  }

  // Draw next month dates
  const totalCells = firstDay + daysInMonth;
  const remainingBoxes = (7 - (totalCells % 7)) % 7;
  for (let i = 1; i <= remainingBoxes; i++) {
    calendarDaysGrid.appendChild(createDayCell(year, month + 1, i, false));
  }
}

// ---------- Utilities ----------
function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

// Start
init();
