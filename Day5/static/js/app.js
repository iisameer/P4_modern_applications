// ============================================
// EMPLOYEE MANAGEMENT SYSTEM - JAVASCRIPT
// ============================================

const API_URL = 'http://localhost:8000/api/employees/';

// State Management
let employees = [];
let currentEditId = null;
let currentDeleteId = null;

// DOM Elements
const employeeForm = document.getElementById('employeeForm');
const editForm = document.getElementById('editForm');
const employeesTableBody = document.getElementById('employeesTableBody');
const statusMessage = document.getElementById('statusMessage');
const loadingSpinner = document.getElementById('loadingSpinner');
const emptyState = document.getElementById('emptyState');
const tableWrapper = document.getElementById('tableWrapper');
const totalEmployeesSpan = document.getElementById('totalEmployees');
const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');

// Modal Elements
const editModal = document.getElementById('editModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const updateBtn = document.getElementById('updateBtn');

const deleteModal = document.getElementById('deleteModal');
const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('App initialized');
    loadEmployees();
    
    // Form Submit
    employeeForm.addEventListener('submit', handleAddEmployee);
    editForm.addEventListener('submit', handleUpdateEmployee);
    
    // Search
    searchInput.addEventListener('input', handleSearch);
    
    // Refresh Button
    refreshBtn.addEventListener('click', loadEmployees);
    
    // Modal Close Buttons
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelBtn.addEventListener('click', closeEditModal);
    closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    
    // Confirm Delete
    confirmDeleteBtn.addEventListener('click', handleDelete);
});

// ============================================
// LOAD EMPLOYEES FROM API
// ============================================

async function loadEmployees() {
    try {
        showLoadingSpinner(true);
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        employees = data.data || [];
        
        console.log('Employees loaded:', employees);
        renderEmployees(employees);
        updateStats();
        showLoadingSpinner(false);
        
    } catch (error) {
        console.error('Error loading employees:', error);
        showStatus('Error loading employees. Please try again.', 'error');
        showLoadingSpinner(false);
    }
}

// ============================================
// RENDER EMPLOYEES TABLE
// ============================================

function renderEmployees(list) {
    employeesTableBody.innerHTML = '';
    
    if (list.length === 0) {
        tableWrapper.style.display = 'none';
        emptyState.style.display = 'flex';
        return;
    }
    
    tableWrapper.style.display = 'block';
    emptyState.style.display = 'none';
    
    list.forEach(employee => {
        const row = createEmployeeRow(employee);
        employeesTableBody.appendChild(row);
    });
}

function createEmployeeRow(employee) {
    const row = document.createElement('tr');
    
    row.innerHTML = `
        <td>${employee.id}</td>
        <td>${escapeHtml(employee.name)}</td>
        <td>${employee.age}</td>
        <td>$${formatSalary(employee.salary)}</td>
        <td>${escapeHtml(employee.designation)}</td>
        <td>
            <div class="action-buttons">
                <button class="btn-edit" onclick="openEditModal(${employee.id})">
                    ✏️ Edit
                </button>
                <button class="btn-delete" onclick="openDeleteModal(${employee.id})">
                    🗑️ Delete
                </button>
            </div>
        </td>
    `;
    
    return row;
}

// ============================================
// ADD NEW EMPLOYEE
// ============================================

async function handleAddEmployee(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearFormErrors('');
    
    // Get form data
    const name = document.getElementById('name').value.trim();
    const age = parseInt(document.getElementById('age').value);
    const salary = parseFloat(document.getElementById('salary').value);
    const designation = document.getElementById('designation').value;
    
    // Validate
    if (!validateForm(name, age, salary, designation)) {
        return;
    }
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                age,
                salary,
                designation
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            if (data.details) {
                displayValidationErrors(data.details, '');
            } else {
                showStatus(data.error || 'Error creating employee', 'error');
            }
            return;
        }
        
        showStatus(`✅ Employee "${name}" added successfully!`, 'success');
        employeeForm.reset();
        loadEmployees();
        
    } catch (error) {
        console.error('Error adding employee:', error);
        showStatus('Error adding employee. Please try again.', 'error');
    }
}

// ============================================
// EDIT EMPLOYEE - MODAL
// ============================================

function openEditModal(id) {
    const employee = employees.find(e => e.id === id);
    
    if (!employee) {
        showStatus('Employee not found', 'error');
        return;
    }
    
    currentEditId = id;
    
    // Populate form
    document.getElementById('editId').value = employee.id;
    document.getElementById('editName').value = employee.name;
    document.getElementById('editAge').value = employee.age;
    document.getElementById('editSalary').value = employee.salary;
    document.getElementById('editDesignation').value = employee.designation;
    
    clearFormErrors('edit');
    editModal.classList.add('show');
    
    console.log('Edit modal opened for employee:', employee);
}

function closeEditModal() {
    editModal.classList.remove('show');
    currentEditId = null;
}

async function handleUpdateEmployee(e) {
    e.preventDefault();
    
    clearFormErrors('edit');
    
    const id = parseInt(document.getElementById('editId').value);
    const name = document.getElementById('editName').value.trim();
    const age = parseInt(document.getElementById('editAge').value);
    const salary = parseFloat(document.getElementById('editSalary').value);
    const designation = document.getElementById('editDesignation').value;
    
    // Validate
    if (!validateForm(name, age, salary, designation, 'edit')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                age,
                salary,
                designation
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            if (data.details) {
                displayValidationErrors(data.details, 'edit');
            } else {
                showStatus(data.error || 'Error updating employee', 'error');
            }
            return;
        }
        
        showStatus(`✅ Employee updated successfully!`, 'success');
        closeEditModal();
        loadEmployees();
        
    } catch (error) {
        console.error('Error updating employee:', error);
        showStatus('Error updating employee. Please try again.', 'error');
    }
}

// ============================================
// DELETE EMPLOYEE - MODAL
// ============================================

function openDeleteModal(id) {
    const employee = employees.find(e => e.id === id);
    
    if (!employee) {
        showStatus('Employee not found', 'error');
        return;
    }
    
    currentDeleteId = id;
    
    document.getElementById('deleteEmployeeInfo').textContent = 
        `${employee.name} (ID: ${employee.id}) - ${employee.designation}`;
    
    deleteModal.classList.add('show');
    
    console.log('Delete modal opened for employee:', employee);
}

function closeDeleteModal() {
    deleteModal.classList.remove('show');
    currentDeleteId = null;
}

async function handleDelete() {
    if (!currentDeleteId) {
        showStatus('No employee selected', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}${currentDeleteId}/`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            showStatus('Error deleting employee', 'error');
            return;
        }
        
        showStatus('✅ Employee deleted successfully!', 'success');
        closeDeleteModal();
        loadEmployees();
        
    } catch (error) {
        console.error('Error deleting employee:', error);
        showStatus('Error deleting employee. Please try again.', 'error');
    }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        renderEmployees(employees);
        return;
    }
    
    const filtered = employees.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm) ||
        employee.designation.toLowerCase().includes(searchTerm) ||
        employee.id.toString().includes(searchTerm)
    );
    
    renderEmployees(filtered);
}

// ============================================
// VALIDATION
// ============================================

function validateForm(name, age, salary, designation, prefix = '') {
    let isValid = true;
    
    // Name validation
    if (!name || name.length < 2) {
        showFieldError('name', 'Name must be at least 2 characters', prefix);
        isValid = false;
    } else if (name.length > 100) {
        showFieldError('name', 'Name must not exceed 100 characters', prefix);
        isValid = false;
    }
    
    // Age validation
    if (!age || age < 0 || age > 100) {
        showFieldError('age', 'Age must be between 0 and 100', prefix);
        isValid = false;
    }
    
    // Salary validation
    if (salary === null || salary === '' || salary < 0) {
        showFieldError('salary', 'Salary must be a positive number', prefix);
        isValid = false;
    }
    
    // Designation validation
    if (!designation) {
        showFieldError('designation', 'Please select a designation', prefix);
        isValid = false;
    }
    
    return isValid;
}

function showFieldError(fieldName, message, prefix = '') {
    const errorElement = document.getElementById(`${prefix}${fieldName}Error`);
    const inputElement = document.getElementById(`${prefix}${fieldName}`);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
    
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

function clearFormErrors(prefix = '') {
    const fields = ['name', 'age', 'salary', 'designation'];
    
    fields.forEach(field => {
        const errorElement = document.getElementById(`${prefix}${field}Error`);
        const inputElement = document.getElementById(`${prefix}${field}`);
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.classList.remove('show');
        }
        
        if (inputElement) {
            inputElement.classList.remove('error');
        }
    });
}

function displayValidationErrors(errors, prefix = '') {
    for (const field in errors) {
        const messages = errors[field];
        const message = messages[0] || 'Invalid input';
        showFieldError(field, message, prefix);
    }
}

// ============================================
// UI HELPERS
// ============================================

function showLoadingSpinner(show) {
    if (show) {
        loadingSpinner.style.display = 'flex';
        tableWrapper.style.display = 'none';
        emptyState.style.display = 'none';
    } else {
        loadingSpinner.style.display = 'none';
    }
}

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message show ${type}`;
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        statusMessage.classList.remove('show');
    }, 5000);
}

function updateStats() {
    totalEmployeesSpan.textContent = employees.length;
}

function formatSalary(salary) {
    return new Intl.NumberFormat('en-US').format(salary);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// ERROR HANDLING
// ============================================

window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showStatus('An unexpected error occurred', 'error');
});

// Close modals on outside click
document.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

// Log app ready
console.log('Employee Management System Ready');
console.log('API URL:', API_URL);
