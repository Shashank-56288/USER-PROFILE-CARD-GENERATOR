from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import base64
import os
import re

app = Flask(__name__)
CORS(app)
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024  # 5MB max upload

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def file_to_data_url(file_bytes, mimetype):
    b64 = base64.b64encode(file_bytes).decode('utf-8')
    return f"data:{mimetype};base64,{b64}"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/generate-card', methods=['POST'])
def generate_card():
    name     = request.form.get('name', '').strip()
    title    = request.form.get('title', '').strip()
    bio      = request.form.get('bio', '').strip()
    location = request.form.get('location', '').strip()
    email    = request.form.get('email', '').strip()
    website  = request.form.get('website', '').strip()
    skills   = request.form.get('skills', '').strip()
    twitter  = request.form.get('twitter', '').strip()
    linkedin = request.form.get('linkedin', '').strip()
    github   = request.form.get('github', '').strip()

    if not name:
        return jsonify({'error': 'Name is required'}), 400

    image_data_url = None
    image_url_input = request.form.get('image_url', '').strip()

    if 'image_file' in request.files:
        file = request.files['image_file']
        if file and file.filename and allowed_file(file.filename):
            file_bytes = file.read()
            ext = file.filename.rsplit('.', 1)[1].lower()
            mime_map = {'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
                        'png': 'image/png', 'gif': 'image/gif', 'webp': 'image/webp'}
            mimetype = mime_map.get(ext, 'image/jpeg')
            image_data_url = file_to_data_url(file_bytes, mimetype)

    if not image_data_url and image_url_input:
        image_data_url = image_url_input

    skills_list = [s.strip() for s in skills.split(',') if s.strip()] if skills else []

    profile_data = {
        'name':      name,
        'title':     title,
        'bio':       bio,
        'location':  location,
        'email':     email,
        'website':   website,
        'skills':    skills_list,
        'twitter':   twitter,
        'linkedin':  linkedin,
        'github':    github,
        'image_url': image_data_url or '',
        'initials':  ''.join(w[0].upper() for w in name.split()[:2])
    }

    return jsonify({'success': True, 'profile': profile_data})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
