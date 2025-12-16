import { google } from 'googleapis';

let sheetsClient;
let authClient;

export async function initSheetsClient() {
  if (sheetsClient) return;
  
  // Handle newlines in private key usually escaped in .env
  const key = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');
  
  authClient = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly']
  });
  
  sheetsClient = google.sheets({ version: 'v4', auth: authClient });
}

export async function getRawRows() {
  await initSheetsClient();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const range = process.env.GOOGLE_SHEETS_RANGE || 'Dados!A:Z';
  
  const resp = await sheetsClient.spreadsheets.values.get({ 
    spreadsheetId, 
    range 
  });
  
  const rows = resp.data.values || [];
  return rows;
}

/*
 Helper: parse rows into objects.
 Assumes headers are in the first row.
*/
export function parseRows(rows) {
  if (!rows || rows.length < 2) return [];
  
  const hdr = rows[0].map(h => (h || '').toString().trim());
  const data = [];
  
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const obj = {};
    // Map columns to header keys
    for (let j = 0; j < hdr.length; j++) {
      obj[hdr[j] || ('col' + j)] = r[j] || '';
    }
    data.push(obj);
  }
  return data;
}