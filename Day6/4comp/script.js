
function showPage(pageName) {

    let pages = document.querySelectorAll(".page");

    pages.forEach(function(page) {
        page.style.display = "none";
    });

    document.getElementById(pageName).style.display = "block";
}

function login(event) {
    event.preventDefault();

    let email = document.getElementById("loginEmail").value;
    let password = document.getElementById("loginPassword").value;

    alert("Login submitted for: " + email);
}

function signup(event) {
    event.preventDefault();

    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;

    alert("Welcome " + name + "! Signup submitted successfully.");
}

function contact(event) {
    event.preventDefault();

    let name = document.getElementById("contactName").value;

    alert("Thank you " + name + "! Your message has been submitted.");
}

showPage("home");
