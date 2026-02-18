//npx json-server --watch db.json --port 3000
//run the above command on command promt

const API_URL = "http://localhost:3000/contacts";

const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("searchInput");
const totalCount = document.getElementById("totalCount");
const contactIdInput = document.getElementById("contactId");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const modal = document.getElementById("contactModal");


// ================= FETCH CONTACTS =================
async function fetchContacts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch contacts");
        }

        const contacts = await response.json();
        displayContacts(contacts);

    } catch (error) {
        alert("ERROR: " + error.message);
    }
}


// ================= DISPLAY CONTACTS =================
function displayContacts(contacts) {
    contactList.innerHTML = "";
    totalCount.textContent = `Total ${contacts.length} Contacts`;

    contacts.forEach(contact => {

        const initials = contact.name
            .split(" ")
            .map(word => word[0])
            .join("")
            .toUpperCase();

        const div = document.createElement("div");
        div.className = "contact-card";

        div.innerHTML = `
            <div class="avatar">${initials}</div>

            <div class="contact-info">
                <h4>${contact.name}</h4>
                <p>${contact.phone}</p>
                <p>${contact.email}</p>
            </div>

            <div class="contact-actions">
                <button onclick="editContact(${contact.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteContact(${contact.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        contactList.appendChild(div);
    });
}


// ================= SAVE CONTACT =================
async function saveContact() {

    const id = contactIdInput.value;
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !email || !phone) {
        alert("All fields are required!");
        return;
    }

    try {

        if (id) {
            // UPDATE
            const response = await fetch(`${API_URL}/${String(id)}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, phone }) // ❗ no id here
            });

            if (!response.ok) {
                throw new Error("Failed to update contact");
            }

        } else {
            // CREATE
            const getResponse = await fetch(API_URL);
            const contacts = await getResponse.json();

            const maxId = contacts.length > 0
                ? Math.max(...contacts.map(c => Number(c.id)))
                : 0;

            const newContact = {
                id:String(maxId + 1),
                name,
                phone,
                email
            };

            const postResponse = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newContact)
            });

            if (!postResponse.ok) {
                throw new Error("Failed to add contact");
            }
        }

        closeForm();
        fetchContacts();

    } catch (error) {
        alert("Error: " + error.message);
    }
}


// ================= DELETE CONTACT =================
async function deleteContact(id) {

    const confirmDelete = confirm("Are you sure you want to delete this contact?");
    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete contact");
        }

        fetchContacts();

    } catch (error) {
        alert("Error: " + error.message);
    }
}


// ================= EDIT CONTACT =================
async function editContact(id) {

    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch contact");
        }

        const contact = await response.json();

        contactIdInput.value = contact.id;
        nameInput.value = contact.name;
        phoneInput.value = contact.phone;
        emailInput.value = contact.email;

        document.querySelector(".modal-title").textContent = "Edit Contact";
        document.querySelector(".save-btn").textContent = "Update Contact";

        openForm();

    } catch (error) {
        alert("Error: " + error.message);
    }
}


// ================= SEARCH =================
searchInput.addEventListener("input", async () => {

    try {
        const query = searchInput.value.toUpperCase();

        const response = await fetch(API_URL);
        const contacts = await response.json();

        const filteredContacts = contacts.filter(contact =>
            contact.name.toUpperCase().includes(query) ||
            contact.phone.includes(query)
        );

        displayContacts(filteredContacts);

    } catch (error) {
        alert("Search failed");
    }
});


// ================= MODAL =================
function openForm() {
    modal.style.display = "flex";
}

function closeForm() {
    modal.style.display = "none";

    contactIdInput.value = "";
    nameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";

    document.querySelector(".modal-title").textContent = "New Contact";
    document.querySelector(".save-btn").textContent = "Add Contact";
}



fetchContacts();
