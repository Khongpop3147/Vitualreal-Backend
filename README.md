# Backend P2P Crypto Exchange

โปรเจกต์นี้เป็นการจำลองระบบ Backend สำหรับแพลตฟอร์ม P2P Crypto Exchange ครับ
พัฒนาด้วย **Node.js, Express, TypeScript** และใช้ **Prisma** ต่อกับ **PostgreSQL** ครับ

---

## การติดตั้งและรันโปรเจกต์ (Setup)

1. **ติดตั้ง dependencies**
```
npm install
```

2. **รัน Database**
ผมเขียน `docker-compose.yml` ไว้ให้แล้วครับ สามารถรันเพื่อเปิด PostgreSQL ได้เลย
*(ผมตั้ง port ไว้ที่ 5433 นะครับ จะได้ไม่ชนกับ db ในเครื่อง)*
```
docker-compose up -d
```

3. **รัน Migration & Seeder**
คำสั่งนี้จะทำการสร้างตารางตาม ER Diagram ที่ออกแบบไว้ และใส่ข้อมูล mock data ลงไป (เช่น สร้าง user และ wallet เริ่มต้นให้)
```
npx prisma migrate dev
npm run prisma:seed
```

4. **รัน Server**
```
npm run dev
```
พอรันเสร็จ API จะเปิดใช้งานอยู่ที่ `http://localhost:3000` ครับ

---

## ตัวอย่างการใช้งาน API (Testing)

หลังจากรัน Server แล้ว สามารถเปิด Terminal อีกจอแล้วลองก๊อปคำสั่ง `curl` พวกนี้ไปเทสได้เลยครับ
*(ในคำสั่งผมใส่ user-id ที่ได้จากการ seed ไว้ให้แล้วครับ)*

**1. เช็คข้อมูล Wallet ของตัวเอง (User A)**
ดูว่ามีเงิน Fiat หรือเหรียญ Crypto เท่าไหร่ (รวมถึงดึงประวัติ transaction มาดูด้วย)
```
curl -X GET http://localhost:3000/api/wallet/me \
  -H "user-id: 3c079811-c4ce-4be4-aa34-c9b9578cedeb"
```

**2. ดูประกาศขายเหรียญทั้งหมดบนระบบ (P2P Orders)**
```
curl -X GET http://localhost:3000/api/p2p/orders
```

**3. ลองซื้อเหรียญจากคนที่ประกาศขาย (Trade)**
ลองให้ User A กดซื้อเหรียญ 0.5 BTC จาก Order ของ User B:
```
curl -X POST http://localhost:3000/api/p2p/trades \
  -H "user-id: 3c079811-c4ce-4be4-aa34-c9b9578cedeb" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "38c8e129-9f9c-4743-a874-aa3ebb93c4f4",
    "amount": 0.5
  }'
```

*(หมายเหตุ: โค้ดทั้งหมดผมตั้งใจเขียนให้ Clean และลดความซับซ้อนลง เพื่อให้อ่านง่ายและโฟกัสไปที่โจทย์หลักเรื่อง Model Relationship และ Flow ของระบบครับ)*