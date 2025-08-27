const API_URL = "https://feedback-app-backend-two.vercel.app/api/kirimdata";

const form = document.getElementById("feedbackForm");
const feedbackItems = document.getElementById("feedbackItems");

// Modal references
const editModal = document.getElementById("editModal");
const alertModal = document.getElementById("alertModal");
const alertMessage = document.getElementById("alertMessage");
const editCommentInput = document.getElementById("editComment");

let editId = null;
let deleteId = null; 
// Show modal
function openModal(id) {
  document.getElementById(id).style.display = "flex";
}

// Close modal
function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

// Show alert modal
function showAlert(msg) {
  alertMessage.textContent = msg;
  openModal("alertModal");
}

// Load feedback
async function loadFeedback() {
  feedbackItems.innerHTML = "<p>Loading...</p>";
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.success) {
      feedbackItems.innerHTML = "";
      data.data.forEach(fb => {
        const card = document.createElement("div");
        card.className = "feedback-card";
        card.innerHTML = `
          <h3>${fb.name} <small>(${fb.email})</small></h3>
          <p>${fb.comment}</p>
          <small>${new Date(fb.timestamp._seconds * 1000).toLocaleString()}</small>
          <div class="actions">
            <button onclick="startEdit('${fb.id}', '${fb.comment.replace(/'/g,"\\'")}')">Edit</button>
            <button onclick="deleteFeedback('${fb.id}')">Delete</button>
          </div>
        `;
        feedbackItems.appendChild(card);
      });
    } else {
      feedbackItems.innerHTML = "<p>Failed to load feedback</p>";
    }
  } catch (err) {
    console.error(err);
    feedbackItems.innerHTML = "<p>Error loading feedback</p>";
  }
}

// Submit feedback
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const comment = document.getElementById("comment").value;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, comment })
    });
    const data = await res.json();

    if (data.success) {
      form.reset();
      loadFeedback();
      showAlert("✅ Feedback berhasil dikirim!");
    } else {
      showAlert("❌ Gagal mengirim feedback: " + data.message);
    }
  } catch (err) {
    console.error(err);
    showAlert("⚠️ Terjadi error saat mengirim feedback");
  }
});

// Start edit
function startEdit(id, oldComment) {
  editId = id;
  editCommentInput.value = oldComment;
  openModal("editModal");
}

// Save edit
document.getElementById("saveEdit").addEventListener("click", async () => {
  const newComment = editCommentInput.value.trim();
  if (!newComment) return;

  try {
    const res = await fetch(`${API_URL}/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment: newComment })
    });
    const data = await res.json();

    if (data.success) {
      closeModal("editModal");
      loadFeedback();
      showAlert("✏️ Feedback berhasil diperbarui!");
    } else {
      showAlert("❌ Gagal update feedback: " + data.message);
    }
  } catch (err) {
    console.error(err);
    showAlert("⚠️ Error update feedback");
  }
});

// Delete feedback
function deleteFeedback(id) {
  deleteId = id;
  openModal("deleteModal");
}

// Tombol konfirmasi hapus
document.getElementById("confirmDelete").addEventListener("click", async () => {
  if (!deleteId) return;

  try {
    const res = await fetch(`${API_URL}/${deleteId}`, { method: "DELETE" });
    const data = await res.json();

    if (data.success) {
      closeModal("deleteModal");
      loadFeedback();
      showAlert("🗑️ Feedback berhasil dihapus!");
    } else {
      showAlert("❌ Gagal hapus feedback: " + data.message);
    }
  } catch (err) {
    console.error(err);
    showAlert("⚠️ Error hapus feedback");
  } finally {
    deleteId = null; // reset setelah dipakai
  }
});

// Load awal
loadFeedback();
