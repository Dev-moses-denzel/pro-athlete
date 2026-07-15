function switchForm(formType) {
    var loginForm = document.getElementById("login-form");
    var registerForm = document.getElementById("register-form");
    var loginTab = document.getElementById("tab-login");
    var registerTab = document.getElementById("tab-register");

    if (formType === "login") {
        loginForm.classList.remove("hidden-form");
        registerForm.classList.add("hidden-form");
        loginTab.classList.add("active-tab");
        registerTab.classList.remove("active-tab");
    } else {
        loginForm.classList.add("hidden-form");
        registerForm.classList.remove("hidden-form");
        loginTab.classList.remove("active-tab");
        registerTab.classList.add("active-tab");
    }
}

function handleRegister(event) {
    event.preventDefault();
    
    var clientName = document.getElementById("register-name").value;
    var clientEmail = document.getElementById("register-email").value;
    var clientPhone = document.getElementById("register-phone").value;
    var clientPassword = document.getElementById("register-password").value;

    var customerProfile = {
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        password: clientPassword
    };

    localStorage.setItem(clientEmail, JSON.stringify(customerProfile));
    alert("Account created successfully! You can now sign in.");
    switchForm("login");
}

function handleLogin(event) {
    event.preventDefault();

    var enteredEmail = document.getElementById("login-email").value;
    var enteredPassword = document.getElementById("login-password").value;
    var profileFound = localStorage.getItem(enteredEmail);

    if (profileFound) {
        var parsedProfile = JSON.parse(profileFound);
        
        if (parsedProfile.password === enteredPassword) {
            alert("Welcome back, " + parsedProfile.name + "! Access granted.");
            window.location.href = "pro athlete.html"; 
        } else {
            alert("Incorrect password combination. Please try again.");
        }
    } else {
        alert("No account found with this email. Please register first.");
    }
}
