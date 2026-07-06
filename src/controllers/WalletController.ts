import { Request, Response } from 'express';
import { prisma } from '../prisma';

// ฟังก์ชันสำหรับดูข้อมูลกระเป๋าเงิน (Wallet) ของตัวเอง
export const getMyWallets = async (req: Request, res: Response) => {
  try {
    // สมมติว่าเรารับ user-id มาจาก header (ถ้าของจริงจะมาจาก Token/Session)
    const userId = req.headers['user-id'] as string; 

    if (!userId) {
      return res.status(401).json({ error: 'กรุณาส่ง user-id' });
    }

    // ดึงข้อมูล User และเชื่อม (include) ไปหา Wallet และ Transaction
    // ตรงนี้จะคล้ายๆ การใช้ Laravel Eloquent แบบ User::with('wallets.transactions')->find($id)
    const user = await prisma.user.findUnique({
      where: { 
        id: userId 
      },
      include: {
        wallets: {
          include: {
            // ดึงประวัติการโอนเงิน 5 รายการล่าสุด
            transactions: {
              orderBy: { createdAt: 'desc' },
              take: 5
            }
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'ไม่พบผู้ใช้งาน' });
    }

    // ส่งข้อมูลกลับไปให้ Frontend
    return res.json({
      username: user.username,
      wallets: user.wallets,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดที่ Server' });
  }
};
