export default async function handler(req, res) {
  const { ip } = req.query;

  const url = ip
    ? `https://geo.ipify.org/api/v2/country,city?apiKey=${process.env.API_KEY}&ipAddress=${ip}`
    : `https://geo.ipify.org/api/v2/country,city?apiKey=${process.env.API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();
  res.json(data);
}
