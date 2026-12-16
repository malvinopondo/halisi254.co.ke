# M-Pesa checkout setup

## 1. Order sheet
Create a Google Sheet, open Extensions > Apps Script, paste this, then Deploy > New deployment > Web app
(Execute as: Me, Who has access: Anyone). Copy the web app URL into ORDER_WEBHOOK_URL and keep it private.

```js
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var keys = ['reference','checkoutRequestId','status','name','phone','address','items','total','receipt','amountPaid'];
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    .appendRow([new Date()].concat(keys.map(function (k) { return d[k] === undefined ? '' : d[k]; })));
  return ContentService.createTextOutput('ok');
}
```
Columns: time, reference, request ID, status, name, phone, address, items, total, receipt, amount paid.
Each order adds several rows; match them on reference / request ID. Ship only when a row says PAID
and you can see the money in your M-Pesa statement.

## 2. Daraja (developer.safaricom.co.ke)
Create a sandbox app for the consumer key and secret, and take the test shortcode and passkey from the
M-Pesa Express test page. For real payments, complete Go Live with your Paybill or Till.

## 3. Vercel > Settings > Environment Variables
Add everything in .env.example, then redeploy. Set STOCK_CONFIRMED=true only when stock is real.
Test on your public domain: Safaricom cannot reach a preview that requires a Vercel login.
Note: with a sandbox setup on the live site, do not leave checkout open to customers.
