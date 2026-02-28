// Bill generation service - creates thermal receipt style bills
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { formatToken } from './tokenService';

// Generate HTML for thermal receipt style bill
const generateBillHTML = (billData) => {
  const { shopName, token, items, total, date, time } = billData;

  const itemRows = items.map(item => `
    <tr>
      <td style="text-align: left; padding: 4px 0;">${item.name}</td>
      <td style="text-align: center; padding: 4px 0;">₹${item.price}  ×  ${item.quantity}</td>
      <td style="text-align: right; padding: 4px 0;">₹${(item.quantity * item.price).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          background: #fff;
          padding: 10px;
          max-width: 280px;
          margin: 0 auto;
        }
        .receipt {
          border: 1px dashed #000;
          padding: 15px;
        }
        .header {
          text-align: center;
          border-bottom: 1px dashed #000;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }
        .shop-name {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .token-section {
          text-align: center;
          background: #f5f5f5;
          padding: 10px;
          margin: 10px 0;
          border-radius: 5px;
        }
        .token-label {
          font-size: 10px;
          color: #666;
        }
        .token-number {
          font-size: 32px;
          font-weight: bold;
          color: #FF6B35;
        }
        .datetime {
          font-size: 10px;
          color: #666;
          text-align: center;
          margin-bottom: 10px;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0;
        }
        .items-header {
          border-bottom: 1px solid #000;
          font-weight: bold;
        }
        .items-header td {
          padding: 5px 0;
        }
        .divider {
          border-top: 1px dashed #000;
          margin: 10px 0;
        }
        .total-section {
          display: flex;
          justify-content: space-between;
          font-size: 16px;
          font-weight: bold;
          padding: 10px 0;
        }
        .footer {
          text-align: center;
          font-size: 10px;
          color: #666;
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px dashed #000;
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <div class="shop-name">${shopName}</div>
        </div>
        
        <div class="token-section">
          <div class="token-label">TOKEN NO.</div>
          <div class="token-number">${formatToken(token)}</div>
        </div>
        
        <div class="datetime">
          ${date} | ${time}
        </div>
        
        <table class="items-table">
          <tr class="items-header">
            <td style="text-align: left;">Item</td>
            <td style="text-align: center;">Qty</td>
            <td style="text-align: right;">Amt</td>
          </tr>
          ${itemRows}
        </table>
        
        <div class="divider"></div>
        
        <div class="total-section">
          <span>TOTAL</span>
          <span>₹${total}</span>
        </div>
        
        <div class="footer">
          Thank you! Visit again.
        </div>
      </div>
    </body>
    </html>
  `;
};

// Generate and return PDF file URI
export const generateBillPDF = async (billData) => {
  try {
    const html = generateBillHTML(billData);

    const { uri } = await Print.printToFileAsync({
      html,
      width: 280,
      height: 500,
    });

    return uri;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

// Share/Download the bill
export const shareBill = async (billData) => {
  try {
    const pdfUri = await generateBillPDF(billData);

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Bill Token ${formatToken(billData.token)}`,
        UTI: 'com.adobe.pdf',
      });
      return true;
    } else {
      console.log('Sharing not available');
      return false;
    }
  } catch (error) {
    console.error('Error sharing bill:', error);
    throw error;
  }
};

// Print bill directly (if printer available in future)
export const printBill = async (billData) => {
  try {
    const html = generateBillHTML(billData);
    await Print.printAsync({ html });
    return true;
  } catch (error) {
    console.error('Error printing bill:', error);
    throw error;
  }
};

// Get formatted current date and time
export const getCurrentDateTime = () => {
  const now = new Date();

  const date = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const time = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return { date, time };
};

export default {
  generateBillHTML,
  generateBillPDF,
  shareBill,
  printBill,
  getCurrentDateTime,
};
