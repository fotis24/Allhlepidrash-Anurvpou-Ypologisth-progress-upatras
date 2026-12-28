// Βελτιωμένη λογική progress.upatras.gr (Εξελικτικός Επανασχεδιασμός — Plain Vanilla JS)
// Διατηρεί όλη τη δομή, τη γνώριμη ταυτότητα SAP/UPatras και τις 17 υπηρεσίες του app/,
// εφαρμόζοντας μόνο τις στοχευμένες διορθώσεις ευχρηστίας για τα UP-01–UP-19.
// Χρησιμοποιεί το ίδιο ../app/data.js με το baseline για δίκαιη σύγκριση στη Φάση 4.

// --- Καθαροί πεζοκεφαλαίοι τίτλοι (λύση UP-16: όχι ALL-CAPS / κομμένοι τίτλοι) ---
var READABLE_TITLES = {
  CEID_25EX598: "Αλληλεπίδραση Ανθρώπου-Υπολογιστή",
  CEID_25Y401: "Προγραμματισμός Συστημάτων",
  CEID_NE4157: "Δίκτυα Δημόσιας Χρήσης & Διασύνδεση Δικτύων",
  CEID_NE584: "Ηλεκτρονικό Επιχειρείν (e-Επιχειρείν)",
  CEID_24Y334: "Βάσεις Δεδομένων",
  CEID_24Y351: "Τεχνητή Νοημοσύνη",
  CEID_24Y332: "Τεχνολογία Λογισμικού",
  CEID_24Y338: "Προγραμματισμός & Συστήματα στον Παγκόσμιο Ιστό",
  CEID_24Y340: "Δίκτυα Υπολογιστών",
  CEID_23Y206: "Αρχές Γλωσσών Προγραμματισμού και Μεταφραστών",
  CEID_23Y208: "Αναλογικά και Ψηφιακά Ηλεκτρονικά",
  CEID_24Y330: "Λειτουργικά Συστήματα",
  CEID_24Y381: "Ψηφιακή Επεξεργασία Σημάτων",
  CEID_23Y207: "Θεωρία Σημάτων και Συστημάτων",
  CEID_23Y203: "Αρχιτεκτονική Υπολογιστών",
  CEID_22Y112: "Δομές Δεδομένων",
  CEID_22Y102: "Γραμμική Άλγεβρα",
  CEID_22Y101: "Εισαγωγή στον Προγραμματισμό"
};

// --- Ομαδοποιημένο μενού 17 υπηρεσιών (λύση UP-01, UP-02, UP-04) ---
var NAV_GROUPS = [
  {
    label: "Σπουδές & Πρόοδος",
    items: [
      { id: "academicWork", title: "Ακαδημαϊκό Έργο" },
      { id: "degreeAudit", title: "Έλεγχος Απόκτησης Τίτλου Σπουδών" },
      { id: "structure", title: "Ακαδημαϊκή Δομή" }
    ]
  },
  {
    label: "Δηλώσεις & Πρόγραμμα",
    items: [
      { id: "courseDeclaration", title: "Δήλωση Μαθημάτων" },
      { id: "specialization", title: "Δήλωση Ειδίκευσης / Κατεύθυνσης" },
      { id: "reregistration", title: "Επανεγγραφή" },
      { id: "timetable", title: "Ωρολόγιο Πρόγραμμα" },
      { id: "activities", title: "Δραστηριότητες" }
    ]
  },
  {
    label: "Αιτήσεις & Πιστοποιητικά",
    items: [
      { id: "certificates", title: "Αίτηση Πιστοποιητικών" },
      { id: "specialApproval", title: "Αίτηση Ειδικής Έγκρισης" },
      { id: "showChecks", title: "Έλεγχοι Δικαιολογητικών Εισαγωγής" },
      { id: "admissionList", title: "Λίστα Αιτήσεων Εισαγωγής" },
      { id: "graduationApp", title: "Αίτηση Αποφοίτησης" },
      { id: "scholarships", title: "Υποτροφίες" }
    ]
  },
  {
    label: "Πληροφορίες & Υποστήριξη",
    items: [
      { id: "studentCard", title: "Καρτέλα Φοιτητή" },
      { id: "helpdesk", title: "Γραφείο Αρωγής" },
      { id: "manual", title: "Εγχειρίδιο Χρήσης" }
    ]
  }
];

// --- Κατάσταση εφαρμογής ---
var REQUIRED_ECTS = 300;
var currentPageId = "academicWork";
var pageHistory = ["academicWork"];
var sidebarCollapsed = false;
var activeAcademicTab = "grades"; // "grades" | "audit"
var academicFeedback = "";

// Κατάσταση πίνακα μαθημάτων
var searchQuery = "";
var statusFilter = "all"; // "all" | "passed" | "failed" | "ns" | "enrolled"
var semesterFilter = "all";
var categoryFilter = "all";
var sortState = { field: "semester", dir: -1 };
var expandedCourses = {};
var legendOpen = false;
var groupedCoursesCache = [];

// Κατάσταση ελέγχου πτυχίου
var expandedRules = { req3: true, req5: true };
var auditFilter = "all"; // "all" | "met" | "pending"

// Κατάσταση δευτερευουσών οθονών
var treeOpenNodes = { upatras: true, polytech: true, ceid: true, pps2023: false };
var studentCardTab = "basic";
var studentCardEditing = false;
var studentCardMsg = "";
var showSensitiveProfile = false;
var declarationStep = 1;
var declarationChanged = false;
var declarationFeedback = "";
var certActiveTab = "create";
var certFeedback = "";
var selectedScholarshipIdx = 0;
var reregStatusMsg = "";
var specSelectedCode = STUDENT_SPECIALIZATION.code;
var specFeedback = "";
var activitiesQuery = "";

// --- Βοηθητικές συναρτήσεις ---
function formatGreekNumber(val, decimals) {
  return Number(val).toFixed(decimals).replace(".", ",");
}

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getMenuTitle(pageId) {
  for (var g = 0; g < NAV_GROUPS.length; g++) {
    var items = NAV_GROUPS[g].items;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === pageId) return items[i].title;
    }
  }
  return "Ακαδημαϊκό Έργο";
}

// --- Ομαδοποίηση 22 εγγραφών -> 18 μοναδικά μαθήματα με πλήρες ιστορικό (λύση UP-15) ---
function buildGroupedCourses() {
  var byCode = {};
  var order = [];

  for (var i = 0; i < STUDENT_COURSES.length; i++) {
    var row = STUDENT_COURSES[i];
    if (!byCode[row.code]) {
      byCode[row.code] = [];
      order.push(row.code);
    }
    byCode[row.code].push(row);
  }

  var grouped = [];
  for (var j = 0; j < order.length; j++) {
    var code = order[j];
    var rows = byCode[code]; // STUDENT_COURSES είναι φθίνουσα χρονολογικά (νεότερο πρώτα)
    var latest = rows[0];

    var passedRow = null;
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].numericGrade !== null && rows[r].numericGrade >= 5.0) {
        passedRow = rows[r];
        break;
      }
    }

    // Συγκέντρωση προσπαθειών σε αύξουσα χρονολογική σειρά (παλιότερο -> νεότερο)
    var allAttempts = [];
    for (var m = rows.length - 1; m >= 0; m--) {
      var list = rows[m].attempts || [];
      for (var k = 0; k < list.length; k++) {
        allAttempts.push({
          period: list[k].period,
          date: list[k].date,
          grade: list[k].grade,
          status: list[k].status,
          year: rows[m].year,
          instructor: rows[m].instructor
        });
      }
    }

    var status = "failed";
    var statusLabel = "Χρωστούμενο";
    var displayGrade = latest.grade || "—";
    var numericGrade = latest.numericGrade;
    var earnedCredits = 0;
    var earnedGreek = 0;
    var isRetake = false;

    if (passedRow) {
      status = "passed";
      statusLabel = "Περασμένο";
      displayGrade = passedRow.grade;
      numericGrade = passedRow.numericGrade;
      earnedCredits = passedRow.earnedCredits;
      earnedGreek = passedRow.earnedGreek;
    } else if (latest.bkgStatus === "Εγγεγραμμένος") {
      status = "enrolled";
      statusLabel = "Εγγεγραμμένο";
      displayGrade = "—";
      numericGrade = null;
      isRetake = rows.length > 1;
    } else if (latest.grade === "NS") {
      status = "ns";
      statusLabel = "Μη προσέλευση (NS)";
      displayGrade = "NS";
      numericGrade = null;
    }

    grouped.push({
      code: code,
      title: READABLE_TITLES[code] || latest.title,
      semester: latest.semester,
      semesterNum: parseInt(latest.semester, 10) || 0,
      category: latest.category,
      year: latest.year,
      session: latest.session,
      instructor: latest.instructor,
      status: status,
      statusLabel: statusLabel,
      isRetake: isRetake,
      displayGrade: displayGrade,
      numericGrade: numericGrade,
      ects: latest.attmCredits,
      earnedCredits: earnedCredits,
      dm: latest.attGreek,
      earnedGreek: earnedGreek,
      weighting: latest.weighting,
      attempts: allAttempts,
      attemptCount: allAttempts.length,
      bookingCount: rows.length
    });
  }

  return grouped;
}

// Ίδιος μαθηματικός υπολογισμός με app/app.js ώστε τα σύνολα να ταυτίζονται απόλυτα
function computeAcademicStats() {
  var earnedGreek = 0;
  var attGreek = 0;
  var earnedCredits = 0;
  var attCredits = 0;
  var passedCount = 0;
  var weightedSum = 0;
  var weightTotal = 0;

  for (var i = 0; i < STUDENT_COURSES.length; i++) {
    var c = STUDENT_COURSES[i];
    earnedGreek += c.earnedGreek;
    attGreek += c.attGreek;
    earnedCredits += c.earnedCredits;
    attCredits += c.attmCredits;

    if (c.numericGrade !== null && c.numericGrade >= 5.0) {
      passedCount++;
      weightedSum += c.numericGrade * c.weighting;
      weightTotal += c.weighting;
    }
  }

  var gpa = weightTotal > 0 ? weightedSum / weightTotal : 0;
  var progressPct = Math.round((earnedCredits / REQUIRED_ECTS) * 100);

  return {
    earnedGreek: earnedGreek,
    attGreek: attGreek,
    earnedCredits: earnedCredits,
    attCredits: attCredits,
    passedCount: passedCount,
    weightTotal: weightTotal,
    gpa: gpa,
    requiredEcts: REQUIRED_ECTS,
    progressPct: progressPct
  };
}

function getStatusCounts(courses) {
  var counts = { all: courses.length, passed: 0, failed: 0, ns: 0, enrolled: 0 };
  for (var i = 0; i < courses.length; i++) {
    var st = courses[i].status;
    if (counts[st] !== undefined) counts[st]++;
  }
  return counts;
}

function getFilteredGroupedCourses() {
  var q = searchQuery.trim().toLowerCase();
  var out = [];

  for (var i = 0; i < groupedCoursesCache.length; i++) {
    var c = groupedCoursesCache[i];
    if (statusFilter !== "all" && c.status !== statusFilter) continue;
    if (semesterFilter !== "all" && String(c.semester) !== semesterFilter) continue;
    if (categoryFilter !== "all" && c.category !== categoryFilter) continue;
    if (q) {
      var hay = (c.code + " " + c.title + " " + c.instructor + " " + c.statusLabel + " " + c.year).toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    out.push(c);
  }

  var f = sortState.field;
  var dir = sortState.dir;
  out.sort(function (a, b) {
    if (f === "semester") {
      if (a.semesterNum !== b.semesterNum) return (a.semesterNum - b.semesterNum) * dir;
      return a.title.localeCompare(b.title, "el");
    }
    if (f === "ects") return (a.ects - b.ects) * dir;
    if (f === "weighting") return (a.weighting - b.weighting) * dir;
    if (f === "numericGrade") {
      var ga = a.numericGrade === null ? -1 : a.numericGrade;
      var gb = b.numericGrade === null ? -1 : b.numericGrade;
      return (ga - gb) * dir;
    }
    return String(a[f] || "").localeCompare(String(b[f] || ""), "el") * dir;
  });

  return out;
}

// --- Πλοήγηση, Ομαδοποιημένο Sidebar & Λειτουργικό «Πίσω» (UP-01, UP-04, UP-06) ---
function renderSidebar() {
  var container = document.getElementById("sidebarMenu");
  if (!container) return;

  var html = "";
  for (var g = 0; g < NAV_GROUPS.length; g++) {
    var grp = NAV_GROUPS[g];
    html += '<div class="sidebar-group">';
    html += '  <div class="sidebar-group-heading">' + escapeHtml(grp.label) + '</div>';
    html += '  <ul class="sidebar-menu">';
    for (var i = 0; i < grp.items.length; i++) {
      var item = grp.items[i];
      var isActive = (item.id === currentPageId);
      if (currentPageId === "academicWork" && activeAcademicTab === "audit") {
        isActive = (item.id === "degreeAudit");
      } else if (currentPageId === "academicWork" && activeAcademicTab === "grades") {
        isActive = (item.id === "academicWork");
      }
      html += '    <li class="sidebar-item' + (isActive ? " active" : "") + '" onclick="showPage(\'' + item.id + '\')">' + escapeHtml(item.title) + '</li>';
    }
    html += '  </ul>';
    html += '</div>';
  }
  container.innerHTML = html;
}

function updateBackButton() {
  var btn = document.getElementById("btnBack");
  if (!btn) return;
  if (pageHistory.length > 1) {
    btn.className = "util-btn";
  } else {
    btn.className = "util-btn util-disabled";
  }
}

function goBack() {
  if (pageHistory.length <= 1) return;
  pageHistory.pop();
  var prev = pageHistory[pageHistory.length - 1];
  showPage(prev, true);
}

function showPage(pageId, isBackAction) {
  closeDropdowns();

  // Το «Έλεγχος Απόκτησης Τίτλου Σπουδών» ενσωματώνεται ως 2η καρτέλα στο Ακαδημαϊκό Έργο (UP-03)
  var targetPage = pageId;
  if (pageId === "degreeAudit") {
    activeAcademicTab = "audit";
    targetPage = "academicWork";
  } else if (pageId === "academicWork" && !isBackAction) {
    activeAcademicTab = "grades";
  }

  var historyKey = (targetPage === "academicWork" && activeAcademicTab === "audit") ? "degreeAudit" : targetPage;
  if (!isBackAction && pageHistory[pageHistory.length - 1] !== historyKey) {
    pageHistory.push(historyKey);
  }

  currentPageId = targetPage;
  updateBackButton();

  var crumbTitle = (targetPage === "academicWork" && activeAcademicTab === "audit")
    ? "Έλεγχος Απόκτησης Τίτλου Σπουδών"
    : getMenuTitle(targetPage);
  document.getElementById("crumbCurrent").textContent = crumbTitle;
  renderSidebar();

  var content = document.getElementById("contentArea");
  content.className = "content-area";
  content.scrollTop = 0;

  if (targetPage === "academicWork") renderAcademicWork();
  else if (targetPage === "structure") renderStructure();
  else if (targetPage === "studentCard") renderStudentCard();
  else if (targetPage === "reregistration") renderReregistration();
  else if (targetPage === "admissionList") renderAdmissionList();
  else if (targetPage === "courseDeclaration") renderCourseDeclaration();
  else if (targetPage === "specialization") renderSpecialization();
  else if (targetPage === "specialApproval") renderSpecialApproval();
  else if (targetPage === "graduationApp") renderGraduationApp();
  else if (targetPage === "showChecks") renderShowChecks();
  else if (targetPage === "timetable") renderTimetable();
  else if (targetPage === "certificates") renderCertificates();
  else if (targetPage === "activities") renderActivities();
  else if (targetPage === "scholarships") renderScholarships();
  else if (targetPage === "helpdesk") renderHelpdesk();
  else if (targetPage === "manual") renderManual();
}

function toggleSidebar() {
  sidebarCollapsed = !sidebarCollapsed;
  document.getElementById("leftSidebar").style.display = sidebarCollapsed ? "none" : "flex";
  document.getElementById("collapsedSidebar").style.display = sidebarCollapsed ? "flex" : "none";
}

function refreshCurrentPage() {
  closeDropdowns();
  showPage(currentPageId === "academicWork" && activeAcademicTab === "audit" ? "degreeAudit" : currentPageId, true);
}

function toggleHistoryMenu() {
  var dd = document.getElementById("historyDropdown");
  var opt = document.getElementById("optionsDropdown");
  opt.style.display = "none";

  if (dd.style.display === "block") {
    dd.style.display = "none";
    return;
  }

  var html = "";
  var shown = {};
  for (var i = pageHistory.length - 1; i >= 0; i--) {
    var id = pageHistory[i];
    if (!shown[id]) {
      shown[id] = true;
      html += '<div class="sap-dropdown-item" onclick="showPage(\'' + id + '\')">' + escapeHtml(getMenuTitle(id)) + '</div>';
    }
  }
  dd.innerHTML = html;
  dd.style.display = "block";
}

function toggleOptionsMenu() {
  var opt = document.getElementById("optionsDropdown");
  document.getElementById("historyDropdown").style.display = "none";
  opt.style.display = opt.style.display === "block" ? "none" : "block";
}

function closeDropdowns() {
  var h = document.getElementById("historyDropdown");
  var o = document.getElementById("optionsDropdown");
  if (h) h.style.display = "none";
  if (o) o.style.display = "none";
}

// Λειτουργική γενική αναζήτηση: βρίσκει είτε υπηρεσία μενού είτε μάθημα (λύση UP-06)
function runTopSearch() {
  var input = document.getElementById("topSearchInput");
  var query = input ? input.value.trim() : "";
  if (!query) {
    academicFeedback = "Εισάγετε λέξη-κλειδί για αναζήτηση υπηρεσίας ή μαθήματος.";
    showPage("academicWork", true);
    return;
  }
  var q = query.toLowerCase();

  // 1) Έλεγχος αν ταιριάζει με κάποια από τις 17 υπηρεσίες του μενού
  for (var g = 0; g < NAV_GROUPS.length; g++) {
    var items = NAV_GROUPS[g].items;
    for (var i = 0; i < items.length; i++) {
      if (items[i].title.toLowerCase().indexOf(q) !== -1) {
        academicFeedback = "";
        showPage(items[i].id);
        return;
      }
    }
  }

  // 2) Έλεγχος σε μαθήματα (κωδικός, τίτλος, διδάσκων)
  var matches = 0;
  for (var k = 0; k < groupedCoursesCache.length; k++) {
    var c = groupedCoursesCache[k];
    var hay = (c.code + " " + c.title + " " + c.instructor).toLowerCase();
    if (hay.indexOf(q) !== -1) matches++;
  }

  if (matches > 0) {
    searchQuery = query;
    statusFilter = "all";
    semesterFilter = "all";
    categoryFilter = "all";
    activeAcademicTab = "grades";
    academicFeedback = 'Βρέθηκαν ' + matches + ' μαθήματα για την αναζήτηση «' + query + '».';
    showPage("academicWork");
  } else {
    alert('Δεν βρέθηκε υπηρεσία ή μάθημα για τον όρο «' + query + '».');
  }
}

function newSessionAction() {
  if (confirm("Άνοιγμα νέας συνόδου; Θα επαναφερθεί η αρχική σελίδα Ακαδημαϊκού Έργου.")) {
    pageHistory = ["academicWork"];
    clearCourseFilters();
    academicFeedback = "";
    showPage("academicWork", true);
  }
}

function logoutAction() {
  if (confirm("Είστε βέβαιοι ότι θέλετε να αποσυνδεθείτε από το σύστημα;")) {
    alert("Η συνεδρία τερματίστηκε (προσομοίωση βελτιωμένου πρωτοτύπου). Επιστροφή στο Ακαδημαϊκό Έργο.");
    pageHistory = ["academicWork"];
    academicFeedback = "";
    showPage("academicWork", true);
  }
}

// --- Συνοπτικό πλαίσιο φοιτητή ΧΩΡΙΣ ευαίσθητα προσωπικά δεδομένα (λύση UP-17) ---
function renderStudentSummaryHtml() {
  var html = "";
  html += '<div class="student-summary-box">';
  html += '  <table class="student-summary-table">';
  html += '    <tr>';
  html += '      <td class="student-summary-label">Αρ. Μητρώου:</td><td>' + escapeHtml(STUDENT_INFO.am) + '</td>';
  html += '      <td class="student-summary-label">Ονοματεπώνυμο:</td><td>' + escapeHtml(STUDENT_INFO.fullNameHeader) + '</td>';
  html += '      <td class="student-summary-label">Πρόγραμμα / Εξάμηνο:</td><td>' + escapeHtml(STUDENT_INFO.programCode) + ' · ' + STUDENT_INFO.semester + 'ο εξάμηνο</td>';
  html += '      <td class="student-summary-label">Κατάσταση:</td><td>Ενεργός Φοιτητής (' + escapeHtml(STUDENT_INFO.academicYear) + ')</td>';
  html += '    </tr>';
  html += '  </table>';
  html += '</div>';
  return html;
}

// =========================================================
// ΚΥΡΙΑ ΟΘΟΝΗ: ΕΠΙΣΚΟΠΗΣΗ ΑΚΑΔΗΜΑΪΚΟΥ ΕΡΓΟΥ (ΧΩΡΙΣ CAPTCHA — UP-03, UP-05, UP-07–UP-18)
// =========================================================
function renderAcademicWork() {
  var stats = computeAcademicStats();
  var metRules = 0;
  for (var r = 0; r < DEGREE_REQUIREMENTS.length; r++) {
    if (DEGREE_REQUIREMENTS[r].met) metRules++;
  }

  var html = "";
  html += '<div class="sap-page-header">Επισκόπηση Ακαδημαϊκού Έργου</div>';
  html += renderStudentSummaryHtml();

  // 4 κάρτες KPI πάνω από το fold σε ύφος Progress (λύση UP-11, UP-12, UP-13)
  html += '<div class="kpi-strip">';
  html += '  <div class="kpi-box">';
  html += '    <div class="kpi-head"><span>Βαθμός Πτυχίου (Μ.Ο.)</span><span class="help-dot" title="Σταθμισμένος μέσος όρος των επιτυχημένων μαθημάτων βάσει συντελεστή βαρύτητας.">?</span></div>';
  html += '    <div class="kpi-val">' + formatGreekNumber(stats.gpa, 2) + ' <span class="kpi-val-unit">/ 10</span></div>';
  html += '    <div class="kpi-sub">Άθροισμα βαρύτητας: ' + formatGreekNumber(stats.weightTotal, 1) + '</div>';
  html += '  </div>';

  html += '  <div class="kpi-box kpi-box-green">';
  html += '    <div class="kpi-head"><span>Ολοκληρωμένα ECTS</span><span class="help-dot" title="Ευρωπαϊκές πιστωτικές μονάδες φόρτου εργασίας (Earned Credits). Για πτυχίο απαιτούνται 300 ECTS.">?</span></div>';
  html += '    <div class="kpi-val">' + stats.earnedCredits + ' <span class="kpi-val-unit">/ ' + stats.requiredEcts + '</span></div>';
  html += '    <div class="ects-bar-track"><div class="ects-bar-fill" style="width:' + stats.progressPct + '%;"></div></div>';
  html += '    <div class="kpi-sub">Πρόοδος πτυχίου: ' + stats.progressPct + '%</div>';
  html += '  </div>';

  html += '  <div class="kpi-box kpi-box-navy">';
  html += '    <div class="kpi-head"><span>Ολοκληρωμένες ΔΜ</span><span class="help-dot" title="Ελληνικές διδακτικές μονάδες (πρώην Greek Credits) των περασμένων μαθημάτων.">?</span></div>';
  html += '    <div class="kpi-val">' + stats.earnedGreek + ' <span class="kpi-val-unit">ΔΜ</span></div>';
  html += '    <div class="kpi-sub">' + stats.passedCount + ' περασμένα από ' + groupedCoursesCache.length + ' μαθήματα</div>';
  html += '  </div>';

  html += '  <div class="kpi-box kpi-box-gold">';
  html += '    <div class="kpi-head"><span>Δηλωμένη Ειδικότητα</span><span class="help-dot" title="Η ενεργή ειδίκευση / κατεύθυνση σπουδών που έχει δηλωθεί.">?</span></div>';
  html += '    <div class="kpi-val-text">' + escapeHtml(STUDENT_SPECIALIZATION.code) + ' — ' + escapeHtml(STUDENT_SPECIALIZATION.title) + '</div>';
  html += '    <div class="kpi-sub">' + escapeHtml(STUDENT_SPECIALIZATION.status) + ' (' + escapeHtml(STUDENT_SPECIALIZATION.year) + ')</div>';
  html += '  </div>';
  html += '</div>';

  // Ενιαίες SAP υπό-καρτέλες (λύση UP-03)
  html += '<div class="sub-tabs" role="tablist">';
  html += '  <button type="button" role="tab" aria-selected="' + (activeAcademicTab === "grades") + '" class="sub-tab-btn' + (activeAcademicTab === "grades" ? " active" : "") + '" onclick="switchAcademicTab(\'grades\')">Ακαδημαϊκές Πληροφορίες <span class="sub-tab-count">' + groupedCoursesCache.length + ' μαθήματα</span></button>';
  html += '  <button type="button" role="tab" aria-selected="' + (activeAcademicTab === "audit") + '" class="sub-tab-btn' + (activeAcademicTab === "audit" ? " active" : "") + '" onclick="switchAcademicTab(\'audit\')">Έλεγχος Απόκτησης Τίτλου Σπουδών <span class="sub-tab-count">' + metRules + ' / ' + DEGREE_REQUIREMENTS.length + ' πληρούνται</span></button>';
  html += '</div>';

  html += '<div class="sub-tab-body" id="academicTabBody"></div>';
  document.getElementById("contentArea").innerHTML = html;

  if (activeAcademicTab === "grades") {
    renderGradesTabPanel();
  } else {
    renderAuditTabPanel();
  }
}

function switchAcademicTab(tab) {
  activeAcademicTab = tab;
  var historyKey = (tab === "audit") ? "degreeAudit" : "academicWork";
  pageHistory[pageHistory.length - 1] = historyKey;
  document.getElementById("crumbCurrent").textContent = (tab === "audit")
    ? "Έλεγχος Απόκτησης Τίτλου Σπουδών"
    : "Ακαδημαϊκό Έργο";
  renderSidebar();
  renderAcademicWork();
}

function renderGradesTabPanel() {
  var counts = getStatusCounts(groupedCoursesCache);
  var hasActiveFilters = (searchQuery.trim() !== "" || statusFilter !== "all" || semesterFilter !== "all" || categoryFilter !== "all");

  var html = "";
  // Σαφές feedback μόνο μετά από ρητή ενέργεια (ποτέ κρυπτικό «OK!» — UP-18)
  if (academicFeedback) {
    html += '<div class="sap-ok-banner" id="academicFeedbackBanner"><span class="sap-ok-icon">✓</span> <span>' + escapeHtml(academicFeedback) + '</span></div>';
  }

  // Ενιαία γραμμή εργαλείων & φίλτρων (λύση UP-09, UP-12)
  html += '<div class="grades-filter-bar">';
  html += '  <div class="filter-top-controls">';
  html += '    <button type="button" class="sap-btn" onclick="exportCoursesCSV()">📄 Εξαγωγή CSV</button>';
  html += '    <input type="text" id="courseSearchInput" class="grades-search-input" placeholder="Αναζήτηση μαθήματος, κωδικού, διδάσκοντα ή έτους..." value="' + escapeHtml(searchQuery) + '" oninput="onSearchInput(this.value)">';
  html += '    <select id="semesterFilter" class="sap-select" aria-label="Φίλτρο εξαμήνου" onchange="onSemesterFilterChange(this.value)">';
  html += '      <option value="all"' + (semesterFilter === "all" ? " selected" : "") + '>Όλα τα εξάμηνα</option>';
  for (var s = 1; s <= 7; s++) {
    html += '      <option value="' + s + '"' + (semesterFilter === String(s) ? " selected" : "") + '>' + s + 'ο εξάμηνο</option>';
  }
  html += '    </select>';
  html += '    <select id="categoryFilter" class="sap-select" aria-label="Φίλτρο κατηγορίας" onchange="onCategoryFilterChange(this.value)">';
  html += '      <option value="all"' + (categoryFilter === "all" ? " selected" : "") + '>Όλες οι κατηγορίες</option>';
  html += '      <option value="ΥΠΟ"' + (categoryFilter === "ΥΠΟ" ? " selected" : "") + '>ΥΠΟ (Υποχρεωτικά)</option>';
  html += '      <option value="ΥΠΚΕ"' + (categoryFilter === "ΥΠΚΕ" ? " selected" : "") + '>ΥΠΚΕ (Κατ\' επιλογήν)</option>';
  html += '    </select>';
  html += '    <button type="button" class="sap-btn-secondary" onclick="toggleLegend()">ℹ Υπόμνημα όρων</button>';
  if (hasActiveFilters) {
    html += '    <button type="button" class="sap-btn-secondary" onclick="clearCourseFilters()">✕ Καθαρισμός φίλτρων</button>';
  }
  html += '  </div>';

  html += '  <div class="status-chips-row" id="statusChipsRow">';
  html += renderStatusChip("all", "Όλα (" + counts.all + ")");
  html += renderStatusChip("passed", "Περασμένα (" + counts.passed + ")");
  html += renderStatusChip("failed", "Χρωστούμενα (" + counts.failed + ")");
  html += renderStatusChip("ns", "Μη προσέλευση / NS (" + counts.ns + ")");
  html += renderStatusChip("enrolled", "Εγγεγραμμένα (" + counts.enrolled + ")");
  html += '  </div>';
  html += '</div>';

  if (legendOpen) {
    html += '<div class="legend-box">';
    html += '  <div><strong>ECTS:</strong> Ευρωπαϊκές πιστωτικές μονάδες (300 για πτυχίο).</div>';
    html += '  <div><strong>ΔΜ:</strong> Ελληνικές διδακτικές μονάδες (Greek Credits).</div>';
    html += '  <div><strong>NS:</strong> Μη προσέλευση στην εξέταση (No Show).</div>';
    html += '  <div><strong>ΥΠΟ:</strong> Υποχρεωτικό μάθημα κορμού.</div>';
    html += '  <div><strong>ΥΠΚΕ:</strong> Υποχρεωτικό κατ\' επιλογήν κατεύθυνσης.</div>';
    html += '  <div><strong>Βαρύτητα:</strong> Συντελεστής υπολογισμού βαθμού πτυχίου.</div>';
    html += '</div>';
  }

  // Καθαρός πίνακας 9 στηλών χωρίς οριζόντιο scroll (λύση UP-11, UP-14, UP-15, UP-16)
  html += '<div class="grades-table-wrap">';
  html += '  <table class="grades-table" id="redesignCoursesTable">';
  html += '    <thead id="redesignCoursesHead"></thead>';
  html += '    <tbody id="redesignCoursesBody"></tbody>';
  html += '  </table>';
  html += '</div>';

  document.getElementById("academicTabBody").innerHTML = html;
  renderGradesTableHead();
  renderGradesTableBody();
}

function renderStatusChip(value, label) {
  return '<button type="button" class="status-chip' + (statusFilter === value ? " active" : "") + '" onclick="setStatusFilter(\'' + value + '\')">' + escapeHtml(label) + '</button>';
}

function renderGradesTableHead() {
  var thead = document.getElementById("redesignCoursesHead");
  if (!thead) return;
  function th(field, label, cls) {
    var arrow = "";
    if (sortState.field === field) {
      arrow = '<span class="sort-indicator">' + (sortState.dir === 1 ? "▲" : "▼") + '</span>';
    }
    return '<th class="sortable-th ' + (cls || "") + '" onclick="toggleSort(\'' + field + '\')" title="Ταξινόμηση κατά ' + escapeHtml(label) + '">' + escapeHtml(label) + arrow + '</th>';
  }

  var html = '<tr>';
  html += th("semester", "Εξ.", "col-center");
  html += th("category", "Κατηγ.", "col-center");
  html += th("code", "Κωδικός");
  html += th("title", "Τίτλος Μαθήματος");
  html += th("numericGrade", "Βαθμός", "col-center");
  html += th("statusLabel", "Κατάσταση");
  html += th("ects", "ECTS / ΔΜ", "col-right");
  html += th("weighting", "Βαρύτητα", "col-right");
  html += '<th class="col-center">Προσπάθειες</th>';
  html += '</tr>';
  thead.innerHTML = html;
}

function renderGradesTableBody() {
  var tbody = document.getElementById("redesignCoursesBody");
  if (!tbody) return;
  var rows = getFilteredGroupedCourses();

  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-state">Δεν βρέθηκαν μαθήματα με τα επιλεγμένα κριτήρια. <button type="button" class="sap-btn-secondary" onclick="clearCourseFilters()">Καθαρισμός φίλτρων</button></td></tr>';
    return;
  }

  var html = "";
  for (var i = 0; i < rows.length; i++) {
    var c = rows[i];
    var isOpen = !!expandedCourses[c.code];
    var badgeCls = "st-" + c.status;
    var gradeCls = c.status === "passed" ? "grade-pass" : (c.status === "failed" || c.status === "ns" ? "grade-fail" : "");
    var rowAlt = (i % 2 === 1) ? " alt-row" : "";

    html += '<tr class="course-row' + rowAlt + (isOpen ? " expanded" : "") + '">';
    html += '  <td class="col-center">' + c.semesterNum + 'ο</td>';
    html += '  <td class="col-center"><span class="st-badge st-cat">' + escapeHtml(c.category) + '</span></td>';
    html += '  <td><span class="code-link" onclick="toggleCourseAttempts(\'' + c.code + '\')" title="Προβολή ιστορικού προσπαθειών">' + escapeHtml(c.code) + '</span></td>';
    html += '  <td><strong>' + escapeHtml(c.title) + '</strong><div class="course-sub-meta">' + escapeHtml(c.year + " · " + c.session) + '</div></td>';
    html += '  <td class="col-center"><span class="grade-strong ' + gradeCls + '">' + escapeHtml(c.displayGrade) + '</span></td>';
    html += '  <td><span class="st-badge ' + badgeCls + '">' + escapeHtml(c.statusLabel) + '</span>' + (c.isRetake ? '<span class="retake-note">Επανεγγραφή (' + (c.attemptCount - 1) + ' προηγ. προσπ.)</span>' : '') + '</td>';
    html += '  <td class="col-right"><strong>' + c.earnedCredits + '/' + c.ects + '</strong> ECTS<div class="course-sub-meta">' + c.earnedGreek + '/' + c.dm + ' ΔΜ</div></td>';
    html += '  <td class="col-right">' + formatGreekNumber(c.weighting, 1) + '</td>';
    html += '  <td class="col-center"><button type="button" class="attempts-btn' + (isOpen ? " open" : "") + '" onclick="toggleCourseAttempts(\'' + c.code + '\')">' + (isOpen ? 'Κλείσιμο ▴' : 'Προσπάθειες (' + c.attemptCount + ') ▾') + '</button></td>';
    html += '</tr>';

    if (isOpen) {
      html += '<tr class="drawer-row"><td colspan="9">';
      html += '  <div class="drawer-box">';
      html += '    <div class="drawer-head">';
      html += '      <span><strong>' + escapeHtml(c.title) + '</strong> (' + escapeHtml(c.code) + ') — Διδάσκων: ' + escapeHtml(c.instructor) + '</span>';
      html += '      <span>Σύνολο προσπαθειών: <strong>' + c.attemptCount + '</strong>' + (c.bookingCount > 1 ? ' (από ' + c.bookingCount + ' δηλώσεις)' : '') + '</span>';
      html += '    </div>';
      html += '    <table class="attempts-subtable">';
      html += '      <thead><tr><th>Ακαδ. Έτος</th><th>Εξεταστική Περίοδος</th><th>Ημερομηνία</th><th class="col-center">Βαθμός</th><th>Κατάσταση</th></tr></thead>';
      html += '      <tbody>';
      for (var k = 0; k < c.attempts.length; k++) {
        var att = c.attempts[k];
        var attFail = (att.grade === "NS" || att.status === "Αποτυχία");
        var attPass = (att.status === "Επιτυχία");
        var attCls = attPass ? "grade-pass" : (attFail ? "grade-fail" : "");
        html += '        <tr>';
        html += '          <td>' + escapeHtml(att.year) + '</td>';
        html += '          <td>' + escapeHtml(att.period) + '</td>';
        html += '          <td>' + escapeHtml(att.date) + '</td>';
        html += '          <td class="col-center"><strong class="' + attCls + '">' + escapeHtml(att.grade) + '</strong></td>';
        html += '          <td>' + escapeHtml(att.status) + '</td>';
        html += '        </tr>';
      }
      html += '      </tbody>';
      html += '    </table>';
      html += '  </div>';
      html += '</td></tr>';
    }
  }
  tbody.innerHTML = html;
}

function onSearchInput(val) {
  searchQuery = val;
  renderGradesTableBody();
}

function onSemesterFilterChange(val) {
  semesterFilter = val;
  renderGradesTableBody();
}

function onCategoryFilterChange(val) {
  categoryFilter = val;
  renderGradesTableBody();
}

function setStatusFilter(val) {
  statusFilter = val;
  var counts = getStatusCounts(groupedCoursesCache);
  var row = document.getElementById("statusChipsRow");
  if (row) {
    row.innerHTML =
      renderStatusChip("all", "Όλα (" + counts.all + ")") +
      renderStatusChip("passed", "Περασμένα (" + counts.passed + ")") +
      renderStatusChip("failed", "Χρωστούμενα (" + counts.failed + ")") +
      renderStatusChip("ns", "Μη προσέλευση / NS (" + counts.ns + ")") +
      renderStatusChip("enrolled", "Εγγεγραμμένα (" + counts.enrolled + ")");
  }
  renderGradesTableBody();
}

function toggleSort(field) {
  if (sortState.field === field) {
    sortState.dir = sortState.dir === 1 ? -1 : 1;
  } else {
    sortState.field = field;
    sortState.dir = (field === "semester" || field === "numericGrade" || field === "ects" || field === "weighting") ? -1 : 1;
  }
  renderGradesTableHead();
  renderGradesTableBody();
}

function toggleCourseAttempts(code) {
  expandedCourses[code] = !expandedCourses[code];
  renderGradesTableBody();
}

function toggleLegend() {
  legendOpen = !legendOpen;
  renderGradesTabPanel();
}

function clearCourseFilters() {
  searchQuery = "";
  statusFilter = "all";
  semesterFilter = "all";
  categoryFilter = "all";
  academicFeedback = "";
  if (currentPageId === "academicWork" && activeAcademicTab === "grades") {
    renderGradesTabPanel();
  }
}

// --- ΚΑΡΤΕΛΑ 2: ΕΛΕΓΧΟΣ ΑΠΟΚΤΗΣΗΣ ΤΙΤΛΟΥ ΣΠΟΥΔΩΝ (χωρίς περιττό βήμα Συνέχεια — UP-02, UP-03) ---
function renderAuditTabPanel() {
  var metCount = 0;
  var pendingCount = 0;
  for (var i = 0; i < DEGREE_REQUIREMENTS.length; i++) {
    if (DEGREE_REQUIREMENTS[i].met) metCount++;
    else pendingCount++;
  }

  var html = "";
  html += '<div class="audit-summary-bar">';
  html += '  <div><strong>Σύνοψη Απαιτήσεων Πτυχίου:</strong> <span class="status-green-sq"></span> Πληρούνται <strong>' + metCount + '</strong> &nbsp;&nbsp; <span class="status-red-circle"></span> Εκκρεμούν <strong>' + pendingCount + '</strong> (από ' + DEGREE_REQUIREMENTS.length + ' κανόνες)</div>';
  html += '  <div class="status-chips-row">';
  html += '    <button type="button" class="status-chip' + (auditFilter === "all" ? " active" : "") + '" onclick="setAuditFilter(\'all\')">Όλοι (' + DEGREE_REQUIREMENTS.length + ')</button>';
  html += '    <button type="button" class="status-chip' + (auditFilter === "met" ? " active" : "") + '" onclick="setAuditFilter(\'met\')">Πληρούνται (' + metCount + ')</button>';
  html += '    <button type="button" class="status-chip' + (auditFilter === "pending" ? " active" : "") + '" onclick="setAuditFilter(\'pending\')">Εκκρεμούν (' + pendingCount + ')</button>';
  html += '  </div>';
  html += '</div>';

  for (var j = 0; j < DEGREE_REQUIREMENTS.length; j++) {
    var req = DEGREE_REQUIREMENTS[j];
    if (auditFilter === "met" && !req.met) continue;
    if (auditFilter === "pending" && req.met) continue;
    var isOpen = !!expandedRules[req.id];
    var cardCls = req.met ? "rule-met" : "rule-pending";
    var icon = req.met ? '<span class="status-green-sq" title="Πληρούται"></span>' : '<span class="status-red-circle" title="Εκκρεμεί"></span>';
    var badge = req.met ? '<span class="st-badge st-passed">Πληρούται</span>' : '<span class="st-badge st-failed">Εκκρεμεί</span>';

    html += '<div class="audit-rule-card ' + cardCls + '">';
    html += '  <button type="button" class="rule-header-btn" onclick="toggleRule(\'' + req.id + '\')">';
    html += '    <div class="rule-header-left">' + icon + '<div><div class="rule-title">' + escapeHtml(req.name) + '</div><div class="rule-summary">' + escapeHtml(req.summary) + '</div></div></div>';
    html += '    <div class="rule-header-right">' + badge + '<span>' + (isOpen ? "▴" : "▾") + '</span></div>';
    html += '  </button>';

    if (isOpen) {
      html += '  <div class="rule-body">';
      if (!req.courses || req.courses.length === 0) {
        html += '    <div class="empty-state" style="padding:8px;">Δεν υπάρχουν ακόμη καταχωρημένα μαθήματα/εργασίες για αυτή την απαίτηση.</div>';
      } else {
        html += '    <table class="sap-table">';
        html += '      <thead><tr><th>Κωδικός</th><th>Μάθημα</th><th class="col-center">Προσπ.</th><th class="col-right">ECTS</th><th class="col-right">ΔΜ</th><th>Ημ/νία Αξιολ.</th><th class="col-center">Βαθμός</th></tr></thead>';
        html += '      <tbody>';
        for (var k = 0; k < req.courses.length; k++) {
          var mc = req.courses[k];
          html += '        <tr>';
          html += '          <td>' + escapeHtml(mc.code) + '</td>';
          html += '          <td>' + escapeHtml(READABLE_TITLES[mc.code] || mc.title) + '</td>';
          html += '          <td class="col-center">' + mc.attempts + '</td>';
          html += '          <td class="col-right">' + escapeHtml(mc.ects) + '</td>';
          html += '          <td class="col-right">' + escapeHtml(mc.dm) + '</td>';
          html += '          <td>' + escapeHtml(mc.date) + '</td>';
          html += '          <td class="col-center"><strong>' + escapeHtml(mc.grade) + '</strong></td>';
          html += '        </tr>';
        }
        html += '      </tbody>';
        html += '    </table>';
      }
      html += '  </div>';
    }
    html += '</div>';
  }

  document.getElementById("academicTabBody").innerHTML = html;
}

function toggleRule(ruleId) {
  expandedRules[ruleId] = !expandedRules[ruleId];
  renderAuditTabPanel();
}

function setAuditFilter(val) {
  auditFilter = val;
  renderAuditTabPanel();
}

// --- Εξαγωγή CSV (UTF-8 BOM, ; και ελληνικό δεκαδικό ,) ---
function exportCoursesCSV() {
  var rows = getFilteredGroupedCourses();
  var headers = ["Εξάμηνο", "Κατηγορία", "Κωδικός", "Τίτλος Μαθήματος", "Βαθμός", "Κατάσταση", "Ολοκλ. ECTS", "ECTS", "Ολοκλ. ΔΜ", "ΔΜ", "Βαρύτητα", "Προσπάθειες"];
  var lines = [headers.join(";")];

  for (var i = 0; i < rows.length; i++) {
    var c = rows[i];
    lines.push([
      c.semesterNum,
      c.category,
      c.code,
      '"' + c.title.replace(/"/g, '""') + '"',
      c.displayGrade,
      c.statusLabel,
      c.earnedCredits,
      c.ects,
      c.earnedGreek,
      c.dm,
      formatGreekNumber(c.weighting, 1),
      c.attemptCount
    ].join(";"));
  }

  var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "akademaiko_ergo_beltiomeno_" + STUDENT_INFO.am + ".csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  academicFeedback = "Εξήχθησαν " + rows.length + " μαθήματα σε αρχείο CSV (έτοιμο για ελληνικό Excel).";
  renderGradesTabPanel();
}

// =========================================================
// ΕΛΕΓΧΟΙ ΔΙΚΑΙΟΛΟΓΗΤΙΚΩΝ ΕΙΣΑΓΩΓΗΣ (λύση UP-02 — διαχωρισμός από έλεγχο πτυχίου)
// =========================================================
function renderShowChecks() {
  var html = "";
  html += '<div class="sap-page-header">Έλεγχοι Δικαιολογητικών Εισαγωγής</div>';
  html += renderStudentSummaryHtml();
  html += '<div class="sap-info-box">Εδώ εμφανίζονται μόνο τα <strong>δικαιολογητικά εγγραφής / εισαγωγής</strong>. Για να δείτε ποιους κανόνες πληροίτε για λήψη πτυχίου, μεταβείτε στον <a href="#" onclick="showPage(\'degreeAudit\'); return false;"><strong>Έλεγχο Απόκτησης Τίτλου Σπουδών</strong></a>.</div>';
  html += '<table class="sap-table">';
  html += '  <thead><tr><th style="width:45px;" class="col-center">Ένδ.</th><th>Απαραίτητο Δικαιολογητικό / Κανόνας</th><th>Ημερομηνία</th><th>Παρατήρηση Γραμματείας</th></tr></thead>';
  html += '  <tbody>';
  for (var i = 0; i < ADMISSION_CHECKS.length; i++) {
    var ch = ADMISSION_CHECKS[i];
    var icon = ch.met ? '<span class="status-green-sq" title="Πληρούται"></span>' : '<span class="status-red-circle" title="Εκκρεμεί"></span>';
    html += '    <tr><td class="col-center">' + icon + '</td><td>' + escapeHtml(ch.rule) + '</td><td>' + escapeHtml(ch.date) + '</td><td>' + escapeHtml(ch.note) + '</td></tr>';
  }
  html += '  </tbody>';
  html += '</table>';
  document.getElementById("contentArea").innerHTML = html;
}

// =========================================================
// ΚΑΡΤΕΛΑ ΦΟΙΤΗΤΗ ΜΕ ΑΠΟΚΡΥΨΗ ΕΥΑΙΣΘΗΤΩΝ ΣΤΟΙΧΕΙΩΝ (λύση UP-17)
// =========================================================
function renderStudentCard() {
  var masked = showSensitiveProfile ? "" : "••••••••••";
  var html = "";
  html += '<div class="sap-page-header">Καρτέλα Φοιτητή</div>';
  html += '<div class="privacy-banner">';
  html += '  <span><strong>Προστασία ιδιωτικότητας:</strong> Το πατρώνυμο και η ημερομηνία γέννησης παραμένουν κρυμμένα από προεπιλογή σε κοινόχρηστες οθόνες.</span>';
  html += '  <button type="button" class="sap-btn-secondary" onclick="toggleSensitiveProfile()">' + (showSensitiveProfile ? "Απόκρυψη ευαίσθητων στοιχείων" : "Εμφάνιση ευαίσθητων στοιχείων") + '</button>';
  html += '</div>';

  if (studentCardMsg) {
    html += '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>' + escapeHtml(studentCardMsg) + '</span></div>';
  }

  html += '<div class="sub-tabs">';
  html += '  <button type="button" class="sub-tab-btn' + (studentCardTab === "basic" ? " active" : "") + '" onclick="switchStudentCardTab(\'basic\')">Βασικά Στοιχεία</button>';
  html += '  <button type="button" class="sub-tab-btn' + (studentCardTab === "contact" ? " active" : "") + '" onclick="switchStudentCardTab(\'contact\')">Στοιχεία Επικοινωνίας</button>';
  html += '</div>';

  html += '<div class="sub-tab-body">';
  if (studentCardTab === "basic") {
    html += '<table class="form-grid">';
    html += '  <tr><td class="form-label">Ονοματεπώνυμο:</td><td><input class="sap-input" style="width:260px;" readonly value="' + escapeHtml(STUDENT_INFO.fullNameHeader) + '"></td></tr>';
    html += '  <tr><td class="form-label">Αριθμός Μητρώου:</td><td><input class="sap-input" style="width:160px;" readonly value="' + escapeHtml(STUDENT_INFO.am) + '"></td></tr>';
    html += '  <tr><td class="form-label">Πατρώνυμο:</td><td><input class="sap-input" style="width:180px;" readonly value="' + (showSensitiveProfile ? escapeHtml(STUDENT_INFO.fatherName) : masked) + '"></td></tr>';
    html += '  <tr><td class="form-label">Ημερομηνία Γέννησης:</td><td><input class="sap-input" style="width:180px;" readonly value="' + (showSensitiveProfile ? escapeHtml(STUDENT_INFO.birthDate) : masked) + '"></td></tr>';
    html += '  <tr><td class="form-label">Πρόγραμμα Σπουδών:</td><td><input class="sap-input" style="width:260px;" readonly value="' + escapeHtml(STUDENT_INFO.programCode) + '"></td></tr>';
    html += '  <tr><td class="form-label">Εξάμηνο Φοίτησης:</td><td><input class="sap-input" style="width:100px;" readonly value="' + STUDENT_INFO.semester + 'ο"></td></tr>';
    html += '</table>';
  } else {
    var roAttr = studentCardEditing ? "" : " readonly";
    html += '<div class="sap-toolbar" style="margin-bottom:8px;">';
    if (!studentCardEditing) {
      html += '  <button type="button" class="sap-btn" onclick="startEditStudentCard()">Επεξεργασία</button>';
    } else {
      html += '  <button type="button" class="sap-btn" onclick="saveStudentCardContact()">Αποθήκευση</button>';
      html += '  <button type="button" class="sap-btn-secondary" onclick="cancelEditStudentCard()">Ακύρωση</button>';
    }
    html += '</div>';
    html += '<table class="form-grid">';
    html += '  <tr><td class="form-label">Οδός &amp; Αριθμός:</td><td><input id="addrStreet" class="sap-input" style="width:240px;" value="' + escapeHtml(STUDENT_INFO.address.street) + '"' + roAttr + '></td></tr>';
    html += '  <tr><td class="form-label">Τ.Κ. / Πόλη:</td><td><input id="addrZip" class="sap-input" style="width:80px;" value="' + escapeHtml(STUDENT_INFO.address.zip) + '"' + roAttr + '> <input id="addrCity" class="sap-input" style="width:155px;" value="' + escapeHtml(STUDENT_INFO.address.city) + '"' + roAttr + '></td></tr>';
    html += '  <tr><td class="form-label">Κινητό Τηλέφωνο:</td><td><input id="indepMobile" class="sap-input" style="width:180px;" value="' + escapeHtml(STUDENT_INFO.mobile) + '"' + roAttr + '></td></tr>';
    html += '  <tr><td class="form-label">Προσωπικό E-mail:</td><td><input id="addrEmail" class="sap-input" style="width:240px;" value="' + escapeHtml(STUDENT_INFO.address.personalEmail) + '"' + roAttr + '></td></tr>';
    html += '  <tr><td class="form-label">Πανεπιστημιακό E-mail:</td><td><input class="sap-input" style="width:240px;" value="' + escapeHtml(STUDENT_INFO.uniEmail) + '" readonly disabled></td></tr>';
    html += '</table>';
  }
  html += '</div>';
  document.getElementById("contentArea").innerHTML = html;
}

function toggleSensitiveProfile() {
  showSensitiveProfile = !showSensitiveProfile;
  renderStudentCard();
}

function switchStudentCardTab(tabName) {
  studentCardTab = tabName;
  studentCardEditing = false;
  studentCardMsg = "";
  renderStudentCard();
}

function startEditStudentCard() {
  studentCardEditing = true;
  studentCardMsg = "";
  renderStudentCard();
}

function cancelEditStudentCard() {
  studentCardEditing = false;
  renderStudentCard();
}

function saveStudentCardContact() {
  STUDENT_INFO.address.street = document.getElementById("addrStreet").value;
  STUDENT_INFO.address.zip = document.getElementById("addrZip").value;
  STUDENT_INFO.address.city = document.getElementById("addrCity").value;
  STUDENT_INFO.mobile = document.getElementById("indepMobile").value;
  STUDENT_INFO.address.personalEmail = document.getElementById("addrEmail").value;
  studentCardEditing = false;
  studentCardMsg = "Τα στοιχεία επικοινωνίας αποθηκεύτηκαν επιτυχώς.";
  renderStudentCard();
}

// =========================================================
// ΕΝΗΜΕΡΩΜΕΝΟ ΕΓΧΕΙΡΙΔΙΟ ΧΡΗΣΗΣ ΕΝΤΟΣ PORTAL (λύση UP-19)
// =========================================================
function renderManual() {
  var html = "";
  html += '<div class="sap-page-header">Εγχειρίδιο Χρήσης — Ενημερωμένος Οδηγός (2026-27)</div>';
  html += '<div class="sap-info-box">Αυτός ο οδηγός αντικαθιστά το παρωχημένο PDF του 2013 και καλύπτει <strong>και τις 17 ενεργές υπηρεσίες</strong> του μενού (συμπεριλαμβανομένων των <em>«Ωρολόγιο Πρόγραμμα»</em> και <em>«Γραφείο Αρωγής»</em>), χωρίς σπασμένες παραπομπές.</div>';

  html += '<div class="manual-grid">';
  html += '  <div class="manual-card"><h3>1. Σπουδές &amp; Πρόοδος</h3><ul>';
  html += '    <li><strong>Ακαδημαϊκό Έργο:</strong> Άμεση πρόσβαση (χωρίς CAPTCHA) σε βαθμολογία, Μέσο Όρο, ECTS, ΔΜ και κατεύθυνση. Κλικ στον κωδικό ή στο <em>«Προσπάθειες»</em> για όλο το ιστορικό.</li>';
  html += '    <li><strong>Έλεγχος Απόκτησης Τίτλου Σπουδών:</strong> Διαθέσιμος και ως 2η καρτέλα μέσα στο Ακαδημαϊκό Έργο, με πράσινες/κόκκινες ενδείξεις κανόνων.</li>';
  html += '    <li><strong>Ακαδημαϊκή Δομή:</strong> Δενδροειδής προβολή Σχολής, Τμήματος και Προγράμματος Σπουδών.</li>';
  html += '  </ul></div>';

  html += '  <div class="manual-card"><h3>2. Δηλώσεις &amp; Πρόγραμμα</h3><ul>';
  html += '    <li><strong>Δήλωση Μαθημάτων:</strong> Εξαμηνιαία δήλωση με έλεγχο ορίων (8 μαθήματα / 42 ECTS).</li>';
  html += '    <li><strong>Δήλωση Ειδίκευσης / Κατεύθυνσης:</strong> Επιλογή και υποβολή κατεύθυνσης σπουδών.</li>';
  html += '    <li><strong>Επανεγγραφή:</strong> Επιβεβαίωση εγγραφής στο τρέχον εξάμηνο.</li>';
  html += '    <li><strong>Ωρολόγιο Πρόγραμμα:</strong> Εβδομαδιαίο πρόγραμμα μαθημάτων, αιθουσών και ωρών (νέα τεκμηρίωση).</li>';
  html += '    <li><strong>Δραστηριότητες:</strong> Δηλωμένα εργαστήρια και ασκήσεις με γρήγορη αναζήτηση.</li>';
  html += '  </ul></div>';

  html += '  <div class="manual-card"><h3>3. Αιτήσεις &amp; Πιστοποιητικά</h3><ul>';
  html += '    <li><strong>Αίτηση Πιστοποιητικών:</strong> Υποβολή και παρακολούθηση βεβαιώσεων σπουδών και αναλυτικής βαθμολογίας (διορθώθηκε η παλιά λάθος παραπομπή).</li>';
  html += '    <li><strong>Αίτηση Ειδικής Έγκρισης:</strong> Αιτήματα για μαθήματα άλλων Τμημάτων.</li>';
  html += '    <li><strong>Έλεγχοι Δικαιολογητικών Εισαγωγής:</strong> Ξεχωριστός έλεγχος εγγράφων εισαγωγής (όχι πτυχίου).</li>';
  html += '    <li><strong>Λίστα Αιτήσεων Εισαγωγής:</strong> Ιστορικό αρχικής εισαγωγής και επανεγγραφών.</li>';
  html += '    <li><strong>Αίτηση Αποφοίτησης:</strong> Υποβολή αίτησης όταν συμπληρωθεί το απαιτούμενο 10ο εξάμηνο και οι κανόνες πτυχίου (χωρίς τη λάθος παραπομπή §1.16).</li>';
  html += '    <li><strong>Υποτροφίες:</strong> Προβολή υποτροφιών και διακρίσεων.</li>';
  html += '  </ul></div>';

  html += '  <div class="manual-card"><h3>4. Πληροφορίες &amp; Υποστήριξη</h3><ul>';
  html += '    <li><strong>Καρτέλα Φοιτητή:</strong> Διαχείριση στοιχείων επικοινωνίας με προεπιλεγμένη απόκρυψη πατρωνύμου και ημερομηνίας γέννησης.</li>';
  html += '    <li><strong>Γραφείο Αρωγής (Helpdesk):</strong> Υποβολή και παρακολούθηση αιτημάτων υποστήριξης προς τη Γραμματεία (νέα τεκμηρίωση).</li>';
  html += '    <li><strong>Εγχειρίδιο Χρήσης:</strong> Ο τρέχων ενημερωμένος οδηγός εντός του portal.</li>';
  html += '  </ul></div>';
  html += '</div>';

  document.getElementById("contentArea").innerHTML = html;
}

// =========================================================
// ΛΟΙΠΕΣ ΔΕΥΤΕΡΕΥΟΥΣΕΣ ΟΘΟΝΕΣ (σε γνώριμο ύφος SAP)
// =========================================================
function renderStructure() {
  var html = "";
  html += '<div class="sap-page-header">Ακαδημαϊκή Δομή</div>';
  html += '<div class="sap-toolbar">';
  html += '  <button type="button" class="sap-btn" onclick="setAllTreeNodes(true)">▾ Επέκταση Όλων</button>';
  html += '  <button type="button" class="sap-btn" onclick="setAllTreeNodes(false)">▸ Σύμπτυξη Όλων</button>';
  html += '</div>';
  html += '<div class="sap-panel" style="background:#FFFFFF; margin-top:6px;">' + buildTreeHtml(ACADEMIC_TREE, true) + '</div>';
  html += '<div class="sap-info-box" style="margin-top:10px;"><strong>Περίοδοι Τμήματος CEID (2026-27):</strong> Δηλώσεις Μαθημάτων: 15.10.2026 – 15.11.2026 | Επανεγγραφές: 01.10.2026 – 20.10.2026 | Εξεταστική Χειμερινού: 25.01.2027 – 19.02.2027.</div>';
  document.getElementById("contentArea").innerHTML = html;
}

function buildTreeHtml(nodes, isRoot) {
  var html = '<ul class="tree-list' + (isRoot ? ' tree-root' : '') + '">';
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    var hasChildren = node.children && node.children.length > 0;
    var isOpen = !!treeOpenNodes[node.id];
    var symbol = hasChildren ? (isOpen ? "▾" : "▸") : "•";
    html += '<li>';
    html += '  <div class="tree-node-row" onclick="toggleTreeNode(\'' + node.id + '\')">';
    html += '    <span class="tree-toggle">' + symbol + '</span><strong>' + escapeHtml(node.label) + '</strong>';
    if (node.info) html += '    <span class="tree-info">— ' + escapeHtml(node.info) + '</span>';
    html += '  </div>';
    if (hasChildren && isOpen) html += buildTreeHtml(node.children, false);
    html += '</li>';
  }
  return html + '</ul>';
}

function toggleTreeNode(nodeId) {
  treeOpenNodes[nodeId] = !treeOpenNodes[nodeId];
  renderStructure();
}

function setAllTreeNodes(openState) {
  function walk(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      treeOpenNodes[nodes[i].id] = openState;
      if (nodes[i].children) walk(nodes[i].children);
    }
  }
  walk(ACADEMIC_TREE);
  renderStructure();
}

function renderReregistration() {
  var html = '<div class="sap-page-header">Επανεγγραφή Φοιτητή σε Εξάμηνο</div>';
  html += renderStudentSummaryHtml();
  if (reregStatusMsg) html += '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>' + escapeHtml(reregStatusMsg) + '</span></div>';
  html += '<div class="sap-toolbar">';
  html += '  <button type="button" class="sap-btn" onclick="completeReregistration()">Έλεγχος Επανεγγραφής</button>';
  html += '  <button type="button" class="sap-btn-secondary" onclick="showPage(\'admissionList\')">Λίστα Αιτήσεων Εισαγωγής</button>';
  html += '</div>';
  html += '<table class="sap-table" style="margin-top:6px;"><thead><tr><th>Πρόγραμμα Σπουδών</th><th>Ακαδ. Έτος</th><th>Εξάμηνο</th><th>Κατάσταση</th></tr></thead>';
  html += '<tbody><tr><td>' + escapeHtml(STUDENT_INFO.programCode) + '</td><td>2026-27</td><td>Χειμερινό Εξάμηνο (7ο)</td><td><span class="status-green-sq"></span> Ολοκληρωμένη (05.10.2026)</td></tr></tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function completeReregistration() {
  reregStatusMsg = "Είστε ήδη εγγεγραμμένος/η για το Χειμερινό Εξάμηνο 2026-27.";
  renderReregistration();
}

function renderAdmissionList() {
  var html = '<div class="sap-page-header">Λίστα Αιτήσεων Εισαγωγής</div>';
  html += renderStudentSummaryHtml();
  html += '<table class="sap-table" style="margin-top:6px;"><thead><tr><th>Κωδικός Αίτησης</th><th>Ακαδ. Έτος</th><th>Περίοδος</th><th>Τύπος Αίτησης</th><th>Ημερομηνία</th><th>Κατάσταση</th></tr></thead><tbody>';
  for (var i = 0; i < ADMISSION_APPS.length; i++) {
    var a = ADMISSION_APPS[i];
    html += '<tr><td>' + escapeHtml(a.id) + '</td><td>' + escapeHtml(a.year) + '</td><td>' + escapeHtml(a.session) + '</td><td>' + escapeHtml(a.type) + '</td><td>' + escapeHtml(a.date) + '</td><td><span class="status-green-sq"></span> ' + escapeHtml(a.status) + '</td></tr>';
  }
  html += '</tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function renderCourseDeclaration() {
  var html = '<div class="sap-page-header">Δήλωση Μαθημάτων — Χειμερινό Εξάμηνο 2026-27</div>';
  if (declarationStep === 1) {
    html += renderStudentSummaryHtml();
    html += '<div class="sap-warn-box"><strong>Προθεσμία Δήλωσης Μαθημάτων:</strong> 15.10.2026 έως 15.11.2026. Όριο εξαμήνου: έως 8 μαθήματα / 42 ECTS.</div>';
    html += '<div class="sap-panel"><button type="button" class="sap-btn" onclick="declarationStep=2; declarationFeedback=\'\'; renderCourseDeclaration();">Αποδοχή και Συνέχεια ▸</button></div>';
  } else {
    var count = 0, ectsSum = 0, dmSum = 0;
    for (var i = 0; i < DECLARATION_CATALOG.length; i++) {
      if (DECLARATION_CATALOG[i].selected) {
        count++;
        ectsSum += DECLARATION_CATALOG[i].ects;
        dmSum += DECLARATION_CATALOG[i].dm;
      }
    }
    if (declarationFeedback) html += declarationFeedback;
    html += '<div class="sap-toolbar">';
    html += '  <button type="button" class="sap-btn" onclick="checkDeclarationRules()">✓ Έλεγχος</button>';
    html += '  <button type="button" class="sap-btn" onclick="openDeclarationRulesModal()">Κανόνες Δήλωσης</button>';
    html += '  <button type="button" class="sap-btn" onclick="saveCourseDeclaration()">Αποθήκευση</button>';
    html += '  <button type="button" class="sap-btn-secondary" onclick="declarationStep=1; renderCourseDeclaration();">◂ Οδηγίες</button>';
    html += '  <span style="margin-left:auto;"><strong>Επιλεγμένα:</strong> ' + count + ' | <strong>ECTS:</strong> ' + formatGreekNumber(ectsSum, 2) + ' | <strong>ΔΜ:</strong> ' + formatGreekNumber(dmSum, 2) + '</span>';
    html += '</div>';
    html += '<table class="sap-table" style="margin-top:6px;"><thead><tr><th class="col-center">Επιλ.</th><th>Κωδικός</th><th>Τίτλος Μαθήματος</th><th class="col-center">Εξ.</th><th class="col-center">Κατηγ.</th><th class="col-right">ECTS</th><th class="col-right">ΔΜ</th><th>Σημείωση</th></tr></thead><tbody>';
    for (var j = 0; j < DECLARATION_CATALOG.length; j++) {
      var m = DECLARATION_CATALOG[j];
      var note = m.passed ? "Ολοκληρωμένο επιτυχώς" : (m.mandatory ? "Υποχρεωτικό" : "Επιλογής Κατεύθυνσης");
      html += '<tr><td class="col-center"><input type="checkbox"' + (m.selected ? " checked" : "") + (m.passed ? " disabled" : "") + ' onchange="toggleDeclCourse(' + j + ', this.checked)"></td><td>' + escapeHtml(m.code) + '</td><td>' + escapeHtml(READABLE_TITLES[m.code] || m.title) + '</td><td class="col-center">' + m.sem + 'ο</td><td class="col-center">' + escapeHtml(m.cat) + '</td><td class="col-right">' + formatGreekNumber(m.ects, 2) + '</td><td class="col-right">' + formatGreekNumber(m.dm, 2) + '</td><td>' + escapeHtml(note) + '</td></tr>';
    }
    html += '</tbody></table>';
  }
  document.getElementById("contentArea").innerHTML = html;
}

function toggleDeclCourse(index, isChecked) {
  DECLARATION_CATALOG[index].selected = isChecked;
  declarationChanged = true;
  declarationFeedback = "";
  renderCourseDeclaration();
}

function evaluateDeclarationRules() {
  var count = 0, ectsSum = 0;
  for (var i = 0; i < DECLARATION_CATALOG.length; i++) {
    if (DECLARATION_CATALOG[i].selected) {
      count++;
      ectsSum += DECLARATION_CATALOG[i].ects;
    }
  }
  return { count: count, ectsSum: ectsSum, minOk: count >= 1, maxCoursesOk: count <= 8, maxEctsOk: ectsSum <= 42 };
}

function checkDeclarationRules() {
  var r = evaluateDeclarationRules();
  if (r.minOk && r.maxCoursesOk && r.maxEctsOk) {
    declarationFeedback = '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>Επιτυχής έλεγχος κανόνων δήλωσης (' + r.count + ' μαθήματα, ' + formatGreekNumber(r.ectsSum, 2) + ' ECTS).</span></div>';
  } else {
    declarationFeedback = '<div class="sap-error-box"><strong>✖</strong> <span>Υπέρβαση ορίου δήλωσης (μέγιστο 8 μαθήματα / 42,00 ECTS).</span></div>';
  }
  renderCourseDeclaration();
}

function openDeclarationRulesModal() {
  var r = evaluateDeclarationRules();
  var html = '<table class="sap-table"><thead><tr><th class="col-center">Ένδ.</th><th>Κανόνας Δήλωσης</th><th>Τρέχουσα Τιμή</th></tr></thead><tbody>';
  html += '<tr><td class="col-center"><span class="' + (r.minOk ? "status-green-sq" : "status-red-circle") + '"></span></td><td>Τουλάχιστον 1 επιλεγμένο μάθημα</td><td>' + r.count + '</td></tr>';
  html += '<tr><td class="col-center"><span class="' + (r.maxCoursesOk ? "status-green-sq" : "status-red-circle") + '"></span></td><td>Μέγιστο πλήθος μαθημάτων: 8</td><td>' + r.count + ' / 8</td></tr>';
  html += '<tr><td class="col-center"><span class="' + (r.maxEctsOk ? "status-green-sq" : "status-red-circle") + '"></span></td><td>Μέγιστο σύνολο ECTS: 42,00</td><td>' + formatGreekNumber(r.ectsSum, 2) + ' / 42,00</td></tr>';
  html += '</tbody></table>';
  openSapModal("Κανόνες Δήλωσης Μαθημάτων (EU_CEID)", html);
}

function saveCourseDeclaration() {
  var r = evaluateDeclarationRules();
  if (!r.minOk || !r.maxCoursesOk || !r.maxEctsOk) {
    checkDeclarationRules();
    return;
  }
  if (declarationChanged) {
    declarationChanged = false;
    declarationFeedback = '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>Η δήλωση μαθημάτων αποθηκεύτηκε επιτυχώς.</span></div>';
  } else {
    declarationFeedback = '<div class="sap-info-box">Δεν υπήρχαν νέες αλλαγές προς αποθήκευση.</div>';
  }
  renderCourseDeclaration();
}

function renderSpecialization() {
  var html = '<div class="sap-page-header">Δήλωση Ειδίκευσης / Κατεύθυνσης</div>';
  html += renderStudentSummaryHtml();
  if (specFeedback) html += specFeedback;
  html += '<div class="sap-toolbar"><button type="button" class="sap-btn" onclick="submitSpecialization()">Υποβολή Επιλογής</button></div>';
  html += '<div class="sap-panel" style="margin-top:6px;"><label class="form-label" for="specSelect">Επιλογή Κατεύθυνσης: </label>';
  html += '<select id="specSelect" class="sap-select" onchange="specSelectedCode=this.value">';
  for (var i = 0; i < AVAILABLE_SPECIALIZATIONS.length; i++) {
    var sp = AVAILABLE_SPECIALIZATIONS[i];
    html += '<option value="' + sp.code + '"' + (sp.code === specSelectedCode ? " selected" : "") + '>' + escapeHtml(sp.code + " — " + sp.title) + '</option>';
  }
  html += '</select></div>';
  html += '<div class="sap-section-title">Τρέχουσα Δηλωμένη Κατεύθυνση</div>';
  html += '<table class="sap-table"><thead><tr><th>Κωδικός</th><th>Τίτλος</th><th>Ακαδ. Έτος</th><th>Περίοδος</th><th>Κατάσταση</th></tr></thead><tbody><tr><td>' + escapeHtml(STUDENT_SPECIALIZATION.code) + '</td><td>' + escapeHtml(STUDENT_SPECIALIZATION.title) + '</td><td>' + escapeHtml(STUDENT_SPECIALIZATION.year) + '</td><td>' + escapeHtml(STUDENT_SPECIALIZATION.session) + '</td><td>' + escapeHtml(STUDENT_SPECIALIZATION.status) + '</td></tr></tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function submitSpecialization() {
  for (var i = 0; i < AVAILABLE_SPECIALIZATIONS.length; i++) {
    if (AVAILABLE_SPECIALIZATIONS[i].code === specSelectedCode) {
      STUDENT_SPECIALIZATION.code = AVAILABLE_SPECIALIZATIONS[i].code;
      STUDENT_SPECIALIZATION.title = AVAILABLE_SPECIALIZATIONS[i].title;
    }
  }
  specFeedback = '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>Η δήλωση κατεύθυνσης (' + escapeHtml(STUDENT_SPECIALIZATION.code) + ') υποβλήθηκε επιτυχώς.</span></div>';
  renderSpecialization();
}

function renderSpecialApproval() {
  var html = '<div class="sap-page-header">Αίτηση Ειδικής Έγκρισης (Μαθήματα άλλων Τμημάτων)</div>';
  html += '<div class="sap-panel"><table class="form-grid">';
  html += '<tr><td class="form-label">Τμήμα Προσφοράς:</td><td><select id="spDept" class="sap-select"><option>Τμήμα Ηλεκτρολόγων Μηχανικών (EU_ECE)</option><option>Τμήμα Μαθηματικών</option><option>Τμήμα Διοίκησης Επιχειρήσεων</option></select></td></tr>';
  html += '<tr><td class="form-label">Μάθημα:</td><td><input id="spCourse" class="sap-input" style="width:280px;" placeholder="π.χ. ECE_410 - Ρομποτική"></td></tr>';
  html += '<tr><td class="form-label">Εξάμηνο Αίτησης:</td><td><select id="spSem" class="sap-select"><option>7ο</option><option>5ο</option><option>3ο</option></select></td></tr>';
  html += '<tr><td class="form-label">Σχόλια:</td><td><input id="spComments" class="sap-input" style="width:280px;"></td></tr>';
  html += '<tr><td></td><td><button type="button" class="sap-btn" onclick="createSpecialRequest()">Δημιουργία Αίτησης</button></td></tr>';
  html += '</table></div>';
  html += '<div class="sap-section-title">Υποβληθείσες Αιτήσεις</div><table class="sap-table"><thead><tr><th>Κωδικός</th><th>Τμήμα</th><th>Μάθημα</th><th>Εξάμηνο</th><th>Ημερομηνία</th><th>Σχόλια</th><th>Κατάσταση</th></tr></thead><tbody>';
  for (var i = 0; i < SPECIAL_REQUESTS.length; i++) {
    var r = SPECIAL_REQUESTS[i];
    html += '<tr><td>' + escapeHtml(r.id) + '</td><td>' + escapeHtml(r.dept) + '</td><td>' + escapeHtml(r.course) + '</td><td>' + escapeHtml(r.sem) + '</td><td>' + escapeHtml(r.date) + '</td><td>' + escapeHtml(r.comments) + '</td><td>' + escapeHtml(r.status) + '</td></tr>';
  }
  html += '</tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function createSpecialRequest() {
  var course = document.getElementById("spCourse").value.trim();
  if (!course) { alert("Συμπληρώστε τον τίτλο ή κωδικό του μαθήματος."); return; }
  SPECIAL_REQUESTS.unshift({
    id: "SP-2026-0" + (SPECIAL_REQUESTS.length + 2),
    dept: document.getElementById("spDept").value,
    course: course,
    sem: document.getElementById("spSem").value,
    date: "27.11.2026",
    status: "Αρχική",
    comments: document.getElementById("spComments").value.trim() || "-"
  });
  renderSpecialApproval();
}

function renderGraduationApp() {
  var html = '<div class="sap-page-header">Αίτηση Αποφοίτησης</div>';
  html += renderStudentSummaryHtml();
  html += '<div class="sap-info-box">Βρίσκεστε στο <strong>7ο εξάμηνο</strong> (απαιτείται 10ο εξάμηνο και 300 ECTS). Δείτε αναλυτικά τι εκκρεμεί στον <a href="#" onclick="showPage(\'degreeAudit\'); return false;"><strong>Έλεγχο Απόκτησης Τίτλου Σπουδών</strong></a>.</div>';
  html += '<table class="sap-table"><thead><tr><th>Πρόγραμμα Σπουδών</th><th>Εξάμηνο Φοίτησης</th><th>Απαιτούμενο Εξάμηνο</th><th>Κατάσταση Αίτησης</th></tr></thead>';
  html += '<tbody><tr><td>' + escapeHtml(STUDENT_INFO.programCode) + '</td><td>7ο</td><td>10ο</td><td>Μη διαθέσιμη ακόμη</td></tr></tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function renderTimetable() {
  var html = '<div class="sap-page-header">Ωρολόγιο Πρόγραμμα — Χειμερινό Εξάμηνο 2026-27</div>';
  html += '<table class="sap-table"><thead><tr><th>Ημέρα</th><th>Ώρα</th><th>Κωδικός</th><th>Μάθημα</th><th>Αίθουσα</th><th>Τύπος</th></tr></thead><tbody>';
  for (var i = 0; i < TIMETABLE_DATA.length; i++) {
    var t = TIMETABLE_DATA[i];
    html += '<tr><td><strong>' + escapeHtml(t.day) + '</strong></td><td>' + escapeHtml(t.time) + '</td><td>' + escapeHtml(t.code) + '</td><td>' + escapeHtml(t.title) + '</td><td>' + escapeHtml(t.room) + '</td><td>' + escapeHtml(t.type) + '</td></tr>';
  }
  html += '</tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function renderCertificates() {
  var html = '<div class="sap-page-header">Αίτηση Πιστοποιητικών</div>';
  html += renderStudentSummaryHtml();
  if (certFeedback) html += '<div class="sap-ok-banner"><span class="sap-ok-icon">✓</span> <span>' + escapeHtml(certFeedback) + '</span></div>';
  html += '<div class="sub-tabs">';
  html += '  <button type="button" class="sub-tab-btn' + (certActiveTab === "create" ? " active" : "") + '" onclick="certActiveTab=\'create\'; certFeedback=\'\'; renderCertificates();">Δημιουργία Αίτησης</button>';
  html += '  <button type="button" class="sub-tab-btn' + (certActiveTab === "list" ? " active" : "") + '" onclick="certActiveTab=\'list\'; renderCertificates();">Λίστα Αιτήσεων (' + CERTIFICATES_LIST.length + ')</button>';
  html += '</div><div class="sub-tab-body">';
  if (certActiveTab === "create") {
    html += '<table class="form-grid">';
    html += '<tr><td class="form-label">Τύπος Πιστοποιητικού:</td><td><select id="certType" class="sap-select" style="width:260px;"><option>Βεβαίωση Σπουδών</option><option>Αναλυτική Βαθμολογία</option><option>Πιστοποιητικό Στρατολογικής Χρήσης</option><option>Βεβαίωση Φοίτησης (Αγγλικά)</option></select></td></tr>';
    html += '<tr><td class="form-label">Λόγος Χορήγησης:</td><td><select id="certReason" class="sap-select" style="width:260px;"><option>Φοιτητικό Πάσο / Μεταφορές</option><option>Εφορία</option><option>Εργασία / Πρακτική Άσκηση</option><option>Στρατολογία</option><option>Άλλος</option></select></td></tr>';
    html += '<tr><td class="form-label">Αναλυτική:</td><td><input type="checkbox" id="certWithAnalyt" onchange="document.getElementById(\'certAnalytType\').disabled=!this.checked"> Συνδυασμός με αναλυτική βαθμολογία</td></tr>';
    html += '<tr><td class="form-label">Τύπος Αναλυτικής:</td><td><select id="certAnalytType" class="sap-select" style="width:260px;" disabled><option>Με όλες τις προσπάθειες</option><option>Μόνο προβιβάσιμοι βαθμοί</option></select></td></tr>';
    html += '<tr><td></td><td style="padding-top:8px;"><button type="button" class="sap-btn" onclick="submitCertificateRequest()">Υποβολή Αίτησης</button></td></tr>';
    html += '</table>';
  } else {
    html += '<table class="sap-table"><thead><tr><th>Κωδικός</th><th>Τύπος Πιστοποιητικού</th><th>Λόγος Χορήγησης</th><th>Αναλυτική</th><th>Ημερομηνία</th><th>Κατάσταση</th></tr></thead><tbody>';
    for (var i = 0; i < CERTIFICATES_LIST.length; i++) {
      var item = CERTIFICATES_LIST[i];
      var cls = (item.status === "Ολοκληρωμένο" || item.status === "Παραδόθηκε") ? "st-passed" : (item.status === "Αναμονή" ? "st-ns" : "st-failed");
      html += '<tr><td>' + escapeHtml(item.id) + '</td><td>' + escapeHtml(item.type) + '</td><td>' + escapeHtml(item.reason) + '</td><td>' + escapeHtml(item.analytical) + '</td><td>' + escapeHtml(item.date) + '</td><td><span class="st-badge ' + cls + '">' + escapeHtml(item.status) + '</span></td></tr>';
    }
    html += '</tbody></table>';
  }
  html += '</div>';
  document.getElementById("contentArea").innerHTML = html;
}

function submitCertificateRequest() {
  if (!confirm("Επιβεβαίωση υποβολής αίτησης πιστοποιητικού;")) return;
  var withAn = document.getElementById("certWithAnalyt").checked;
  CERTIFICATES_LIST.unshift({
    id: "CERT-2026-" + (120 + CERTIFICATES_LIST.length),
    type: document.getElementById("certType").value,
    reason: document.getElementById("certReason").value,
    analytical: withAn ? document.getElementById("certAnalytType").value : "Όχι",
    date: "27.11.2026",
    status: "Αναμονή"
  });
  certFeedback = "Η αίτηση πιστοποιητικού δημιουργήθηκε με κατάσταση «Αναμονή».";
  certActiveTab = "list";
  renderCertificates();
}

function renderActivities() {
  var html = '<div class="sap-page-header">Δηλωμένες Δραστηριότητες (Εργαστήρια / Ασκήσεις)</div>';
  html += '<div class="sap-toolbar"><input type="text" class="grades-search-input" style="max-width:340px;" placeholder="Αναζήτηση κωδικού, περιγραφής, μαθήματος ή αίθουσας..." value="' + escapeHtml(activitiesQuery) + '" oninput="activitiesQuery=this.value; renderActivitiesBody();"></div>';
  html += '<table class="sap-table" style="margin-top:6px;"><thead><tr><th>Κωδικός</th><th>Περιγραφή</th><th>Ημ/νία Δήλωσης</th><th>Μάθημα</th><th>Έτος / Περίοδος</th><th>Αίθουσα</th><th>Εκπαιδευτής</th><th>Προγραμματισμός</th><th class="col-right">Ημέρες</th></tr></thead><tbody id="activitiesBody"></tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
  renderActivitiesBody();
}

function renderActivitiesBody() {
  var tbody = document.getElementById("activitiesBody");
  if (!tbody) return;
  var q = activitiesQuery.trim().toLowerCase();
  var html = "";
  var found = 0;
  for (var i = 0; i < ACTIVITIES_DATA.length; i++) {
    var a = ACTIVITIES_DATA[i];
    if (q && (a.code + " " + a.desc + " " + a.course + " " + a.room).toLowerCase().indexOf(q) === -1) continue;
    found++;
    html += '<tr><td>' + escapeHtml(a.code) + '</td><td>' + escapeHtml(a.desc) + '</td><td>' + escapeHtml(a.regDate) + '</td><td>' + escapeHtml(a.course) + '</td><td>' + escapeHtml(a.year + " " + a.period) + '</td><td>' + escapeHtml(a.room) + '</td><td>' + escapeHtml(a.instructor) + '</td><td>' + escapeHtml(a.schedule) + '</td><td class="col-right">' + escapeHtml(a.days) + '</td></tr>';
  }
  if (found === 0) html = '<tr><td colspan="9" class="empty-state">Δεν βρέθηκαν δραστηριότητες.</td></tr>';
  tbody.innerHTML = html;
}

function renderScholarships() {
  var html = '<div class="sap-page-header">Υποτροφίες</div>';
  html += '<table class="sap-table"><thead><tr><th>Έτος</th><th>Φορέας Παροχής</th><th>Τύπος Υποτροφίας</th><th>Κατάσταση</th><th>Κατάταξη</th><th>Βαθμός</th><th>Παροχή</th></tr></thead><tbody>';
  for (var i = 0; i < SCHOLARSHIPS_DATA.length; i++) {
    var sc = SCHOLARSHIPS_DATA[i];
    html += '<tr style="cursor:pointer;' + (i === selectedScholarshipIdx ? " background:#D7E7FA;" : "") + '" onclick="selectedScholarshipIdx=' + i + '; renderScholarships();"><td>' + escapeHtml(sc.year) + '</td><td>' + escapeHtml(sc.provider) + '</td><td>' + escapeHtml(sc.type) + '</td><td>' + escapeHtml(sc.status) + '</td><td>' + escapeHtml(sc.rank) + '</td><td>' + escapeHtml(sc.grade) + '</td><td>' + escapeHtml(sc.award) + '</td></tr>';
  }
  html += '</tbody></table>';
  if (SCHOLARSHIPS_DATA[selectedScholarshipIdx]) {
    html += '<div class="sap-info-box" style="margin-top:8px;"><strong>Λεπτομέρειες:</strong> ' + escapeHtml(SCHOLARSHIPS_DATA[selectedScholarshipIdx].details) + '</div>';
  }
  document.getElementById("contentArea").innerHTML = html;
}

function renderHelpdesk() {
  var html = '<div class="sap-page-header">Γραφείο Αρωγής Φοιτητών (Helpdesk)</div>';
  html += '<div class="sap-panel"><table class="form-grid">';
  html += '<tr><td class="form-label">Κατηγορία:</td><td><select id="hdCat" class="sap-select"><option>Δήλωση Μαθημάτων</option><option>Βαθμολογία / Ακαδημαϊκό Έργο</option><option>Πιστοποιητικά</option><option>Τεχνικό Πρόβλημα Πύλης</option></select></td></tr>';
  html += '<tr><td class="form-label">Θέμα:</td><td><input id="hdSubject" class="sap-input" style="width:300px;"></td></tr>';
  html += '<tr><td class="form-label">Περιγραφή:</td><td><textarea id="hdDesc" class="sap-textarea" rows="3" style="width:300px;"></textarea></td></tr>';
  html += '<tr><td></td><td><button type="button" class="sap-btn" onclick="submitHelpdeskTicket()">Υποβολή Αιτήματος</button></td></tr>';
  html += '</table></div>';
  html += '<div class="sap-section-title">Ιστορικό Αιτημάτων Αρωγής</div><table class="sap-table"><thead><tr><th>Κωδικός</th><th>Ημερομηνία</th><th>Κατηγορία</th><th>Θέμα</th><th>Κατάσταση</th></tr></thead><tbody>';
  for (var i = 0; i < HELPDESK_TICKETS.length; i++) {
    var tk = HELPDESK_TICKETS[i];
    html += '<tr><td>' + escapeHtml(tk.id) + '</td><td>' + escapeHtml(tk.date) + '</td><td>' + escapeHtml(tk.category) + '</td><td>' + escapeHtml(tk.subject) + '</td><td>' + escapeHtml(tk.status) + '</td></tr>';
  }
  html += '</tbody></table>';
  document.getElementById("contentArea").innerHTML = html;
}

function submitHelpdeskTicket() {
  var subj = document.getElementById("hdSubject").value.trim();
  if (!subj) { alert("Παρακαλώ συμπληρώστε το θέμα του αιτήματος."); return; }
  HELPDESK_TICKETS.unshift({
    id: "HD-2026-" + (420 + HELPDESK_TICKETS.length),
    date: "27.11.2026",
    category: document.getElementById("hdCat").value,
    subject: subj,
    status: "Υποβλήθηκε"
  });
  renderHelpdesk();
}

// =========================================================
// SAP MODAL
// =========================================================
function openSapModal(title, bodyHtml) {
  document.getElementById("sapModalTitle").textContent = title;
  document.getElementById("sapModalBody").innerHTML = bodyHtml;
  document.getElementById("sapModal").style.display = "flex";
}

function closeSapModal() {
  document.getElementById("sapModal").style.display = "none";
}

// --- Αρχικοποίηση: απευθείας στο Ακαδημαϊκό Έργο (λύση UP-05, UP-07) ---
window.onload = function () {
  groupedCoursesCache = buildGroupedCourses();
  var welcomeEl = document.getElementById("welcomeUser");
  if (welcomeEl) welcomeEl.textContent = STUDENT_INFO.fullNameHeader;
  showPage("academicWork", true);

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && !e.target.closest(".util-dropdown-wrap")) {
      closeDropdowns();
    }
  });
};
