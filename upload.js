// api/upload.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const { image, filename } = req.body; // image is base64
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // e.g., "username/mirror-storage"

  if (!token || !repo) return res.status(500).send('Server Config Error');

  const content = image; // base64
  const path = `capsules/${filename}`;
  const message = `Add capsule ${filename}`;

  try {
    const response = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content,
      }),
    });

    const data = await response.json();
    
    if (data.content && data.content.download_url) {
      res.status(200).json({ url: data.content.download_url });
    } else {
      res.status(500).json({ error: 'GitHub upload failed', details: data });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}