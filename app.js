// Data structures
let learners = JSON.parse(localStorage.getItem('learners')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || {};

// DOM elements
const learnersList = document.getElementById('learners-list');
const attendanceList = document.getElementById('attendance-list');
const historyList = document.getElementById('history-list');
const statsContent = document.getElementById('stats-content');
const addLearnerForm = document.getElementById('add-learner-form');
const editLearnerForm = document.getElementById('edit-learner-form');
const attendanceDate = document.getElementById('attendance-date');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showSection('learners');
    setTodayDate();
    loadLearners();
    loadAttendance();
});

// Navigation
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('d-none'));
    document.getElementById(`${section}-section`).classList.remove('d-none');
    if (section === 'attendance') loadAttendanceList();
    if (section === 'history') loadHistory();
    if (section === 'stats') loadStats();
}

// Dark mode toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const btn = document.querySelector('.btn-toggle');
    btn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
}

// Learners management
function loadLearners() {
    learnersList.innerHTML = '';
    learners.forEach((learner, index) => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-3';
        col.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">${learner.firstName} ${learner.lastName}</h5>
                    <p class="card-text">Groupe: ${learner.group}</p>
                    <button class="btn btn-warning btn-sm" onclick="editLearner(${index})">Modifier</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteLearner(${index})">Supprimer</button>
                </div>
            </div>
        `;
        learnersList.appendChild(col);
    });
}

addLearnerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const firstName = document.getElementById('first-name').value;
    const lastName = document.getElementById('last-name').value;
    const group = document.getElementById('group').value;
    learners.push({ firstName, lastName, group });
    saveLearners();
    loadLearners();
    bootstrap.Modal.getInstance(document.getElementById('addLearnerModal')).hide();
    addLearnerForm.reset();
});

function editLearner(index) {
    const learner = learners[index];
    document.getElementById('edit-learner-id').value = index;
    document.getElementById('edit-first-name').value = learner.firstName;
    document.getElementById('edit-last-name').value = learner.lastName;
    document.getElementById('edit-group').value = learner.group;
    new bootstrap.Modal(document.getElementById('editLearnerModal')).show();
}

editLearnerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const index = document.getElementById('edit-learner-id').value;
    const firstName = document.getElementById('edit-first-name').value;
    const lastName = document.getElementById('edit-last-name').value;
    const group = document.getElementById('edit-group').value;
    learners[index] = { firstName, lastName, group };
    saveLearners();
    loadLearners();
    bootstrap.Modal.getInstance(document.getElementById('editLearnerModal')).hide();
});

function deleteLearner(index) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet apprenant ?')) {
        learners.splice(index, 1);
        saveLearners();
        loadLearners();
    }
}

function saveLearners() {
    localStorage.setItem('learners', JSON.stringify(learners));
}

// Attendance
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    attendanceDate.value = today;
}

function loadAttendanceList() {
    attendanceList.innerHTML = '';
    const date = attendanceDate.value;
    if (!attendance[date]) attendance[date] = {};

    learners.forEach((learner, index) => {
        const col = document.createElement('div');
        col.className = 'col-md-6 mb-3';
        const status = attendance[date][index] || { status: 'present' };
        col.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <h6 class="card-title">${learner.firstName} ${learner.lastName}</h6>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="status-${index}" value="present" ${status.status === 'present' ? 'checked' : ''}>
                        <label class="form-check-label">Présent</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="status-${index}" value="absent" ${status.status === 'absent' ? 'checked' : ''}>
                        <label class="form-check-label">Absent</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="status-${index}" value="tardy" ${status.status === 'tardy' ? 'checked' : ''}>
                        <label class="form-check-label">En retard</label>
                    </div>
                    <div id="tardy-fields-${index}" class="${status.status === 'tardy' ? '' : 'd-none'}">
                        <label>Heure d'arrivée:</label>
                        <input type="time" class="form-control mb-2" value="${status.arrivalTime || ''}">
                        <label>Motif:</label>
                        <input type="text" class="form-control" placeholder="Motif du retard" value="${status.reason || ''}">
                    </div>
                </div>
            </div>
        `;
        attendanceList.appendChild(col);

        // Add event listeners for radio buttons
        col.querySelectorAll(`input[name="status-${index}"]`).forEach(radio => {
            radio.addEventListener('change', () => {
                const tardyFields = document.getElementById(`tardy-fields-${index}`);
                if (radio.value === 'tardy') {
                    tardyFields.classList.remove('d-none');
                } else {
                    tardyFields.classList.add('d-none');
                }
            });
        });
    });
}

function saveAttendance() {
    const date = attendanceDate.value;
    if (!attendance[date]) attendance[date] = {};

    learners.forEach((learner, index) => {
        const statusRadios = document.querySelectorAll(`input[name="status-${index}"]:checked`);
        if (statusRadios.length > 0) {
            const status = statusRadios[0].value;
            const tardyFields = document.getElementById(`tardy-fields-${index}`);
            if (status === 'tardy') {
                const arrivalTime = tardyFields.querySelector('input[type="time"]').value;
                const reason = tardyFields.querySelector('input[type="text"]').value;
                attendance[date][index] = { status, arrivalTime, reason };
            } else {
                attendance[date][index] = { status };
            }
        }
    });

    saveAttendanceData();
    alert('Présence enregistrée !');
}

function saveAttendanceData() {
    localStorage.setItem('attendance', JSON.stringify(attendance));
}

// History
function loadHistory() {
    historyList.innerHTML = '';
    const dates = Object.keys(attendance).sort().reverse();
    dates.forEach(date => {
        const dayData = attendance[date];
        const absents = Object.values(dayData).filter(s => s.status === 'absent').length;
        const tardies = Object.values(dayData).filter(s => s.status === 'tardy').length;
        const row = document.createElement('div');
        row.className = 'card mb-3';
        row.innerHTML = `
            <div class="card-body">
                <h5 class="card-title">${new Date(date).toLocaleDateString('fr-FR')}</h5>
                <p class="card-text">Absents: ${absents}, Retardataires: ${tardies}</p>
                <button class="btn btn-info" onclick="showDayDetails('${date}')">Voir détails</button>
            </div>
        `;
        historyList.appendChild(row);
    });
}

function showDayDetails(date) {
    const dayData = attendance[date];
    let details = `<h4>Détails du ${new Date(date).toLocaleDateString('fr-FR')}</h4>`;
    details += '<h5>Absents:</h5><ul>';
    learners.forEach((learner, index) => {
        if (dayData[index] && dayData[index].status === 'absent') {
            details += `<li>${learner.firstName} ${learner.lastName}</li>`;
        }
    });
    details += '</ul><h5>Retardataires:</h5><ul>';
    learners.forEach((learner, index) => {
        if (dayData[index] && dayData[index].status === 'tardy') {
            details += `<li>${learner.firstName} ${learner.lastName} - Arrivée: ${dayData[index].arrivalTime}, Motif: ${dayData[index].reason}</li>`;
        }
    });
    details += '</ul>';
    const modal = new bootstrap.Modal(document.createElement('div'));
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Détails du jour</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">${details}</div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.show();
}

// Stats
function loadStats() {
    statsContent.innerHTML = '';
    const totalDays = Object.keys(attendance).length;
    if (totalDays === 0) {
        statsContent.innerHTML = '<p>Aucune donnée disponible.</p>';
        return;
    }

    let totalAbsences = 0;
    let totalTardies = 0;
    let learnerAbsences = {};
    let learnerTardies = {};
    let tardyTimes = [];

    Object.values(attendance).forEach(day => {
        Object.entries(day).forEach(([index, status]) => {
            if (!learnerAbsences[index]) learnerAbsences[index] = 0;
            if (!learnerTardies[index]) learnerTardies[index] = 0;
            if (status.status === 'absent') {
                totalAbsences++;
                learnerAbsences[index]++;
            } else if (status.status === 'tardy') {
                totalTardies++;
                learnerTardies[index]++;
                if (status.arrivalTime) {
                    const [hours, minutes] = status.arrivalTime.split(':');
                    tardyTimes.push(parseInt(hours) * 60 + parseInt(minutes));
                }
            }
        });
    });

    const totalPossible = totalDays * learners.length;
    const absenceRate = totalPossible > 0 ? ((totalAbsences / totalPossible) * 100).toFixed(2) : 0;
    const tardyRate = totalPossible > 0 ? ((totalTardies / totalPossible) * 100).toFixed(2) : 0;

    const topAbsentees = Object.entries(learnerAbsences)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([index, count]) => `${learners[index].firstName} ${learners[index].lastName}: ${count}`);

    const topTardies = Object.entries(learnerTardies)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([index, count]) => `${learners[index].firstName} ${learners[index].lastName}: ${count}`);

    const avgArrival = tardyTimes.length > 0 ? 
        new Date(0, 0, 0, Math.floor(tardyTimes.reduce((a,b) => a+b) / tardyTimes.length / 60), tardyTimes.reduce((a,b) => a+b) / tardyTimes.length % 60)
            .toTimeString().slice(0, 5) : 'N/A';

    statsContent.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <div class="card mb-3">
                    <div class="card-body">
                        <h5 class="card-title">Taux d'absence général</h5>
                        <p class="card-text">${absenceRate}%</p>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card mb-3">
                    <div class="card-body">
                        <h5 class="card-title">Taux de retard général</h5>
                        <p class="card-text">${tardyRate}%</p>
                    </div>
                </div>
            </div>
        </div>
        <div class="row">
            <div class="col-md-6">
                <div class="card mb-3">
                    <div class="card-body">
                        <h5 class="card-title">Top 3 apprenants les plus absents</h5>
                        <ul class="list-group list-group-flush">
                            ${topAbsentees.map(item => `<li class="list-group-item">${item}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card mb-3">
                    <div class="card-body">
                        <h5 class="card-title">Top 3 apprenants les plus en retard</h5>
                        <ul class="list-group list-group-flush">
                            ${topTardies.map(item => `<li class="list-group-item">${item}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
        <div class="row">
            <div class="col-md-12">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">Moyenne des heures d'arrivée des retardataires</h5>
                        <p class="card-text">${avgArrival}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}
