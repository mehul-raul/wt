// add_student.js - logic for add_student.html

// update grade preview when marks input changes
document.getElementById('smarks').addEventListener('input', function() {
    var val = parseInt(this.value);
    var preview = document.getElementById('gradePreview');
    var msg     = document.getElementById('gradeMsg');

    if (isNaN(val) || this.value === '') {
        preview.textContent = '--';
        preview.className = '';
        msg.textContent = 'Enter marks to see grade.';
        msg.style.color = '#888';
        return;
    }

    if (val < 0 || val > 100) {
        preview.textContent = '??';
        msg.textContent = 'Marks must be between 0 and 100.';
        msg.style.color = 'red';
        return;
    }

    var g = getGrade(val);
    preview.textContent = g;
    preview.className = 'grade-' + g;

    var msgs = { A: 'Distinction - Excellent!', B: 'First Class - Good.', C: 'Pass - Average.', F: 'Fail - Below passing.' };
    msg.textContent = msgs[g];
    msg.style.color = g === 'F' ? '#dc3545' : g === 'A' ? '#28a745' : '#555';
});

// auto fill ID
function autoFillId() {
    var newId = generateId();
    document.getElementById('sid').value = newId;
    document.getElementById('autoIdInfo').textContent = 'Suggested: ' + newId;
}

// clear all form fields
function clearForm() {
    document.getElementById('sid').value      = '';
    document.getElementById('sname').value    = '';
    document.getElementById('semail').value   = '';
    document.getElementById('sphone').value   = '';
    document.getElementById('sdob').value     = '';
    document.getElementById('saddress').value = '';
    document.getElementById('sdept').value    = '';
    document.getElementById('syear').value    = '';
    document.getElementById('smarks').value   = '';
    document.getElementById('sstatus').value  = 'Active';
    document.getElementById('gradePreview').textContent = '--';
    document.getElementById('gradeMsg').textContent = 'Enter marks to see grade.';
    document.getElementById('autoIdInfo').textContent = '';
}

// validate and save the form
function submitForm() {
    var id      = document.getElementById('sid').value.trim();
    var name    = document.getElementById('sname').value.trim();
    var email   = document.getElementById('semail').value.trim();
    var phone   = document.getElementById('sphone').value.trim();
    var dob     = document.getElementById('sdob').value;
    var address = document.getElementById('saddress').value.trim();
    var dept    = document.getElementById('sdept').value;
    var year    = document.getElementById('syear').value;
    var marks   = document.getElementById('smarks').value.trim();
    var status  = document.getElementById('sstatus').value;

    // basic validation
    if (!id) {
        showToast('Student ID is required.', 'error');
        document.getElementById('sid').focus();
        return;
    }

    if (!name) {
        showToast('Student name is required.', 'error');
        document.getElementById('sname').focus();
        return;
    }

    if (!email) {
        showToast('Email address is required.', 'error');
        document.getElementById('semail').focus();
        return;
    }

    // simple email check
    if (!email.includes('@') || !email.includes('.')) {
        showToast('Please enter a valid email address.', 'error');
        return;
    }

    if (!dept) {
        showToast('Please select a department.', 'error');
        return;
    }

    if (marks !== '' && (parseInt(marks) < 0 || parseInt(marks) > 100)) {
        showToast('Marks must be between 0 and 100.', 'error');
        return;
    }

    // check for duplicate id
    if (idExists(id)) {
        showToast('Student ID "' + id + '" already exists!', 'error');
        document.getElementById('sid').focus();
        return;
    }

    // build student object
    var newStudent = {
        id:      id,
        name:    name,
        email:   email,
        phone:   phone,
        dob:     dob,
        address: address,
        dept:    dept,
        year:    year,
        marks:   marks || '0',
        status:  status,
        addedOn: getTodayDate()
    };

    // load existing, push new, save
    var students = loadStudents();
    students.push(newStudent);
    saveStudents(students);

    showToast('Student added successfully!', 'success');
    clearForm();

    // redirect to students page after 1.5 seconds
    setTimeout(function() {
        window.location.href = 'students.html';
    }, 1500);
}

// auto-generate id on page load
autoFillId();
