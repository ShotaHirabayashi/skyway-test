import json
import jwt
import requests
import time
import uuid

# Generate a JWT token for the admin user
def generate_jwt_admin():
    payload_admin = jwt.encode(
        {
            "jti": str(uuid.uuid4()),
            "iat": int(time.time()),
            "exp": int(time.time()) + 3600,
            "appId": "811d2210-2a68-42d3-b3ec-e1f4b5613299",
        },
        "vYJykyTZq0k7dz12cOjKkgzpFaIl8pN0bQxF0bbz6pY=",
        algorithm="HS256",
    )
    return payload_admin


# Create a channel
def create_channel(payload_admin):
    url = "https://channel.skyway.ntt.com/v1/json-rpc"
    headers = {
        "Authorization": "Bearer " + payload_admin,
        "Content-Type": "application/json"
    }
    payload = {
        "jsonrpc": "2.0",
        "id": 0,
        "method": "createChannel",
        "params": {
            "name": "samplchannel-hirabayashi"
        }
    }

    response = requests.post(url, headers=headers, data=json.dumps(payload))
    if response.json()['error']['code'] != 200:
        print("Failed to create channel")
        return
    return response.json()["result"]["channel"]['id']

# find channel
def find_channel(payload_admin, channel_id):
    url = "https://channel.skyway.ntt.com/v1/json-rpc"

    headers = {
        "Authorization": "Bearer " + payload_admin,
        "Content-Type": "application/json"
    }

    payload = {
        "jsonrpc": "2.0",
        "id": 0,
        "method": "findChannel",
        "params": {
        "id": channel_id
        }
    }
    response = requests.post(url, headers=headers, data=json.dumps(payload))
    response_data = response.json()
    if 'error' in response_data and response_data['error']['code'] != 200:
        print("Failed to find channel")
        return None
    return response.json()["result"]["channel"]['id']


