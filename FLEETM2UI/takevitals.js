const eventButtons = document.querySelectorAll(".event");
const drillHeader = document.getElementById("drill-header");
const playersList = document.getElementById("players-list");

const initialPlayers = Array.from(playersList.children).map(player => player.cloneNode(true));
const drillStates = {};
let currentDrill = null;

// Popup refs
const popup = document.getElementById("confirm-popup");
const confirmBtn = document.getElementById("confirm-retake");
const cancelBtn = document.getElementById("cancel-retake");
let retakeTarget = null;

// Save drill state
function saveDrillState() {
  if (!currentDrill) return;

  drillStates[currentDrill] = Array.from(playersList.children).map(player => {
    return {
      id: player.dataset.id,
      html: player.outerHTML,
      value: player.querySelector("input")?.value || "",
      disabled: player.querySelector("input")?.disabled || false,
      buttonDisabled: player.querySelector(".save-btn")?.disabled || false,
      retakeVisible: player.querySelector(".retake-btn")?.style.display !== "none"
    };
  });
}

// Restore drill state
function restoreDrillState(drill) {
  playersList.innerHTML = "";

  if (drillStates[drill]) {
    drillStates[drill].forEach(p => {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = p.html;
      const player = wrapper.firstElementChild;

      const input = player.querySelector("input");
      const saveBtn = player.querySelector(".save-btn");
      const retakeBtn = player.querySelector(".retake-btn");

      if (input) {
        input.value = p.value;
        input.disabled = p.disabled;
      }
      if (saveBtn) saveBtn.disabled = p.buttonDisabled;
      if (retakeBtn) retakeBtn.style.display = p.retakeVisible ? "inline-block" : "none";

      playersList.appendChild(player);
    });
  } else {
    initialPlayers.forEach(player => {
      playersList.appendChild(player.cloneNode(true));
    });
  }
}

// Handle drill selection
eventButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    saveDrillState();

    eventButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    drillHeader.textContent = btn.dataset.event;

    currentDrill = btn.dataset.event;
    restoreDrillState(currentDrill);
  });
});

// Event delegation for Save/Retake
playersList.addEventListener("click", (e) => {
  if (e.target.classList.contains("save-btn")) {
    const player = e.target.closest(".player");
    const input = player.querySelector("input");
    const retakeBtn = player.querySelector(".retake-btn");

    if (input.value.trim() !== "") {
      playersList.appendChild(player); // move to bottom
      input.disabled = true;
      e.target.disabled = true;
      retakeBtn.style.display = "inline-block"; // show retake

      saveDrillState();
    }
  }

  if (e.target.classList.contains("retake-btn")) {
    retakeTarget = e.target.closest(".player");
    popup.classList.remove("hidden");
  }
});

// Popup actions
confirmBtn.addEventListener("click", () => {
  if (retakeTarget) {
    const id = retakeTarget.dataset.id;

    // Find original player template
    const original = initialPlayers.find(p => p.dataset.id === id).cloneNode(true);

    // Place back in original position
    const index = initialPlayers.findIndex(p => p.dataset.id === id);
    playersList.removeChild(retakeTarget);
    playersList.insertBefore(original, playersList.children[index]);

    saveDrillState();
  }

  popup.classList.add("hidden");
  retakeTarget = null;
});

cancelBtn.addEventListener("click", () => {
  popup.classList.add("hidden");
  retakeTarget = null;
});
