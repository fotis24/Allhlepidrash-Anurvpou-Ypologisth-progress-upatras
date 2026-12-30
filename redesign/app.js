// Εστιασμένο Πρωτότυπο Φάσης 3 — progress.upatras.gr (Desktop-only, Plain Vanilla JS)
// Καλύπτει ΑΥΣΤΗΡΑ τη μία συνεκτική ροή 5 βημάτων της εκφώνησης:
// «Έλεγχος βαθμολογίας & προόδου πτυχίου» (λύσεις P01–P10, χαρτογραφημένες από UP-01–UP-18).
// Διατηρεί το αυθεντικό SAP/UPatras κέλυφος και φορτώνει το τοπικό πανομοιότυπο redesign/data.js (ίδιο με app/data.js) για δίκαιη σύγκριση στη Φάση 4.

// --- Καθαροί πεζοκεφαλαίοι τίτλοι (λύση P07: όχι ALL-CAPS / κομμένοι τίτλοι) ---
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

// --- Ομαδοποιημένο μενού 17 υπηρεσιών (λύση P01) — ενεργό αυστηρά μόνο το «Ακαδημαϊκό Έργο» (2 υπο-καρτέλες) ---
var IN_SCOPE_PAGES = {
  academicWork: true,
  degreeAudit: true
};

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

// --- Ομαδοποίηση 22 εγγραφών -> 18 μοναδικά μαθήματα με πλήρες ιστορικό (λύση P08) ---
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

// --- Πλοήγηση, Ομαδοποιημένο Sidebar & Λειτουργικό «Πίσω» (P01, P03) ---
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
      var scopeCls = IN_SCOPE_PAGES[item.id] ? "" : " out-of-scope";
      var scopeTip = IN_SCOPE_PAGES[item.id] ? "" : ' title="Εκτός εμβέλειας του πρωτοτύπου Φάσης 3"';
      html += '    <li class="sidebar-item' + (isActive ? " active" : "") + scopeCls + '"' + scopeTip + ' onclick="showPage(\'' + item.id + '\')">' + escapeHtml(item.title) + '</li>';
    }
    html += '  </ul>';
    html += '</div>';
  }
  container.innerHTML = html;
}

function updateBackButton() {
  var btn = document.getElementById("btnBack");
  if (!btn) return;
  btn.className = (pageHistory.length > 1) ? "util-btn" : "util-btn util-disabled";
}

function goBack() {
  if (pageHistory.length <= 1) return;
  pageHistory.pop();
  var prev = pageHistory[pageHistory.length - 1];
  showPage(prev, true);
}

function showPage(pageId, isBackAction) {
  closeDropdowns();

  // Το «Έλεγχος Απόκτησης Τίτλου Σπουδών» ενσωματώνεται ως 2η καρτέλα στο Ακαδημαϊκό Έργο (P10)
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
  else renderOutOfScopeView(targetPage);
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

// Λειτουργική γενική αναζήτηση: βρίσκει είτε υπηρεσία μενού είτε μάθημα (λύση P03)
function runTopSearch() {
  var input = document.getElementById("topSearchInput");
  var query = input ? input.value.trim() : "";
  if (!query) {
    academicFeedback = "Εισάγετε λέξη-κλειδί για αναζήτηση υπηρεσίας ή μαθήματος.";
    showPage("academicWork", true);
    return;
  }
  var q = query.toLowerCase();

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
    alert("Η συνεδρία τερματίστηκε (προσομοίωση πρωτοτύπου Φάσης 3). Επιστροφή στο Ακαδημαϊκό Έργο.");
    pageHistory = ["academicWork"];
    academicFeedback = "";
    showPage("academicWork", true);
  }
}

// --- Συνοπτικό πλαίσιο φοιτητή ΧΩΡΙΣ ευαίσθητα προσωπικά δεδομένα (λύση P05) ---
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
// ΚΥΡΙΑ ΡΟΗ: ΕΠΙΣΚΟΠΗΣΗ ΑΚΑΔΗΜΑΪΚΟΥ ΕΡΓΟΥ & ΠΡΟΟΔΟΥ ΠΤΥΧΙΟΥ (P03–P10)
// =========================================================
function renderAcademicWork() {
  var stats = computeAcademicStats();
  var metRules = 0;
  for (var r = 0; r < DEGREE_REQUIREMENTS.length; r++) {
    if (DEGREE_REQUIREMENTS[r].met) metRules++;
  }

  var html = "";
  html += '<div class="sap-page-header">Επισκόπηση Ακαδημαϊκού Έργου &amp; Προόδου Πτυχίου</div>';
  html += renderStudentSummaryHtml();

  // 4 κάρτες KPI πάνω από το fold σε ύφος SAP (λύση P05, P06)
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

  // Ενιαίες SAP υπό-καρτέλες (λύση P10)
  html += '<div class="sub-tabs" role="tablist">';
  html += '  <button type="button" role="tab" aria-selected="' + (activeAcademicTab === "grades") + '" class="sub-tab-btn' + (activeAcademicTab === "grades" ? " active" : "") + '" onclick="switchAcademicTab(\'grades\')">1. Βαθμολογία &amp; Προσπάθειες <span class="sub-tab-count">' + groupedCoursesCache.length + ' μαθήματα</span></button>';
  html += '  <button type="button" role="tab" aria-selected="' + (activeAcademicTab === "audit") + '" class="sub-tab-btn' + (activeAcademicTab === "audit" ? " active" : "") + '" onclick="switchAcademicTab(\'audit\')">2. Έλεγχος Απόκτησης Τίτλου Σπουδών <span class="sub-tab-count">' + metRules + ' / ' + DEGREE_REQUIREMENTS.length + ' πληρούνται</span></button>';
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
  // Σαφές feedback μόνο μετά από ρητή ενέργεια (ποτέ κρυπτικό «OK!» — P04)
  if (academicFeedback) {
    html += '<div class="sap-ok-banner" id="academicFeedbackBanner"><span class="sap-ok-icon">✓</span> <span>' + escapeHtml(academicFeedback) + '</span></div>';
  }

  // Ενιαία γραμμή εργαλείων & φίλτρων (λύση P06, P09)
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

  // Καθαρός πίνακας 9 στηλών χωρίς οριζόντιο scroll (λύση P06, P07, P08)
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

// --- ΚΑΡΤΕΛΑ 2: ΕΛΕΓΧΟΣ ΑΠΟΚΤΗΣΗΣ ΤΙΤΛΟΥ ΣΠΟΥΔΩΝ (χωρίς περιττό βήμα Συνέχεια — P10) ---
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
// ΥΠΗΡΕΣΙΕΣ ΕΚΤΟΣ ΕΜΒΕΛΕΙΑΣ ΠΡΩΤΟΤΥΠΟΥ ΦΑΣΗΣ 3
// =========================================================
function renderOutOfScopeView(pageId) {
  var title = getMenuTitle(pageId);
  var html = "";
  html += '<div class="sap-page-header">' + escapeHtml(title) + '</div>';
  html += '<div class="sap-info-box" style="padding:12px 14px;">';
  html += '  <strong>Υπηρεσία εκτός εμβέλειας πρωτοτύπου</strong>';
  html += '</div>';
  html += '<div class="sap-toolbar" style="margin-top:8px;">';
  html += '  <button type="button" class="sap-btn" onclick="showPage(\'academicWork\')">Επιστροφή στο Ακαδημαϊκό Έργο</button>';
  html += '  <button type="button" class="sap-btn-secondary" onclick="showPage(\'degreeAudit\')">Έλεγχος Απόκτησης Τίτλου Σπουδών</button>';
  html += '</div>';
  document.getElementById("contentArea").innerHTML = html;
}

// =========================================================
// SAP MODAL — ΥΠΟΜΝΗΜΑ ΟΡΩΝ & ΟΔΗΓΟΣ ΡΟΗΣ
// =========================================================
function openLegendModal() {
  var html = "";
  html += '<div class="sap-info-box" style="margin-top:0;">Αυτό το πρωτότυπο υλοποιεί τη συνεκτική ροή <strong>«Έλεγχος βαθμολογίας &amp; προόδου πτυχίου»</strong> (5 βήματα): (1) Άμεση είσοδος KPI &amp; βαθμολογίας, (2) Ιστορικό προσπαθειών ανά μάθημα, (3) Σύνοψη ECTS/ΔΜ/Μ.Ο./Ειδικότητας, (4) Φίλτρα, βαρύτητα &amp; CSV, (5) Έλεγχος κανόνων πτυχίου.</div>';
  html += '<table class="sap-table" style="margin-top:8px;"><thead><tr><th>Όρος</th><th>Επεξήγηση</th></tr></thead><tbody>';
  html += '<tr><td><strong>ECTS</strong></td><td>Ευρωπαϊκές πιστωτικές μονάδες φόρτου εργασίας (300 για πτυχίο).</td></tr>';
  html += '<tr><td><strong>ΔΜ</strong></td><td>Ελληνικές διδακτικές μονάδες (πρώην Greek Credits).</td></tr>';
  html += '<tr><td><strong>NS</strong></td><td>No Show — Μη προσέλευση στην εξέταση.</td></tr>';
  html += '<tr><td><strong>ΥΠΟ</strong></td><td>Υποχρεωτικό μάθημα κορμού.</td></tr>';
  html += '<tr><td><strong>ΥΠΚΕ</strong></td><td>Υποχρεωτικό κατ\' επιλογήν μάθημα κατεύθυνσης.</td></tr>';
  html += '<tr><td><strong>Βαρύτητα</strong></td><td>Συντελεστής υπολογισμού βαθμού πτυχίου.</td></tr>';
  html += '</tbody></table>';
  openSapModal("Βοήθεια Ροής & Υπόμνημα Όρων", html);
}

function openSapModal(title, bodyHtml) {
  document.getElementById("sapModalTitle").textContent = title;
  document.getElementById("sapModalBody").innerHTML = bodyHtml;
  document.getElementById("sapModal").style.display = "flex";
}

function closeSapModal() {
  document.getElementById("sapModal").style.display = "none";
}

// --- Αρχικοποίηση: απευθείας στο Ακαδημαϊκό Έργο (λύση P03, P04) ---
var appInitialized = false;
var outsideClickBound = false;

function initRedesignApp() {
  if (appInitialized) return;
  var content = document.getElementById("contentArea");

  if (
    typeof STUDENT_COURSES === "undefined" ||
    typeof STUDENT_INFO === "undefined" ||
    typeof DEGREE_REQUIREMENTS === "undefined"
  ) {
    if (content) {
      content.innerHTML =
        '<div class="sap-error-box"><strong>Αδυναμία φόρτωσης δεδομένων (data.js).</strong> Βεβαιωθείτε ότι το αρχείο <code>redesign/data.js</code> βρίσκεται στον ίδιο φάκελο με το <code>redesign/index.html</code> και κάντε ανανέωση (Ctrl+F5).</div>';
    }
    return;
  }

  try {
    groupedCoursesCache = buildGroupedCourses();
    var welcomeEl = document.getElementById("welcomeUser");
    if (welcomeEl) welcomeEl.textContent = STUDENT_INFO.fullNameHeader;
    showPage("academicWork", true);

    if (!outsideClickBound && document.addEventListener) {
      outsideClickBound = true;
      document.addEventListener("click", function (e) {
        if (e.target && e.target.closest && !e.target.closest(".util-dropdown-wrap")) {
          closeDropdowns();
        }
      });
    }
    appInitialized = true;
  } catch (err) {
    if (typeof console !== "undefined" && console.error) {
      console.error("Redesign init error:", err);
    }
    if (content) {
      content.innerHTML =
        '<div class="sap-error-box"><strong>Σφάλμα αρχικοποίησης πρωτοτύπου:</strong> ' +
        escapeHtml(err && err.message ? err.message : String(err)) +
        "</div>";
    }
  }
}

window.onload = initRedesignApp;
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("DOMContentLoaded", initRedesignApp);
}
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("load", initRedesignApp);
}
if (typeof document !== "undefined" && document.readyState && document.readyState !== "loading") {
  initRedesignApp();
}
