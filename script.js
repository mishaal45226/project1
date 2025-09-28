document.addEventListener('DOMContentLoaded', () => {
    console.log('script.js loaded');

    // Predefined admin credentials
    const adminCredentials = {
        email: 'mishaal@gmail.com',
        password: 'Admin123'
    };

    // Initialize localStorage
    const initializeStorage = () => {
        try {
            if (!localStorage.getItem('users')) {
                localStorage.setItem('users', JSON.stringify([]));
            }
            if (!localStorage.getItem('donations')) {
                localStorage.setItem('donations', JSON.stringify([]));
            }
            if (!localStorage.getItem('volunteers')) {
                localStorage.setItem('volunteers', JSON.stringify([]));
            }
            if (!localStorage.getItem('aidRequests')) {
                localStorage.setItem('aidRequests', JSON.stringify([]));
            }
            if (!localStorage.getItem('notifiedRejections')) {
                localStorage.setItem('notifiedRejections', JSON.stringify([]));
            }
            console.log('localStorage initialized');
        } catch (error) {
            console.error('Error initializing localStorage:', error);
            alert('Failed to initialize storage. Please try again.');
        }
    };
    initializeStorage();

    // Generate UUID for unique IDs
    const generateUUID = () => {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    };

    // Restrict access to pages requiring login
    const restrictAccess = () => {
        const loggedInUser = localStorage.getItem('loggedInUser');
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        console.log('Checking access: loggedInUser=', loggedInUser, 'currentPage=', currentPage);
        if (!loggedInUser && (currentPage === 'donate.html' || currentPage === 'aid.html' || currentPage === 'volunteer.html' || currentPage === 'user-dashboard.html' || currentPage === 'admin.html')) {
            alert('Please log in to access this feature.');
            window.location.href = 'login.html';
            return false;
        }
        if (currentPage === 'admin.html' && localStorage.getItem('isAdmin') !== 'true') {
            alert('Admin access required.');
            window.location.href = 'index.html';
            return false;
        }
        return true;
    };

    // Update Navigation Bar
    const updateNavigation = () => {
        const navLinks = document.getElementById('nav-links');
        if (!navLinks) {
            console.warn('Navigation links with id="nav-links" not found');
            return;
        }
        const loggedInUser = localStorage.getItem('loggedInUser');
        const isAdmin = localStorage.getItem('isAdmin') === 'true';
        console.log('Updating navigation: loggedInUser=', loggedInUser, 'isAdmin=', isAdmin);

        try {
            if (loggedInUser) {
                navLinks.innerHTML = `
                    <li><a href="index.html">Home</a></li>
                    <li><a href="about.html">About</a></li>
                    <li><a href="donate.html">Donate</a></li>
                    <li><a href="volunteer.html">Volunteer</a></li>
                    <li><a href="${isAdmin ? 'admin.html' : 'user-dashboard.html'}">${isAdmin ? 'Admin Dashboard' : 'Dashboard'}</a></li>
                    <li><a href="#" id="logout">Logout</a></li>
                `;
            } else {
                navLinks.innerHTML = `
                    <li><a href="index.html">Home</a></li>
                    <li><a href="about.html">About</a></li>
                    <li><a href="donate.html">Donate</a></li>
                    <li><a href="volunteer.html">Volunteer</a></li>
                    <li><a href="register.html">Register</a></li>
                    <li><a href="login.html">Login</a></li>
                `;
            }

            const logoutLink = document.getElementById('logout');
            if (logoutLink) {
                logoutLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('Logout link clicked');
                    localStorage.removeItem('loggedInUser');
                    localStorage.removeItem('isAdmin');
                    alert('Logged out successfully!');
                    window.location.href = 'logout.html';
                });
                console.log('Logout listener attached');
            }
        } catch (error) {
            console.error('Error updating navigation:', error);
        }
    };

    // Check login status and update navigation
    console.log('Calling updateNavigation');
    updateNavigation();
    console.log('Calling restrictAccess');
    if (!restrictAccess()) return;

    // Handle Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        console.log('Login form found');
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email');
            const password = document.getElementById('password');
            if (!email || !password) {
                console.error('Login form fields missing:', { email: !!email, password: !!password });
                alert('Login form fields missing.');
                return;
            }
            const emailValue = email.value;
            const passwordValue = password.value;
            console.log('Login attempt: email=', emailValue);

            try {
                if (emailValue === adminCredentials.email && passwordValue === adminCredentials.password) {
                    localStorage.setItem('loggedInUser', emailValue);
                    localStorage.setItem('isAdmin', 'true');
                    alert('Admin login successful!');
                    window.location.href = 'admin.html';
                } else {
                    const users = JSON.parse(localStorage.getItem('users') || '[]');
                    const user = users.find(u => u.email === emailValue && u.password === passwordValue);
                    if (user) {
                        localStorage.setItem('loggedInUser', emailValue);
                        localStorage.setItem('isAdmin', 'false');
                        alert('Login successful!');
                        window.location.href = 'user-dashboard.html';
                    } else {
                        alert('Invalid email or password.');
                    }
                }
                updateNavigation();
            } catch (error) {
                console.error('Error during login:', error);
                alert('Login failed. Please try again.');
            }
        });
    }

    // Handle Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        console.log('Register form found');
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('r-name');
            const email = document.getElementById('r-email');
            const password = document.getElementById('r-password');
            const confirmPassword = document.getElementById('r-confirm-password');
            if (!name || !email || !password || !confirmPassword) {
                console.error('Register form fields missing:', {
                    name: !!name,
                    email: !!email,
                    password: !!password,
                    confirmPassword: !!confirmPassword
                });
                alert('Form fields missing. Please check if name, email, password, and confirm password fields are present.');
                return;
            }
            const nameValue = name.value;
            const emailValue = email.value;
            const passwordValue = password.value;
            const confirmPasswordValue = confirmPassword.value;
            console.log('Register attempt: email=', emailValue);

            if (passwordValue !== confirmPasswordValue) {
                alert('Passwords do not match.');
                return;
            }

            try {
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                if (users.find(u => u.email === emailValue)) {
                    alert('Email already registered.');
                    return;
                }
                users.push({ name: nameValue, email: emailValue, password: passwordValue });
                localStorage.setItem('users', JSON.stringify(users));
                alert('Registration successful! Please log in.');
                window.location.href = 'login.html';
            } catch (error) {
                console.error('Error during registration:', error);
                alert('Registration failed. Please try again.');
            }
        });
    }

    // Handle Donate Form
    const donateForm = document.getElementById('donate-form');
    if (donateForm) {
        console.log('Donate form found');
        donateForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name');
            const email = document.getElementById('email');
            const amount = document.getElementById('amount');
            const payment = document.getElementById('payment');
            if (!name || !email || !amount || !payment) {
                alert('Donation form fields missing.');
                return;
            }
            const nameValue = name.value;
            const emailValue = email.value;
            const amountValue = amount.value;
            const paymentValue = payment.value;
            console.log('Donation attempt: email=', emailValue, 'amount=', amountValue);

            try {
                const donations = JSON.parse(localStorage.getItem('donations') || '[]');
                donations.push({ id: generateUUID(), name: nameValue, email: emailValue, amount: amountValue, payment: paymentValue, status: 'Pending' });
                localStorage.setItem('donations', JSON.stringify(donations));
                alert('Donation submitted successfully!');
                donateForm.reset();
            } catch (error) {
                console.error('Error submitting donation:', error);
                alert('Donation submission failed. Please try again.');
            }
        });
    }

    // Handle Volunteer Form
    const volunteerForm = document.getElementById('volunteer-form');
    if (volunteerForm) {
        console.log('Volunteer form found');
        volunteerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name');
            const email = document.getElementById('email');
            const skills = document.getElementById('skills');
            if (!name || !email || !skills) {
                alert('Volunteer form fields missing.');
                return;
            }
            const nameValue = name.value;
            const emailValue = email.value;
            const skillsValue = skills.value;
            console.log('Volunteer attempt: email=', emailValue);

            try {
                const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
                volunteers.push({ id: generateUUID(), name: nameValue, email: emailValue, skills: skillsValue, status: 'Pending' });
                localStorage.setItem('volunteers', JSON.stringify(volunteers));
                alert('Volunteer application submitted successfully!');
                volunteerForm.reset();
            } catch (error) {
                console.error('Error submitting volunteer application:', error);
                alert('Volunteer submission failed. Please try again.');
            }
        });
    }

    // Handle Aid Request Form
    const aidForm = document.getElementById('aid-form');
    if (aidForm) {
        console.log('Aid form found');
        aidForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('a-name');
            const description = document.getElementById('description');
            if (!name || !description) {
                alert('Aid form fields missing.');
                return;
            }
            const nameValue = name.value;
            const descriptionValue = description.value;
            console.log('Aid request attempt: name=', nameValue);

            try {
                const aidRequests = JSON.parse(localStorage.getItem('aidRequests') || '[]');
                const loggedInUser = localStorage.getItem('loggedInUser');
                aidRequests.push({ id: generateUUID(), name: nameValue, email: loggedInUser, description: descriptionValue, status: 'pending' });
                localStorage.setItem('aidRequests', JSON.stringify(aidRequests));
                alert('Aid request submitted successfully!');
                aidForm.reset();
            } catch (error) {
                console.error('Error submitting aid request:', error);
                alert('Aid request failed. Please try again.');
            }
        });
    }

    // Display User Dashboard
    const donationsListUser = document.getElementById('donations-list-user');
    const volunteersListUser = document.getElementById('volunteers-list-user');
    const aidRequestsListUser = document.getElementById('aid-requests-list-user');
    const userDashboardActions = document.getElementById('user-dashboard-actions');

    if (donationsListUser || volunteersListUser || aidRequestsListUser) {
        console.log('User dashboard elements found');
        try {
            const loggedInUser = localStorage.getItem('loggedInUser');
            console.log('Logged-in user:', loggedInUser);
            const donations = JSON.parse(localStorage.getItem('donations') || '[]').filter(d => d.email === loggedInUser);
            const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]').filter(v => v.email === loggedInUser);
            const aidRequests = JSON.parse(localStorage.getItem('aidRequests') || '[]').filter(a => a.email === loggedInUser);
            console.log('User Donations:', donations);
            console.log('User Volunteers:', volunteers);
            console.log('User Aid Requests:', aidRequests);

            if (donationsListUser) {
                donationsListUser.innerHTML = donations.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${donations.map(d => `
                                    <tr>
                                        <td>${d.name}</td>
                                        <td>${d.email}</td>
                                        <td>$${d.amount}</td>
                                        <td>${d.payment}</td>
                                        <td>${d.status}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No donations found.</p>';
            }

            if (volunteersListUser) {
                volunteersListUser.innerHTML = volunteers.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Skills</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${volunteers.map(v => `
                                    <tr>
                                        <td>${v.name}</td>
                                        <td>${v.email}</td>
                                        <td>${v.skills}</td>
                                        <td>${v.status}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No volunteer applications found.</p>';
            }

            if (aidRequestsListUser) {
                aidRequestsListUser.innerHTML = aidRequests.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${aidRequests.map(a => `
                                    <tr>
                                        <td>${a.name}</td>
                                        <td>${a.email}</td>
                                        <td>${a.description}</td>
                                        <td>${a.status}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No aid requests found.</p>';
            }

            if (userDashboardActions && (donations.length || volunteers.length || aidRequests.length)) {
                userDashboardActions.innerHTML = `
                    <button id="clear-user-data" class="action-button">Clear Dashboard Data</button>
                `;
                const clearUserDataButton = document.getElementById('clear-user-data');
                if (clearUserDataButton) {
                    clearUserDataButton.addEventListener('click', () => {
                        if (confirm('Are you sure you want to clear your dashboard data? This action cannot be undone.')) {
                            clearDashboardData(false);
                        }
                    });
                }
            }
        } catch (error) {
            console.error('Error displaying user dashboard:', error);
        }
    }

    // Display Admin Dashboard
    const donationsList = document.getElementById('donations-list');
    const volunteersList = document.getElementById('volunteers-list');
    const aidRequestsList = document.getElementById('aid-requests-list');
    const adminDashboardActions = document.getElementById('admin-dashboard-actions');

    if (donationsList || volunteersList || aidRequestsList) {
        console.log('Admin dashboard elements found');
        try {
            const donations = JSON.parse(localStorage.getItem('donations') || '[]');
            const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
            const aidRequests = JSON.parse(localStorage.getItem('aidRequests') || '[]');
            console.log('Admin Donations:', donations);
            console.log('Admin Volunteers:', volunteers);
            console.log('Admin Aid Requests:', aidRequests);

            if (donationsList) {
                console.log('Rendering donations list');
                donationsList.innerHTML = donations.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${donations.map(d => `
                                    <tr>
                                        <td>${d.name}</td>
                                        <td>${d.email}</td>
                                        <td>$${d.amount}</td>
                                        <td>${d.payment}</td>
                                        <td>${d.status}</td>
                                        <td class="actions">
                                            ${d.status === 'Pending' ? `
                                                <button class="action-button" onclick="approve('${d.id}', 'donations', 'Approved')">Approve</button>
                                                <button class="action-button reject" onclick="reject('${d.id}', 'donations', 'Rejected')">Reject</button>
                                            ` : ''}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No donations found.</p>';
            } else {
                console.warn('Donations list element not found');
            }

            if (volunteersList) {
                console.log('Rendering volunteers list');
                volunteersList.innerHTML = volunteers.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Skills</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${volunteers.map(v => `
                                    <tr>
                                        <td>${v.name}</td>
                                        <td>${v.email}</td>
                                        <td>${v.skills}</td>
                                        <td>${v.status}</td>
                                        <td class="actions">
                                            ${v.status === 'Pending' ? `
                                                <button class="action-button" onclick="approve('${v.id}', 'volunteers', 'Approved')">Approve</button>
                                                <button class="action-button reject" onclick="reject('${v.id}', 'volunteers', 'Rejected')">Reject</button>
                                            ` : ''}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No volunteer applications found.</p>';
            } else {
                console.warn('Volunteers list element not found');
            }

            if (aidRequestsList) {
                console.log('Rendering aid requests list');
                aidRequestsList.innerHTML = aidRequests.length ? `
                    <div class="dashboard-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${aidRequests.map(a => `
                                    <tr>
                                        <td>${a.name}</td>
                                        <td>${a.email}</td>
                                        <td>${a.description}</td>
                                        <td>${a.status}</td>
                                        <td class="actions">
                                            ${a.status === 'pending' ? `
                                                <button class="action-button" onclick="approve('${a.id}', 'aidRequests', 'accepted')">Approve</button>
                                                <button class="action-button reject" onclick="reject('${a.id}', 'aidRequests', 'rejected')">Reject</button>
                                            ` : ''}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="no-data">No aid requests found.</p>';
            } else {
                console.warn('Aid requests list element not found');
            }

            if (adminDashboardActions && (donations.length || volunteers.length || aidRequests.length)) {
                console.log('Rendering admin dashboard actions');
                adminDashboardActions.innerHTML = `
                    <button id="clear-admin-data" class="action-button">Clear All Dashboard Data</button>
                `;
                const clearAdminDataButton = document.getElementById('clear-admin-data');
                if (clearAdminDataButton) {
                    clearAdminDataButton.addEventListener('click', () => {
                        if (confirm('Are you sure you want to clear all dashboard data? This will remove all users, donations, volunteers, and aid requests and cannot be undone.')) {
                            clearDashboardData(true);
                        }
                    });
                }
            } else {
                console.log('No admin dashboard actions rendered; no data or element missing');
            }
        } catch (error) {
            console.error('Error displaying admin dashboard:', error);
        }
    } else {
        console.warn('No admin dashboard elements found (donations-list, volunteers-list, aid-requests-list)');
    }

    // Approve/Reject Functions
    window.approve = (id, type, status) => {
        try {
            const items = JSON.parse(localStorage.getItem(type) || '[]');
            const item = items.find(i => i.id === id);
            if (item) {
                item.status = status;
                localStorage.setItem(type, JSON.stringify(items));
                alert(`${type.charAt(0).toUpperCase() + type.slice(1)} ${status.toLowerCase()}!`);
                window.location.reload();
            }
        } catch (error) {
            console.error(`Error approving ${type}:`, error);
            alert(`Failed to approve ${type}. Please try again.`);
        }
    };

    window.reject = (id, type, status) => {
        try {
            const items = JSON.parse(localStorage.getItem(type) || '[]');
            const item = items.find(i => i.id === id);
            if (item) {
                item.status = status;
                localStorage.setItem(type, JSON.stringify(items));
                alert(`${type.charAt(0).toUpperCase() + type.slice(1)} rejected!`);
                window.location.reload();
            }
        } catch (error) {
            console.error(`Error rejecting ${type}:`, error);
            alert(`Failed to reject ${type}. Please try again.`);
        }
    };

    // Clear Dashboard Data
    window.clearDashboardData = (isAdmin) => {
        try {
            if (isAdmin) {
                // Admin: Clear all data
                localStorage.removeItem('users');
                localStorage.removeItem('donations');
                localStorage.removeItem('volunteers');
                localStorage.removeItem('aidRequests');
                localStorage.removeItem('notifiedRejections');
                localStorage.removeItem('loggedInUser');
                localStorage.removeItem('isAdmin');
                initializeStorage();
                alert('All dashboard data cleared successfully!');
                window.location.href = 'index.html';
            } else {
                // User: Clear only their own data
                const loggedInUser = localStorage.getItem('loggedInUser');
                if (!loggedInUser) {
                    alert('No user logged in.');
                    return;
                }

                // Filter out user's data
                const donations = JSON.parse(localStorage.getItem('donations') || '[]').filter(d => d.email !== loggedInUser);
                const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]').filter(v => v.email !== loggedInUser);
                const aidRequests = JSON.parse(localStorage.getItem('aidRequests') || '[]').filter(a => a.email !== loggedInUser);
                const users = JSON.parse(localStorage.getItem('users') || '[]').filter(u => u.email !== loggedInUser);
                const notifiedRejections = JSON.parse(localStorage.getItem('notifiedRejections') || '[]').filter(id => {
                    const request = JSON.parse(localStorage.getItem('aidRequests') || '[]').find(a => a.id === id);
                    return !request || request.email !== loggedInUser;
                });

                // Update localStorage
                localStorage.setItem('donations', JSON.stringify(donations));
                localStorage.setItem('volunteers', JSON.stringify(volunteers));
                localStorage.setItem('aidRequests', JSON.stringify(aidRequests));
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('notifiedRejections', JSON.stringify(notifiedRejections));
                localStorage.removeItem('loggedInUser');
                localStorage.removeItem('isAdmin');

                alert('Your dashboard data cleared successfully!');
                window.location.href = 'index.html';
            }
        } catch (error) {
            console.error('Error clearing dashboard data:', error);
            alert('Failed to clear dashboard data. Please try again.');
        }
    };

    // Check for Rejected Aid Requests
    const checkRejectedAidRequests = () => {
        try {
            const loggedInUser = localStorage.getItem('loggedInUser');
            if (!loggedInUser) return;

            const aidRequests = JSON.parse(localStorage.getItem('aidRequests') || '[]');
            const notifiedRejections = JSON.parse(localStorage.getItem('notifiedRejections') || '[]');
            const rejectedRequests = aidRequests.filter(a => a.email === loggedInUser && a.status === 'rejected' && !notifiedRejections.includes(a.id));

            rejectedRequests.forEach(request => {
                alert(`Your aid request "${request.description}" has been rejected.`);
                notifiedRejections.push(request.id);
            });

            localStorage.setItem('notifiedRejections', JSON.stringify(notifiedRejections));
        } catch (error) {
            console.error('Error checking rejected aid requests:', error);
        }
    };
    console.log('Checking for rejected aid requests');
    checkRejectedAidRequests();

    // Handle Subscription Form
    const subscribeButton = document.querySelector('.signup-box button');
    const subscribeInput = document.querySelector('.signup-box input[type="email"]');
    if (subscribeButton && subscribeInput) {
        console.log('Subscription form found');
        subscribeButton.addEventListener('click', () => {
            const email = subscribeInput.value;
            if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert('Subscribed successfully!');
                subscribeInput.value = '';
            } else {
                alert('Please enter a valid email address.');
            }
        });
    }
});