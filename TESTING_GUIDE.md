# Testing Guide - Lead Import & Status Management

## Prerequisites

Before testing, ensure:
1. Database has the required fields (see Database Setup below)
2. Backend server is running
3. Frontend dev server is running
4. You have admin and sales credentials

## Database Setup

Run this SQL in your Supabase SQL Editor:

```sql
-- Add new tracking fields if they don't exist
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS terakhir_kontak DATE,
ADD COLUMN IF NOT EXISTS jam_terakhir_kontak TIME;

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'leads' 
AND column_name IN ('terakhir_kontak', 'jam_terakhir_kontak');
```

Expected output:
```
column_name          | data_type
---------------------|----------
terakhir_kontak      | date
jam_terakhir_kontak  | time
```

---

## Test Suite

### Test 1: CSV Import - Invalid Header Count

**Objective**: Verify system rejects CSV with wrong number of columns

**Steps**:
1. Login as admin (admin@gmail.com / 123456)
2. Navigate to: Admin → Distribusi Leads
3. Click "Import CSV" button
4. Create a test CSV file with WRONG column count:
   ```csv
   nama,telepon,umur
   Test User,08123456789,30
   ```
5. Upload this file

**Expected Result**:
- ❌ Import should FAIL
- Error message: "Header tidak valid. Diharapkan 29 kolom, tetapi ditemukan 3 kolom..."
- No data imported to database
- Modal should remain open showing error

**Actual Result**: _[Fill after testing]_

---

### Test 2: CSV Import - Invalid Header Names

**Objective**: Verify system rejects CSV with wrong column names

**Steps**:
1. Login as admin
2. Navigate to: Admin → Distribusi Leads
3. Click "Import CSV" button
4. Create CSV with correct count but WRONG names:
   ```csv
   name,phone,pekerjaan,sektor_industri,domisili,umur,jenis_kelamin,status_pernikahan,status_kontak,saldo,age,job,marital,education,default,housing,loan,contact,month,day_of_week,campaign,pdays,previous,poutcome,emp.var.rate,cons.price.idx,cons.conf.idx,euribor3m,nr.employed
   Test User,08123456789,Admin,Tech,Jakarta,30,Pria,Menikah,contacted,5000000,30,admin.,married,university.degree,no,yes,no,cellular,may,mon,1,999,0,nonexistent,1.1,93.994,-36.4,4.857,5191.0
   ```
5. Upload this file

**Expected Result**:
- ❌ Import should FAIL
- Error message: "Header tidak sesuai di kolom 1. Diharapkan 'nama', tetapi ditemukan 'name'..."
- No data imported
- Modal shows error

**Actual Result**: _[Fill after testing]_

---

### Test 3: CSV Import - Valid Template

**Objective**: Verify successful import with correct template

**Steps**:
1. Login as admin
2. Navigate to: Admin → Distribusi Leads
3. Click "Import CSV" button
4. Click "Download Template CSV"
5. Open downloaded template and verify it has sample data
6. Modify sample data (change names, phones, etc.) but keep headers intact
7. Save and upload the modified template

**Expected Result**:
- ✅ Import should SUCCEED
- Success message: "Berhasil mengimport X leads dengan ML scoring."
- Modal closes automatically
- Toast notification appears
- Page refreshes showing new leads

**Actual Result**: _[Fill after testing]_

---

### Test 4: Imported Lead Default Status

**Objective**: Verify imported leads have correct default values

**Steps**:
1. After successful import from Test 3
2. Navigate to: Admin → Distribusi Leads
3. View the imported leads in the table
4. Note the leads you just imported

**Expected Result**:
- All imported leads show: Status = "Belum Ditugaskan" (Unassigned)
- Filter by "Belum Ditugaskan" should show your new leads

**Database Verification** (run in Supabase SQL Editor):
```sql
SELECT nama, status_kontak, terakhir_kontak, jam_terakhir_kontak, assigned_to
FROM leads
WHERE created_at > NOW() - INTERVAL '5 minutes'
ORDER BY created_at DESC
LIMIT 10;
```

**Expected Database Values**:
- `status_kontak` = 'not-contacted'
- `terakhir_kontak` = NULL
- `jam_terakhir_kontak` = NULL
- `assigned_to` = NULL

**Actual Result**: _[Fill after testing]_

---

### Test 5: Assign Lead to Sales

**Objective**: Verify lead assignment doesn't change status

**Steps**:
1. Login as admin
2. Navigate to: Admin → Distribusi Leads
3. Select one or more imported leads (checkbox)
4. Select a sales agent from dropdown
5. Click "Tugaskan" button

**Expected Result**:
- Success message appears
- Selected leads now show sales agent name
- Status should STILL be 'not-contacted' (no change)

**Database Verification**:
```sql
SELECT nama, status_kontak, terakhir_kontak, assigned_to
FROM leads
WHERE id = '<lead-id-you-assigned>';
```

**Expected Database Values**:
- `status_kontak` = 'not-contacted' (unchanged)
- `terakhir_kontak` = NULL (unchanged)
- `assigned_to` = [sales-user-id] (updated)

**Actual Result**: _[Fill after testing]_

---

### Test 6: Sales Action - Contact Lead

**Objective**: Verify status updates only when sales takes action

**Steps**:
1. Logout from admin
2. Login as sales agent (sales@gmail.com / 123456)
3. Navigate to: Sales → Daftar Leads
4. Find a lead with status "Not Contacted"
5. Click "Aksi Lead" button on that lead
6. Fill the form:
   - Ketertarikan: Tertarik
   - Status Kontak: Contacted
   - Catatan: "Customer interested in product X"
7. Click "Simpan"

**Expected Result**:
- Success message/toast appears
- Modal closes
- Lead status changes from "Not Contacted" to "Contacted"

**Database Verification**:
```sql
SELECT nama, status_kontak, ketertarikan, terakhir_kontak, jam_terakhir_kontak, catatan
FROM leads
WHERE id = '<lead-id-you-contacted>';
```

**Expected Database Values**:
- `status_kontak` = 'contacted' (updated)
- `ketertarikan` = 'tertarik' (updated)
- `terakhir_kontak` = [TODAY'S DATE] (e.g., '2025-01-15')
- `jam_terakhir_kontak` = [CURRENT TIME] (e.g., '14:30:45')
- `catatan` = "Customer interested in product X"

**Actual Result**: _[Fill after testing]_

---

### Test 7: Sales Action - Follow Up

**Objective**: Verify follow-up status also updates contact time

**Steps**:
1. Login as sales agent
2. Find another "Not Contacted" lead
3. Click "Aksi Lead"
4. Fill form:
   - Ketertarikan: Pikir-pikir Dulu
   - Status Kontak: Follow Up
   - Catatan: "Will call back next week"
5. Click "Simpan"

**Expected Result**:
- Lead status changes to "Follow Up"
- Contact date/time recorded

**Database Verification**:
```sql
SELECT nama, status_kontak, terakhir_kontak, jam_terakhir_kontak
FROM leads
WHERE id = '<lead-id-for-follow-up>';
```

**Expected Database Values**:
- `status_kontak` = 'follow-up'
- `terakhir_kontak` = [TODAY'S DATE]
- `jam_terakhir_kontak` = [CURRENT TIME]

**Actual Result**: _[Fill after testing]_

---

### Test 8: Login Performance

**Objective**: Verify login is fast and responsive

**Steps**:
1. Logout completely
2. Open browser DevTools (F12)
3. Go to Network tab
4. Navigate to login page
5. Enter credentials (admin@gmail.com / 123456)
6. Click "Sign In"
7. Note time from click to dashboard load

**Expected Result**:
- Login processes immediately (< 1 second for validation)
- Redirect happens without visible delay
- No loading screen after successful authentication
- Dashboard appears quickly (< 2 seconds total)

**Performance Metrics to Check**:
- Network requests: Should be minimal
- No redundant auth checks
- State updates happen synchronously

**Actual Result**: _[Fill after testing]_

---

### Test 9: Status Preservation on CSV Import

**Objective**: Verify CSV status_kontak column is ignored

**Steps**:
1. Login as admin
2. Create CSV with status_kontak = 'contacted':
   ```csv
   nama,telepon,pekerjaan,sektor_industri,domisili,umur,jenis_kelamin,status_pernikahan,status_kontak,saldo,age,job,marital,education,default,housing,loan,contact,month,day_of_week,campaign,pdays,previous,poutcome,emp.var.rate,cons.price.idx,cons.conf.idx,euribor3m,nr.employed
   Test User,08123456789,Admin,Tech,Jakarta,30,Pria,Menikah,contacted,5000000,30,admin.,married,university.degree,no,yes,no,cellular,may,mon,1,999,0,nonexistent,1.1,93.994,-36.4,4.857,5191.0
   ```
3. Import this CSV

**Expected Result**:
- Import succeeds
- Despite CSV having 'contacted', lead should be 'not-contacted'

**Database Verification**:
```sql
SELECT nama, status_kontak
FROM leads
WHERE nama = 'Test User'
ORDER BY created_at DESC
LIMIT 1;
```

**Expected**: `status_kontak` = 'not-contacted' (CSV value ignored)

**Actual Result**: _[Fill after testing]_

---

## Test Results Summary

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Invalid Header Count | ⬜ | |
| 2 | Invalid Header Names | ⬜ | |
| 3 | Valid Template Import | ⬜ | |
| 4 | Default Status Check | ⬜ | |
| 5 | Assign Lead | ⬜ | |
| 6 | Sales Contact Action | ⬜ | |
| 7 | Sales Follow Up | ⬜ | |
| 8 | Login Performance | ⬜ | |
| 9 | Status Preservation | ⬜ | |

**Legend**: 
- ⬜ Not Tested
- ✅ Passed
- ❌ Failed
- ⚠️ Passed with issues

---

## Troubleshooting

### Issue: Import fails with "column does not exist"

**Solution**: Run database migration:
```sql
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS terakhir_kontak DATE,
ADD COLUMN IF NOT EXISTS jam_terakhir_kontak TIME;
```

### Issue: Status doesn't update when sales takes action

**Checklist**:
1. Check browser console for errors
2. Verify ActionModal is submitting with correct status
3. Check network tab for API call success
4. Verify backend updateLead endpoint is working
5. Check Supabase logs for database errors

### Issue: Login redirect is slow

**Checklist**:
1. Check browser console for errors
2. Verify Supabase auth is responding quickly
3. Check network tab for slow API calls
4. Clear browser cache and try again
5. Check if redux/state management is causing delays

---

## Reporting Issues

If any test fails, please document:
1. Test number and name
2. Steps taken
3. Expected vs actual result
4. Screenshots or screen recordings
5. Browser console errors
6. Network tab information

Create an issue in the repository with this information.
