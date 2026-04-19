// students.js - logic for students.html

var currentTab  = 'All';
var sortKey     = '';
var sortAsc     = true;
var currentPage = 1;
var pageSize    = 8;
var deleteTargetId = null;

// filter students based on tab, search, dept, year, grade
function getFiltered() {
    var students = loadStudents();
    var search   = document.getElementById('searchInput').value.toLowerCase();
    var dept     = document.getElementById('deptFilter').value;
    var year     = document.getElementById('yearFilter').value;
    var grade    = document.getElementById('gradeFilter').value;

    return students.filter(function(s) {
        var matchTab    = currentTab === 'All' || s.status === currentTab;
        var matchSearch = !search ||
            s.name.toLowerCase().includes(search) ||
            s.id.toLowerCase().includes(search) ||
            s.email.toLowerCase().includes(search);
        var matchDept  = !dept  || s.dept === dept;
        var matchYear  = !year  || s.year === year;
        var matchGrade = !grade || getGrade(s.marks) === grade;
        return matchTab && matchSearch && matchDept && matchYear && matchGrade;
    });
}

function setTab(tab, el) {
    currentTab = tab;
    currentPage = 1;
    document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
    el.classList.add('active');
    renderTable();
}

function sortTable(key) {
    if (sortKey === key) {
        sortAsc = !sortAsc;
    } else {
        sortKey = key;
        sortAsc = true;
    }
    renderTable();
}

function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('deptFilter').value  = '';
    document.getElementById('yearFilter').value  = '';
    document.getElementById('gradeFilter').value = '';
    currentPage = 1;
    renderTable();
}

function renderTable() {
    var data = getFiltered();

    // sorting
    if (sortKey) {
        data.sort(function(a, b) {
            var va = sortKey === 'marks' ? parseInt(a[sortKey]) : (a[sortKey] || '').toLowerCase();
            var vb = sortKey === 'marks' ? parseInt(b[sortKey]) : (b[sortKey] || '').toLowerCase();
            if (sortAsc) return va > vb ? 1 : -1;
            else         return va < vb ? 1 : -1;
        });
    }

    // pagination
    var total      = data.length;
    var totalPages = Math.ceil(total / pageSize) || 1;
    if (currentPage > totalPages) currentPage = 1;
    var start = (currentPage - 1) * pageSize;
    var paged = data.slice(start, start + pageSize);

    document.getElementById('recordCount').textContent = total + ' record' + (total !== 1 ? 's' : '');

    var tbody    = document.getElementById('tableBody');
    var emptyMsg = document.getElementById('emptyMsg');

    if (paged.length === 0) {
        tbody.innerHTML = '';
        emptyMsg.style.display = 'block';
    } else {
        emptyMsg.style.display = 'none';
        tbody.innerHTML = paged.map(function(s) {
            return '<tr>' +
                '<td><b>' + s.id + '</b></td>' +
                '<td><a href="profile.html?id=' + s.id + '" style="color:#1a3c5e;text-decoration:none;font-weight:bold;">' + s.name + '</a></td>' +
                '<td>' + s.email + '</td>' +
                '<td>' + (s.phone || '-') + '</td>' +
                '<td>' + s.dept + '</td>' +
                '<td>' + (s.year || '-') + '</td>' +
                '<td>' + s.marks + '</td>' +
                '<td>' + gradeHtml(s.marks) + '</td>' +
                '<td>' + statusBadge(s.status) + '</td>' +
                '<td>' +
                    '<div style="display:flex;gap:5px;">' +
                        '<a href="profile.html?id=' + s.id + '" class="btn btn-info btn-sm" title="View"><i class="fa-solid fa-eye"></i></a>' +
                        '<button class="btn btn-warning btn-sm" onclick="openEditModal(\'' + s.id + '\')" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
                        '<button class="btn btn-danger btn-sm" onclick="openDeleteModal(\'' + s.id + '\',\'' + s.name + '\')" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
                    '</div>' +
                '</td>' +
            '</tr>';
        }).join('');
    }

    renderPagination(totalPages, total);
}

function renderPagination(totalPages, total) {
    var pg = document.getElementById('pagination');
    if (totalPages <= 1) { pg.innerHTML = ''; return; }

    var html = '<span class="page-info">Page ' + currentPage + ' of ' + totalPages + '</span>';
    for (var i = 1; i <= totalPages; i++) {
        html += '<button class="pg-btn' + (i === currentPage ? ' active' : '') + '" onclick="goPage(' + i + ')">' + i + '</button>';
    }
    pg.innerHTML = html;
}

function goPage(p) {
    currentPage = p;
    renderTable();
}

// --- EDIT MODAL ---
function openEditModal(id) {
    var s = getStudentById(id);
    if (!s) return;

    document.getElementById('editId').value        = s.id;
    document.getElementById('editIdDisplay').value = s.id;
    document.getElementById('editName').value      = s.name;
    document.getElementById('editEmail').value     = s.email;
    document.getElementById('editPhone').value     = s.phone || '';
    document.getElementById('editDept').value      = s.dept;
    document.getElementById('editYear').value      = s.year || 'FE';
    document.getElementById('editMarks').value     = s.marks;
    document.getElementById('editStatus').value    = s.status;
    document.getElementById('editAddress').value   = s.address || '';

    document.getElementById('editModal').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
}

function saveEdit() {
    var id     = document.getElementById('editId').value;
    var name   = document.getElementById('editName').value.trim();
    var email  = document.getElementById('editEmail').value.trim();
    var marks  = document.getElementById('editMarks').value;

    if (!name || !email) {
        showToast('Name and Email are required.', 'error');
        return;
    }

    if (parseInt(marks) < 0 || parseInt(marks) > 100) {
        showToast('Marks must be between 0 and 100.', 'error');
        return;
    }

    var s = getStudentById(id);
    s.name    = name;
    s.email   = email;
    s.phone   = document.getElementById('editPhone').value.trim();
    s.dept    = document.getElementById('editDept').value;
    s.year    = document.getElementById('editYear').value;
    s.marks   = marks;
    s.status  = document.getElementById('editStatus').value;
    s.address = document.getElementById('editAddress').value.trim();

    updateStudent(s);
    closeEditModal();
    renderTable();
    showToast('Student updated successfully!', 'success');
}

// --- DELETE MODAL ---
function openDeleteModal(id, name) {
    deleteTargetId = id;
    document.getElementById('deleteStudentName').textContent = name;
    document.getElementById('deleteModal').classList.add('show');
}

function closeDeleteModal() {
    deleteTargetId = null;
    document.getElementById('deleteModal').classList.remove('show');
}

function confirmDelete() {
    if (!deleteTargetId) return;
    deleteStudentById(deleteTargetId);
    closeDeleteModal();
    renderTable();
    showToast('Student deleted.', 'error');
}

// close modals on overlay click
document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) closeEditModal();
});
document.getElementById('deleteModal').addEventListener('click', function(e) {
    if (e.target === this) closeDeleteModal();
});

// export filtered data to CSV
function exportCSV() {
    var data = getFiltered();
    if (data.length === 0) { showToast('No data to export.', 'error'); return; }

    var headers = ['ID','Name','Email','Phone','Department','Year','Marks','Grade','Status','Added On'];
    var rows = data.map(function(s) {
        return [s.id, s.name, s.email, s.phone, s.dept, s.year, s.marks, getGrade(s.marks), s.status, s.addedOn || ''].join(',');
    });

    var csv = [headers.join(',')].concat(rows).join('\n');
    var a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'students.csv';
    a.click();
    showToast('CSV exported!', 'success');
}

// initial render
renderTable();
