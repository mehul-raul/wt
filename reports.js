// reports.js - logic for reports.html

function loadReports() {
    var students = loadStudents();
    var total    = students.length;

    // summary stats
    document.getElementById('rTotal').textContent = total;

    if (total === 0) {
        document.getElementById('rHighest').textContent = 0;
        document.getElementById('rAvg').textContent     = 0;
        document.getElementById('rLowest').textContent  = 0;
    } else {
        var allMarks = students.map(function(s) { return parseInt(s.marks) || 0; });
        document.getElementById('rHighest').textContent = Math.max.apply(null, allMarks);
        document.getElementById('rLowest').textContent  = Math.min.apply(null, allMarks);
        var sum = allMarks.reduce(function(a, b) { return a + b; }, 0);
        document.getElementById('rAvg').textContent = Math.round(sum / total);
    }

    // grade distribution
    var grades = { A: 0, B: 0, C: 0, F: 0 };
    students.forEach(function(s) {
        grades[getGrade(s.marks)]++;
    });

    var gradeColors = { A: '#28a745', B: '#007bff', C: '#fd7e14', F: '#dc3545' };
    var gradeLabels = { A: 'A - Distinction', B: 'B - First Class', C: 'C - Pass', F: 'F - Fail' };
    var maxGrade = Math.max.apply(null, Object.values(grades)) || 1;

    var gradeBarsHtml = '';
    Object.keys(grades).forEach(function(g) {
        var pct = Math.round((grades[g] / maxGrade) * 100);
        gradeBarsHtml += '<div class="bar-wrap">' +
            '<div class="bar-label">' + gradeLabels[g] + '</div>' +
            '<div class="bar-track">' +
                '<div class="bar-fill" style="width:' + pct + '%;background:' + gradeColors[g] + '">' + grades[g] + '</div>' +
            '</div>' +
        '</div>';
    });
    document.getElementById('gradeBars').innerHTML = gradeBarsHtml || '<p style="color:#aaa;font-size:13px;">No data.</p>';

    // status breakdown
    var statuses = { Active: 0, Inactive: 0, Pending: 0 };
    students.forEach(function(s) {
        if (statuses[s.status] !== undefined) statuses[s.status]++;
    });

    var statusColors = { Active: '#28a745', Inactive: '#dc3545', Pending: '#fd7e14' };
    var maxStatus = Math.max.apply(null, Object.values(statuses)) || 1;

    var statusBarsHtml = '';
    Object.keys(statuses).forEach(function(st) {
        var pct = Math.round((statuses[st] / maxStatus) * 100);
        statusBarsHtml += '<div class="bar-wrap">' +
            '<div class="bar-label">' + st + '</div>' +
            '<div class="bar-track">' +
                '<div class="bar-fill" style="width:' + pct + '%;background:' + statusColors[st] + '">' + statuses[st] + '</div>' +
            '</div>' +
        '</div>';
    });
    document.getElementById('statusBars').innerHTML = statusBarsHtml || '<p style="color:#aaa;font-size:13px;">No data.</p>';

    // department breakdown
    var depts = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'AI & Data Science'];
    var deptCount = {};
    depts.forEach(function(d) { deptCount[d] = 0; });
    students.forEach(function(s) {
        if (deptCount[s.dept] !== undefined) deptCount[s.dept]++;
    });

    var maxDept = Math.max.apply(null, Object.values(deptCount)) || 1;
    var deptBarsHtml = '';
    depts.forEach(function(d) {
        var count = deptCount[d];
        var pct   = Math.round((count / maxDept) * 100);
        deptBarsHtml += '<div class="bar-wrap">' +
            '<div class="bar-label">' + d.split(' ')[0] + '</div>' +
            '<div class="bar-track">' +
                '<div class="bar-fill" style="width:' + pct + '%">' + count + '</div>' +
            '</div>' +
        '</div>';
    });
    document.getElementById('deptBars').innerHTML = deptBarsHtml || '<p style="color:#aaa;font-size:13px;">No data.</p>';

    // year breakdown
    var years = ['FE', 'SE', 'TE', 'BE'];
    var yearCount = {};
    years.forEach(function(y) { yearCount[y] = 0; });
    students.forEach(function(s) {
        if (yearCount[s.year] !== undefined) yearCount[s.year]++;
    });

    var maxYear = Math.max.apply(null, Object.values(yearCount)) || 1;
    var yearBarsHtml = '';
    years.forEach(function(y) {
        var count = yearCount[y];
        var pct   = Math.round((count / maxYear) * 100);
        yearBarsHtml += '<div class="bar-wrap">' +
            '<div class="bar-label">' + y + '</div>' +
            '<div class="bar-track">' +
                '<div class="bar-fill" style="width:' + pct + '%;background:#6f42c1">' + count + '</div>' +
            '</div>' +
        '</div>';
    });
    document.getElementById('yearBars').innerHTML = yearBarsHtml || '<p style="color:#aaa;font-size:13px;">No data.</p>';

    // top 5 students
    var sorted = students.slice().sort(function(a, b) { return parseInt(b.marks) - parseInt(a.marks); });
    var top5   = sorted.slice(0, 5);
    var medals = ['🥇', '🥈', '🥉', '4th', '5th'];

    var topHtml = '';
    if (top5.length === 0) {
        topHtml = '<tr><td colspan="7" style="text-align:center;padding:20px;color:#aaa;">No students found.</td></tr>';
    } else {
        topHtml = top5.map(function(s, i) {
            return '<tr>' +
                '<td style="font-size:16px;">' + medals[i] + '</td>' +
                '<td><b>' + s.id + '</b></td>' +
                '<td><a href="profile.html?id=' + s.id + '" style="color:#1a3c5e;text-decoration:none;">' + s.name + '</a></td>' +
                '<td>' + s.dept + '</td>' +
                '<td>' + (s.year || '-') + '</td>' +
                '<td><b>' + s.marks + '</b></td>' +
                '<td>' + gradeHtml(s.marks) + '</td>' +
            '</tr>';
        }).join('');
    }
    document.getElementById('topTable').innerHTML = topHtml;

    // failed students
    var failed = students.filter(function(s) { return parseInt(s.marks) < 40; });
    var failEmpty = document.getElementById('failEmpty');

    if (failed.length === 0) {
        document.getElementById('failTable').innerHTML = '';
        failEmpty.style.display = 'block';
    } else {
        failEmpty.style.display = 'none';
        document.getElementById('failTable').innerHTML = failed.map(function(s) {
            return '<tr>' +
                '<td><b>' + s.id + '</b></td>' +
                '<td><a href="profile.html?id=' + s.id + '" style="color:#1a3c5e;text-decoration:none;">' + s.name + '</a></td>' +
                '<td>' + s.dept + '</td>' +
                '<td>' + (s.year || '-') + '</td>' +
                '<td style="color:#dc3545;font-weight:bold;">' + s.marks + '</td>' +
                '<td>' + statusBadge(s.status) + '</td>' +
                '<td><a href="profile.html?id=' + s.id + '" class="btn btn-info btn-sm"><i class="fa-solid fa-eye"></i> View</a></td>' +
            '</tr>';
        }).join('');
    }
}

// run on page load
loadReports();
