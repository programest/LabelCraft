import { parseDocx } from './docx-parser.js';
import { generateBarcode } from './barcode.js';
import { generatePDF } from './pdf-generator.js';

document.getElementById('generateButton').addEventListener('click', async () => {
  const docxInput = document.getElementById('docxInput').files[0];
  if (!docxInput) {
    alert('Выберите .docx файл');
    return;
  }

  const fontSize = parseInt(document.getElementById('fontSize').value);
  const fieldOrder = document.getElementById('fieldOrder').value;

  let logoDataUrl = null;

  const products = await parseDocx(docxInput);
  console.log('Parsed products:', products);
  for (const [name, product] of Object.entries(products)) {
    const canvas = document.createElement('canvas');
    product.barcodeDataUrl = generateBarcode(product.barcode, canvas);
  }

  generatePDF(products, fontSize, fieldOrder, logoDataUrl);
});