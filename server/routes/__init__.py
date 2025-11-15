from flask import Blueprint, jsonify

bpv1 = Blueprint('v1', __name__)

@bpv1.route('/health', methods=['GET'])
def health():
    return jsonify(message='Health check', data={}), 200
