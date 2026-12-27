# SMT Invoice Studio

Company invoice desk for **Shree Maruthi Travels**, Bengaluru.

This app is built from the GST tax invoices already raised for Traveltime Mobility, Golden Ikon, Srinivasa Road Transport, ITER Mobility, VTT Transport, and Berggruen Car Rentals.

## Run

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal.

## Live site

The production build is published on GitHub Pages.

## What it does

- Dashboard of billed value, GST, and outstanding invoices
- Client masters with GSTIN, addresses, and invoice series
- Five invoice layouts matching the printed bills
- Forward charge 5% (CGST 2.5% + SGST 2.5%) and reverse charge
- Post-tax extras: driver allowance, toll/parking, interstate permit
- Monthly run to clone last month’s bills
- No Dues Certificate for Berggruen
- GST summary report
- Print / Save as PDF
- JSON backup in Settings

Original PDFs are stored in `archive/invoices`.
