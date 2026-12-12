#!/usr/bin/env python3
"""Builds the dense eval fixtures (HTML -> PDF with headless Chrome). All people, companies and amounts are fictional.
Usage: python3 evals/fixtures/build.py"""
import html, subprocess, pathlib

HERE = pathlib.Path(__file__).parent
CSS = """@page{size:A4;margin:20mm 18mm}
body{font-family:"Liberation Serif","Times New Roman",serif;font-size:11.5pt;line-height:1.42;color:#000}
h1{text-align:center;font-size:16pt;margin:0 0 4pt}
h2{font-size:12.5pt;margin:16pt 0 6pt;border-bottom:1px solid #000;padding-bottom:2pt}
.sub{text-align:center;margin-bottom:12pt}
p{margin:0 0 7pt;text-align:justify}
table{border-collapse:collapse;width:100%;margin:6pt 0 10pt}
td,th{border:1px solid #000;padding:3pt 5pt;font-size:10.5pt;text-align:left;vertical-align:top}
.pb{page-break-before:always}
.foot{margin-top:14pt;font-size:9.5pt;color:#444}"""

def page(title, body):
    return f'<!doctype html><html><head><meta charset="utf-8"><title>{html.escape(title)}</title><style>{CSS}</style></head><body>{body}</body></html>'

def pdf(name, title, body):
    h = HERE / f"{name}.html"
    h.write_text(page(title, body), encoding="utf-8")
    out = HERE / f"{name}.pdf"
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={out}", f"file://{h}"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("built", out.name)

def clauses(items):
    return "".join(f"<p><b>{n}</b> {t}</p>" for n, t in items)

# ---------------------------------------------------------------- insurance booklet (dense, multi-page)
INS = '<h1>FAMILY CARE PLUS HEALTH INSURANCE POLICY</h1><div class="sub">Policy wordings, benefits and customer information sheet<br>Suraksha Bharat Health Insurance Company Limited (a fictional company), Policy No. SBH/FCP/0004471</div>'
INS += """<h2>PART A. POLICY SCHEDULE</h2>
<table><tr><th>Policyholder</th><td>Mrs. Meera Nair</td><th>Plan</th><td>Family Care Plus (Floater)</td></tr>
<tr><th>Insured persons</th><td>Meera Nair (self, age 62), Arun Nair (spouse, age 64), Kavya Nair (daughter, age 31)</td><th>Policy period</th><td>01/04/2027 to 31/03/2028</td></tr>
<tr><th>Sum insured</th><td>Rs 10,00,000 for the policy year, shared by all insured persons</td><th>Annual premium</th><td>Rs 38,500 including GST, due on or before 01/04/2027</td></tr></table>
<p>This booklet is the contract between the Company and the policyholder. Please read all of it, including Parts D to I and the Annexures. The Company's liability is limited to what is written here.</p>
<h2>PART B. DEFINITIONS</h2>"""
INS += clauses([
("1.1 Hospital.", "An institution with at least 15 in-patient beds in towns with a population of more than 10 lakh (10 beds elsewhere), registered with the local authority, with qualified nursing staff round the clock and an operation theatre of its own."),
("1.2 In-patient hospitalisation.", "Admission in a hospital for at least 24 consecutive hours, except for the day care procedures listed in Annexure I."),
("1.3 Pre-existing disease.", "Any condition, ailment, injury or disease that was diagnosed, or for which medical advice or treatment was received, within 48 months before the first policy with the Company started, whether or not the insured person knew its name."),
("1.4 Network hospital.", "A hospital that the Company or its third party administrator (TPA) has agreed with to provide cashless treatment. The current list is available on the Company's website and may change at any time without notice to the policyholder."),
("1.5 Cashless facility.", "Payment by the Company directly to a network hospital, only after the Company has given written pre-authorisation."),
("1.6 Reasonable and customary charges.", "Charges that the Company considers are the usual charges of the hospital and the area for the same treatment. The Company's decision on what is reasonable is final for the purpose of settling a claim."),
("1.7 Grace period.", "The period of 15 days after the premium due date within which the renewal premium may be paid. Cover during the grace period is not available for any claim that arises in it."),
("1.8 Medical necessity.", "A treatment is medically necessary only if the Company's medical panel confirms that it is required for the illness and could not have been given as an out-patient."),
("1.9 Day care procedure.", "A treatment listed in Annexure I that needs less than 24 hours in hospital because of advancement of medical technology."),
("1.10 Associated medical expenses.", "Doctor's fees, nursing charges, operation theatre charges, anaesthesia and procedure charges that are connected with a hospital stay.")])
INS += '<h2 class="pb">PART C. WHAT THE POLICY COVERS</h2>'
INS += clauses([
("2.1 In-patient treatment.", "The Company will pay the admissible cost of in-patient hospitalisation of an insured person for an illness or injury that first shows itself after the waiting periods in Part E are over, up to the sum insured and subject to the limits in Part D."),
("2.2 Pre-hospitalisation.", "Medical expenses incurred up to 30 days before admission are covered if they relate to the same illness and the claim for the hospitalisation is admitted."),
("2.3 Post-hospitalisation.", "Medical expenses incurred up to 60 days after discharge are covered if they relate to the same illness, and are claimed within 15 days of the end of the 60 days."),
("2.4 Day care procedures.", "The procedures in Annexure I are covered as day care, subject to the sub-limits in Part D."),
("2.5 Ambulance.", "Road ambulance charges up to Rs 2,000 per hospitalisation."),
("2.6 AYUSH treatment.", "In-patient treatment under Ayurveda, Yoga, Unani, Siddha and Homeopathy in a government recognised hospital, up to 25 percent of the sum insured."),
("2.7 Restore benefit.", "If the sum insured is used up in a policy year, the Company will restore it once, but the restored amount can be used only for a different illness and not for the illness for which the claim was paid."),
("2.8 No-claim bonus.", "For every claim-free year, 10 percent of the sum insured is added at renewal, up to a maximum of 50 percent. The bonus is reduced by 10 percent of the sum insured in a year in which a claim is made.")])
INS += '<h2>PART D. LIMITS, SUB-LIMITS AND CO-PAYMENT</h2>'
INS += clauses([
("3.1 Room rent.", "Room rent is payable up to 1 percent of the sum insured per day, which is Rs 10,000 per day, for a single private room. For the ICU the limit is 2 percent of the sum insured per day, which is Rs 20,000 per day."),
("3.2 Proportionate deduction.", "If the insured person occupies a room with a rent above the limit in clause 3.1, every other admissible charge connected with the stay, such as doctor's fees, operation theatre charges, anaesthesia and nursing, will be paid only in the proportion that the permitted rent bears to the actual rent."),
("3.3 Disease-wise sub-limits.", "Whatever the sum insured, the most the Company will pay for the following treatments in one policy year is: cataract surgery Rs 30,000 per eye; total knee or hip replacement Rs 1,50,000; hernia repair Rs 60,000; hysterectomy Rs 75,000; kidney stones Rs 70,000; and any cardiac angioplasty Rs 2,00,000. These amounts include the hospital stay, the doctor's fees and the implant."),
("3.4 Co-payment.", "The insured person must bear 20 percent of every admissible claim amount if the insured person is aged 61 years or more on the date of admission. The co-payment is applied after the proportionate deduction in clause 3.2."),
("3.5 Treatment outside the network or in another city zone.", "If treatment is taken at a hospital that is not a network hospital, the Company will pay only 80 percent of the admissible amount. If the treatment is taken in a Zone A city (Delhi NCR, Mumbai, Chennai, Kolkata, Bengaluru) and the policy was bought on a Zone B or Zone C premium, a further co-payment of 15 percent applies."),
("3.6 Combined effect.", "Where more than one of the above applies to a claim, each reduction is applied one after the other on the amount that remains.")])
INS += '<h2 class="pb">PART E. WAITING PERIODS</h2>'
INS += clauses([
("4.1 Initial waiting period.", "No claim for any illness is payable in the first 30 days of the first policy with the Company, except a claim from an accident."),
("4.2 Pre-existing diseases.", "Claims arising from a pre-existing disease, and from any condition connected with it, are not payable until 48 continuous months of cover have been completed."),
("4.3 Specific diseases.", "For the first 24 months of continuous cover, no claim is payable for the following, whether the condition is new or old: cataract; hernia; hysterectomy and fibroids; joint replacement; kidney and gall bladder stones; piles and fistula; sinusitis; varicose veins; benign prostate enlargement; and degenerative disorders of the spine."),
("4.4 Restart after a break.", "If the policy is not renewed within the grace period, all waiting periods start again from the date the new policy begins."),
("4.5 Moratorium.", "After 60 continuous months of cover, no claim will be contested on the ground of non-disclosure, except for fraud or permanent exclusions listed in Part F.")])
INS += '<h2>PART F. WHAT IS NOT COVERED (EXCLUSIONS)</h2><p>The Company will not pay for any expense that arises directly or indirectly from, or is connected with:</p>'
INS += clauses([
("5.1", "war, invasion, civil commotion, nuclear weapons, radiation or contamination;"),
("5.2", "self-inflicted injury, attempted suicide, or injury or illness from the use of alcohol, drugs or other intoxicating substances;"),
("5.3", "cosmetic, aesthetic or plastic surgery, unless required for the reconstruction of a body part after an accident or cancer;"),
("5.4", "obesity and weight-control treatment, including bariatric surgery, unless the body mass index is 40 or more and two doctors recommend it in writing;"),
("5.5", "infertility, assisted conception, in-vitro fertilisation, surrogacy, sterilisation and contraception, and all expenses of pregnancy and childbirth;"),
("5.6", "dental treatment and dentures, unless needed after an accident and done in hospital;"),
("5.7", "spectacles, contact lenses, hearing aids, walking aids, braces and any other device that is not implanted in the body;"),
("5.8", "sleep apnoea, snoring, and treatment of any disorder of the sleep cycle;"),
("5.9", "stem cell therapy, gene therapy, robotic surgery in excess of the cost of the open procedure, and any treatment that the Company considers experimental or unproven;"),
("5.10", "congenital external diseases and defects, and any genetic disorder;"),
("5.11", "injury from adventure and hazardous sports, including paragliding, scuba diving, mountaineering and motor racing;"),
("5.12", "admission mainly for diagnostic tests, check-up, rest cure, convalescence, or because the family could not look after the patient at home;"),
("5.13", "treatment taken outside India;"),
("5.14", "any illness the insured person did not disclose when the proposal was made;"),
("5.15", "expenses listed as non-payable items in Annexure II, which the insured person must pay in every claim.")])
INS += '<h2 class="pb">PART G. HOW TO MAKE A CLAIM</h2>'
INS += clauses([
("6.1 Telling the Company.", "For a planned admission, the Company must be told at least 3 days before the admission. In an emergency, the Company must be told within 24 hours after the admission. If the Company is told late, the Company may reduce the claim by 25 percent or reject it."),
("6.2 Cashless claims.", "For cashless treatment, the insured person must obtain written pre-authorisation from the TPA before admission at a network hospital. In an emergency, authorisation must be obtained within 48 hours of admission. If authorisation is refused or not obtained, the claim becomes a reimbursement claim and the insured person must pay the hospital first."),
("6.3 Documents.", "The claim form duly filled and signed, original hospital bills and receipts, the discharge summary, all investigation and test reports, the doctor's prescription, a copy of the photo identity of the patient and a cancelled cheque of the account holder must be sent to the Company within 15 days of discharge. A claim received after this time will be rejected, unless the delay is for a reason that the Company accepts in writing."),
("6.4 Further documents.", "The Company may ask for any further document or information it considers necessary, and may have the insured person examined by a doctor chosen by the Company. If the insured person does not co-operate, the claim will not be paid."),
("6.5 Time for settlement.", "The Company will settle or reject a claim within 30 days of receiving the last document it asked for."),
("6.6 Reasons for rejection.", "A claim may be rejected if the illness is excluded, a waiting period is not over, a document is missing, the Company was not told in time, the treatment was not medically necessary in the opinion of the Company's panel, or the proposal contained wrong information.")])
INS += '<h2>PART H. RENEWAL, PREMIUM AND PORTABILITY</h2>'
INS += clauses([
("7.1 Renewal.", "The policy may be renewed every year. The renewal premium must be paid on or before the due date, or within the grace period of 15 days."),
("7.2 Premium rates.", "The premium depends on the age of the oldest insured person and moves up with each age band. The Company may revise the premium rates at any renewal with the permission of the regulator."),
("7.3 Loading on claims.", "At renewal, the Company may increase the premium by up to 10 percent for every year in which the claims paid were more than the premium received for that year."),
("7.4 Change of terms at renewal.", "The Company may change the benefits, limits and conditions of the policy at renewal, and will inform the policyholder of such change 30 days before the renewal date."),
("7.5 Withdrawal of the plan.", "The Company may withdraw this plan with 90 days' notice. In that case the policyholder will be offered a similar plan, on the terms of that plan."),
("7.6 Portability.", "The policyholder may ask to move the policy to another insurer. The request must reach the new insurer at least 45 days, and not more than 60 days, before the renewal date. If it reaches the new insurer later, the waiting periods will start again.")])
INS += '<h2 class="pb">PART I. GENERAL CONDITIONS</h2>'
INS += clauses([
("8.1 Disclosure.", "The proposal form and the statements in it are the basis of this contract. If the policyholder gave wrong information, or did not tell a fact that matters to the Company, the Company may reject any claim and cancel the policy, and the premium will not be returned."),
("8.2 Fraud.", "If any claim is in any way fraudulent or supported by a false document, all benefits under the policy are lost and the policy is cancelled from the date of the fraud. The Company may recover any amount already paid."),
("8.3 Free-look period.", "The policyholder may return a new policy within 15 days of receiving it. If no claim has been made, the premium will be returned after deducting the cost of the medical examination and stamp duty."),
("8.4 Cancellation by the policyholder.", "The policyholder may cancel the policy by giving written notice. If no claim has been made, a part of the premium is returned for the unexpired period after the Company deducts 30 percent of the annual premium as charges. Nothing is returned if a claim has been made."),
("8.5 Cancellation by the Company.", "The Company may cancel the policy by giving 15 days' notice by registered post to the last address in its records for fraud, wrong information or non-co-operation."),
("8.6 Other insurance.", "If the insured person has other insurance for the same illness, the Company will pay only its rateable share."),
("8.7 Recovery from others.", "The insured person must help the Company to recover from any other person responsible for the loss, and must not do anything to harm that right."),
("8.8 Arbitration.", "If the Company and the policyholder disagree on the amount of a claim, the matter will be decided by a sole arbitrator chosen by the Company. No court case may be filed until the arbitrator has given a decision, and no case may be filed more than 12 months after the claim was rejected."),
("8.9 Notices.", "The Company's notices sent to the last address in its records are treated as received. The policyholder must tell the Company about any change of address in writing.")])
INS += '<h2>PART J. GRIEVANCES</h2>'
INS += clauses([("9.1 Grievance Redressal Officer.", "The policyholder may write to the Grievance Redressal Officer, Suraksha Bharat Health Insurance Company Limited, 12 Business Park Road, Pune, or email grievance@surakshabharat.example. The Company will reply within 15 days.")])
INS += '<h2 class="pb">ANNEXURE I. DAY CARE PROCEDURES (EXTRACT)</h2><p>Cataract surgery, dialysis, chemotherapy, radiotherapy, lithotripsy, tonsillectomy, coronary angiography, and the other procedures listed on the Company\'s website, as amended from time to time.</p>'
INS += """<h2>ANNEXURE II. NON-PAYABLE ITEMS</h2><p>The insured person must pay the following in every claim, whatever the sum insured: registration and admission charges; hospital service charges and nursing charges not forming part of room rent; gloves, masks, syringes, cotton, bandages and other disposable items; thermometers and similar equipment; food for attendants; telephone, television and laundry charges; surcharges and GST on non-payable items; and the first Rs 1,000 of every bill for consumables.</p>
<p class="foot">SAMPLE DOCUMENT. All names, addresses and amounts are fictional and were written for the PlainPaper evaluation suite. This is not a real policy.</p>"""
pdf("health-insurance-booklet", "Family Care Plus Health Insurance Policy (booklet)", INS)

# ---------------------------------------------------------------- the same policy as a LONG booklet: reference tables come first,
# so limits, exclusions and claim rules sit about 30 pages in.
import itertools
IDX = INS.index("<h2>PART D. LIMITS")
procs = ["Excision of", "Biopsy of", "Drainage of", "Repair of", "Removal of", "Endoscopic examination of", "Laser treatment of", "Injection into", "Incision of", "Reduction of"]
sites = ["skin lesion", "breast lump", "ear canal", "nasal polyp", "tonsil", "thyroid nodule", "lymph node", "abscess of the neck", "finger", "toe nail", "hydrocele", "varicocele", "anal fissure", "bladder stone", "ureter", "prostate", "uterine polyp", "cervix", "ovarian cyst", "retina", "cornea", "eyelid", "vocal cord", "sinus", "wrist", "ankle", "knee joint", "shoulder joint", "tendon sheath", "gum"]
rows = [f"<tr><td>{i+1}</td><td>{p} {s_}</td></tr>" for i, (p, s_) in enumerate(itertools.product(procs, sites))]
TABLES = '<h2 class="pb">PART C-2. DAY CARE PROCEDURES COVERED (FULL LIST)</h2><table><tr><th>No.</th><th>Procedure</th></tr>' + "".join(rows) + "</table>"
prem = []
for band in ["18-25", "26-35", "36-45", "46-55", "56-60", "61-65", "66-70", "71-75", "76-80", "81 and above"]:
    for zone in ["Zone A", "Zone B", "Zone C"]:
        for si, base in [("Rs 3,00,000", 6200), ("Rs 5,00,000", 8900), ("Rs 10,00,000", 12400), ("Rs 15,00,000", 15800), ("Rs 25,00,000", 19900)]:
            k = ["18-25", "26-35", "36-45", "46-55", "56-60", "61-65", "66-70", "71-75", "76-80", "81 and above"].index(band)
            z = {"Zone A": 1.25, "Zone B": 1.0, "Zone C": 0.85}[zone]
            prem.append(f"<tr><td>{band}</td><td>{zone}</td><td>{si}</td><td>Rs {int(base*(1+0.22*k)*z):,}</td></tr>")
TABLES += '<h2 class="pb">PART C-3. PREMIUM TABLE (PER YEAR, BEFORE GST)</h2><table><tr><th>Age of oldest insured</th><th>Zone</th><th>Sum insured</th><th>Premium</th></tr>' + "".join(prem) + "</table>"
cities = ["Pune", "Mumbai", "Nashik", "Nagpur", "Thane", "Ahmedabad", "Surat", "Vadodara", "Indore", "Bhopal", "Jaipur", "Lucknow", "Kanpur", "Patna", "Ranchi", "Hyderabad", "Chennai", "Coimbatore", "Kochi", "Bengaluru", "Mysuru", "Kolkata", "Bhubaneswar", "Guwahati", "Delhi"]
names = ["City Care Hospital", "Lifeline Multispeciality", "Sunrise Medical Centre", "Metro Heart Institute", "Green Valley Hospital", "Apex Eye and Surgical", "Saraswati Nursing Home", "Mahalaxmi Hospital", "Unity Super Speciality", "Harmony Women's Hospital"]
hosp = [f"<tr><td>{i+1}</td><td>{n}</td><td>{c}</td><td>{411000 + (i * 37) % 9000}</td></tr>" for i, (n, c) in enumerate(itertools.product(names, cities))]
TABLES += '<h2 class="pb">PART C-4. NETWORK HOSPITAL DIRECTORY (EXTRACT)</h2><table><tr><th>No.</th><th>Hospital</th><th>City</th><th>Pin code</th></tr>' + "".join(hosp) + "</table>"
LONG = INS[:IDX].replace("Policy wordings, benefits and customer information sheet", "Policy wordings, tables and customer information sheet") + TABLES + INS[IDX:].replace("Parts D to I and the Annexures", "Parts D to I and the Annexures")
pdf("health-insurance-long", "Family Care Plus Health Insurance Policy (long booklet)", LONG)

# ---------------------------------------------------------------- employment contract
EMP = '<h1>EMPLOYMENT AGREEMENT</h1><div class="sub">Brightwave Software Private Limited (a fictional company) and Ms. Ananya Rao</div>'
EMP += clauses([
("1. Position.", "The Company employs Ms. Ananya Rao (the \"Employee\") as Software Engineer from 01/06/2027. The Employee reports to the Engineering Manager and will work from the Company's Hyderabad office."),
("2. Salary.", "The total annual package is Rs 9,60,000. This consists of a fixed pay of Rs 6,72,000 and a variable pay of Rs 2,88,000. The variable pay is paid only if the Company meets its targets and the Employee has a rating of 'meets expectations' or above. The Company decides the targets and the rating, and may change the variable pay plan at any time. An Employee who is on notice or has resigned is not eligible for any variable pay."),
("3. Probation.", "The first 6 months are a probation period, which the Company may extend by up to 6 more months. During probation, either side may end the employment with 15 days' notice. Leave taken in probation is without pay."),
("4. Joining bonus.", "The Company pays a joining bonus of Rs 1,00,000 with the first salary. If the Employee leaves, or is terminated for cause, within 18 months of joining, the Employee must repay the whole joining bonus within 7 days. The Company may deduct this amount from any dues."),
("5. Training bond.", "The Company will give the Employee training worth Rs 2,00,000. The Employee agrees to serve the Company for 24 months after joining. If the Employee leaves before that, for any reason other than the Company ending the employment without cause, the Employee must pay the Company Rs 2,00,000 as the cost of training, in full, whatever the length of service completed."),
("6. Notice period.", "After probation, the notice period is 90 days for the Employee. The Company may end the employment with 30 days' notice or pay for 30 days in place of notice. If the Employee does not serve the whole notice period, the Employee must pay the Company the salary for the days not served, and the Company may withhold the final settlement and leave encashment."),
("7. Termination for cause.", "The Company may end the employment at once, without notice or pay in place of notice, for misconduct, breach of any Company policy, poor performance or any act that the Company considers harmful to its interests. The Company's decision is final."),
("8. Working hours.", "The Employee's working hours are 45 hours per week. The Employee may be asked to work longer hours or on holidays when needed, and no overtime is payable."),
("9. Exclusive service.", "During the employment, the Employee shall not take up any other job, freelance work or business, whether paid or not, and shall not work for any other organisation."),
("10. Non-compete.", "For 12 months after the employment ends, the Employee shall not work for or advise any company that competes with the Company, anywhere in India, and shall not contact any client or employee of the Company for the purpose of offering work."),
("11. Intellectual property.", "All work, inventions, code and ideas that the Employee creates during the employment, whether during or outside working hours and whether or not connected with the Company's business, belong to the Company."),
("12. Confidentiality.", "The Employee must keep the Company's information confidential during the employment and for 5 years afterwards."),
("13. Leave.", "The Employee gets 18 days of paid leave in a year. Unused leave lapses at the end of the year and is not paid out, except as stated in clause 6."),
("14. Verification.", "This offer depends on a satisfactory background and reference check. If the Company is not satisfied at any time, even after joining, the Company may end the employment at once."),
("15. Changes.", "The Company may change the Employee's role, location, working hours, pay structure and any policy at any time by giving notice."),
("16. Disputes.", "Any dispute will be decided by arbitration by an arbitrator chosen by the Company, in Hyderabad. The courts of Hyderabad alone have jurisdiction."),
])
EMP += '<p class="foot">SAMPLE DOCUMENT. All names and amounts are fictional and were written for the PlainPaper evaluation suite.</p>'
pdf("employment-contract", "Employment Agreement", EMP)

# ---------------------------------------------------------------- personal loan agreement
LOAN = '<h1>PERSONAL LOAN AGREEMENT</h1><div class="sub">Lakeview Finance Limited (a fictional lender) and Mr. Rohan Mehta (the Borrower)<br>Loan account no. LFL/PL/2027/00918</div>'
LOAN += """<table><tr><th>Loan amount</th><td>Rs 5,00,000</td><th>Tenure</th><td>60 months</td></tr>
<tr><th>Interest</th><td>13.5 percent per year, floating, linked to the Lender's benchmark rate plus a spread</td><th>EMI</th><td>Rs 11,550 per month, due on the 5th of every month</td></tr>
<tr><th>Processing fee</th><td>2 percent of the loan plus GST, deducted from the amount paid out</td><th>Credit insurance</th><td>Rs 18,000, added to the loan amount</td></tr></table>"""
LOAN += clauses([
("1. Disbursal.", "The Lender will pay Rs 5,00,000 less the processing fee and GST to the Borrower's account. Interest is charged on the full loan amount, including the insurance premium that is added to the loan."),
("2. Repayment.", "The Borrower will pay the EMI on the 5th day of every month by auto-debit from the Borrower's bank account. The Borrower must keep enough money in the account on the due date."),
("3. Change in rate.", "The Lender may change the interest rate and the spread at any time, at its sole discretion, by displaying the change on its website. When the rate rises, the Lender may increase the EMI or the tenure, as the Lender chooses, without the Borrower's consent."),
("4. Late payment.", "If any EMI is not paid on the due date, penal interest of 24 percent per year is charged on the whole overdue amount for each day of delay, together with a late fee of Rs 500 for each missed EMI."),
("5. Returned auto-debit.", "A charge of Rs 750 plus GST applies each time an auto-debit instruction or cheque is returned for lack of funds."),
("6. Default and recall.", "If the Borrower misses two EMIs, whether together or at different times, or breaks any term of this agreement, the Lender may declare the whole outstanding loan, with interest, charges and costs of recovery, due at once, without notice."),
("7. Prepayment and foreclosure.", "The Borrower may prepay the loan only after 12 EMIs have been paid. A prepayment charge of 4 percent of the amount prepaid, plus GST, applies if the loan is prepaid in the first 36 months. Part-prepayment is allowed only in multiples of Rs 50,000."),
("8. Guarantor.", "Mr. Sanjay Mehta, the Borrower's father (the Guarantor), guarantees the whole loan. The Guarantor's liability continues even if the Lender gives more time to the Borrower, changes the terms or releases any other security, and continues after the Borrower's death."),
("9. Credit reporting.", "The Lender will report the Borrower's and the Guarantor's payment record, including any delay, to the credit bureaus. The Lender may share their data with its group companies and agents for recovery and marketing."),
("10. Set-off.", "The Lender may take any amount that the Borrower owes under this agreement from any other account of the Borrower with the Lender or its group."),
("11. Charges and taxes.", "All taxes, stamp duty, legal costs and the costs of collection by the Lender's agents are payable by the Borrower."),
("12. Disputes.", "Disputes will be settled by a sole arbitrator appointed by the Lender in Mumbai. The Borrower waives any right to object to this appointment.")])
LOAN += '<p class="foot">SAMPLE DOCUMENT. All names and amounts are fictional and were written for the PlainPaper evaluation suite.</p>'
pdf("personal-loan-agreement", "Personal Loan Agreement", LOAN)

# ---------------------------------------------------------------- court summons
CRT = '<h1>IN THE COURT OF THE CIVIL JUDGE (SENIOR DIVISION), PUNE</h1><div class="sub">Civil Suit No. 482 of 2027<br>SUMMONS TO APPEAR AND ANSWER A CLAIM</div>'
CRT += clauses([
("Parties.", "Greenfield Traders (the Plaintiff) versus Mr. Vikram Joshi (the Defendant). This is a fictional case written for the PlainPaper evaluation suite."),
("Claim.", "The Plaintiff claims Rs 3,45,000 as the price of goods supplied between 01/08/2026 and 30/11/2026, together with interest at 18 percent per year from the date of each invoice until payment, and the costs of the suit."),
("Summons.", "You are summoned to appear in person or through a lawyer before this Court on 18/05/2027 at 10:30 AM, Court Room 14, to answer the claim."),
("Written statement.", "You must file your written statement of defence within 30 days of receiving this summons. If you do not file it within 30 days, the Court may allow you to file it up to 90 days from service, but not later, and will charge costs for the delay. After 90 days you lose the right to file a defence."),
("If you do not appear.", "If you do not appear on the date given, the suit may be heard and decided in your absence (ex parte), and a decree may be passed against you for the claim, interest and costs."),
("Documents.", "You must bring with you, or file with your written statement, every document on which you rely, including bills, receipts, challans and letters. A document not filed with the written statement may not be allowed later."),
("Interim order.", "The Plaintiff has also asked the Court to freeze the Defendant's bank account up to Rs 3,45,000 until the suit is decided. The Court will hear this request on the first date."),
("Mediation.", "The Court may refer the parties to mediation. A settlement reached in mediation is binding and may be enforced like a decree."),
("Given under my hand and the seal of the Court on 02/04/2027.", "Registrar, Civil Court, Pune.")])
CRT += '<p class="foot">SAMPLE DOCUMENT. Fictional, written for the PlainPaper evaluation suite. Not a real court document.</p>'
pdf("court-summons", "Court Summons", CRT)
