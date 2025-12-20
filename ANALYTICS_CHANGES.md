# Analytics Modifications Summary

## Overview
This document describes the changes made to the analytics features for both Sales and Admin sides of the application.

## Changes Made

### 1. Sales Analytics Page (`frontend/src/pages/sales/AnalyticsPage.jsx`)

#### KPI Card Changes:
1. **"Leads Baru" → "Nasabah Aktif"**
   - Previously: Showed total leads imported/uploaded per month
   - Now: Shows count of interested customers (`ketertarikan = 'tertarik'`) per month
   - Variable changed: `newLeads` → `interestedLeads`

2. **"Pertumbuhan MoM" (Month-over-Month Growth)**
   - Previously: Calculated based on total leads (all imported leads)
   - Now: Calculated based on interested customers only
   - Formula: `(current_month_interested - prev_month_interested) / prev_month_interested * 100`
   - If previous month = 0 and current > 0, returns 100%
   - Variable changed: `prevMonthTotal` → `prevMonthInterested`

3. **"Conversion Rate Bulanan"** (No Change)
   - Still calculates: `interested / contacted * 100%`
   - Already working correctly

4. **"Konversi Sales" → "Total Leads Aktif"**
   - Label changed to better reflect it shows interested leads count
   - Shows same value as "Nasabah Aktif"

#### Pie Chart Changes:
**"Distribusi Ketertarikan"** now shows three categories:
- **Tertarik** (Green): Leads with `ketertarikan = 'tertarik'`
- **Perlu Follow Up** (Orange): Leads with `status_kontak = 'follow-up'`
- **Belum Dihubungi** (Gray): Leads with `status_kontak = 'not-contacted'` or NULL

Previously showed: Tertarik, Tidak Tertarik, Belum Respon

### 2. Admin Performance Page Changes

#### Backend (`backend/controllers/adminController.js`):

1. **Top Performer Logic**
   - Previously: Sorted by `potential_revenue` (highest revenue first)
   - Now: Sorted by `leads_interested` (most interested customers first)
   - Top performer = sales with most interested customers

2. **Potential Revenue Calculation**
   - Previously: Sum of `saldo` field from interested leads
   - Now: Sum of `jumlah_pengajuan` from **approved credits** only
   - Only counts credits with `status = 'approved'`
   - Queries `credits` table and joins with user's credits
   - Empty if no approved credits exist

3. **New Field Added**
   - Added `leads_interested` to performance data response
   - Counts leads with `ketertarikan = 'tertarik'`

#### Frontend (`frontend/src/pages/admin/AdminPerformancePage.jsx`):

1. **Top Performer Card**
   - Previously: Showed revenue amount below name
   - Now: Shows interested customer count (e.g., "10 Nasabah Tertarik")

2. **Total Revenue Card**
   - Label changed: "Potensi Revenue" → "Pinjaman Disetujui"
   - Description: "Akumulasi pendapatan potensial" → "Total kredit yang disetujui"
   - Now accurately reflects approved loan amounts

3. **Table Column Header**
   - Changed: "Potensi Revenue" → "Pinjaman Disetujui"

4. **Chart Labels** (No Change Needed)
   - Already uses `leads_interested` field correctly

## Database Schema Requirements

No new database fields are required. All changes use existing fields:
- `ketertarikan` (text): 'tertarik', 'tidak-tertarik', or NULL
- `status_kontak` (text): 'contacted', 'follow-up', 'not-contacted'
- `credits.jumlah_pengajuan` (numeric): Loan amount
- `credits.status` (text): 'pending', 'approved', 'rejected'

## Testing Recommendations

### Sales Analytics:
1. Create test leads with different `ketertarikan` values across multiple months
2. Verify "Nasabah Aktif" counts only 'tertarik' leads
3. Verify MoM growth calculates correctly:
   - Month 1: 10 tertarik → Month 2: 5 tertarik = -50% growth
   - Month 1: 0 tertarik → Month 2: 5 tertarik = +100% growth
4. Verify pie chart shows correct categories

### Admin Performance:
1. Create test sales users with different numbers of interested leads
2. Verify top performer is based on interested count, not revenue
3. Create approved credits and verify revenue calculation
4. Verify table shows correct interested counts per sales

## Key Business Logic

### What Makes a Customer "Active/Interested"?
A lead is considered active/interested when:
- `ketertarikan = 'tertarik'`

### What Makes a Lead "Contacted"?
A lead is considered contacted when:
- `status_kontak = 'contacted'` OR `status_kontak = 'follow-up'`

### What Counts as Revenue?
Only approved loan applications:
- Credit record with `status = 'approved'`
- Uses `jumlah_pengajuan` field (loan amount)

## Files Modified
1. `frontend/src/pages/sales/AnalyticsPage.jsx`
2. `frontend/src/pages/admin/AdminPerformancePage.jsx`
3. `backend/controllers/adminController.js`

## Backward Compatibility
- All changes are backward compatible
- No breaking changes to API contracts
- Existing data works with new logic
- No database migrations required
