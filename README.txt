MANGA WORLD v0.1.33 - AI Architectural Vision
ฐาน: v0.1.32a; อัปโหลดทับ index.html และ README.txt เท่านั้น เก็บ world3d.mjs และไฟล์อื่นทั้งหมดไว้
ทดสอบหลังอัปโหลด: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.33
Commit: MANGA WORLD v0.1.33 - AI Architectural Vision

ตั้งค่า Worker ใหม่แยกต่างหาก (ห้ามแก้ manga-world-api เดิม)
1. สร้าง Worker ชื่อ manga-world-vision ใน Cloudflare Dashboard
2. วางโค้ด manga-vision-worker.mjs (ไฟล์แยก ไม่ต้องอัปโหลดเข้า GitHub) แล้ว Deploy
3. เพิ่ม Workers AI binding ชื่อ AI และ Secret ชื่อ VISION_TOKEN ด้วยรหัสสุ่มยาวอย่างน้อย 24 ตัวอักษร (ห้ามเผยแพร่หรือใส่ใน GitHub) แล้ว Deploy
4. ตรวจ https://manga-world-vision.paiboonwaritsara.workers.dev/health ควรได้ configured:true
5. สร้างเมือง เลือกทรงจริง เลือกอาคาร นำเข้าภาพ JPG/PNG/WebP เลือกแหล่งภาพที่นำเข้าเอง
6. กรอกรหัสส่วนตัวในช่อง AI วิเคราะห์ภาพอาคาร อ่านเงื่อนไขโมเดลและกดยืนยันครั้งแรกเมื่อยอมรับแล้ว จากนั้นกดวิเคราะห์ภาพด้วย AI และยืนยันการส่งภาพ
7. ตรวจผลกับภาพก่อนรับรอง ผลที่รับรองจะรวมในรายงาน JSON (ไม่แก้โมเดล/กรอบเดิม)
หมายเหตุ: ใช้ Llama 3.2 11B Vision Instruct ผ่าน Cloudflare Workers AI; อาจมีค่าใช้จ่าย/โควตาตามบัญชี ผลไม่ใช่ข้อมูลสำรวจหรือความมั่นใจทางสถิติ ไม่วัดมิติอาคาร ไม่รองรับการส่งภาพ Commons โดยตรง ไม่ส่งพิกัด ไม่บันทึกรหัสใน localStorage และไม่ใช้ AI อัตโนมัติ
รหัสทดสอบส่วนตัวไม่ใช่ระบบบัญชีผู้ใช้หรือระบบ rate limit สำหรับเปิดสาธารณะ; ควรตั้งข้อจำกัดการใช้งานและหมุนรหัสหากรั่วไหล
ตรวจ Node syntax, 230 IDs ไม่ซ้ำ, 17 กรณี Worker จำลอง, 9 assertions UI แยกบน Chromium; ไม่ได้เรียก AI จริงหรือทดสอบ WebGL/iPad
แผนถัดไป: v0.1.34 นำผลที่ผ่านการตรวจทานไปใช้ปรับรายละเอียดอาคารแบบไม่ทำลายข้อมูลเดิม
