// Chart-related functions
let weeklyChart, monthlyChart, breakdownChart;

function initializeCharts() {
    // Weekly chart
    weeklyChart = new Chart(
        document.getElementById('weeklyChart'),
        {
            type: 'bar',
            data: getWeeklyChartData(),
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'kWh'
                        }
                    }
                }
            }
        }
    );
    
    // Monthly chart
    monthlyChart = new Chart(
        document.getElementById('monthlyChart'),
        {
            type: 'line',
            data: getMonthlyChartData(),
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'kWh'
                        }
                    }
                }
            }
        }
    );
    
    // Breakdown chart
    breakdownChart = new Chart(
        document.getElementById('breakdownChart'),
        {
            type: 'pie',
            data: getBreakdownChartData(),
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw.toFixed(2)} kWh (${context.formattedValue})`;
                            }
                        }
                    }
                }
            }
        }
    );
}

function updateCharts() {
    weeklyChart.data = getWeeklyChartData();
    weeklyChart.update();
    
    monthlyChart.data = getMonthlyChartData();
    monthlyChart.update();
    
    breakdownChart.data = getBreakdownChartData();
    breakdownChart.update();
}

function getWeeklyChartData() {
    const appliances = getAppliances();
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = Array(7).fill(0);
    
    // Calculate daily usage based on actual logs or estimates
    appliances.forEach(appliance => {
        // For demo purposes, we'll use a combination of actual logs and estimates
        days.forEach((_, index) => {
            // Find log for this day (in a real app, you'd match dates)
            const log = appliance.usageHistory[index % appliance.usageHistory.length] || {hours: appliance.hoursPerDay};
            data[index] += (appliance.wattage * log.hours) / 1000;
        });
    });
    
    return {
        labels: days,
        datasets: [{
            label: 'kWh Consumption',
            backgroundColor: '#3498db',
            data: data
        }]
    };
}

function getMonthlyChartData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const data = Array(12).fill(0);
    
    // Calculate monthly usage
    const appliances = getAppliances();
    appliances.forEach(appliance => {
        const dailyKwh = (appliance.wattage * appliance.hoursPerDay) / 1000;
        const monthlyKwh = dailyKwh * 30;
        
        // For current month, use actual logs if available
        if (currentMonth === new Date().getMonth()) {
            let totalLoggedKwh = 0;
            appliance.usageHistory.forEach(log => {
                totalLoggedKwh += (appliance.wattage * log.hours) / 1000;
            });
            
            // Scale up to monthly estimate based on logged days
            const daysInMonth = new Date(new Date().getFullYear(), currentMonth + 1, 0).getDate();
            const loggedDays = appliance.usageHistory.length;
            data[currentMonth] += loggedDays > 0 ? 
                (totalLoggedKwh / loggedDays) * daysInMonth : 
                monthlyKwh;
        } else {
            data[currentMonth] += monthlyKwh;
        }
    });
    
    return {
        labels: months,
        datasets: [{
            label: 'Monthly kWh',
            borderColor: '#27ae60',
            backgroundColor: 'rgba(39, 174, 96, 0.1)',
            fill: true,
            data: data
        }]
    };
}

function getBreakdownChartData() {
    const appliances = getAppliances();
    const labels = [];
    const data = [];
    const backgroundColors = [
        '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', 
        '#1abc9c', '#d35400', '#34495e', '#16a085', '#c0392b'
    ];
    
    appliances.forEach((appliance, index) => {
        labels.push(appliance.name);
        const dailyKwh = (appliance.wattage * appliance.hoursPerDay) / 1000;
        data.push(dailyKwh * 30); // Monthly estimate
    });
    
    return {
        labels: labels,
        datasets: [{
            data: data,
            backgroundColor: backgroundColors.slice(0, appliances.length),
            borderWidth: 1
        }]
    };
}