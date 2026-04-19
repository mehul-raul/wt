// =============================================
//   Student Management System - main.js
//   All shared functions and data logic here
// =============================================

// key used to store data in localStorage
var STORAGE_KEY = 'sms_students';

// load students from localStorage
function loadStudents() {
    var data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        return JSON.parse(data);
    }
    return [];
}

// save students array to localStorage
function saveStudents(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

// calculate grade based on marks
function getGrade(marks) {
    var m = parseInt(marks);
    if (m >= 75) return 'A';
    if (m >= 60) return 'B';
    if (m >= 40) return 'C';
    return 'F';
}

// return badge html based on status
function statusBadge(status) {
    if (status === 'Active')   return '<span class="badge badge-active">Active</span>';
    if (status === 'Inactive') return '<span class="badge badge-inactive">Inactive</span>';
    return '<span class="badge badge-pending">Pending</span>';
}

// return grade span html
function gradeHtml(marks) {
    var g = getGrade(marks);
    return '<span class="grade-' + g + '">' + g + '</span>';
}

// show a toast message
// type can be 'success', 'error', 'info'
function showToast(msg, type) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast show ' + (type || 'info');
    setTimeout(function() {
        t.className = 'toast';
    }, 2800);
}

// generate a unique student ID like STU006
function generateId() {
    var students = loadStudents();
    if (students.length === 0) return 'STU001';
    // find max number
    var max = 0;
    students.forEach(function(s) {
        var num = parseInt(s.id.replace('STU', ''));
        if (!isNaN(num) && num > max) max = num;
    });
    var next = max + 1;
    // pad with zeros
    var padded = String(next).padStart(3, '0');
    return 'STU' + padded;
}

// check if student id already exists
function idExists(id) {
    var students = loadStudents();
    for (var i = 0; i < students.length; i++) {
        if (students[i].id === id) return true;
    }
    return false;
}

// delete student by id
function deleteStudentById(id) {
    var students = loadStudents();
    var filtered = students.filter(function(s) { return s.id !== id; });
    saveStudents(filtered);
}

// get student by id
function getStudentById(id) {
    var students = loadStudents();
    for (var i = 0; i < students.length; i++) {
        if (students[i].id === id) return students[i];
    }
    return null;
}

// update a student record
function updateStudent(updatedStudent) {
    var students = loadStudents();
    for (var i = 0; i < students.length; i++) {
        if (students[i].id === updatedStudent.id) {
            students[i] = updatedStudent;
            break;
        }
    }
    saveStudents(students);
}

// format current date as DD/MM/YYYY
function getTodayDate() {
    var d = new Date();
    var day   = String(d.getDate()).padStart(2, '0');
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var year  = d.getFullYear();
    return day + '/' + month + '/' + year;
}

// seed some sample data if localStorage is empty
function seedSampleData() {
    var existing = loadStudents();
    if (existing.length > 0) return; // already has data

    var sample = [
        { id: 'STU001', name: 'Rahul Sharma',    email: 'rahul@example.com',  phone: '9876543210', dept: 'Computer Science',      year: 'BE', marks: '82', status: 'Active',   address: 'Pune',    dob: '2001-03-12', addedOn: '01/01/2025' },
        { id: 'STU002', name: 'Priya Patel',     email: 'priya@example.com',  phone: '9123456780', dept: 'AI & Data Science',      year: 'TE', marks: '67', status: 'Active',   address: 'Mumbai',  dob: '2002-07-21', addedOn: '02/01/2025' },
        { id: 'STU003', name: 'Amit Desai',      email: 'amit@example.com',   phone: '9988776655', dept: 'Electronics',            year: 'SE', marks: '35', status: 'Inactive', address: 'Nagpur',  dob: '2003-01-05', addedOn: '03/01/2025' },
        { id: 'STU004', name: 'Sneha Kulkarni',  email: 'sneha@example.com',  phone: '9871234560', dept: 'Information Technology', year: 'FE', marks: '91', status: 'Active',   address: 'Nashik',  dob: '2004-11-18', addedOn: '04/01/2025' },
        { id: 'STU005', name: 'Vikram Joshi',    email: 'vikram@example.com', phone: '9765432100', dept: 'Mechanical',             year: 'BE', marks: '55', status: 'Pending',  address: 'Solapur', dob: '2001-06-30', addedOn: '05/01/2025' },
        { id: 'STU006', name: 'Anjali Mehta',    email: 'anjali@example.com', phone: '9654321001', dept: 'Civil',                  year: 'TE', marks: '74', status: 'Active',   address: 'Pune',    dob: '2002-09-14', addedOn: '06/01/2025' },
        { id: 'STU007', name: 'Rohan Verma',     email: 'rohan@example.com',  phone: '9543210012', dept: 'Computer Science',       year: 'SE', marks: '48', status: 'Active',   address: 'Aurangabad', dob: '2003-04-22', addedOn: '07/01/2025' },
        { id: 'STU008', name: 'Pooja Nair',      email: 'pooja@example.com',  phone: '9432100123', dept: 'AI & Data Science',      year: 'BE', marks: '88', status: 'Active',   address: 'Pune',    dob: '2001-12-03', addedOn: '08/01/2025' },
    ];

    saveStudents(sample);
}

// run seed on every page load
seedSampleData();
