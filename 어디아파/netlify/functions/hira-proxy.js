const https = require('https');

const HIRA_API_KEY = '507d74f2c763e0046b9a1023a7931e58763a9b1d1c6ffa5985548299360ee6e3';

exports.handler = async function(event) {
  const { lat, lng } = event.queryStringParameters || {};
  if (!lat || !lng) {
    return { statusCode: 400, body: JSON.stringify({ error: 'lat, lng 파라미터가 필요해요.' }) };
  }

  const apiUrl = `https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList?ServiceKey=${HIRA_API_KEY}&xPos=${lng}&yPos=${lat}&radius=2000&numOfRows=100&pageNo=1&_type=json`;

  return new Promise((resolve) => {
    const req = https.get(apiUrl, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json; charset=utf-8',
          },
          body: data,
        });
      });
    });

    req.setTimeout(8000, () => {
      req.destroy();
      resolve({
        statusCode: 504,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'HIRA API 응답 시간 초과' }),
      });
    });

    req.on('error', (e) => {
      resolve({
        statusCode: 500,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: e.message }),
      });
    });
  });
};
