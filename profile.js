// profile.js - logic for profile.html

// get id from url query param
function getUrlParam(param) {
    var urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

var currentStudentId = getUrlParam('id');
var student = null;

function loadProfile() {
    if (!currentStudentId) {
        showNotFound();
        return;
    }

    student = getStudentById(currentStudentId);

    if (!student) {
        showNotFound();
        return;
    }

    document.getElementById('notFound').style.display     = 'none';
    document.getElementById('profileContent').style.display = 'block';

    // avatar initials
    var initials = student.name.split(' ').map(function(w) { return w[0]; }).join('').substring(0, 2).toUpperCase();
    document.getElementById('avatarCircle').textContent = initials;

    // top card
    document.getElementById('pName').textContent   = student.name;
    document.getElementById('pId').textContent     = student.id;
    document.getElementById('pStatus').innerHTML   = statusBadge(student.status);

    // grade
    var g = getGrade(student.marks);
    var gradeEl = document.getElementById('pGradeBig');
    gradeEl.textContent  = g;
    gradeEl.className    = 'grade-' + g;

    var gradeLabels = { A: 'Distinction', B: 'First Class', C: 'Pass', F: 'Fail' };
    document.getElementById('pGradeLabel').textContent = gradeLabels[g];

    var pct = Math.min(parseInt(student.marks), 100);
    document.getElementById('pMarksBar').style.width = pct + '%';
    document.getElementById('pMarksText').textContent = student.marks + ' / 100 marks';

    // personal details
    document.getElementById('dId').textContent      = student.id;
    document.getElementById('dName').textContent    = student.name;
    document.getElementById('dEmail').textContent   = student.email;
    document.getElementById('dPhone').textContent   = student.phone || 'N/A';
    document.getElementById('dDob').textContent     = student.dob || 'N/A';
    document.getElementById('dAddress').textContent = student.address || 'N/A';

    // academic details
    document.getElementById('dDept').textContent    = student.dept;
    document.getElementById('dYear').textContent    = student.year || 'N/A';
    document.getElementById('dMarks').textContent   = student.marks + ' / 100';
    document.getElementById('dGrade').innerHTML     = gradeHtml(student.marks);
    document.getElementById('dStatus').innerHTML    = statusBadge(student.status);
    document.getElementById('dAddedOn').textContent = student.addedOn || 'N/A';

    // page title
    document.title = student.name + ' - Student Profile';
}

function showNotFound() {
    document.getElementById('notFound').style.display      = 'block';
    document.getElementById('profileContent').style.display = 'none';
}

// open edit modal filled with current student's data
function openEditFromProfile() {
    if (!student) return;

    document.getElementById('editId').value        = student.id;
    document.getElementById('editIdDisplay').value = student.id;
    document.getElementById('editName').value      = student.name;
    document.getElementById('editEmail').value     = student.email;
    document.getElementById('editPhone').value     = student.phone || '';
    document.getElementById('editDept').value      = student.dept;
    document.getElementById('editYear').value      = student.year || 'FE';
    document.getElementById('editMarks').value     = student.marks;
    document.getElementById('editStatus').value    = student.status;

    document.getElementById('editModal').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
}

function saveEdit() {
    var name  = document.getElementById('editName').value.trim();
    var email = document.getElementById('editEmail').value.trim();
    var marks = document.getElementById('editMarks').value;

    if (!name || !email) {
        showToast('Name and Email are required.', 'error');
        return;
    }

    if (parseInt(marks) < 0 || parseInt(marks) > 100) {
        showToast('Marks must be between 0 and 100.', 'error');
        return;
    }

    student.name   = name;
    student.email  = email;
    student.phone  = document.getElementById('editPhone').value.trim();
    student.dept   = document.getElementById('editDept').value;
    student.year   = document.getElementById('editYear').value;
    student.marks  = marks;
    student.status = document.getElementById('editStatus').value;

    updateStudent(student);
    closeEditModal();
    loadProfile(); // refresh displayed info
    showToast('Student updated!', 'success');
}

// delete from profile page and redirect
function deleteFromProfile() {
    if (!student) return;
    if (!confirm('Delete "' + student.name + '"? This cannot be undone.')) return;

    deleteStudentById(student.id);
    showToast('Student deleted.', 'error');
    setTimeout(function() {
        window.location.href = 'students.html';
    }, 1200);
}

// close on overlay click
document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) closeEditModal();
});

// run on load
loadProfile();
