import { Request, Response } from 'express';
import { prisma } from '../prisma';

// ฟังก์ชันดูรายการ P2P (คนที่ประกาศตั้งขายเหรียญไว้)
export const listOrders = async (req: Request, res: Response) => {
  try {
    // หา order ทั้งหมดที่สถานะยังเปิดอยู่ (OPEN)
    const orders = await prisma.order.findMany({
      where: { 
        status: 'OPEN' 
      },
      include: {
        // ดึงชื่อคนโพสต์มาด้วย จะได้แสดงให้หน้าเว็บเห็นว่าใครขาย
        user: {
          select: { username: true }
        }
      },
      orderBy: { 
        createdAt: 'desc' // เรียงจากใหม่ไปเก่า
      }
    });

    return res.json({ orders });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
};

// ฟังก์ชันสำหรับกดรับซื้อเหรียญ (Trade) จาก Order ที่ตั้งไว้
export const initiateTrade = async (req: Request, res: Response) => {
  try {
    const takerId = req.headers['user-id'] as string; // คนที่มากดซื้อ
    const { orderId, amount } = req.body; // รับไอดี order และจำนวนเหรียญที่อยากซื้อ

    if (!takerId) {
      return res.status(401).json({ error: 'กรุณาส่ง user-id' });
    }

    // 1. หา Order ก่อนว่ามีจริงมั้ย และยังเปิดขายอยู่มั้ย
    const order = await prisma.order.findUnique({ 
      where: { id: orderId } 
    });

    if (!order || order.status !== 'OPEN') {
      return res.status(404).json({ error: 'ไม่พบประกาศนี้ หรือถูกปิดไปแล้ว' });
    }

    // 2. เช็คว่าไม่ได้กดซื้อของตัวเองใช่มั้ย
    if (order.userId === takerId) {
      return res.status(400).json({ error: 'ไม่สามารถซื้อประกาศของตัวเองได้' });
    }

    // 3. เช็คว่าจำนวนที่จะซื้อ มันเกินที่เขาตั้งขายมั้ย
    if (order.remainingAmount.toNumber() < amount) {
      return res.status(400).json({ error: 'จำนวนเหรียญไม่พอขาย' });
    }

    // คำนวณเงินสดที่ต้องจ่าย (ราคาต่อเหรียญ * จำนวนเหรียญ)
    const fiatAmount = order.price.toNumber() * amount;
    
    // กำหนดว่าใครเป็นผู้ซื้อ ใครเป็นผู้ขาย
    const buyerId = order.type === 'SELL' ? takerId : order.userId;
    const sellerId = order.type === 'SELL' ? order.userId : takerId;

    // 4. บันทึกข้อมูลการ Trade ลงฐานข้อมูล
    const trade = await prisma.trade.create({
      data: {
        orderId: orderId,
        buyerId: buyerId,
        sellerId: sellerId,
        cryptoAmount: amount,
        fiatAmount: fiatAmount,
        price: order.price,
        status: 'PENDING' // สถานะรอโอนเงิน
      }
    });

    return res.json({ message: 'สร้างรายการสั่งซื้อเรียบร้อย รอโอนเงิน', trade });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
};
