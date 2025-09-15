
# Sample Interview Transcripts

## Transcript A (Strong)

**Interviewer:** We'll begin with a baseline. What is an absolute reference?  
**Candidate:** Absolute reference uses `$` to lock a row/column (e.g., `$A$1`). It prevents the reference from shifting when formulas are filled.  
**Interviewer:** VLOOKUP vs INDEX/MATCH?  
**Candidate:** VLOOKUP is simpler but brittle (leftmost column constraint). INDEX/MATCH is more flexible and faster on wide tables; XLOOKUP is the modern alternative.  
**Interviewer:** COUNT vs COUNTA vs COUNTIF?  
**Candidate:** COUNT numeric cells; COUNTA non-empty; COUNTIF counts based on criteria.

**Hands-on:** C2 `=B2*0.1`, E2 `=VLOOKUP(D2,A2:B5,2,FALSE)` with D2=1002, G2 `=SUMIF(A2:A5,">=1003",B2:B5)`  
**Candidate:** Completes correctly.

**Scenario:**  
**Candidate:** Use TRIM/CLEAN for spaces, consistent date parsing with TEXT/DATE, Remove Duplicates, then Pivot by month to sum revenue; optionally Power Query to normalize before pivoting.

**Summary:** Overall 92/100; strengths in formulas and data cleaning.

---

## Transcript B (Needs Improvement)

**Interviewer:** What is an absolute reference?  
**Candidate:** Not sure.

**VLOOKUP vs INDEX/MATCH?**  
**Candidate:** I always use VLOOKUP.

**COUNT vs COUNTA vs COUNTIF?**  
**Candidate:** Counts things?

**Hands-on:** Only types values (hardcoded) without formulas; wrong totals.

**Scenario:** Mentions sorting but not cleaning or pivoting.

**Summary:** 38/100. Work on `$` references, lookup functions, and pivot basics.
