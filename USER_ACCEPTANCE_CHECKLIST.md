# User Acceptance Checklist

## Overview
This checklist helps you verify that all analytics changes have been implemented correctly according to your requirements.

---

## Pre-Testing Setup

### 1. Environment Setup
- [ ] Pull the latest code from branch `copilot/update-analytic-features`
- [ ] Install dependencies: `cd frontend && npm install`
- [ ] Install dependencies: `cd backend && npm install`
- [ ] Ensure database is accessible
- [ ] Ensure you have test data with various lead statuses

### 2. Test Data Requirements
You need leads with these characteristics:
- [ ] At least 5 leads with `ketertarikan = 'tertarik'` (interested)
- [ ] At least 3 leads with `status_kontak = 'follow-up'`
- [ ] At least 3 leads with `status_kontak = 'not-contacted'`
- [ ] Leads from at least 2 different months
- [ ] At least 2 sales users with different numbers of interested leads
- [ ] At least 1 approved credit application

---

## Sales Analytics Testing

### ✅ KPI Cards
Access: Login as sales → Navigate to Analytics page

**Card 1: Nasabah Aktif**
- [ ] Shows count of interested customers (not all leads)
- [ ] Number matches leads with `ketertarikan = 'tertarik'`
- [ ] Updates when changing month filter

**Card 2: Pertumbuhan (MoM)**
- [ ] Shows percentage growth of interested customers
- [ ] Positive number has green background
- [ ] Negative number has red background
- [ ] Shows +100% when previous month had 0 interested

**Card 3: Conversion Rate Bulanan**
- [ ] Shows percentage of interested/contacted
- [ ] Number makes sense (between 0-100%)

**Card 4: Total Leads Aktif**
- [ ] Shows same number as Card 1 (as requested)
- [ ] Updates when changing month filter

### ✅ Pie Chart: Distribusi Ketertarikan
- [ ] Shows three categories: Tertarik (green), Perlu Follow Up (orange), Belum Dihubungi (gray)
- [ ] No category named "Tidak Tertarik" or "Belum Respon"
- [ ] Numbers add up correctly (no missing or double-counted leads)
- [ ] Updates when changing month filter

### ✅ PDF Download (Sales)
- [ ] Click "Unduh Laporan" button
- [ ] PDF downloads successfully
- [ ] PDF shows "Nasabah Aktif/Tertarik" metric
- [ ] Numbers match the screen display

---

## Admin Performance Testing

### ✅ Top Performer Card
Access: Login as admin → Navigate to "Performa Tim"

- [ ] Card shows sales agent with MOST interested customers
- [ ] Below name shows "X Nasabah Tertarik" (not revenue amount)
- [ ] Top performer changes when filter changes
- [ ] Top performer is NOT necessarily the one with highest revenue

### ✅ Pinjaman Disetujui Card
- [ ] Title is "Pinjaman Disetujui" (not "Potensi Revenue")
- [ ] Description says "Total kredit yang disetujui"
- [ ] Amount is sum of approved credits only
- [ ] Amount may be LESS than before (doesn't include all interested leads' saldo)

### ✅ Performance Table
- [ ] Column header is "Pinjaman Disetujui" (not "Potensi Revenue")
- [ ] Table is sorted by "Tertarik" column (descending)
- [ ] Sales with most interested leads is at top
- [ ] "Dihubungi" shows contacted leads count
- [ ] "Tertarik" shows interested leads count
- [ ] "Pinjaman Disetujui" shows approved credit amounts

### ✅ Bar Chart
- [ ] Green bars (Tertarik) match table's "Tertarik" column
- [ ] Blue bars (Dihubungi) match table's "Dihubungi" column
- [ ] Gray bars (Ditugaskan) match table's "Leads (Total)" column

### ✅ Month Filter
- [ ] Can change month and year
- [ ] All data updates when filter changes
- [ ] Top performer may change based on month
- [ ] Revenue totals update correctly

### ✅ PDF Download (Admin)
- [ ] Click "Unduh PDF" button
- [ ] PDF downloads successfully
- [ ] PDF shows "Pinjaman Disetujui" column (not "Potensi Revenue")
- [ ] Numbers match the screen display

---

## Edge Cases Testing

### ✅ Empty Data
- [ ] Select a month with no leads
- [ ] All KPIs show 0 or 0%
- [ ] No errors displayed
- [ ] Charts are empty or show "Belum ada data"

### ✅ No Approved Credits
- [ ] Ensure no credits have status 'approved'
- [ ] "Pinjaman Disetujui" shows "Rp 0"
- [ ] No errors displayed

### ✅ All Leads Not Contacted
- [ ] Create scenario where all leads are 'not-contacted'
- [ ] Conversion rate shows 0%
- [ ] Pie chart shows only "Belum Dihubungi"
- [ ] No errors

---

## Documentation Review

### ✅ Read Documentation
- [ ] `IMPLEMENTATION_SUMMARY.md` - Overview of all changes
- [ ] `ANALYTICS_CHANGES.md` - Technical details
- [ ] `VISUAL_CHANGES.md` - Before/after comparison
- [ ] `TESTING_ANALYTICS.md` - Detailed test cases (optional)

---

## Acceptance Criteria

### All Must Pass ✅
- [ ] All sales KPI cards show correct data
- [ ] Pie chart shows correct categories (Tertarik, Perlu Follow Up, Belum Dihubungi)
- [ ] Top performer is based on interested count (not revenue)
- [ ] "Pinjaman Disetujui" shows approved credits only
- [ ] No JavaScript errors in browser console
- [ ] No errors in backend logs
- [ ] All filters work correctly
- [ ] PDFs download and show correct data

### Nice to Have ✅
- [ ] Performance feels fast (no noticeable slowdown)
- [ ] UI looks good on mobile devices
- [ ] Dark mode works correctly (if applicable)

---

## Issues Found

If you find any issues, please document them here:

### Issue 1
- **Location**: (e.g., Sales Analytics / KPI Card 1)
- **Expected**: 
- **Actual**: 
- **Severity**: High / Medium / Low

### Issue 2
- **Location**: 
- **Expected**: 
- **Actual**: 
- **Severity**: High / Medium / Low

### Issue 3
- **Location**: 
- **Expected**: 
- **Actual**: 
- **Severity**: High / Medium / Low

---

## Final Decision

### Accept Changes? ✅
- [ ] **YES** - All tests passed, ready to merge
- [ ] **NO** - Issues found, needs fixes (list issues above)
- [ ] **PARTIAL** - Some features work, some need adjustment

### Sign-off
- **Tested by**: ___________________
- **Date**: ___________________
- **Time spent testing**: ___________ minutes
- **Overall satisfaction**: ⭐⭐⭐⭐⭐ (1-5 stars)

---

## Next Steps

### If Accepted
1. Merge branch `copilot/update-analytic-features` to main
2. Deploy to production
3. Monitor for issues in first 24 hours
4. Share release notes with team

### If Issues Found
1. Document all issues in this checklist
2. Prioritize issues (High/Medium/Low)
3. Create GitHub issues for tracking
4. Request fixes from development team

---

## Support Contacts

- **Technical Questions**: See `ANALYTICS_CHANGES.md`
- **Testing Questions**: See `TESTING_ANALYTICS.md`
- **Business Logic**: See `IMPLEMENTATION_SUMMARY.md`

---

## Quick Reference: What Changed?

### Sales Side
1. **Nasabah Aktif** = interested customers (was: all imported leads)
2. **Pertumbuhan** = growth of interested (was: growth of all leads)
3. **Pie Chart** = tertarik/follow-up/belum dihubungi (was: tertarik/tidak tertarik/belum respon)

### Admin Side
1. **Top Performer** = most interested customers (was: highest revenue)
2. **Pinjaman Disetujui** = approved credits (was: saldo of interested leads)
3. **Sorting** = by interested count (was: by revenue)

---

**Version**: 1.0
**Last Updated**: 2025-12-20
**Branch**: copilot/update-analytic-features
