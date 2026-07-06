import { prisma } from './prisma';
import { Currency, OrderType } from '@prisma/client';

async function main() {
  console.log('Seeding database...');

  // 1. Create Users
  const user1 = await prisma.user.upsert({
    where: { username: 'buyer_a' },
    update: {},
    create: {
      username: 'buyer_a',
      email: 'buyer_a@example.com',
      passwordHash: 'hashed_password_123',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { username: 'seller_b' },
    update: {},
    create: {
      username: 'seller_b',
      email: 'seller_b@example.com',
      passwordHash: 'hashed_password_123',
    },
  });

  console.log(`Created users: ${user1.username}, ${user2.username}`);

  // 2. Create Wallets with initial balances
  const buyerFiatWallet = await prisma.wallet.upsert({
    where: {
      userId_currency: { userId: user1.id, currency: Currency.THB },
    },
    update: { balance: 500000 },
    create: {
      userId: user1.id,
      currency: Currency.THB,
      balance: 500000,
    },
  });

  const buyerCryptoWallet = await prisma.wallet.upsert({
    where: {
      userId_currency: { userId: user1.id, currency: Currency.BTC },
    },
    update: {},
    create: {
      userId: user1.id,
      currency: Currency.BTC,
      balance: 0,
    },
  });

  const sellerCryptoWallet = await prisma.wallet.upsert({
    where: {
      userId_currency: { userId: user2.id, currency: Currency.BTC },
    },
    update: { balance: 2.5 },
    create: {
      userId: user2.id,
      currency: Currency.BTC,
      balance: 2.5,
    },
  });

  console.log('Created wallets and assigned balances.');

  // 3. Create a P2P Order (User 2 wants to SELL 1 BTC for 1,000,000 THB)
  const existingOrders = await prisma.order.findMany();
  if (existingOrders.length === 0) {
    const order = await prisma.order.create({
      data: {
        userId: user2.id,
        type: OrderType.SELL,
        cryptoCurrency: Currency.BTC,
        fiatCurrency: Currency.THB,
        price: 1000000,
        totalAmount: 1,
        remainingAmount: 1,
      },
    });
    console.log(`Created sell order: ${order.id}`);
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
