// Data storage functions
function getAppliances() {
    const stored = localStorage.getItem('appliances');
    return stored ? JSON.parse(stored) : [];
}

function getApplianceById(id) {
    const appliances = getAppliances();
    return appliances.find(a => a.id === id);
}

function addApplianceToStorage(appliance) {
    const appliances = getAppliances();
    appliances.push(appliance);
    localStorage.setItem('appliances', JSON.stringify(appliances));
}

function updateApplianceInStorage(updatedAppliance) {
    const appliances = getAppliances();
    const index = appliances.findIndex(a => a.id === updatedAppliance.id);
    if (index !== -1) {
        appliances[index] = updatedAppliance;
        localStorage.setItem('appliances', JSON.stringify(appliances));
    }
}

function removeApplianceFromStorage(id) {
    const appliances = getAppliances();
    const updated = appliances.filter(a => a.id !== id);
    localStorage.setItem('appliances', JSON.stringify(updated));
}

function getElectricityRate() {
    const rate = localStorage.getItem('electricityRate');
    return rate ? parseFloat(rate) : 0.15;
}

function setElectricityRate(rate) {
    localStorage.setItem('electricityRate', rate.toString());
}

// For PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
            console.log('ServiceWorker registration successful');
        }).catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}