document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const body = document.body;
    const authContainer = document.getElementById('authContainer');
    const appContainer = document.getElementById('appContainer');
    const loginCard = document.getElementById('loginCard');
    const signupCard = document.getElementById('signupCard');
    
    const calculatorPage = document.getElementById('calculatorPage');
    const profilePage = document.getElementById('profilePage');
    
    const calculatorCard = document.getElementById('calculatorCard');
    const resultCard = document.getElementById('resultCard');
    const totalScoreEl = document.getElementById('totalScore');
    const averageScoreEl = document.getElementById('averageScore');
    const finalGradeEl = document.getElementById('finalGrade');
    const scienceSubjectsDiv = document.getElementById('science-subjects');
    const socialSubjectsDiv = document.getElementById('social-subjects');
    const tabScience = document.getElementById('tab-science');
    const tabSocial = document.getElementById('tab-social');
    const profileNameEl = document.getElementById('profileName');
    const profileEmailEl = document.getElementById('profileEmail');
    const profilePictureEl = document.getElementById('profilePicture');
    const uploadProfilePicInput = document.getElementById('uploadProfilePic');
    const blueTickEl = document.getElementById('blueTick');
    const darkModeToggle = document.getElementById('darkModeToggle');

    // --- State & Config ---
    const VERIFIED_ACCOUNTS = ['setrosa@gmail.com', 'admin@bac12.com']; // Premium accounts
    let currentStream = 'science';
    let currentUser = { 
        name: '', 
        email: '', 
        profilePic: 'https://placehold.co/128x128/3B82F6/FFFFFF?text=User',
        isVerified: false 
    };

    // --- Event Listeners ---
    uploadProfilePicInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                currentUser.profilePic = e.target.result;
                updateProfileDisplay();
            };
            reader.readAsDataURL(file);
        }
    });

    darkModeToggle.addEventListener('click', () => {
        body.classList.toggle('dark');
        // Save theme preference
        if (body.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            localStorage.setItem('theme', 'light');
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });

    // --- Initial Setup ---
    function applyInitialTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            body.classList.add('dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
    applyInitialTheme();


    // --- Global Functions ---
    window.showSignupForm = (event) => {
        event.preventDefault();
        loginCard.classList.add('hidden');
        signupCard.classList.remove('hidden');
    };

    window.showLoginForm = (event) => {
        event.preventDefault();
        signupCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
    };

    window.handleLogin = (event) => {
        event.preventDefault();
        const email = document.getElementById('loginEmail').value;
        currentUser.email = email;
        currentUser.name = email.split('@')[0];
        currentUser.isVerified = VERIFIED_ACCOUNTS.includes(email);
        updateProfileDisplay();
        authContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        showPage('calculator');
    };

    window.handleSignup = (event) => {
        event.preventDefault();
        const email = document.getElementById('signupEmail').value;
        currentUser.name = document.getElementById('signupName').value;
        currentUser.email = email;
        currentUser.isVerified = VERIFIED_ACCOUNTS.includes(email);
        updateProfileDisplay();
        authContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        showPage('calculator');
    };

    window.handleLogout = () => {
        appContainer.classList.add('hidden');
        authContainer.classList.remove('hidden');
        signupCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
        currentUser = { name: '', email: '', profilePic: 'https://placehold.co/128x128/3B82F6/FFFFFF?text=User', isVerified: false };
        resetCalculator();
    };

    function updateProfileDisplay() {
        profileNameEl.textContent = currentUser.name;
        profileEmailEl.textContent = currentUser.email;
        profilePictureEl.src = currentUser.profilePic;
        if (currentUser.isVerified) {
            blueTickEl.classList.remove('hidden');
        } else {
            blueTickEl.classList.add('hidden');
        }
    }

    window.showPage = (pageName) => {
        document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));

        if (pageName === 'calculator') {
            calculatorPage.classList.remove('hidden');
            document.getElementById('nav-calculator').classList.add('active');
            resetCalculator();
        } else if (pageName === 'profile') {
            profilePage.classList.remove('hidden');
            document.getElementById('nav-profile').classList.add('active');
        }
    };

    // --- Calculator Logic ---
    const coefficients = {
        science: { khmer_sci: 2, math_sci: 4, physics_sci: 2, chemistry_sci: 2, biology_sci: 2, history_sci: 1, foreign_lang_sci: 1 },
        social: { khmer_soc: 4, math_soc: 2, history_soc: 2, geography_soc: 2, moral_soc: 2, earth_soc: 1, foreign_lang_soc: 1 }
    };
    const MAX_TOTAL_SCORE = 1200;

    window.switchStream = (stream) => {
        currentStream = stream;
        if (stream === 'science') {
            scienceSubjectsDiv.classList.remove('hidden');
            socialSubjectsDiv.classList.add('hidden');
            tabScience.classList.add('active');
            tabSocial.classList.remove('active');
        } else {
            scienceSubjectsDiv.classList.add('hidden');
            socialSubjectsDiv.classList.remove('hidden');
            tabScience.classList.remove('active');
            tabSocial.classList.add('active');
        }
        resetCalculator(true);
    };

    window.calculateGrade = () => {
        let totalScore = 0;
        let isInvalidInput = false;
        const currentCoefficients = coefficients[currentStream];
        const activeInputs = document.querySelectorAll(`#${currentStream}-subjects .input-field`);
        activeInputs.forEach(input => {
            const subjectId = input.id;
            const score = parseFloat(input.value);
            const maxScore = parseFloat(input.placeholder);
            if (isNaN(score) || score < 0 || score > maxScore) {
                input.style.borderColor = '#ef4444';
                isInvalidInput = true;
            } else {
                input.style.borderColor = 'transparent';
                totalScore += score * currentCoefficients[subjectId];
            }
        });

        if (isInvalidInput) { return; }

        const average = (totalScore / MAX_TOTAL_SCORE) * 500;
        let grade = '', gradeClass = '';
        
        if (average >= 450) { grade = 'A'; gradeClass = 'grade-A'; } 
        else if (average >= 400) { grade = 'B'; gradeClass = 'grade-B'; } 
        else if (average >= 350) { grade = 'C'; gradeClass = 'grade-C'; } 
        else if (average >= 300) { grade = 'D'; gradeClass = 'grade-D'; } 
        else if (average >= 237.5) { grade = 'E'; gradeClass = 'grade-E'; } 
        else { grade = 'F'; gradeClass = 'grade-F'; }
        
        displayResults(totalScore, average, grade, gradeClass);
    };

    function displayResults(total, avg, grade, gradeClass) {
        totalScoreEl.textContent = total.toFixed(2);
        averageScoreEl.textContent = avg.toFixed(3);
        finalGradeEl.textContent = grade;
        resultCard.className = 'result-card mt-8 ' + gradeClass + ' cursor-pointer';
        calculatorCard.style.display = 'none';
        resultCard.style.display = 'block';
    }

    window.resetCalculator = (isSoftReset = false) => {
        const allInputs = document.querySelectorAll('.input-field');
        allInputs.forEach(input => {
            input.value = '';
            input.style.borderColor = '';
        });
        resultCard.style.display = 'none';
        if (!isSoftReset) {
            calculatorCard.style.display = 'block';
        }
    };
});
