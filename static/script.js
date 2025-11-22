document.addEventListener('DOMContentLoaded', () => {
    // Inject Favicon (Fallback due to file system restrictions)
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    // Simple blue square favicon
    link.href = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAFklEQVR42mNk+M9ADEhD4wYtGjR40AAADx0f+K/T8g8AAAAASUVORK5CYII=';
    document.head.appendChild(link);

    const searchBtn = document.querySelector('.search-btn');
    const form = document.getElementById('flight-form');
    const resultSection = document.getElementById('result-section');
    const loadingIndicator = document.getElementById('loading-indicator');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const flightNumber = document.getElementById('flight-number').value.trim();
        if (!flightNumber) return;

        // Reset UI
        resultSection.classList.add('hidden');
        errorMessage.classList.add('hidden');
        loadingIndicator.classList.remove('hidden');

        try {
            const response = await fetch(`/api/search?flight_number=${encodeURIComponent(flightNumber)}`);
            const data = await response.json();

            // Artificial delay for effect
            await new Promise(r => setTimeout(r, 800));

            if (response.ok) {
                updateUI(data);
                loadingIndicator.classList.add('hidden');
                resultSection.classList.remove('hidden');
            } else {
                throw new Error(data.error || 'Flight not found');
            }
        } catch (error) {
            loadingIndicator.classList.add('hidden');
            errorText.textContent = error.message;
            errorMessage.classList.remove('hidden');
        }
    });

    function updateUI(data) {
        // Update Text Content
        document.getElementById('airline-name').textContent = data.airline;
        document.getElementById('flight-num-display').textContent = data.flight_number;

        // Status
        const statusEl = document.getElementById('flight-status');
        statusEl.textContent = data.status.charAt(0).toUpperCase() + data.status.slice(1); // Capitalize
        statusEl.className = 'status-badge ' + data.status.toLowerCase().replace(' ', '-');

        // Start Location
        document.getElementById('start-code').textContent = data.departure.iata;
        document.getElementById('start-city').textContent = data.departure.airport;

        // End Location
        document.getElementById('end-code').textContent = data.arrival.iata;
        document.getElementById('end-city').textContent = data.arrival.airport;

        // Times
        const startDate = new Date(data.departure.scheduled);
        const endDate = new Date(data.arrival.scheduled);

        document.getElementById('start-time').textContent = formatTime(startDate);
        document.getElementById('start-date').textContent = formatDate(startDate);
        document.getElementById('start-tz').textContent = data.departure.timezone.split('/')[1] || 'Local';

        document.getElementById('end-time').textContent = formatTime(endDate);
        document.getElementById('end-date').textContent = formatDate(endDate);
        document.getElementById('end-tz').textContent = data.arrival.timezone.split('/')[1] || 'Local';

        // Duration (Approximate)
        const durationMs = endDate - startDate;
        const hours = Math.floor(durationMs / 3600000);
        const minutes = Math.floor((durationMs % 3600000) / 60000);
        document.getElementById('flight-duration').textContent = `${hours}h ${minutes}m`;

        // Google Calendar Link Integration
        const card = document.querySelector('.flight-card');
        card.style.cursor = 'pointer';

        card.onclick = () => {
            const title = `Flight ${data.flight_number} to ${data.arrival.airport}`;
            const details = `Airline: ${data.airline}\\nStatus: ${data.status}\\nFrom: ${data.departure.airport} (${data.departure.iata})\\nTo: ${data.arrival.airport} (${data.arrival.iata})`;
            const location = `${data.departure.airport}`;

            // Format dates for Google Calendar (YYYYMMDDTHHMMSSZ)
            const formatGCalTime = (isoString) => {
                return isoString.replace(/[-:]/g, '').split('.')[0];
            };

            const startGCal = formatGCalTime(data.departure.scheduled);
            const endGCal = formatGCalTime(data.arrival.scheduled);

            const gcalUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startGCal}/${endGCal}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;

            window.open(gcalUrl, '_blank');
        };
    }

    function formatTime(date) {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    function formatDate(date) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
});
