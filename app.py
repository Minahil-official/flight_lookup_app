from flask import Flask, render_template, request, jsonify
import requests
from datetime import datetime

app = Flask(__name__)

# Configuration
API_KEY = "78960e522c2030bfc9356e54ae4b3435"
API_URL = "http://api.aviationstack.com/v1/flights"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/search', methods=['GET'])
def search_flight():
    flight_number = request.args.get('flight_number', '').upper()
    
    if not flight_number:
        return jsonify({"error": "Please provide a flight number"}), 400
    
    params = {
        'access_key': API_KEY,
        'flight_iata': flight_number,
        'limit': 1
    }
    
    try:
        response = requests.get(API_URL, params=params)
        response.raise_for_status()
        data = response.json()
        
        if not data.get('data'):
            return jsonify({"error": "Flight not found"}), 404
            
        flight_data = data['data'][0]
        
        # Transform API response to frontend-friendly format
        result = {
            "flight_number": flight_data['flight']['iata'],
            "airline": flight_data['airline']['name'],
            "status": flight_data['flight_status'],
            "departure": {
                "airport": flight_data['departure']['airport'],
                "iata": flight_data['departure']['iata'],
                "scheduled": flight_data['departure']['scheduled'],
                "timezone": flight_data['departure']['timezone'],
                "terminal": flight_data['departure']['terminal'],
                "gate": flight_data['departure']['gate']
            },
            "arrival": {
                "airport": flight_data['arrival']['airport'],
                "iata": flight_data['arrival']['iata'],
                "scheduled": flight_data['arrival']['scheduled'],
                "timezone": flight_data['arrival']['timezone'],
                "terminal": flight_data['arrival']['terminal'],
                "gate": flight_data['arrival']['gate']
            }
        }
        
        return jsonify(result)
        
    except requests.RequestException as e:
        return jsonify({"error": "Failed to fetch flight data"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
