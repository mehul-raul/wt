// dashboard.js - logic for index.html

// load data and fill in all the stats
function loadDashboard() {
    var students = loadStudents();

    // fill stat boxes
    document.getElementById('statTotal').textContent  = students.length;
    document.getElementById('statActive').textContent = students.filter(function(s) { return s.status === 'Active'; }).length;

    var totalMarks = 0;
    students.forEach(function(s) { totalMarks += parseInt(s.marks) || 0; });
    var avg = students.length > 0 ? Math.round(totalMarks / students.length) : 0;
    document.getElementById('statAvg').textContent = avg;

    document.getElementById('statFailed').textContent = students.filter(function(s) { return parseInt(s.marks) < 40; }).length;

    // show last 5 added students in recent table
    var recent = students.slice(-5).reverse();
    var recentBody = document.getElementById('recentBody');
    if (recent.length === 0) {
        recentBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;color:#aaa;">No students added yet.</td></tr>';
    } else {
        recentBody.innerHTML = recent.map(function(s) {
            return '<tr>' +
                '<td><b>' + s.id + '</b></td>' +
                '<td><a href="profile.html?id=' + s.id + '" style="color:#1a3c5e;text-decoration:none;">' + s.name + '</a></td>' +
                '<td>' + s.dept + '</td>' +
                '<td>' + statusBadge(s.status) + '</td>' +
            '</tr>';
        }).join('');
    }

    // top 4 by marks
    var sorted = students.slice().sort(function(a, b) { return parseInt(b.marks) - parseInt(a.marks); });
    var top4 = sorted.slice(0, 4);
    var topBody = document.getElementById('topBody');
    if (top4.length === 0) {
        topBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;color:#aaa;">No data.</td></tr>';
    } else {
        topBody.innerHTML = top4.map(function(s) {
            return '<tr>' +
                '<td>' + s.name + '</td>' +
                '<td>' + s.dept + '</td>' +
                '<td>' + s.marks + '</td>' +
                '<td>' + gradeHtml(s.marks) + '</td>' +
            '</tr>';
        }).join('');
    }

    // department bar chart
    var depts = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'AI & Data Science'];
    var deptCount = {};
    depts.forEach(function(d) { deptCount[d] = 0; });
    students.forEach(function(s) {
        if (deptCount[s.dept] !== undefined) deptCount[s.dept]++;
    });

    var maxCount = Math.max.apply(null, Object.values(deptCount));
    if (maxCount === 0) maxCount = 1; // avoid divide by 0

    var barsHtml = '';
    depts.forEach(function(d) {
        var count = deptCount[d];
        var pct = Math.round((count / maxCount) * 100);
        barsHtml += '<div class="bar-wrap">' +
            '<div class="bar-label">' + d.split(' ')[0] + '</div>' +
            '<div class="bar-track">' +
                '<div class="bar-fill" style="width:' + pct + '%">' + count + '</div>' +
            '</div>' +
        '</div>';
    });

    document.getElementById('deptBars').innerHTML = barsHtml || '<p style="color:#aaa;font-size:13px;">No data yet.</p>';
}

// export all students to csv
function exportCSV() {
    var students = loadStudents();
    if (students.length === 0) {
        showToast('No students to export.', 'error');
        return;
    }

    var headers = ['ID', 'Name', 'Email', 'Phone', 'Department', 'Year', 'Marks', 'Grade', 'Status', 'DOB', 'Address', 'Added On'];
    var rows = students.map(function(s) {
        return [s.id, s.name, s.email, s.phone, s.dept, s.year, s.marks, getGrade(s.marks), s.status, s.dob || '', s.address || '', s.addedOn || ''].join(',');
    });

    var csvContent = [headers.join(',')].concat(rows).join('\n');

    var a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
    a.download = 'students_export.csv';
    a.click();
    showToast('CSV exported successfully!', 'success');
}

// run on page load
loadDashboard();
