#!/usr/bin/env python3
"""Builds three printable demo documents (HTML -> PDF with headless Chrome) for recording the demo video.
They are NOT the built-in samples, so the video shows a real upload and a real photo.
All people, companies, addresses and amounts are fictional.
Usage: python3 docs/demo-docs/build.py"""
import html, pathlib, subprocess

HERE = pathlib.Path(__file__).parent
CSS = """@page{size:A4;margin:18mm 18mm}
body{font-family:"Liberation Serif","Times New Roman",serif;font-size:11.5pt;line-height:1.45;color:#000}
h1{text-align:center;font-size:16pt;margin:0 0 4pt;letter-spacing:.5pt}
h2{font-size:12pt;margin:14pt 0 5pt}
.sub{text-align:center;margin-bottom:12pt;font-size:10.5pt}
.head{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6pt;margin-bottom:12pt;font-size:10pt}
.head b{font-size:13pt}
p{margin:0 0 7pt;text-align:justify}
table{border-collapse:collapse;width:100%;margin:6pt 0 10pt}
td,th{border:1px solid #000;padding:4pt 6pt;font-size:10.5pt;text-align:left;vertical-align:top}
th{background:#eee}
.box{border:2px solid #000;padding:8pt 10pt;margin:10pt 0}
.sign{display:flex;justify-content:space-between;margin-top:28pt}
.sign div{width:42%;border-top:1px solid #000;padding-top:4pt;font-size:10.5pt}
.pb{page-break-before:always}
.foot{margin-top:16pt;font-size:8.5pt;color:#555;text-align:center}"""

FICTION = '<p class="foot">Specimen document made for testing PlainPaper. All names, companies, addresses and amounts are fictional.</p>'


def build(name, title, body):
    h = HERE / f"{name}.html"
    h.write_text(f'<!doctype html><html><head><meta charset="utf-8"><title>{html.escape(title)}</title>'
                 f"<style>{CSS}</style></head><body>{body}{FICTION}</body></html>", encoding="utf-8")
    out = HERE / f"{name}.pdf"
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={out}", f"file://{h}"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    h.unlink()
    print("built", out.name)


def clauses(items):
    return "".join(f"<p><b>{n}</b> {t}</p>" for n, t in items)


# ------------------------------------------------------------------ 1. Indonesian boarding-room lease (2 pages)
KOS = """<h1>SURAT PERJANJIAN SEWA KAMAR KOS</h1>
<div class="sub">Nomor: 017/KOS-MW/XII/2026</div>
<p>Pada hari ini, Senin, tanggal 14 Desember 2026, yang bertanda tangan di bawah ini:</p>
<table>
<tr><th style="width:28%">PIHAK PERTAMA (Pemilik)</th><td>Nama: Hj. Sri Wahyuningsih<br>Alamat: Jl. Melati Wangi No. 21, Kel. Tebet Barat, Jakarta Selatan<br>Telepon: 0812-0000-4417</td></tr>
<tr><th>PIHAK KEDUA (Penyewa)</th><td>Nama: Dewi Lestari Putri<br>No. KTP: 3174 0000 0000 0001<br>Asal: Purwokerto, Jawa Tengah</td></tr>
</table>
<p>Kedua belah pihak sepakat mengadakan perjanjian sewa kamar kos dengan ketentuan sebagai berikut:</p>
<h2>Pasal 1. Objek Sewa</h2>
<p>PIHAK PERTAMA menyewakan Kamar Nomor 7 di Kos Melati Wangi, ukuran 3 x 4 meter, dengan fasilitas kasur, lemari, meja belajar, kipas angin, dan kamar mandi dalam. Listrik menggunakan token prabayar yang dibeli sendiri oleh PIHAK KEDUA.</p>
<h2>Pasal 2. Jangka Waktu</h2>
<p>Sewa berlaku selama 12 (dua belas) bulan, mulai tanggal 1 Januari 2027 sampai dengan 31 Desember 2027. Apabila PIHAK KEDUA tidak memberitahukan secara tertulis paling lambat 30 hari sebelum masa sewa berakhir, maka perjanjian ini dianggap diperpanjang otomatis selama 12 bulan berikutnya dengan harga sewa yang ditentukan oleh PIHAK PERTAMA.</p>
<h2>Pasal 3. Harga Sewa dan Cara Pembayaran</h2>
<p>Harga sewa adalah Rp 1.750.000 (satu juta tujuh ratus lima puluh ribu rupiah) per bulan, dibayar di muka paling lambat tanggal 5 setiap bulan melalui transfer ke rekening Bank Contoh No. 000-111-2222 a.n. Sri Wahyuningsih.</p>
<p>Keterlambatan pembayaran dikenakan denda sebesar Rp 50.000 per hari. Apabila sewa belum dibayar sampai tanggal 15, PIHAK PERTAMA berhak mengosongkan kamar dan menyimpan barang PIHAK KEDUA tanpa tanggung jawab atas kerusakan atau kehilangan.</p>
<h2>Pasal 4. Uang Jaminan</h2>
<p>PIHAK KEDUA wajib membayar uang jaminan sebesar Rp 3.500.000 (tiga juta lima ratus ribu rupiah) bersama sewa bulan pertama, paling lambat tanggal 28 Desember 2026. Uang jaminan tidak dapat dikembalikan apabila PIHAK KEDUA keluar sebelum masa sewa berakhir, dengan alasan apa pun.</p>
<p>PIHAK PERTAMA berhak memotong uang jaminan untuk biaya perbaikan, kebersihan, atau kerugian lain yang menurut penilaian PIHAK PERTAMA perlu.</p>
<h2 class="pb">Pasal 5. Kenaikan Harga</h2>
<p>PIHAK PERTAMA dapat menaikkan harga sewa sewaktu-waktu dengan pemberitahuan 7 (tujuh) hari sebelumnya, apabila terjadi kenaikan tarif air, kebersihan, atau keamanan.</p>
<h2>Pasal 6. Tata Tertib</h2>
<p>a. Tamu wajib melapor dan hanya boleh berkunjung sampai pukul 21.00 WIB. Tamu lawan jenis dilarang masuk ke dalam kamar.<br>
b. Pintu gerbang dikunci pukul 23.00 WIB.<br>
c. Dilarang memasak di dalam kamar dan dilarang memelihara hewan.<br>
d. PIHAK PERTAMA atau orang yang ditunjuk berhak masuk ke kamar sewaktu-waktu untuk keperluan pemeriksaan, dengan atau tanpa kehadiran PIHAK KEDUA.<br>
e. Pelanggaran tata tertib sebanyak 2 (dua) kali dapat mengakibatkan perjanjian diakhiri oleh PIHAK PERTAMA tanpa pengembalian uang sewa yang telah dibayar.</p>
<h2>Pasal 7. Pengakhiran Sewa</h2>
<p>PIHAK PERTAMA dapat mengakhiri perjanjian ini dengan pemberitahuan 14 (empat belas) hari. PIHAK KEDUA yang ingin mengakhiri sewa sebelum waktunya wajib memberitahukan 60 (enam puluh) hari sebelumnya dan tetap membayar sewa sampai akhir masa pemberitahuan.</p>
<h2>Pasal 8. Kerusakan</h2>
<p>Segala kerusakan pada kamar dan fasilitas selama masa sewa menjadi tanggung jawab PIHAK KEDUA, termasuk kerusakan karena usia barang.</p>
<h2>Pasal 9. Penyelesaian Perselisihan</h2>
<p>Perselisihan diselesaikan secara musyawarah. Apabila tidak tercapai kesepakatan, keputusan PIHAK PERTAMA bersifat final.</p>
<p>Demikian perjanjian ini dibuat rangkap dua di atas meterai yang cukup, dan ditandatangani dalam keadaan sadar tanpa paksaan.</p>
<p>Jakarta, 14 Desember 2026</p>
<div class="sign"><div>PIHAK PERTAMA<br><br>Hj. Sri Wahyuningsih</div><div>PIHAK KEDUA<br><br>Dewi Lestari Putri</div></div>"""

# ------------------------------------------------------------------ 2. Indian job offer letter (2 pages)
OFFER = """<div class="head"><div><b>BrightLeaf Logistics Private Limited</b><br>4th Floor, Unity Tower, Ring Road, Surat, Gujarat 395002<br>CIN: U00000GJ2019PTC000000</div><div style="text-align:right">Ref: BLL/HR/OL/2026/0912<br>Date: 10 December 2026</div></div>
<p>To,<br>Mr. Rohan Patel<br>B-12, Shanti Nagar Society, Vadodara, Gujarat 390007</p>
<p><b>Subject: Offer of Employment for the post of Operations Executive</b></p>
<p>Dear Mr. Patel,</p>
<p>With reference to your interview on 3 December 2026, we are pleased to offer you the position of Operations Executive at our Surat warehouse on the following terms and conditions.</p>
<h2>1. Date of Joining</h2>
<p>You are required to join on or before 4 January 2027. You must accept this offer by signing and returning a copy of this letter on or before 18 December 2026, failing which this offer shall stand withdrawn without further notice.</p>
<h2>2. Compensation</h2>
<table>
<tr><th>Component</th><th>Monthly (Rs)</th><th>Annual (Rs)</th></tr>
<tr><td>Basic salary</td><td>16,000</td><td>1,92,000</td></tr>
<tr><td>House rent allowance</td><td>6,400</td><td>76,800</td></tr>
<tr><td>Special allowance</td><td>5,100</td><td>61,200</td></tr>
<tr><td>Performance bonus (variable, at management's discretion)</td><td>-</td><td>40,000</td></tr>
<tr><td><b>Total cost to company (CTC)</b></td><td></td><td><b>3,70,000</b></td></tr>
</table>
<p>The performance bonus is not guaranteed and is payable only if you are on the rolls of the Company on the date of payout.</p>
<h2>3. Probation</h2>
<p>You will be on probation for 6 months from the date of joining. The Company may extend the probation at its sole discretion. During probation, the Company may terminate your services with 7 days' notice or 7 days' salary in lieu of notice.</p>
<h2>4. Working Hours</h2>
<p>Normal working hours are 9:00 am to 7:00 pm, six days a week. You may be required to work on Sundays, public holidays and night shifts as per business requirement. No separate overtime will be paid, as this is included in your CTC.</p>
<h2 class="pb">5. Service Bond</h2>
<p>The Company will provide you with training in warehouse management systems. In consideration of this training, you agree to serve the Company for a minimum period of 18 months from the date of joining. If you leave the Company for any reason before completing 18 months, you shall pay the Company Rs 1,50,000 as liquidated damages towards training cost.</p>
<h2>6. Notice Period</h2>
<p>After confirmation, either party may terminate employment by giving 90 days' written notice. The Company may, at its discretion, accept salary in lieu of notice from the employee. Leave balance cannot be adjusted against the notice period.</p>
<h2>7. Original Documents</h2>
<p>At the time of joining you shall submit your original degree certificate and mark sheets, which will be retained by the Company until you complete the service bond period described in Clause 5.</p>
<h2>8. Confidentiality and Non-Compete</h2>
<p>You shall not disclose any confidential information of the Company during or after your employment. For a period of 2 years after leaving the Company, you shall not join or work for any logistics or warehousing company in the state of Gujarat.</p>
<h2>9. Transfer</h2>
<p>Your services are transferable to any of the Company's locations in India, or to any associate company, at the sole discretion of the management.</p>
<h2>10. Documents Required on Joining</h2>
<p>PAN card, Aadhaar card, 4 passport-size photographs, relieving letter from previous employer, and bank account details.</p>
<p>Please sign and return the duplicate copy of this letter as a token of your acceptance.</p>
<p>For BrightLeaf Logistics Private Limited</p>
<div class="sign"><div>Ms. Anjali Desai<br>Manager, Human Resources</div><div>Accepted by: Rohan Patel<br>Date:</div></div>"""

# ------------------------------------------------------------------ 3. Electricity disconnection notice (1 page, good to photograph)
POWER = """<style>body{font-size:11pt;line-height:1.36}p{margin-bottom:5pt}.foot{margin-top:8pt}</style><div class="head"><div><b>Madhya Gujarat Vidyut Seva Ltd.</b><br>Sub-Division Office, Manjalpur, Vadodara 390011<br>Helpline: 1800-000-0000</div><div style="text-align:right">Notice No. MGVS/MJ/DN/55821<br>Date: 08/12/2026</div></div>
<h1>FINAL NOTICE BEFORE DISCONNECTION</h1>
<div class="sub">(Issued under the supply code of the distribution licensee)</div>
<table>
<tr><th style="width:30%">Consumer name</th><td>Shri Mahesh Kumar Joshi</td><th style="width:20%">Consumer No.</th><td>11407 00 2291</td></tr>
<tr><th>Supply address</th><td colspan="3">7, Gokul Dham Row Houses, Manjalpur, Vadodara 390011</td></tr>
<tr><th>Category</th><td>Residential (RGP)</td><th>Meter No.</th><td>GJ0000-88123</td></tr>
</table>
<p>Dear Consumer,</p>
<p>Our records show that the following amount remains unpaid on your electricity account despite the bills issued to you:</p>
<table>
<tr><th>Bill period</th><th>Bill date</th><th>Due date</th><th>Amount (Rs)</th></tr>
<tr><td>Aug - Sep 2026</td><td>05/10/2026</td><td>20/10/2026</td><td>3,912</td></tr>
<tr><td>Oct - Nov 2026</td><td>05/12/2026</td><td>20/12/2026</td><td>3,480</td></tr>
<tr><td colspan="3">Delayed payment charges till date</td><td>450</td></tr>
<tr><td colspan="3"><b>Total amount payable</b></td><td><b>7,842</b></td></tr>
</table>
<div class="box"><b>You are hereby given notice that if the total amount of Rs 7,842 is not paid on or before 23/12/2026, the electricity supply to the above premises will be disconnected without any further notice.</b></div>
<p>1. Delayed payment charges at the rate of 1.5% per month will continue to be added to the outstanding amount until it is paid in full.</p>
<p>2. After disconnection, supply will be restored only after payment of all dues along with a reconnection fee of Rs 300 (single phase). Reconnection may take up to 3 working days after payment.</p>
<p>3. If the supply remains disconnected for more than 6 months, the connection will be permanently cut off and the security deposit held by the Company will be adjusted against the dues. A fresh connection will then have to be applied for as a new consumer.</p>
<p>4. Payment can be made online at the Company website, through UPI, or in cash at any sub-division collection centre between 10:00 am and 4:00 pm on working days.</p>
<p>5. If you have already paid, please ignore this notice and keep your payment receipt safe. Disputes regarding the bill amount may be raised in writing at the sub-division office.</p>
<p>Sd/-<br>Deputy Engineer<br>Manjalpur Sub-Division</p>"""

build("kos-sewa-jakarta", "Surat Perjanjian Sewa Kamar Kos", KOS)
build("job-offer-letter", "Offer of Employment", OFFER)
build("electricity-disconnection-notice", "Final Notice Before Disconnection", POWER)
