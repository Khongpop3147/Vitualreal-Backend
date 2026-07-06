import express from 'express';
import cors from 'cors';
import { getMyWallets } from './controllers/WalletController';
import { listOrders, initiateTrade } from './controllers/P2PController';

const app = express();

app.use(cors());
app.use(express.json());

// --- สร้าง Routes ง่ายๆ สำหรับเรียกใช้งาน API ---

// API สำหรับ Wallet
app.get('/api/wallet/me', getMyWallets);

// API สำหรับ P2P
app.get('/api/p2p/orders', listOrders);
app.post('/api/p2p/trades', initiateTrade);

// เช็คว่า Server ทำงานอยู่ไหม
app.get('/', (req, res) => {
  res.json({ message: 'P2P Crypto Exchange API ทำงานปกติครับ!' });
});

// เริ่มรัน Server ที่ Port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
