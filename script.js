let parkingSlots = [];
let vehicles = [];
let parking = [];
console.log(vehicles);
function saveData() {
  localStorage.setItem("parkingSlots", JSON.stringify(parkingSlots));
  localStorage.setItem("vehicles", JSON.stringify(vehicles));
}

function loadData() {
  const savedSlots = localStorage.getItem("parkingSlots");
  const savedVehicles = localStorage.getItem("vehicles");

  if (savedSlots && savedVehicles) {
    parkingSlots = JSON.parse(savedSlots);
    vehicles = JSON.parse(savedVehicles);
    return true;
  }
  return false;
}
function initParking(totalPlaces) {
  // if data exists, don't recreate parking
  if (loadData()) return;

  parkingSlots = [];
  vehicles = [];

  for (let i = 1; i <= totalPlaces; i++) {
    parkingSlots.push({
      number: i,
      occupied: false,
      vehicle: null,
    });
  }

  saveData();
}

function findFirstFreeSlot() {
  for (let slot of parkingSlots) {
    if (!slot.occupied) {
      return slot;
    }
  }
  return null;
}

function isVehicleAlreadyParked(plateNumber) {
  return vehicles.some((vehicle) => vehicle.plateNumber === plateNumber);
}

function addVehicle(plateNumber, type) {
  if (!plateNumber || !type) {
    throw new Error("Informations manquantes");
  }
  if (isVehicleAlreadyParked(plateNumber)) {
    throw new Error("Vehicule deja stationne");
  }
  // here we checking first free Slot or space;
  const freeSlot = findFirstFreeSlot();

  if (!freeSlot) {
    throw new Error("Parking complete");
  }
  const vehicle = {
    plateNumber,
    type,

    entryTime: new Date(),
    exitTime: null,
    slotNumber: freeSlot.number,
  };
  vehicles.push(vehicle);
  freeSlot.occupied = true;
  freeSlot.vehicle = plateNumber;
  saveData();
  return vehicle;
}
function calculateDuration(entryTime, existTime) {
  const diffMs = existTime - entryTime;
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    totalMinutes,
    hours,
    minutes,
  };
}
function calculatePrice(totalMinutes) {
  if (totalMinutes <= 60) return 5;
  const extraHours = Math.ceil((totalMinutes - 60) / 60);
  return 5 + extraHours * 3;
}
function removeVehicle(plateNumber) {
  const index = vehicles.findIndex((v) => v.plateNumber === plateNumber);
  if (index === -1) {
    throw new Error("vehiclue introuvable");
  }
  const vehicle = vehicles[index];
  vehicle.entryTime = new Date(vehicle.entryTime);
  vehicle.exitTime = new Date();

  const duration = calculateDuration(vehicle.entryTime, vehicle.exitTime);
  const price = calculatePrice(duration.totalMinutes);
  const slot = parkingSlots.find((s) => s.number === vehicle.slotNumber);
  slot.occupied = false;
  slot.vehicle = null;
  vehicles.splice(index, 1);
  saveData();
  return {
    plateNumber,
    duration,
    price,
  };
}
function renderParkingSlots(type) {
  const container = document.querySelector("#containerParking");
  container.innerHTML = "";

  parkingSlots.forEach((slot) => {
    const div = document.createElement("div");

    if (slot.occupied) {
      console.log(slot);
      div.className =
        "bg-red-100 border-2 border-red-500 rounded-lg p-4 text-center";
      div.innerHTML = `
         ${type == "car" ? "🚗" : type == "moto" ? "🏍" : "🚚"}
         <p>Place #${slot.number}</p>
         <small>${slot.vehicle}</small>
       `;
    } else {
      div.className =
        "bg-green-100 border-2 border-green-500 rounded-lg p-4 text-center";
      div.innerHTML = `
         🅿️
         <p>Place #${slot.number}</p>
         <small>Disponible</small>
       `;
    }

    container.appendChild(div);
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.remove("opacity-0");
  toast.classList.add("opacity-100");

  setTimeout(() => {
    toast.classList.remove("opacity-100");
    toast.classList.add("opacity-0");
  }, 3000);
}

function renderVehicles() {
  const container = document.querySelector("#containerCard");

  container.innerHTML = "";
  vehicles.forEach((vehicle) => {
    const div = document.createElement("div");
    div.className =
      "bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-indigo-500 rounded-lg p-4 hover:shadow-md transition-all";
    console.log(vehicle);

    div.innerHTML = `
                            <div class="flex items-start justify-between mb-2">
                                <div>
                                    <p class="font-bold text-gray-800 text-lg">${
                                      vehicle.plateNumber
                                    }</p>
                                    <p class="text-sm text-gray-600"> ${
                                      vehicle.type === "car"
                                        ? "🚗 car"
                                        : vehicle.type === "moto"
                                        ? "🏍 moto"
                                        : "🚛 camion"
                                    }</p>
                                </div>
                                <span class="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-semibold">
                                    Place #${vehicle.slotNumber}
                                </span>
                            </div>
                            <div class="text-xs text-gray-500 space-y-1 mt-3">
                                <p>Entrée: ${vehicle.entryTime}</p>
                            </div>
                            <button onclick="handleExit('${
                              vehicle.plateNumber
                            }')" class="mt-3 w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-all text-sm font-medium">
                                Enregistrer la Sortie
                            </button>
    `;
    container.appendChild(div);
  });
}
function updateStats() {
  const total = parkingSlots.length;
  const occupied = parkingSlots.filter((s) => s.occupied).length;
  const available = total - occupied;
  console.log(available);

  document.getElementById("disponible").textContent = available;
  document.getElementById("total").textContent = total;
  document.getElementById("occupées").textContent = occupied;
}
function handleAddVehicle(event) {
  event.preventDefault();

  const plate = document.getElementById("plateNumber").value;
  const type = document.getElementById("vehicleType").value;
  try {
    addVehicle(plate, type);
    renderParkingSlots(type);
    renderVehicles();
    updateStats();
  } catch (err) {
    alert(err.message);
  }
}

function handleExit(plate) {
  const receipt = removeVehicle(plate);
  renderParkingSlots();
  renderVehicles();
  updateStats();
  showToast(
    `🚗 ${receipt.plateNumber} | ⏱ ${receipt.duration.hours}h ${receipt.duration.minutes}min | 💰 ${receipt.price} MAD`
  );
}
initParking(5);
renderParkingSlots();
renderVehicles();
updateStats();


document.querySelector("form").addEventListener("submit", handleAddVehicle);
