from flask import Flask, request, Response
import os, requests

app = Flask(__name__)
TARGET = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
KEY = os.environ.get('ZHIPU_KEY', '')

CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization,content-type',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
}

@app.route('/chat', methods=['POST', 'OPTIONS'])
def chat():
    if request.method == 'OPTIONS':
        return Response('', 204, headers=CORS)
    r = requests.post(TARGET, data=request.get_data(),
                      headers={'Content-Type': 'application/json', 'Authorization': KEY},
                      timeout=60)
    resp = Response(r.content, r.status_code, mimetype='application/json')
    for k, v in CORS.items():
        resp.headers[k] = v
    return resp

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=8138, threaded=True)
