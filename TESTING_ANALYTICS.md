# Testing Guide for Analytics Changes

## Prerequisites
- Access to the application with admin and sales accounts
- Test data with various lead statuses and credit applications

## Test Data Setup

### Sample Leads for Testing
Create leads with the following configurations:

**Month 1 (Previous Month):**
- 5 leads with `ketertarikan = 'tertarik'` (interested)
- 3 leads with `status_kontak = 'follow-up'`
- 2 leads with `status_kontak = 'not-contacted'`

**Month 2 (Current Month):**
- 10 leads with `ketertarikan = 'tertarik'` (interested)
- 5 leads with `status_kontak = 'follow-up'`
- 3 leads with `status_kontak = 'not-contacted'`
- 2 leads with `ketertarikan = 'tidak-tertarik'` (not interested)

**Multiple Sales Users:**
- Sales A: 8 interested leads
- Sales B: 5 interested leads
- Sales C: 3 interested leads

**Credit Applications:**
- Sales A: 2 approved credits (100,000,000 and 50,000,000)
- Sales B: 1 approved credit (75,000,000)
- Sales C: 0 approved credits

## Test Cases

### Sales Analytics Page Tests

#### Test 1: Nasabah Aktif (Active Customers) KPI
**Steps:**
1. Login as sales user
2. Navigate to Analytics page
3. Select current month
4. Check "Nasabah Aktif" KPI card

**Expected Result:**
- Should show count of leads with `ketertarikan = 'tertarik'` for selected month
- Example: If 10 leads are interested → shows "10"

**Pass/Fail:** ___

---

#### Test 2: MoM Growth Calculation
**Steps:**
1. On Analytics page, select Month 2
2. Check "Pertumbuhan (MoM)" KPI card

**Expected Result:**
- Should calculate: (current_interested - previous_interested) / previous_interested * 100
- Example: Month 1 = 5 interested, Month 2 = 10 interested → (10-5)/5 * 100 = +100%
- Should show "+100.0%" with green background

**Pass/Fail:** ___

---

#### Test 3: MoM Growth from Zero
**Steps:**
1. Select a month where previous month had 0 interested leads
2. Current month has > 0 interested leads
3. Check "Pertumbuhan (MoM)" KPI

**Expected Result:**
- Should show "+100.0%" (100% growth from zero)

**Pass/Fail:** ___

---

#### Test 4: Conversion Rate Calculation
**Steps:**
1. On Analytics page, check "Conversion Rate Bulanan" KPI
2. Count manually: interested leads / contacted leads * 100

**Expected Result:**
- Example: 10 contacted, 8 interested → 80.0%
- Should match manual calculation

**Pass/Fail:** ___

---

#### Test 5: Total Leads Aktif KPI
**Steps:**
1. Check "Total Leads Aktif" KPI card
2. Compare with "Nasabah Aktif" card

**Expected Result:**
- Should show same number as "Nasabah Aktif"
- Both should count interested leads only

**Pass/Fail:** ___

---

#### Test 6: Distribusi Ketertarikan Pie Chart
**Steps:**
1. On Analytics page, scroll to "Distribusi Ketertarikan" chart
2. Verify three categories are shown

**Expected Result:**
- **Tertarik** (Green): Count of leads with `ketertarikan = 'tertarik'`
- **Perlu Follow Up** (Orange): Count of leads with `status_kontak = 'follow-up'`
- **Belum Dihubungi** (Gray): Count of leads with `status_kontak = 'not-contacted'` or NULL

**Pass/Fail:** ___

---

### Admin Performance Page Tests

#### Test 7: Top Performer Card
**Steps:**
1. Login as admin
2. Navigate to "Performa Tim" page
3. Check "Top Performer" card

**Expected Result:**
- Should show sales user with MOST interested leads (not highest revenue)
- Example: Sales A (8 interested) should be top performer, not Sales B even if B has more revenue
- Below name should show "8 Nasabah Tertarik" (not revenue amount)

**Pass/Fail:** ___

---

#### Test 8: Pinjaman Disetujui (Approved Loans) Card
**Steps:**
1. On Performa Tim page
2. Check "Pinjaman Disetujui" card (previously "Potensi Revenue")

**Expected Result:**
- Should sum `jumlah_pengajuan` from approved credits only
- Example: Sales A (150,000,000) + Sales B (75,000,000) = "Rp 225,000,000"
- Should NOT include pending or rejected credits

**Pass/Fail:** ___

---

#### Test 9: Detail Kinerja Individu Table - Column Names
**Steps:**
1. Scroll to "Detail Kinerja Individu" table
2. Check column headers

**Expected Result:**
- Columns should be:
  1. Nama Sales
  2. Leads (Total) - total assigned
  3. Dihubungi - leads with status 'contacted' or 'follow-up'
  4. Tertarik - leads with ketertarikan 'tertarik'
  5. Konversi - percentage
  6. Pinjaman Disetujui - sum of approved credits

**Pass/Fail:** ___

---

#### Test 10: Table Sorting by Interested Count
**Steps:**
1. Check the order of sales in the table
2. Verify ordering

**Expected Result:**
- Table should be sorted by "Tertarik" column (descending)
- Sales with most interested customers at top
- Example order: Sales A (8) → Sales B (5) → Sales C (3)

**Pass/Fail:** ___

---

#### Test 11: Chart Data Consistency
**Steps:**
1. Check the bar chart "Perbandingan Aktivitas Sales"
2. Verify bars match table data

**Expected Result:**
- Green bars (Tertarik) should match "Tertarik" column in table
- Blue bars (Dihubungi) should match "Dihubungi" column
- Gray bars (Ditugaskan) should match "Leads (Total)" column

**Pass/Fail:** ___

---

#### Test 12: Month Filter
**Steps:**
1. Change month filter to different months
2. Verify data updates

**Expected Result:**
- Top performer may change based on month
- Revenue totals should update
- Table data should reflect selected month only

**Pass/Fail:** ___

---

#### Test 13: PDF Report Download (Admin)
**Steps:**
1. Click "Unduh PDF" button on Performa Tim page
2. Open downloaded PDF

**Expected Result:**
- PDF should show updated column names:
  - "Pinjaman Disetujui" (not "Potensi Revenue")
- Table data should match screen display

**Pass/Fail:** ___

---

#### Test 14: PDF Report Download (Sales)
**Steps:**
1. Login as sales user
2. Go to Analytics page
3. Click "Unduh Laporan" button

**Expected Result:**
- PDF should show:
  - "Nasabah Aktif/Tertarik" metric
  - "Leads Dihubungi" metric
  - "Conversion Rate" metric
  - "Pertumbuhan (MoM)" metric

**Pass/Fail:** ___

---

## Edge Cases to Test

### Edge Case 1: No Data
**Steps:**
1. Select a month with no leads
2. Check all KPIs and charts

**Expected Result:**
- KPIs show 0 or 0%
- Charts are empty or show "Belum ada data"
- No errors displayed

**Pass/Fail:** ___

---

### Edge Case 2: All Leads Not Contacted
**Steps:**
1. Create a month where all leads have status 'not-contacted'
2. Check conversion rate

**Expected Result:**
- Conversion rate should be 0% (no contacted leads)
- Pie chart should show only "Belum Dihubungi"

**Pass/Fail:** ___

---

### Edge Case 3: No Approved Credits
**Steps:**
1. Ensure no credits have status 'approved'
2. Check "Pinjaman Disetujui" card

**Expected Result:**
- Should show "Rp 0"
- No errors

**Pass/Fail:** ___

---

### Edge Case 4: Negative Growth
**Steps:**
1. Month 1: 10 interested leads
2. Month 2: 5 interested leads
3. Check MoM growth for Month 2

**Expected Result:**
- Should show "-50.0%" (negative growth)
- Card should have red background

**Pass/Fail:** ___

---

## Automated Verification Queries

Run these SQL queries to verify calculations manually:

### Count Interested Leads by Month
```sql
SELECT 
    DATE_TRUNC('month', created_at) as month,
    COUNT(*) as interested_count
FROM leads
WHERE ketertarikan = 'tertarik'
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC;
```

### Count Contacted Leads by Month
```sql
SELECT 
    DATE_TRUNC('month', created_at) as month,
    COUNT(*) as contacted_count
FROM leads
WHERE status_kontak IN ('contacted', 'follow-up')
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC;
```

### Sum Approved Credits by Sales User
```sql
SELECT 
    u.name,
    COUNT(c.id) as approved_count,
    SUM(c.jumlah_pengajuan) as total_approved_amount
FROM credits c
JOIN users u ON c.user_id = u.id
WHERE c.status = 'approved'
GROUP BY u.name
ORDER BY total_approved_amount DESC;
```

### Top Performer by Interested Count
```sql
SELECT 
    u.name,
    COUNT(l.id) as interested_count
FROM leads l
JOIN users u ON l.assigned_to = u.id
WHERE l.ketertarikan = 'tertarik'
GROUP BY u.name
ORDER BY interested_count DESC
LIMIT 1;
```

---

## Sign-off

**Tested by:** ___________________
**Date:** ___________________
**Overall Result:** PASS / FAIL
**Notes:**
___________________________________________
___________________________________________
___________________________________________
