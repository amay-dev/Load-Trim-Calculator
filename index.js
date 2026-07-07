// --- 1. AIRCRAFT DATA STORE ---
const aircraftFleet = {
    "VT-AAG": { model: "S", basicEmptyWeight: 760.90, arm: 43.87 },
    "VT-AAL": { model: "S", basicEmptyWeight: 766.50, arm: 43.06 },
    "VT-SEX": { model: "S", basicEmptyWeight: 758.29, arm: 42.89 },
    "VT-TNT": { model: "S", basicEmptyWeight: 760.81, arm: 40.02 },
    "VT-FTV": { model: "S", basicEmptyWeight: 765.00, arm: 39.49 },
    "VT-LEO": { model: "S", basicEmptyWeight: 764.00, arm: 40.18 },
    "VT-ICE": { model: "R", basicEmptyWeight: 765.00, arm: 39.22 },
    "VT-HOT": { model: "R", basicEmptyWeight: 717.00, arm: 41.73 },
    "VT-RUM": { model: "R", basicEmptyWeight: 758.16, arm: 43.03 }
};

// --- DOM ELEMENTS ---
const aircraftSelect = document.getElementById("aircraft");
const fuelInput = document.getElementById("fuel");
const pilotInput = document.getElementById("pilot-weight");
const copilotInput = document.getElementById("copilot-weight");

const formContainer = document.getElementById("form-container");
const tableContainer = document.getElementById("table-container");
const flightForm = document.getElementById("flight-form");
const conversionInfo = document.getElementById("conversion-info");

// --- 2. POPULATE DROPDOWN ---
if (aircraftSelect) {
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select from fleet...";
    defaultOption.disabled = true;
    aircraftSelect.appendChild(defaultOption);

    for (const registration in aircraftFleet) {
        const option = document.createElement("option");
        option.value = registration;
        option.textContent = `${registration} (${aircraftFleet[registration].model})`;

        if (registration === "VT-RUM") {
            option.selected = true;
        }
        aircraftSelect.appendChild(option);
    }
}

// --- 3. HANDLE SUBMIT & CALCULATION ---
flightForm.addEventListener("submit", (e) => {
    e.preventDefault(); 

    // Swap views (hide form, show table)
    formContainer.classList.add("hidden");
    tableContainer.classList.remove("hidden");
    
    // Get Data
    const selectedAc = aircraftFleet[aircraftSelect.value];
    
    // Fuel Calculations
    const fuelLitres = parseFloat(fuelInput.value);
    const fuelWtKg = fuelLitres * 0.72;
    const fuelWtLbs = fuelWtKg * 2.2;
    
    const pilotWt = parseFloat(pilotInput.value);
    const copilotWt = parseFloat(copilotInput.value);

    // 1. Basic Empty Weight
    const bewWt = selectedAc.basicEmptyWeight;
    const bewArm = selectedAc.arm;
    const bewMom = bewWt * bewArm;

    // 2. Usable Fuel
    const fuelArm = 48;
    const fuelMom = fuelWtKg * fuelArm;

    // 3 & 4. Pilot and Co-Pilot
    const pilotArm = 37;
    const pilotMom = pilotWt * pilotArm;
    
    const copilotArm = 37;
    const copilotMom = copilotWt * copilotArm;

    // 5. Ramp Weight
    const rampWt = bewWt + fuelWtKg + pilotWt + copilotWt;
    const rampMom = bewMom + fuelMom + pilotMom + copilotMom;
    const rampArm = rampMom / rampWt;

    // 6. Engine Start & Taxi Fuel 
    const taxiWt = selectedAc.model === "R" ? 3.0 : 3.8;
    const taxiArm = 48;
    const taxiMom = taxiWt * taxiArm;

    // 7. Total Take-Off Weight
    const towWt = rampWt - taxiWt;
    const towMom = rampMom - taxiMom;
    const towArm = towMom / towWt;
    const towLbs = towWt * 2.2;

    // Inject Results into Table
    document.getElementById("bew-wt").textContent = bewWt.toFixed(2);
    document.getElementById("bew-arm").textContent = bewArm.toFixed(2);
    document.getElementById("bew-mom").textContent = bewMom.toFixed(2);

    document.getElementById("fuel-wt").textContent = fuelWtKg.toFixed(2);
    document.getElementById("fuel-mom").textContent = fuelMom.toFixed(2);

    document.getElementById("pilot-cell-wt").textContent = pilotWt.toFixed(2);
    document.getElementById("pilot-mom").textContent = pilotMom.toFixed(2);

    document.getElementById("copilot-cell-wt").textContent = copilotWt.toFixed(2);
    document.getElementById("copilot-mom").textContent = copilotMom.toFixed(2);

    document.getElementById("ramp-wt").textContent = rampWt.toFixed(2);
    document.getElementById("ramp-arm").textContent = rampArm.toFixed(2);
    document.getElementById("ramp-mom").textContent = rampMom.toFixed(2);

    document.getElementById("taxi-wt").textContent = taxiWt.toFixed(2);
    document.getElementById("taxi-mom").textContent = taxiMom.toFixed(2);

    document.getElementById("tow-wt").textContent = towWt.toFixed(2);
    document.getElementById("tow-arm").textContent = towArm.toFixed(2);
    document.getElementById("tow-mom").textContent = towMom.toFixed(2);
    
    // Inject dynamic conversion text
    // --- REPLACE YOUR CURRENT conversionInfo.innerHTML WITH THIS: ---
    
    // 1. Check CG Limits (35.0 to 47.3) using the Take-Off Arm
    const cgInches = towArm.toFixed(2);
    let withinLimitText = "";
    let limitColor = "";

    if (towArm >= 35.0 && towArm <= 47.3) {
        withinLimitText = "Yes";
        limitColor = "#28a745"; // Safe Green
    } else {
        withinLimitText = "No";
        limitColor = "#dc3545"; // Warning Red
    }

    // 2. Inject fuel conversion (with SG), mass conversion, and CG check
    conversionInfo.innerHTML = `
        <div style="margin-bottom: 8px;">
            Fuel Conversion: <strong>${fuelLitres} Litres</strong> × 0.72 (SG) = <strong>${fuelWtKg.toFixed(2)} kg</strong>
        </div>
        <div style="margin-bottom: 8px;">
            Total Take-Off Mass: <strong>${towWt.toFixed(2)} kg</strong> × 2.2 = <strong>${towLbs.toFixed(2)} lbs</strong>
        </div>
        <hr style="border: 0; border-top: 1px solid #bcccdc; margin: 10px 0;">
        <div>
            <strong>C.G. in inches = ${cgInches}</strong><br>
            Within limit: <span style="color: ${limitColor}; font-weight: bold; font-size: 1.1rem;">${withinLimitText}</span><br>
            <span style="font-size: 0.8rem; color: #486581;">(CG limit Range: 35.0 to 47.3 inches aft of Datum)</span>
        </div>
    `;
});