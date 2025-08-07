// Main Application Logic
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the app
    initApp();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial data
    loadInitialData();
});

function initApp() {
    // Check for notifications
    checkForNotifications();
}

function setupEventListeners() {
    // Sidebar controls
    document.getElementById('sidebarToggle').addEventListener('click', openNav);
    document.getElementById('closeSidebar').addEventListener('click', closeNav);
    
    // Navigation links
    document.getElementById('homeLink').addEventListener('click', () => showPage('home'));
    document.getElementById('appliancesLink').addEventListener('click', () => showPage('appliances'));
    document.getElementById('expensesLink').addEventListener('click', () => showPage('expenses'));
    document.getElementById('tipsLink').addEventListener('click', () => showPage('tips'));
    
    // Appliance form
    document.getElementById('addApplianceBtn').addEventListener('click', showAddApplianceForm);
    document.getElementById('saveApplianceBtn').addEventListener('click', addAppliance);
    document.getElementById('cancelApplianceBtn').addEventListener('click', hideAddApplianceForm);
    
    // Electricity rate change
    document.getElementById('electricity-rate').addEventListener('change', updateCalculations);
    
    // Export button
    document.getElementById('exportDataBtn').addEventListener('click', exportData);
}

function loadInitialData() {
    updateAppliancesList();
    updateCalculations();
    initializeCharts();
    loadEnergyTips();
    
    // Set electricity rate from storage
    const rate = getElectricityRate();
    document.getElementById('electricity-rate').value = rate;
}

// Page navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    closeNav();
    
    // Update charts when switching to relevant pages
    if (pageId === 'home' || pageId === 'expenses') {
        updateCharts();
    }
}

// Sidebar functions
function openNav() {
    document.getElementById('sidebar').style.width = '250px';
    document.body.style.backgroundColor = 'rgba(0,0,0,0.4)';
}

function closeNav() {
    document.getElementById('sidebar').style.width = '0';
    document.body.style.backgroundColor = '#f5f5f5';
}

// Appliance functions
function showAddApplianceForm() {
    document.getElementById('add-appliance-form').style.display = 'block';
}

function hideAddApplianceForm() {
    document.getElementById('add-appliance-form').style.display = 'none';
    // Clear form
    document.getElementById('appliance-name').value = '';
    document.getElementById('appliance-wattage').value = '';
    document.getElementById('daily-usage').value = '';
}

function addAppliance() {
    const name = document.getElementById('appliance-name').value.trim();
    const wattage = parseFloat(document.getElementById('appliance-wattage').value);
    const hours = parseFloat(document.getElementById('daily-usage').value);
    
    if (!name || isNaN(wattage) || isNaN(hours)) {
        showNotification('Please fill in all fields with valid values', 'error');
        return;
    }
    
    const newAppliance = {
        id: Date.now(),
        name: name,
        wattage: wattage,
        hoursPerDay: hours,
        usageHistory: []
    };
    
    addApplianceToStorage(newAppliance);
    updateAppliancesList();
    hideAddApplianceForm();
    updateCalculations();
    
    showNotification(`${name} added successfully!`);
}

function updateAppliancesList() {
    const appliancesList = document.getElementById('appliances-list');
    appliancesList.innerHTML = '';
    
    const appliances = getAppliances();
    
    if (appliances.length === 0) {
        appliancesList.innerHTML = '<p>No appliances added yet.</p>';
        return;
    }
    
    appliances.forEach(appliance => {
        const dailyKwh = (appliance.wattage * appliance.hoursPerDay) / 1000;
        const monthlyKwh = dailyKwh * 30;
        
        const card = document.createElement('div');
        card.className = 'appliance-card';
        card.innerHTML = `
            <h3>${appliance.name}</h3>
            <p>Wattage: ${appliance.wattage}W</p>
            <p>Daily Usage: ${appliance.hoursPerDay} hours</p>
            <p>Estimated Daily Consumption: ${dailyKwh.toFixed(2)} kWh</p>
            <p>Estimated Monthly Consumption: ${monthlyKwh.toFixed(2)} kWh</p>
            
            <div class="usage-log">
                <h4>Log Actual Usage</h4>
                <input type="number" id="actual-usage-${appliance.id}" placeholder="Hours used today">
                <button onclick="logActualUsage(${appliance.id})">Log</button>
            </div>
            
            <button onclick="editAppliance(${appliance.id})">Edit</button>
            <button onclick="deleteAppliance(${appliance.id})" style="background-color: #e74c3c;">Delete</button>
        `;
        appliancesList.appendChild(card);
    });
}

function logActualUsage(applianceId) {
    const hoursInput = document.getElementById(`actual-usage-${applianceId}`);
    const hours = parseFloat(hoursInput.value);
    
    if (isNaN(hours) || hours < 0) {
        showNotification('Please enter a valid number of hours', 'error');
        return;
    }
    
    const appliance = getApplianceById(applianceId);
    if (!appliance) return;
    
    const today = new Date().toISOString().split('T')[0];
    const existingLogIndex = appliance.usageHistory.findIndex(log => log.date === today);
    
    if (existingLogIndex >= 0) {
        appliance.usageHistory[existingLogIndex].hours = hours;
    } else {
        appliance.usageHistory.push({
            date: today,
            hours: hours
        });
    }
    
    updateApplianceInStorage(appliance);
    updateCalculations();
    hoursInput.value = '';
    
    showNotification(`Usage logged for ${appliance.name}`);
}

function editAppliance(id) {
    const appliance = getApplianceById(id);
    if (!appliance) return;
    
    const newName = prompt('Appliance Name:', appliance.name);
    if (newName === null) return;
    
    const newWattage = parseFloat(prompt('Wattage (W):', appliance.wattage));
    if (isNaN(newWattage)) return;
    
    const newHours = parseFloat(prompt('Daily Usage (hours):', appliance.hoursPerDay));
    if (isNaN(newHours)) return;
    
    appliance.name = newName.trim();
    appliance.wattage = newWattage;
    appliance.hoursPerDay = newHours;
    
    updateApplianceInStorage(appliance);
    updateAppliancesList();
    updateCalculations();
    
    showNotification(`${appliance.name} updated successfully!`);
}

function deleteAppliance(id) {
    if (confirm('Are you sure you want to delete this appliance?')) {
        const appliance = getApplianceById(id);
        if (!appliance) return;
        
        removeApplianceFromStorage(id);
        updateAppliancesList();
        updateCalculations();
        
        showNotification(`${appliance.name} deleted`, 'warning');
    }
}

// Calculation functions
function updateCalculations() {
    // Update electricity rate
    const newRate = parseFloat(document.getElementById('electricity-rate').value) || 0.15;
    setElectricityRate(newRate);
    
    // Calculate totals
    let totalKwh = 0;
    const appliances = getAppliances();
    
    appliances.forEach(appliance => {
        // Try to use actual logged usage first
        const today = new Date().toISOString().split('T')[0];
        const todayLog = appliance.usageHistory.find(log => log.date === today);
        
        const hours = todayLog ? todayLog.hours : appliance.hoursPerDay;
        const dailyKwh = (appliance.wattage * hours) / 1000;
        totalKwh += dailyKwh * 30; // Monthly estimate
    });
    
    const totalCost = totalKwh * newRate;
    
    // Update displays
    document.getElementById('total-kwh').textContent = totalKwh.toFixed(2);
    document.getElementById('total-cost').textContent = totalCost.toFixed(2);
    document.getElementById('current-month-kwh').textContent = totalKwh.toFixed(2);
    document.getElementById('current-month-cost').textContent = totalCost.toFixed(2);
    
    // Update charts
    updateCharts();
}

// Notification system
function showNotification(message, type = 'success') {
    const notificationArea = document.getElementById('notificationArea');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notificationArea.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function checkForNotifications() {
    const appliances = getAppliances();
    
    // Check for high consumption
    appliances.forEach(appliance => {
        const dailyKwh = (appliance.wattage * appliance.hoursPerDay) / 1000;
        if (dailyKwh > 5) { // Arbitrary threshold for "high" consumption
            showNotification(`${appliance.name} is using ${dailyKwh.toFixed(2)} kWh daily - consider reducing usage`, 'warning');
        }
    });
    
    // Reminder to log usage
    const lastLogDate = getLastLogDate();
    const today = new Date().toISOString().split('T')[0];
    
    if (lastLogDate !== today) {
        showNotification('Remember to log your actual appliance usage today!');
    }
}

function getLastLogDate() {
    const appliances = getAppliances();
    let lastDate = null;
    
    appliances.forEach(appliance => {
        appliance.usageHistory.forEach(log => {
            if (!lastDate || log.date > lastDate) {
                lastDate = log.date;
            }
        });
    });
    
    return lastDate;
}

// Energy tips
function loadEnergyTips() {
    const tipsContainer = document.getElementById('energy-tips');
    tipsContainer.innerHTML = '';
    
    const tips = [
        {
            title: "Refrigerator Efficiency",
            content: "Keep your refrigerator at 37-40°F and freezer at 0°F for optimal efficiency. Make sure the door seals are tight."
        },
        {
            title: "Laundry Savings",
            content: "Wash clothes in cold water when possible. 90% of energy used by washing machines goes to heating water."
        },
        {
            title: "Lighting",
            content: "Replace incandescent bulbs with LEDs. They use 75% less energy and last 25 times longer."
        },
        {
            title: "Standby Power",
            content: "Unplug electronics when not in use or use smart power strips to eliminate 'vampire' energy drain."
        },
        {
            title: "Air Conditioning",
            content: "Set your thermostat to 78°F when you're home and higher when you're away. Each degree lower increases energy use by 6-8%."
        }
    ];
    
    // Add personalized tips based on user's appliances
    const appliances = getAppliances();
    const highConsumptionAppliance = appliances.reduce((max, appliance) => {
        const consumption = (appliance.wattage * appliance.hoursPerDay) / 1000;
        return consumption > max.consumption ? {name: appliance.name, consumption} : max;
    }, {name: '', consumption: 0});
    
    if (highConsumptionAppliance.name) {
        tips.push({
            title: `Reduce ${highConsumptionAppliance.name} Usage`,
            content: `Your ${highConsumptionAppliance.name} is your highest energy consumer. Consider using it less or replacing it with a more efficient model.`
        });
    }
    
    // Display all tips
    tips.forEach(tip => {
        const tipCard = document.createElement('div');
        tipCard.className = 'tip-card';
        tipCard.innerHTML = `
            <h3>${tip.title}</h3>
            <p>${tip.content}</p>
        `;
        tipsContainer.appendChild(tipCard);
    });
}

// Data export
function exportData() {
    const appliances = getAppliances();
    const rate = getElectricityRate();
    
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Header
    csvContent += "Appliance,Wattage (W),Daily Usage (h),Estimated Daily kWh,Estimated Monthly kWh,Estimated Monthly Cost\n";
    
    // Data rows
    appliances.forEach(appliance => {
        const dailyKwh = (appliance.wattage * appliance.hoursPerDay) / 1000;
        const monthlyKwh = dailyKwh * 30;
        const monthlyCost = monthlyKwh * rate;
        
        csvContent += `"${appliance.name}",${appliance.wattage},${appliance.hoursPerDay},${dailyKwh.toFixed(2)},${monthlyKwh.toFixed(2)},$${monthlyCost.toFixed(2)}\n`;
    });
    
    // Add usage history if available
    csvContent += "\nUsage History\nDate,Appliance,Hours Used,kWh Used\n";
    
    appliances.forEach(appliance => {
        appliance.usageHistory.forEach(log => {
            const kwhUsed = (appliance.wattage * log.hours) / 1000;
            csvContent += `${log.date},"${appliance.name}",${log.hours},${kwhUsed.toFixed(2)}\n`;
        });
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.getElementById("downloadAnchor");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "energy_usage_data.csv");
    link.click();
    
    showNotification('Data exported successfully!');
}

// Make functions available globally
window.editAppliance = editAppliance;
window.deleteAppliance = deleteAppliance;
window.logActualUsage = logActualUsage;